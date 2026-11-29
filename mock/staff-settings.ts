/*
 * Nhân sự (MH-47, MH-48) as pure functions: the levels, who is a member and what they look like in
 * the list, the checks of a profile, the people the invitation box offers, putting a member out and
 * the appointments still to come. Imports types and pure modules only.
 */
import type { Account, Member } from './fixtures/accounts.ts';
import type {
  Appointment,
  Branch,
  Resource,
  Service,
  Staff,
  StaffRoleId,
} from './fixtures/types.ts';
import { normalizePhone } from './format.ts';
import { MOCK_NOW } from './time.ts';

// Small helpers the pure modules of Cài đặt share; written here so this file loads in Node.
const cleanName = (name: string) => name.trim().replace(/\s+/g, ' ');
const nameKey = (name: string) => cleanName(name).toLowerCase();
const isActive = (item: { archivedAt?: string | undefined }) => !item.archivedAt;
const fold = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/đ/g, 'd')
    .toLowerCase();

/** BR-93.21, BR-95.21: another resource in use in the branch has the name. */
const resourceNameTaken = (
  resources: readonly Resource[],
  branchId: string,
  name: string,
  exceptId?: string,
) =>
  resources.some(
    (r) =>
      isActive(r) &&
      r.branchId === branchId &&
      r.id !== exceptId &&
      nameKey(r.name) === nameKey(name),
  );

/** BR-95.15: a tenant has up to five levels. */
export const LEVEL_LIMIT = 5;

export const PROFILE_LIMITS = {
  levelName: 40,
  displayName: 40,
  title: 40,
  specialty: 40,
  fullName: 80,
  employeeCode: 20,
} as const;

// ---- Levels (BR-95.15 to BR-95.17) ----

/** The text under the name box of a level, or `null`; `current` is the name being renamed. */
export function levelNameProblem(
  levels: readonly string[],
  name: string,
  current?: string,
): string | null {
  const clean = cleanName(name);
  if (!clean) return 'Nhập tên cấp.';
  if (clean.length > PROFILE_LIMITS.levelName) {
    return `Rút xuống còn ${PROFILE_LIMITS.levelName} ký tự. Đang có ${clean.length}.`;
  }
  return levels.some((l) => l !== current && nameKey(l) === nameKey(clean))
    ? 'Đã có cấp tên này.'
    : null;
}

/** BR-95.17: the profiles of members still at work; a member put out does not hold a level. */
export const staffOfActiveMembers = (views: readonly MemberView[]): Staff[] =>
  views.flatMap((v) => (!v.disabled && v.profile ? [v.profile] : []));

/** BR-95.17: the profiles of members put out that stand at the level; they go to level 1 when it goes. */
export const goneAtLevel = (views: readonly MemberView[], level: number): Staff[] =>
  views.flatMap((v) => (v.disabled && v.profile?.level === level ? [v.profile] : []));

/**
 * People and variants that still use a level: the level cannot go while there are any (BR-95.17).
 * `staff` are the profiles of members at work; variants of services out of use count, variants
 * already deleted are not in the data and go with the level.
 */
export function levelUse(
  everyone: readonly Staff[],
  services: readonly Service[],
  level: number,
): { people: number; variants: number } {
  return {
    people: everyone.filter((s) => s.level === level).length,
    variants: services
      .flatMap((s) => s.variants)
      .filter((v) => (v.levelSurcharges?.[level - 1] ?? 0n) > 0n).length,
  };
}

/** Why the last level cannot be deleted, or `null`. */
export function levelDeleteBlock(
  levels: readonly string[],
  use: { people: number; variants: number },
): string | null {
  if (levels.length <= 1) return 'Cần ít nhất một cấp.';
  const reasons = [
    use.people > 0 ? `Còn ${use.people} người ở cấp này.` : null,
    use.variants > 0 ? `Còn phụ thu của cấp này ở ${use.variants} biến thể.` : null,
  ].filter(Boolean);
  return reasons.length > 0 ? reasons.join(' ') : null;
}

// ---- Members and what the list shows (BR-95.39) ----

export interface MemberView {
  account: Account;
  member: Member;
  /** The profile of the person's column, also when they stopped taking bookings. */
  profile: Staff | undefined;
  /** BR-95.10: a column on the calendar that is in use, in a branch in use. */
  takesBookings: boolean;
  /** The branch of the column; `undefined` without one. */
  staffBranch: Branch | undefined;
  /** The branch the member may enter; `undefined` is every branch. */
  scopeBranch: Branch | undefined;
  /** BR-95.9: the scope or the column is a branch out of use. */
  scopeArchived: boolean;
  columnArchived: boolean;
  /** The column was switched off (BR-95.14). */
  stopped: boolean;
  disabled: boolean;
}

const ROLE_ORDER: StaffRoleId[] = ['owner', 'manager', 'receptionist', 'technician'];

/** Everybody of the tenant, owner first, then by role and name. */
export function memberViews(
  accounts: readonly Account[],
  members: readonly Member[],
  workspaceId: string,
  everyone: readonly Staff[],
  resources: readonly Resource[],
  branches: readonly Branch[],
): MemberView[] {
  return members
    .filter((m) => m.workspaceId === workspaceId)
    .flatMap((member) => {
      const account = accounts.find((a) => a.id === member.accountId);
      if (!account) return [];
      const profile = everyone.find((s) => s.resourceId === member.staffResourceId);
      const resource = resources.find((r) => r.id === member.staffResourceId);
      const staffBranch = branches.find((b) => b.id === resource?.branchId);
      const scopeBranch = branches.find((b) => b.id === member.branchId);
      const stopped = Boolean(profile?.archivedAt);
      const view: MemberView = {
        account,
        member,
        profile,
        takesBookings:
          profile !== undefined && !stopped && staffBranch !== undefined && isActive(staffBranch),
        staffBranch,
        scopeBranch,
        scopeArchived: scopeBranch !== undefined && !isActive(scopeBranch),
        columnArchived: staffBranch !== undefined && !isActive(staffBranch),
        stopped,
        disabled: member.disabledAt !== undefined,
      };
      return [view];
    })
    .sort(
      (a, b) =>
        ROLE_ORDER.indexOf(a.member.role) - ROLE_ORDER.indexOf(b.member.role) ||
        nameOf(a).localeCompare(nameOf(b), 'vi'),
    );
}

/** The display name when there is a profile, else the name of the account. */
export const nameOf = (view: Pick<MemberView, 'profile' | 'account'>) =>
  view.profile?.profile.displayName ?? view.account.fullName;

export type MemberStatus = 'active' | 'disabled' | 'all';

/** BR-95.3: what a manager sees: the members of their branch; a manager of every branch sees all. */
export const visibleTo = (viewer: Member | undefined, view: MemberView): boolean =>
  viewer === undefined ||
  viewer.role === 'owner' ||
  viewer.branchId === null ||
  view.member.branchId === viewer.branchId;

export function filterViews(
  views: readonly MemberView[],
  filter: { status: MemberStatus; q: string; online: boolean },
): MemberView[] {
  const q = fold(filter.q.trim());
  return views.filter(
    (v) =>
      (filter.status === 'all' || (filter.status === 'disabled') === v.disabled) &&
      (!filter.online || v.profile?.profile.bookableOnline === true) &&
      (q === '' ||
        fold(nameOf(v)).includes(q) ||
        fold(v.account.fullName).includes(q) ||
        fold(v.account.email).includes(q)),
  );
}

/** The branch a member is scoped to: its name, or "Tất cả chi nhánh". */
export const scopeText = (view: MemberView) =>
  view.member.branchId === null
    ? 'Tất cả chi nhánh'
    : (view.scopeBranch?.name ?? view.member.branchId);

// ---- The invitation box (BR-95.30) ----

/** The branches a person may invite into: all of them, or the one of a manager who has one. */
export function invitableBranches(
  inviter: Pick<Member, 'role' | 'branchId'>,
  branches: readonly Branch[],
): { branches: Branch[]; all: boolean } {
  const inUse = branches.filter(isActive);
  if (inviter.role === 'owner' || inviter.branchId === null) return { branches: inUse, all: true };
  return { branches: inUse.filter((b) => b.id === inviter.branchId), all: false };
}

// ---- A member's profile (BR-95.20, BR-95.21) ----

export interface ProfileDraft {
  displayName: string;
  title: string;
  specialty: string;
  bookableOnline: boolean;
  fullName: string;
  employeeCode: string;
  phone: string;
}

export type ProfileField =
  'displayName' | 'title' | 'specialty' | 'fullName' | 'employeeCode' | 'phone';

const tooLong = (max: number, text: string) =>
  text.trim().length > max
    ? `Rút xuống còn ${max} ký tự. Đang có ${text.trim().length}.`
    : undefined;

/** The text under each box of the profile that has a problem. `others` are the resources of the branch. */
export function profileProblems(
  draft: ProfileDraft,
  place: { branchId: string; resourceId: string },
  resources: readonly Resource[],
): Partial<Record<ProfileField, string>> {
  const problems: Partial<Record<ProfileField, string>> = {};
  if (!cleanName(draft.displayName)) {
    problems.displayName = 'Nhập tên hiển thị. Khách thấy tên này khi chọn.';
  } else if (cleanName(draft.displayName).length > PROFILE_LIMITS.displayName) {
    problems.displayName = tooLong(PROFILE_LIMITS.displayName, cleanName(draft.displayName))!;
  } else if (resourceNameTaken(resources, place.branchId, draft.displayName, place.resourceId)) {
    problems.displayName = 'Đã có người tên này ở chi nhánh này.';
  }
  const title = tooLong(PROFILE_LIMITS.title, draft.title);
  if (title) problems.title = title;
  const specialty = tooLong(PROFILE_LIMITS.specialty, draft.specialty);
  if (specialty) problems.specialty = specialty;
  if (!draft.fullName.trim()) problems.fullName = 'Nhập họ và tên đầy đủ.';
  else {
    const long = tooLong(PROFILE_LIMITS.fullName, draft.fullName);
    if (long) problems.fullName = long;
  }
  const code = tooLong(PROFILE_LIMITS.employeeCode, draft.employeeCode);
  if (code) problems.employeeCode = code;
  if (draft.phone.trim() && normalizePhone(draft.phone) === null) {
    problems.phone = 'Số điện thoại chưa đúng. Ví dụ: 0912 345 678.';
  }
  return problems;
}

/** BR-95.11: the name of a new column: the last word of the name, with " 2", " 3" when it is taken. */
export function freeColumnName(
  resources: readonly Resource[],
  branchId: string,
  wanted: string,
): string {
  const base = cleanName(wanted) || 'Nhân viên';
  let name = base;
  for (let n = 2; resourceNameTaken(resources, branchId, name); n++) name = `${base} ${n}`;
  return name;
}

/** E.164 of a phone box, or the empty string when the box is empty (BR-95.20). */
export const phoneOf = (text: string) => (text.trim() ? (normalizePhone(text) ?? '') : '');

// ---- Putting a member out (BR-95.7) ----

/** Confirmed appointments still to come that have the person (BR-95.7, BR-95.13, BR-95.14). */
export const upcomingOf = (appointments: readonly Appointment[], resourceId: string): number =>
  appointments.filter(
    (a) =>
      a.status === 'confirmed' &&
      a.startAt > MOCK_NOW &&
      a.items.some((i) => i.staffResourceId === resourceId),
  ).length;

/** The sentence of `STAFF_HAS_UPCOMING_APPOINTMENTS`. */
export const upcomingProblem = (count: number, name: string) =>
  `Còn ${count} lịch sắp tới của ${name}. Đổi người cho các lịch đó trước.`;

/** Marks the member out; the dates are the clock of the mock (BR-95.7). */
export const disableMember = (
  members: readonly Member[],
  workspaceId: string,
  accountId: string,
  now: string,
): Member[] =>
  members.map((m) =>
    m.workspaceId === workspaceId && m.accountId === accountId && m.role !== 'owner'
      ? { ...m, disabledAt: now }
      : m,
  );
