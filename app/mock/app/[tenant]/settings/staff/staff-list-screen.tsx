'use client';

import { ChevronRight, Info, Plus } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { useAccountStore, workspaceBySlug } from '@/components/mock/account-store';
import { Notice } from '@/components/mock/password-field';
import { useScheduleStore } from '@/components/mock/schedule-store';
import { useServiceStore } from '@/components/mock/service-store';
import { useStaffStore } from '@/components/mock/staff-store';
import { useAppHref } from '@/components/mock/use-app-href';
import { useInvitations } from '@/components/mock/use-invitations';
import { Button } from '@/components/sapio/button';
import { ConfirmDialog } from '@/components/sapio/confirm-dialog';
import { DataTable, type Column } from '@/components/sapio/data-table';
import { ChipMenu, FilterChip, SearchField } from '@/components/sapio/filters';
import { Field } from '@/components/sapio/form';
import { PageHeader } from '@/components/sapio/page-header';
import { Pagination, TableFoot } from '@/components/sapio/pagination';
import { useToast } from '@/components/sapio/toast';
import {
  inviteDaysLeft,
  inviteEmailError,
  inviteState,
  invitableRoles,
  memberEmails,
  memberForRole,
  ROLE_LABEL,
  takesBookingsFor,
} from '@/mock/account';
import { tenantFixtures } from '@/mock/fixtures';
import type { Invitation, InviteRole } from '@/mock/fixtures/accounts';
import { initialsOfName } from '@/mock/people-format';
import { staffRoleOf } from '@/mock/selection';
import {
  disableMember,
  filterViews,
  goneAtLevel,
  invitableBranches,
  memberViews,
  nameOf,
  scopeText,
  staffOfActiveMembers,
  upcomingOf,
  upcomingProblem,
  visibleTo,
  type MemberStatus,
  type MemberView,
} from '@/mock/staff-settings';
import { formatDateTime } from '@/mock/time';
import { StaffLevelsPanel } from './staff-levels-panel';

const PAGE_SIZES = [20, 50, 100] as const;

const ROLE_HELP: Record<InviteRole, string> = {
  technician: 'Xem lịch của mình, xin nghỉ, xem hoa hồng của mình.',
  receptionist: 'Lịch cả tiệm, tạo lịch, check-in, thu tiền, tạo yêu cầu hoàn tiền.',
  manager: 'Như lễ tân, thêm xếp ca, duyệt nghỉ, duyệt hoàn tiền, giảm giá, báo cáo.',
};

/**
 * Nhân sự (MH-47): who works here, who was put out, the invitations waiting, the box to invite and
 * the levels (BR-78, BR-95).
 */
export function StaffListScreen({ tenantSlug }: { tenantSlug: string }) {
  const fixture = tenantFixtures.find((f) => f.tenant.slug === tenantSlug) ?? tenantFixtures[0]!;
  const workspace = workspaceBySlug(tenantSlug)!;
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const appHref = useAppHref(tenantSlug);
  const toast = useToast();
  const { everyone, levels, save, saveMany, setLevels } = useStaffStore();
  const { services } = useServiceStore();
  const schedule = useScheduleStore();
  const { now, accounts, members, invitations, patch } = useAccountStore();
  const { send, resend, revoke, log } = useInvitations();
  const [inviting, setInviting] = useState<{ email: string } | null>(() => {
    const email = searchParams.get('invite');
    return email === null ? null : { email };
  });
  const [revoking, setRevoking] = useState<Invitation | null>(null);
  const [removing, setRemoving] = useState<MemberView | null>(null);
  const [levelsOpen, setLevelsOpen] = useState(false);

  const role = staffRoleOf(searchParams.get('role'));
  const me = memberForRole(members, workspace.id, role);
  const isOwner = role === 'owner';
  const canInvite = invitableRoles(role).length > 0 && me !== undefined;

  const q = searchParams.get('q') ?? '';
  const onlineOnly = searchParams.get('online') === '1';
  const statusParam = searchParams.get('status');
  const status: MemberStatus =
    statusParam === 'disabled' || statusParam === 'all' ? statusParam : 'active';
  const sizeParam = Number(searchParams.get('size'));
  const size = PAGE_SIZES.find((s) => s === sizeParam) ?? PAGE_SIZES[0];
  const pageParam = Number(searchParams.get('page'));

  const hrefWith = (patchParams: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(patchParams)) {
      if (value === null || value === '') params.delete(key);
      else params.set(key, value);
    }
    const query = params.toString();
    return query ? `${pathname}?${query}` : pathname;
  };
  /** Changing what the list holds sends it back to the first page. */
  const update = (patchParams: Record<string, string | null>) =>
    router.replace(hrefWith({ ...patchParams, page: null }), { scroll: false });

  const branches = useMemo(
    () => [schedule.branch, ...schedule.extraBranches],
    [schedule.branch, schedule.extraBranches],
  );
  const views = useMemo(
    () =>
      memberViews(accounts, members, workspace.id, everyone, schedule.resources, branches).filter(
        (v) => visibleTo(me, v),
      ),
    [accounts, members, workspace.id, everyone, schedule.resources, branches, me],
  );
  const rows = useMemo(
    () => filterViews(views, { status, q, online: onlineOnly }),
    [views, status, q, onlineOnly],
  );
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const page = Math.min(Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1, pages);
  const start = (page - 1) * size;
  const shown = rows.slice(start, start + size);

  // BR-95.3: a manager of one branch sees the invitations into that branch.
  const waiting = invitations
    .filter(
      (i) =>
        i.workspaceId === workspace.id &&
        i.status === 'pending' &&
        (me === undefined || isOwner || me.branchId === null || i.branchId === me.branchId),
    )
    .sort((a, b) => b.sentAt.localeCompare(a.sentAt));
  const branchName = (id: string | null) =>
    id === null ? 'Tất cả chi nhánh' : (branches.find((b) => b.id === id)?.name ?? id);
  const showLevel = levels.length >= 2;

  function removeMember(view: MemberView) {
    const upcoming = view.member.staffResourceId
      ? upcomingOf(schedule.appointments, view.member.staffResourceId)
      : 0;
    // BR-95.7: **áp dụng khi có lịch hẹn**: the mock counts the appointments of the sample data.
    if (upcoming > 0) {
      toast({ text: upcomingProblem(upcoming, nameOf(view)) });
      return;
    }
    patch((d) => ({ members: disableMember(d.members, workspace.id, view.account.id, now) }));
    if (view.profile && !view.profile.archivedAt) save({ ...view.profile, archivedAt: now });
    log(workspace.id, me, {
      action: 'Gỡ thành viên',
      object: view.account.email,
      detail: `${ROLE_LABEL[view.member.role]} · ${scopeText(view)}`,
    });
    toast({ text: `Đã gỡ ${nameOf(view)}.` });
  }

  const columns: Column<MemberView>[] = [
    {
      key: 'name',
      width: showLevel ? '22%' : '26%',
      label: 'Nhân viên',
      cell: (v) => (
        <div className="sp-table__primary">
          <span className="sp-avatar sp-avatar--sm">{initialsOfName(nameOf(v))}</span>
          <span className="min-w-0">
            {isOwner ? (
              <Link href={appHref(`settings/staff/${v.account.id}`)}>{nameOf(v)}</Link>
            ) : (
              nameOf(v)
            )}
            {v.disabled && <span className="sp-badge sp-badge--no-show ms-2">Đã gỡ</span>}
            <span className="sp-table__secondary">
              {v.profile?.profile.title ? `${v.profile.profile.title} · ` : ''}
              {v.account.email}
            </span>
          </span>
        </div>
      ),
    },
    {
      key: 'role',
      width: showLevel ? '12%' : '14%',
      label: 'Vai trò',
      cell: (v) => ROLE_LABEL[v.member.role],
    },
    {
      key: 'branch',
      width: showLevel ? '15%' : '17%',
      label: 'Chi nhánh',
      cell: (v) => (
        <>
          {scopeText(v)}
          {v.scopeArchived && <span className="sp-badge sp-badge--no-show ms-2">Ngừng dùng</span>}
        </>
      ),
    },
    {
      key: 'column',
      width: showLevel ? '19%' : '22%',
      label: 'Nhận khách trên lịch',
      cell: (v) =>
        v.takesBookings ? (
          <>
            Có
            {v.member.branchId === null && v.staffBranch && (
              <span className="sp-table__secondary">{v.staffBranch.name}</span>
            )}
          </>
        ) : (
          <>
            <span className="sp-muted">Không</span>
            {v.stopped && <span className="sp-table__secondary">Đã ngừng nhận khách</span>}
            {!v.stopped && v.columnArchived && (
              <span className="sp-table__secondary">Chi nhánh đã ngừng dùng</span>
            )}
          </>
        ),
    },
    ...(showLevel
      ? [
          {
            key: 'level',
            width: '10%',
            label: 'Cấp',
            cell: (v: MemberView) => (v.profile ? (levels[v.profile.level - 1] ?? '') : ''),
          } satisfies Column<MemberView>,
        ]
      : []),
    {
      key: 'actions',
      width: showLevel ? '23%' : '21%',
      label: 'Thao tác',
      labelHidden: true,
      cell: (v) => (
        <span className="flex gap-1 whitespace-nowrap">
          {isOwner && !v.disabled && (
            <Link
              href={appHref(`settings/staff/${v.account.id}`)}
              className="sp-btn sp-btn--ghost sp-btn--sm no-underline"
              aria-label={`Sửa hồ sơ ${nameOf(v)}`}
            >
              Sửa
            </Link>
          )}
          {isOwner && !v.disabled && v.member.role !== 'owner' && (
            <Button
              size="sm"
              variant="ghost"
              aria-label={`Gỡ ${nameOf(v)}`}
              onClick={() => setRemoving(v)}
            >
              Gỡ
            </Button>
          )}
          {isOwner && v.disabled && (
            <Button
              size="sm"
              variant="ghost"
              aria-label={`Mời lại ${nameOf(v)}`}
              onClick={() => setInviting({ email: v.account.email })}
            >
              Mời lại
            </Button>
          )}
          {v.takesBookings && v.profile && (
            <Link
              href={appHref('calendar', { staff: v.profile.resourceId })}
              className="sp-btn sp-btn--ghost sp-btn--sm no-underline"
              aria-label={`Xem lịch của ${nameOf(v)}`}
            >
              Xem lịch
            </Link>
          )}
        </span>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        crumbs={
          isOwner ? [{ label: 'Cài đặt', href: appHref('settings') }, { label: 'Nhân sự' }] : []
        }
        title="Nhân sự"
        sub={`Ai làm ở ${fixture.tenant.name}, vai trò và chi nhánh`}
        actions={
          <>
            {isOwner && <Button onClick={() => setLevelsOpen(true)}>Cấp nhân viên</Button>}
            {canInvite && (
              <Button variant="primary" onClick={() => setInviting({ email: '' })}>
                <Plus size={16} aria-hidden="true" />
                Mời nhân viên
              </Button>
            )}
          </>
        }
      />
      <div className="sp-toolbar">
        <SearchField
          label="Tìm nhân viên"
          placeholder="Tên hoặc email"
          value={q}
          onChange={(value) => update({ q: value.trim() ? value : null })}
        />
        <FilterChip
          pressed={onlineOnly}
          onToggle={() => update({ online: onlineOnly ? null : '1' })}
        >
          Nhận đặt online
        </FilterChip>
        <ChipMenu
          label="Trạng thái"
          value={status === 'active' ? '' : status}
          allLabel="Đang làm"
          options={[
            { value: 'disabled', label: 'Đã gỡ' },
            { value: 'all', label: 'Tất cả' },
          ]}
          onChange={(value) => update({ status: value || null })}
        />
      </div>
      {rows.length === 0 ? (
        <div className="sp-empty flex flex-col items-start gap-(--space-3)">
          {status === 'disabled' && q === '' && !onlineOnly ? (
            <p className="m-0">Chưa gỡ ai khỏi cơ sở.</p>
          ) : (
            <>
              <p className="m-0">Không có nhân viên nào khớp. Thử bỏ bộ lọc hoặc đổi từ khóa.</p>
              <Button onClick={() => update({ q: null, online: null, status: null })}>
                Bỏ lọc
              </Button>
            </>
          )}
        </div>
      ) : (
        <DataTable
          label="Danh sách nhân viên"
          columns={columns}
          rows={shown}
          rowKey={(v) => v.account.id}
          cards={(v) => {
            const body = (
              <>
                <span className="sp-avatar">{initialsOfName(nameOf(v))}</span>
                <span className="sp-cards__body">
                  <span className="sp-cards__title">
                    {nameOf(v)}
                    {v.disabled && <span className="sp-badge sp-badge--no-show ms-2">Đã gỡ</span>}
                  </span>
                  <span className="sp-cards__meta">
                    {ROLE_LABEL[v.member.role]} ·{' '}
                    {v.takesBookings ? 'Có cột trên lịch' : 'Không có cột trên lịch'}
                  </span>
                </span>
              </>
            );
            return isOwner && !v.disabled ? (
              <Link href={appHref(`settings/staff/${v.account.id}`)} className="sp-cards__item">
                {body}
                <ChevronRight size={16} aria-hidden="true" className="text-(--ink-muted)" />
              </Link>
            ) : (
              <div className="sp-cards__item">{body}</div>
            );
          }}
          foot={
            <TableFoot
              summary={`Hiển thị ${start + 1}–${start + shown.length} trong ${rows.length} nhân viên`}
              page={page}
              pages={pages}
              hrefFor={(p) => hrefWith({ page: p === 1 ? null : String(p) })}
              size={size}
              sizes={PAGE_SIZES}
              onSize={(value) => update({ size: value === PAGE_SIZES[0] ? null : String(value) })}
            />
          }
          phoneFoot={
            <Pagination
              page={page}
              pages={pages}
              hrefFor={(p) => hrefWith({ page: p === 1 ? null : String(p) })}
            />
          }
        />
      )}

      <section aria-labelledby="staff-invites" className="flex flex-col gap-(--space-3)">
        <h2 id="staff-invites" className="m-0 text-[15px] leading-[22px] font-semibold">
          Lời mời đang chờ
        </h2>
        {waiting.length === 0 ? (
          <p className="sp-panel__note m-0">Không có lời mời nào đang chờ.</p>
        ) : (
          <div className="sp-table-card">
            <div
              className="sp-table-wrap"
              tabIndex={0}
              role="region"
              aria-label="Lời mời đang chờ, cuộn được"
            >
              <table className="sp-table table-fixed" style={{ minWidth: 760 }}>
                <colgroup>
                  <col style={{ width: '21%' }} />
                  <col style={{ width: '11%' }} />
                  <col style={{ width: '15%' }} />
                  <col style={{ width: '19%' }} />
                  <col style={{ width: '14%' }} />
                  <col style={{ width: '20%' }} />
                </colgroup>
                <thead>
                  <tr>
                    <th scope="col">Email</th>
                    <th scope="col">Vai trò</th>
                    <th scope="col">Chi nhánh</th>
                    <th scope="col">Gửi lúc</th>
                    <th scope="col">Trạng thái</th>
                    <th scope="col">
                      <span className="sr-only">Thao tác</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {waiting.map((invitation) => {
                    const expired = inviteState(invitation, now) === 'expired';
                    return (
                      <tr key={invitation.id}>
                        <td>{invitation.email}</td>
                        <td>{ROLE_LABEL[invitation.role]}</td>
                        <td>{branchName(invitation.branchId)}</td>
                        <td className="sp-num text-left!">
                          {formatDateTime(invitation.sentAt)}
                          <span className="sp-table__secondary">
                            {invitation.invitedBy.split(',')[0]}
                          </span>
                        </td>
                        <td>
                          {expired ? (
                            <span className="sp-badge sp-badge--no-show">Hết hạn</span>
                          ) : (
                            `Chờ nhận, còn ${inviteDaysLeft(invitation, now)} ngày`
                          )}
                        </td>
                        <td>
                          {me && invitableRoles(me.role).includes(invitation.role) && (
                            <span className="flex gap-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  const result = resend(me, invitation.id);
                                  if (result.invitation) {
                                    toast({
                                      text: expired
                                        ? `Đã mời lại ${result.invitation.email}.`
                                        : `Đã gửi lại lời mời cho ${result.invitation.email}; link cũ hết hiệu lực.`,
                                    });
                                  } else if (result.waitSeconds > 0) {
                                    toast({
                                      text: `Vừa gửi xong, thử lại sau ${result.waitSeconds} giây.`,
                                    });
                                  }
                                }}
                              >
                                {expired ? 'Mời lại' : 'Gửi lại'}
                              </Button>
                              {!expired && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setRevoking(invitation)}
                                >
                                  Thu hồi
                                </Button>
                              )}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
        <p className="sp-panel__note m-0">
          Quản lý chỉ mời được Lễ tân và Kỹ thuật viên; mời Quản lý thì cần chủ cơ sở. Link lời mời
          dùng một lần, hết hạn sau 7 ngày. Thư mời hiện ở{' '}
          <Link href="/mock/mailbox">hộp thư mẫu</Link>.
        </p>
      </section>

      {inviting && me && (
        <InviteDialog
          roles={invitableRoles(role)}
          scope={invitableBranches(me, branches)}
          initialEmail={inviting.email}
          memberEmails={memberEmails(accounts, members, workspace.id)}
          onClose={() => setInviting(null)}
          onSend={(input) => {
            const result = send(me, input);
            if (result.ok) {
              toast({ text: `Đã gửi lời mời tới ${result.invitation.email}.` });
              setInviting(null);
            }
            return result;
          }}
        />
      )}
      {revoking && me && (
        <ConfirmDialog
          open
          tone="danger"
          title={`Thu hồi lời mời của ${revoking.email}?`}
          body="Link trong email sẽ báo đã thu hồi. Muốn mời lại thì gửi lời mời mới."
          confirmLabel="Thu hồi"
          backLabel="Quay lại"
          onClose={() => setRevoking(null)}
          onConfirm={() => {
            revoke(me, revoking.id);
            toast({ text: `Đã thu hồi lời mời của ${revoking.email}.` });
            setRevoking(null);
          }}
        />
      )}
      {removing && (
        <ConfirmDialog
          open
          tone="danger"
          title={`Gỡ ${nameOf(removing)} khỏi ${fixture.tenant.name}?`}
          body={`${nameOf(removing)} không vào được cơ sở này nữa. Hồ sơ, kỹ năng và lịch sử giữ nguyên; mời lại cùng email để mở lại. Tài khoản Sapio của ${nameOf(removing)} không bị xóa.`}
          confirmLabel="Gỡ"
          backLabel="Quay lại"
          onClose={() => setRemoving(null)}
          onConfirm={() => {
            removeMember(removing);
            setRemoving(null);
          }}
        />
      )}
      {levelsOpen && (
        <StaffLevelsPanel
          levels={levels}
          everyone={staffOfActiveMembers(views)}
          services={services}
          goneAtLast={goneAtLevel(views, levels.length).length}
          onChange={(next, text) => {
            // BR-95.17: a level that goes takes the profiles of members put out to level 1.
            if (next.length < levels.length) {
              saveMany(goneAtLevel(views, levels.length).map((gone) => ({ ...gone, level: 1 })));
            }
            setLevels(next);
            toast({ text });
          }}
          onClose={() => setLevelsOpen(false)}
        />
      )}
    </>
  );
}

/** The box that sends one invitation: email, role, whether the person has a calendar column, branch (BR-95.30). */
function InviteDialog({
  roles,
  scope,
  initialEmail,
  memberEmails: existing,
  onClose,
  onSend,
}: {
  roles: InviteRole[];
  scope: { branches: { id: string; name: string }[]; all: boolean };
  initialEmail: string;
  memberEmails: string[];
  onClose: () => void;
  onSend: (input: {
    email: string;
    role: InviteRole;
    branchId: string | null;
    takesBookings: boolean;
    staffBranchId: string | null;
  }) => { ok: true } | { ok: false; field: 'email' | 'role' | 'form'; error: string };
}) {
  const [email, setEmail] = useState(initialEmail);
  const [role, setRole] = useState<InviteRole>(
    roles.includes('technician') ? 'technician' : roles[0]!,
  );
  const [chosen, setChosen] = useState(false);
  const [branchId, setBranchId] = useState<string>(scope.branches[0]?.id ?? '');
  const [staffBranchId, setStaffBranchId] = useState<string>(scope.branches[0]?.id ?? '');
  const [touched, setTouched] = useState(false);
  const [rejected, setRejected] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const error = inviteEmailError(email, existing);
  const takes = takesBookingsFor(role, chosen);
  const technician = role === 'technician';
  // A technician has one branch (BR-95.5); the others may have every branch when the inviter does.
  const allOffered = scope.all && !technician;
  const everyBranch = branchId === '' && allOffered;
  // Only Technician, Receptionist, Manager are offered, in the order the plan lists them.
  const order: InviteRole[] = ['technician', 'receptionist', 'manager'];

  function submit() {
    setTouched(true);
    if (error) {
      document.getElementById('iv-email')?.focus();
      return;
    }
    const result = onSend({
      email,
      role,
      branchId: everyBranch ? null : branchId || (scope.branches[0]?.id ?? null),
      takesBookings: takes,
      staffBranchId: takes && everyBranch ? staffBranchId : null,
    });
    if (!result.ok) {
      if (result.field === 'email') {
        setRejected(result.error);
        document.getElementById('iv-email')?.focus();
      } else {
        setFormError(result.error);
      }
    }
  }

  return (
    <ConfirmDialog
      open
      title="Mời nhân viên"
      confirmLabel="Gửi lời mời"
      backLabel="Hủy"
      onClose={onClose}
      onConfirm={submit}
    >
      <Field
        id="iv-email"
        label="Email"
        help="Người được mời nhận link qua email này; link dùng một lần, hết hạn sau 7 ngày."
        error={touched ? (error ?? rejected) : null}
      >
        <input
          id="iv-email"
          type="email"
          autoComplete="off"
          value={email}
          aria-invalid={touched && (error ?? rejected) ? true : undefined}
          aria-describedby="iv-email-help"
          onChange={(e) => {
            setEmail(e.target.value);
            setRejected(null);
          }}
        />
      </Field>
      <fieldset className="m-0 flex flex-col gap-(--space-2) border-0 p-0">
        <legend className="sp-field__label mb-1 p-0">Vai trò</legend>
        {order
          .filter((r) => roles.includes(r))
          .map((r) => (
            <label key={r} className="sp-check">
              <input
                type="radio"
                name="iv-role"
                value={r}
                checked={role === r}
                onChange={() => {
                  setRole(r);
                  if (r === 'technician' && branchId === '') {
                    setBranchId(scope.branches[0]?.id ?? '');
                  }
                }}
              />
              <span>
                {ROLE_LABEL[r]}
                <span className="sp-check__hint">{ROLE_HELP[r]}</span>
              </span>
            </label>
          ))}
      </fieldset>
      <label className="sp-check">
        <input
          type="checkbox"
          checked={takes}
          disabled={technician}
          onChange={(e) => setChosen(e.target.checked)}
        />
        <span>
          Nhận khách trên lịch
          <span className="sp-check__hint">
            Có cột riêng trên lịch. Kỹ thuật viên luôn có; quản lý, lễ tân chọn được.
          </span>
        </span>
      </label>
      <Field id="iv-branch" label="Chi nhánh">
        <select id="iv-branch" value={branchId} onChange={(e) => setBranchId(e.target.value)}>
          {scope.branches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
          {allOffered && <option value="">Tất cả chi nhánh</option>}
        </select>
      </Field>
      {takes && everyBranch && (
        <Field id="iv-column" label="Chi nhánh có cột lịch">
          <select
            id="iv-column"
            value={staffBranchId}
            onChange={(e) => setStaffBranchId(e.target.value)}
          >
            {scope.branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </Field>
      )}
      <p className="sp-panel__note m-0">
        Nhận xong, người mới có trong danh sách với hồ sơ trống; điền kỹ năng, cấp và ca ở trang hồ
        sơ trước khi nhận khách.
      </p>
      {formError && (
        <Notice tone="danger" role="alert" icon={<Info size={18} aria-hidden="true" />}>
          {formError}
        </Notice>
      )}
    </ConfirmDialog>
  );
}
