'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { useAccountStore } from '@/components/mock/account-store';
import { AccountTools } from '@/components/mock/account-tools';
import { useAuthText } from '@/components/mock/auth-text';
import { useInvitations } from '@/components/mock/use-invitations';
import { Button } from '@/components/sapio/button';
import { AuthPage } from '@/components/sapio/signup-layout';
import { useToast } from '@/components/sapio/toast';
import {
  branchLabel,
  canCreateTrial,
  doorEntry,
  doorsOf,
  entryHref,
  lockedStatuses,
  pendingInvitationsFor,
  ROLE_LABEL,
  type DoorEntry,
} from '@/mock/account';
import { workspaces } from '@/mock/fixtures/accounts';
import { initialsOfName } from '@/mock/people-format';
import { localDate } from '@/mock/time';

/** MH-06: the tenants of the signed-in account, and the invitations waiting for it (BR-79). */
export function SelectScreen() {
  const router = useRouter();
  const toast = useToast();
  const { now, members, invitations, signedIn, lastWorkspace, locks, patch, hydrated } =
    useAccountStore();
  const { accept, decline } = useInvitations();
  const { t } = useAuthText();
  const NOTE: Record<DoorEntry, string | null> = {
    open: null,
    plan: t.select.notePlan,
    locked: t.select.noteLocked,
    paused: t.select.notePaused,
  };

  useEffect(() => {
    if (hydrated && !signedIn) router.replace('/mock/login');
  }, [hydrated, signedIn, router]);
  if (!signedIn) return null;

  const doors = doorsOf(signedIn.id, members, workspaces, lockedStatuses(locks));
  const last = lastWorkspace[signedIn.id];
  const waiting = pendingInvitationsFor(invitations, signedIn.email, now);

  function take(token: string, name: string) {
    const result = accept(token, { fullName: '', password: '' });
    if (!result.ok) return;
    toast({ text: t.invite.accepted(name) });
    if ('href' in result && result.href) router.push(result.href);
  }

  return (
    <>
      <AuthPage
        aside="workspace"
        maxWidth={480}
        link={
          <span className="flex min-w-0 items-center gap-2 px-2 text-sm font-medium">
            <span className="sp-avatar sp-avatar--sm">{initialsOfName(signedIn.fullName)}</span>
            <span className="truncate">{signedIn.fullName}</span>
          </span>
        }
      >
        <div>
          <h1 className="sp-auth__title">{t.select.title}</h1>
          <p className="sp-auth__lead">{t.select.lead(signedIn.email, doors.length)}</p>
        </div>
        <ul className="m-0 flex list-none flex-col gap-2 p-0" aria-label={t.select.list}>
          {doors.map((door) => {
            const workspace = workspaces.find((w) => w.id === door.workspaceId)!;
            const member = members.find(
              (m) => m.accountId === signedIn.id && m.workspaceId === workspace.id,
            )!;
            const entry = doorEntry(door.role, door.status);
            const href = entryHref(workspace, member, entry);
            const note = NOTE[entry] ?? (workspace.built ? null : t.select.noteSample);
            const sub = [
              ROLE_LABEL[member.role],
              member.branchId ? `${t.select.branchPrefix} ${branchLabel(member.branchId)}` : null,
              entry === 'paused' ? note : null,
            ]
              .filter(Boolean)
              .join(' · ');
            const body: ReactNode = (
              <>
                <span
                  className={`sp-switcher__mark sp-tenant-${workspace.tone}`}
                  aria-hidden="true"
                  style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  {workspace.monogram}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center text-[15px] leading-[22px] font-semibold">
                    {workspace.name}
                    {workspace.id === last && (
                      <span className="sp-badge sp-badge--completed ms-2">{t.select.recent}</span>
                    )}
                  </span>
                  <span className="block text-[13px] leading-[18px] text-(--ink-muted)">{sub}</span>
                </span>
                {entry === 'paused' ? (
                  <span className="ms-auto flex items-center gap-2">
                    <span className="sp-badge sp-badge--no-show">{t.select.paused}</span>
                  </span>
                ) : (
                  <span className="ms-auto flex items-center gap-2 text-(--ink-muted)">
                    {note && <span className="text-[13px] leading-[18px]">{note}</span>}
                    {href && <ArrowRight size={18} aria-hidden="true" />}
                  </span>
                )}
              </>
            );
            const className =
              'flex items-center gap-3.5 rounded-[14px] bg-(--fill-tonal) px-4 py-3.5 text-left text-(--ink) no-underline hover:bg-(--surface-hover)';
            return (
              <li key={workspace.id}>
                {href ? (
                  <Link
                    href={href}
                    className={className}
                    onClick={() =>
                      patch((d) => ({
                        lastWorkspace: { ...d.lastWorkspace, [signedIn.id]: workspace.id },
                      }))
                    }
                  >
                    {body}
                  </Link>
                ) : (
                  <div className={className} aria-disabled="true">
                    {body}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        {waiting.length > 0 && (
          <section className="sp-auth__card gap-3! p-4!" aria-labelledby="ws-inv">
            <h2 id="ws-inv" className="m-0 text-[15px] leading-[22px] font-semibold">
              {t.select.invitations}
            </h2>
            {waiting.map((invitation) => {
              const workspace = workspaces.find((w) => w.id === invitation.workspaceId)!;
              const date = localDate(invitation.expiresAt);
              return (
                <div key={invitation.id} className="flex flex-wrap items-center gap-3.5">
                  <span
                    className={`sp-switcher__mark sp-tenant-${workspace.tone}`}
                    aria-hidden="true"
                    style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    {workspace.monogram}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[15px] leading-[22px] font-semibold">{workspace.name}</div>
                    <div className="text-[13px] leading-[18px] text-(--ink-muted)">
                      {t.select.inviteMeta(
                        ROLE_LABEL[invitation.role],
                        `${date.slice(8, 10)}/${date.slice(5, 7)}`,
                      )}
                    </div>
                  </div>
                  <div className="ms-auto flex gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        decline(invitation.token);
                        toast({ text: t.invite.declined(workspace.name) });
                      }}
                    >
                      {t.select.decline}
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => take(invitation.token, workspace.name)}
                    >
                      {t.select.accept}
                    </Button>
                  </div>
                </div>
              );
            })}
          </section>
        )}
        <p className="m-0 text-center text-sm text-(--ink-muted)">
          {canCreateTrial(signedIn.id, members) && (
            <>
              <Link href="/mock/signup?step=business" className="sp-link">
                {t.select.own}
              </Link>{' '}
              ·{' '}
            </>
          )}
          <Link
            href="/mock/login"
            className="sp-link"
            onClick={() => patch(() => ({ session: null }))}
          >
            {t.common.signOut}
          </Link>
        </p>
      </AuthPage>
      <AccountTools />
    </>
  );
}
