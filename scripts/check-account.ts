/*
 * Checks sign-in, password reset, invitations and the way into a tenant (mock/account.ts, BR-76
 * to BR-79) and the members of the sample data.
 * Run: pnpm check:account   (Node 24 runs TypeScript directly)
 */
import { readFileSync } from 'node:fs';
import {
  acceptInvitation,
  afterLogin,
  attemptLogin,
  blankStaffMember,
  branchLabel,
  declineInvitation,
  doorsOf as doorsWithLocks,
  doorEntry,
  entryHref,
  hasOwnCommission,
  inviteDaysLeft,
  inviteEmailError,
  inviteState,
  lockedStatuses,
  inviteView,
  invitableRoles,
  lockedUntil,
  memberEmails,
  memberForRole,
  memberRows,
  canCreateTrial,
  pendingInvitationsFor,
  requestReset,
  resendInvitation,
  resendWait,
  resetPassword,
  resetState,
  revokeInvitation,
  sendInvitation,
  type AccountState,
  type Door,
  type LoginOutcome,
  type LoginRecords,
  type ResetToken,
} from '../mock/account.ts';
import {
  accounts,
  invitations,
  members,
  PLATFORM_ADMIN_EMAIL,
  workspaces,
  SAMPLE_PASSWORD,
} from '../mock/fixtures/accounts.ts';
import { formatWait, inviteMail, resetMail } from '../mock/account-mail.ts';
import { canOpenPage, homeOf, pageTitle } from '../mock/permissions.ts';
import { tenantFixtures } from '../mock/fixtures/index.ts';
import {
  disableMember,
  filterViews,
  freeColumnName,
  goneAtLevel,
  staffOfActiveMembers,
  invitableBranches,
  levelDeleteBlock,
  levelNameProblem,
  levelUse,
  memberViews,
  phoneOf,
  profileProblems,
  upcomingOf,
  upcomingProblem,
  visibleTo,
} from '../mock/staff-settings.ts';
import type { Invitation } from '../mock/fixtures/accounts.ts';
import { addMinutes, localToUtc, MOCK_NOW } from '../mock/time.ts';

let failures = 0;
const report = (ok: boolean, name: string, detail = '') => {
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` :: ${detail}` : ''}`);
};
const show = (v: unknown) => JSON.stringify(v);

const LINH = 'linh.pham@email.vn';
const WRONG = 'sai mat khau roi';
const at = (minutes: number) => addMinutes(MOCK_NOW, minutes);

/** Wrong passwords in a row from `MOCK_NOW`; returns the last outcome and the records. */
function fail(email: string, times: number, start: LoginRecords = {}) {
  let records = start;
  let outcome: LoginOutcome = { kind: 'wrong', remaining: null };
  for (let i = 0; i < times; i++) {
    const result = attemptLogin(accounts, records, email, WRONG, MOCK_NOW);
    records = result.records;
    outcome = result.outcome;
  }
  return { outcome, records };
}

// ---- BR-76: sign-in ----

const sample = attemptLogin(accounts, {}, LINH, SAMPLE_PASSWORD, MOCK_NOW);
report(sample.outcome.kind === 'ok', 'BR-76: đúng email và mật khẩu thì vào được');
report(
  attemptLogin(accounts, {}, '  Linh.Pham@Email.vn ', SAMPLE_PASSWORD, MOCK_NOW).outcome.kind ===
    'ok',
  'BR-76: email không phân biệt hoa thường, bỏ khoảng trắng',
);

for (const [times, remaining] of [
  [1, null],
  [2, null],
  [3, 2],
  [4, 1],
] as const) {
  const { outcome } = fail(LINH, times);
  report(
    outcome.kind === 'wrong' && outcome.remaining === remaining,
    `BR-76: sai lần ${times} ${remaining === null ? 'chưa báo số lần còn lại' : `báo còn ${remaining} lần`}`,
    show(outcome),
  );
}

const fifth = fail(LINH, 5);
report(
  fifth.outcome.kind === 'locked' && fifth.outcome.until === at(15) && fifth.outcome.notify,
  'BR-76: sai lần 5 khóa 15 phút (tới 10:35) và gửi email báo chủ tài khoản',
  show(fifth.outcome),
);

const lockedRight = attemptLogin(accounts, fifth.records, LINH, SAMPLE_PASSWORD, at(14));
report(
  lockedRight.outcome.kind === 'locked' && lockedUntil(fifth.records, LINH, at(14)) === at(15),
  'BR-76: đang khóa thì mật khẩu đúng cũng không vào được',
  show(lockedRight.outcome),
);
const lapsed = attemptLogin(accounts, fifth.records, LINH, SAMPLE_PASSWORD, at(15));
report(
  lapsed.outcome.kind === 'ok' && lockedUntil(fifth.records, LINH, at(15)) === null,
  'BR-76: hết 15 phút thì đăng nhập lại được',
  show(lapsed.outcome),
);
const afterLapse = attemptLogin(accounts, fifth.records, LINH, WRONG, at(16));
report(
  afterLapse.outcome.kind === 'wrong' && afterLapse.outcome.remaining === null,
  'BR-76: hết khóa thì đếm lại từ đầu',
  show(afterLapse.outcome),
);

const twoThenRight = attemptLogin(accounts, fail(LINH, 2).records, LINH, SAMPLE_PASSWORD, MOCK_NOW);
const afterRight = attemptLogin(accounts, twoThenRight.records, LINH, WRONG, MOCK_NOW);
report(
  afterRight.outcome.kind === 'wrong' && afterRight.outcome.remaining === null,
  'BR-76: đăng nhập đúng thì xóa số lần sai',
  show(afterRight.outcome),
);

const ghost = 'khong.co@email.vn';
const ghostRuns = [1, 2, 3, 4, 5].map((n) => fail(ghost, n).outcome);
const realRuns = [1, 2, 3, 4, 5].map((n) => fail(LINH, n).outcome);
const strip = (o: (typeof ghostRuns)[number]) => (o.kind === 'locked' ? { kind: o.kind } : o);
report(
  show(ghostRuns.map(strip)) === show(realRuns.map(strip)),
  'BR-76: email không có tài khoản báo y hệt email có tài khoản, từng lần sai',
  show(ghostRuns.map(strip)),
);
const ghostLock = ghostRuns[4];
report(
  ghostLock?.kind === 'locked' && ghostLock.until === at(15) && !ghostLock.notify,
  'BR-76: email không có tài khoản cũng bị khóa 15 phút nhưng không gửi email',
  show(ghostLock),
);

// ---- BR-77: reset ----

const first = requestReset(accounts, [], {}, LINH, MOCK_NOW, 'dat-lai-1');
report(
  first.issued?.expiresAt === at(30) && first.waitSeconds === 60,
  'BR-77: link đặt lại có hạn 30 phút, gửi lại được sau 60 giây',
  show(first.issued),
);
const ghostAsk = requestReset(accounts, [], {}, ghost, MOCK_NOW, 'dat-lai-x');
report(
  ghostAsk.issued === null &&
    ghostAsk.waitSeconds === first.waitSeconds &&
    ghostAsk.tokens.length === 0,
  'BR-77: email không có tài khoản nhận cùng phản hồi, không tạo link',
  show(ghostAsk),
);
report(
  resendWait(first.lastSent, LINH, addMinutes(MOCK_NOW, 0.75)) === 15 &&
    resendWait(first.lastSent, LINH, at(1)) === 0,
  'BR-77: đợi 60 giây mới gửi lại (còn 15 giây ở giây thứ 45)',
);
const tooSoon = requestReset(accounts, first.tokens, first.lastSent, LINH, at(0.5), 'dat-lai-2');
report(
  tooSoon.issued === null && tooSoon.tokens.length === 1,
  'BR-77: hỏi lại trong 60 giây thì không có link mới',
);
const second = requestReset(accounts, first.tokens, first.lastSent, LINH, at(2), 'dat-lai-2');
report(
  resetState(second.tokens, 'dat-lai-1', at(3)) === 'replaced' &&
    resetState(second.tokens, 'dat-lai-2', at(3)) === 'ok',
  'BR-77: link mới làm link cũ hết hiệu lực',
);
report(
  resetState(first.tokens, 'dat-lai-1', at(29.99)) === 'ok' &&
    resetState(first.tokens, 'dat-lai-1', at(30)) === 'expired',
  'BR-77: link quá 30 phút thì hết hạn',
);
report(
  resetState(first.tokens, 'khong-co', MOCK_NOW) === 'unknown',
  'BR-77: link lạ báo không tìm thấy',
);

const locked = fail(LINH, 5).records;
const reset = resetPassword(
  accounts,
  first.tokens,
  locked,
  'dat-lai-1',
  'mot cau mat khau moi dai',
  at(5),
);
report(
  reset.ok &&
    lockedUntil(reset.records, LINH, at(5)) === null &&
    Object.keys(reset.records).length === 0,
  'BR-77: đặt lại mật khẩu thì mở khóa',
  show(reset.ok),
);
report(
  reset.ok &&
    attemptLogin(reset.accounts, reset.records, LINH, 'mot cau mat khau moi dai', at(5)).outcome
      .kind === 'ok' &&
    attemptLogin(reset.accounts, reset.records, LINH, SAMPLE_PASSWORD, at(5)).outcome.kind ===
      'wrong',
  'BR-77: mật khẩu mới dùng được, mật khẩu cũ thì không',
);
if (reset.ok) {
  const again = resetPassword(
    reset.accounts,
    reset.tokens,
    reset.records,
    'dat-lai-1',
    'mot cau mat khau khac nua',
    at(6),
  );
  report(!again.ok && again.state === 'used', 'BR-77: link chỉ dùng một lần', show(again));
}
const late = resetPassword(
  accounts,
  first.tokens,
  {},
  'dat-lai-1',
  'mot cau mat khau moi dai',
  at(31),
);
report(!late.ok && late.state === 'expired', 'BR-77: link hết hạn thì không đặt được mật khẩu');

// ---- BR-78: invitations ----

const sent = localToUtc('2026-11-07', '10:05');
const expiry = localToUtc('2026-11-14', '10:05');
const thao = invitations.find((i) => i.id === 'inv-thao')!;
report(
  Date.parse(thao.sentAt) === Date.parse(sent) && Date.parse(thao.expiresAt) === Date.parse(expiry),
  'BR-78: lời mời gửi 07/11 10:05 hết hạn 14/11 10:05',
  show([thao.sentAt, thao.expiresAt]),
);
report(
  inviteState(thao, addMinutes(expiry, -1)) === 'pending' &&
    inviteState(thao, expiry) === 'expired',
  'BR-78: hết hạn đúng 14/11 10:05, không cần job',
);
report(inviteDaysLeft(thao, MOCK_NOW) === 7, 'BR-78: ngày gửi còn 7 ngày');
report(
  invitableRoles('owner').join() === 'manager,receptionist,technician' &&
    invitableRoles('manager').join() === 'receptionist,technician' &&
    invitableRoles('receptionist').length === 0 &&
    invitableRoles('technician').length === 0,
  'BR-78: quản lý không mời được Quản lý; lễ tân, kỹ thuật viên không mời',
);

const mayMembers = memberEmails(accounts, members, 'may');
report(
  inviteEmailError('linh.pham@email.vn', mayMembers) !== null &&
    inviteEmailError(' Hung@TocMay.vn ', mayMembers) !== null &&
    inviteEmailError('thao.nguyen@email.vn', mayMembers) === null,
  'BR-78: không mời email đã là thành viên (không phân biệt hoa thường)',
);
report(
  inviteEmailError('', mayMembers) !== null &&
    inviteEmailError('khong-phai-email', mayMembers) !== null,
  'BR-78: email trống hoặc sai dạng bị chặn',
);

const managerSend = sendInvitation(
  invitations,
  mayMembers,
  {
    workspaceId: 'may',
    email: 'moi.quan.ly@email.vn',
    role: 'manager',
    branchId: 'may-q3',
    takesBookings: false,
    inviter: { accountId: 'acc-hung', label: 'Hùng, quản lý', role: 'manager' },
  },
  MOCK_NOW,
  'moi-x',
);
report(
  !managerSend.ok && managerSend.field === 'role',
  'BR-78: quản lý gửi lời mời Quản lý bị từ chối',
);
const techSend = sendInvitation(
  invitations,
  mayMembers,
  {
    workspaceId: 'may',
    email: 'Moi.KTV@email.vn',
    role: 'technician',
    branchId: 'may-q3',
    takesBookings: false,
    inviter: { accountId: 'acc-chinh', label: 'Chính Nguyễn, chủ cơ sở', role: 'owner' },
  },
  MOCK_NOW,
  'moi-ktv',
);
report(
  techSend.ok &&
    techSend.invitation.takesBookings &&
    techSend.invitation.email === 'moi.ktv@email.vn' &&
    techSend.invitation.expiresAt === addMinutes(MOCK_NOW, 7 * 1440),
  'BR-78: kỹ thuật viên luôn nhận khách trên lịch; hạn 7 ngày từ lúc gửi',
);
const frontDesk = sendInvitation(
  invitations,
  mayMembers,
  {
    workspaceId: 'may',
    email: 'le.tan.moi@email.vn',
    role: 'receptionist',
    branchId: null,
    takesBookings: false,
    inviter: { accountId: 'acc-chinh', label: 'Chính Nguyễn, chủ cơ sở', role: 'owner' },
  },
  MOCK_NOW,
  'moi-lt',
);
report(
  frontDesk.ok && !frontDesk.invitation.takesBookings,
  'BR-78: lễ tân chọn được, không chọn thì không có cột lịch',
);

const resent = resendInvitation(invitations, 'inv-thao', 'owner', at(60), 'moi-thao-2');
const stateOf = (token: string, list = resent.invitations) =>
  inviteView(list, accounts, token, null, at(61));
report(
  stateOf('moi-thao').kind === 'dead' &&
    (stateOf('moi-thao') as { reason?: string }).reason === 'unknown' &&
    stateOf('moi-thao-2').kind === 'new-account',
  'BR-78: gửi lại tạo link mới, link cũ hết hiệu lực',
);
report(
  resent.invitation?.expiresAt === addMinutes(at(60), 7 * 1440),
  'BR-78: gửi lại tính hạn 7 ngày từ lúc gửi lại',
);
const expiredKhoa = invitations.find((i) => i.id === 'inv-khoa')!;
report(inviteState(expiredKhoa, MOCK_NOW) === 'expired', 'BR-78: lời mời 29/10 đã hết hạn');
const reinvited = resendInvitation(invitations, 'inv-khoa', 'owner', MOCK_NOW, 'moi-khoa-2');
report(
  reinvited.invitation !== null && inviteState(reinvited.invitation, MOCK_NOW) === 'pending',
  'BR-78: mời lại lời mời hết hạn thì thành đang chờ',
);

const revoked = revokeInvitation(invitations, 'inv-thao', 'owner', at(5));
const revokedView = inviteView(revoked.invitations, accounts, 'moi-thao', null, at(6));
report(
  revokedView.kind === 'dead' && revokedView.reason === 'revoked',
  'BR-78: thu hồi thì link báo đã thu hồi',
);
report(
  revokeInvitation(revoked.invitations, 'inv-thao', 'owner', at(7)).invitation === null,
  'BR-78: lời mời đã thu hồi không thu hồi lần nữa',
);

const managerInvite = { ...thao, id: 'inv-qly', role: 'manager' as const, token: 'moi-qly' };
const withManager = [...invitations, managerInvite];
const byManagerResend = resendInvitation(withManager, 'inv-qly', 'manager', MOCK_NOW, 'moi-qly-2');
const byManagerRevoke = revokeInvitation(withManager, 'inv-qly', 'manager', MOCK_NOW);
report(
  byManagerResend.invitation === null &&
    byManagerRevoke.invitation === null &&
    byManagerResend.invitations.find((i) => i.id === 'inv-qly')?.token === 'moi-qly' &&
    byManagerRevoke.invitations.find((i) => i.id === 'inv-qly')?.status === 'pending',
  'BR-78: quản lý không gửi lại, không thu hồi lời mời vai Quản lý; lời mời giữ nguyên',
);
report(
  resendInvitation(withManager, 'inv-qly', 'owner', MOCK_NOW, 'moi-qly-2').invitation !== null &&
    revokeInvitation(withManager, 'inv-qly', 'owner', MOCK_NOW).invitation !== null &&
    resendInvitation(withManager, 'inv-thao', 'manager', MOCK_NOW, 'moi-thao-3').invitation !==
      null &&
    revokeInvitation(withManager, 'inv-thao', 'manager', MOCK_NOW).invitation !== null,
  'BR-78: chủ cơ sở xử lý được mọi lời mời; quản lý xử lý được lời mời Lễ tân và Kỹ thuật viên',
);
report(
  resendInvitation(withManager, 'inv-thao', 'receptionist', MOCK_NOW, 'x').invitation === null &&
    revokeInvitation(withManager, 'inv-thao', 'technician', MOCK_NOW).invitation === null,
  'BR-78: lễ tân và kỹ thuật viên không gửi lại, không thu hồi lời mời nào',
);

const sendTo = (email: string, list: typeof invitations, now = MOCK_NOW) =>
  sendInvitation(
    list,
    mayMembers,
    {
      workspaceId: 'may',
      email,
      role: 'receptionist',
      branchId: 'may-q3',
      takesBookings: false,
      inviter: { accountId: 'acc-chinh', label: 'Chính Nguyễn, chủ cơ sở', role: 'owner' },
    },
    now,
    'moi-moi',
  );
const dupPending = sendTo(' Thao.Nguyen@email.vn ', invitations);
report(
  !dupPending.ok &&
    dupPending.field === 'email' &&
    dupPending.error === 'Email này đang có lời mời chờ nhận. Dùng Gửi lại ở bảng bên dưới.',
  'BR-78: email đang có lời mời chờ nhận thì báo lỗi ở ô email, không tạo lời mời thứ hai',
  show(dupPending),
);
report(
  sendTo('khoa.do@email.vn', invitations).ok &&
    sendTo('thao.nguyen@email.vn', invitations, expiry).ok,
  'BR-78: lời mời đã hết hạn thì vẫn mời mới được (theo inviteState)',
);
report(
  sendTo('moi.hoan.toan@email.vn', invitations).ok &&
    sendTo(
      'thao.nguyen@email.vn',
      invitations.filter((i) => i.id !== 'inv-thao'),
    ).ok &&
    sendTo('thao.nguyen@email.vn', revoked.invitations).ok,
  'BR-78: email chưa có lời mời, hoặc lời mời đã thu hồi, thì mời được',
);
const otherTenant = sendInvitation(
  invitations,
  memberEmails(accounts, members, 'la-sen'),
  {
    workspaceId: 'la-sen',
    email: 'thao.nguyen@email.vn',
    role: 'receptionist',
    branchId: 'sen-q7',
    takesBookings: false,
    inviter: { accountId: 'acc-ha', label: 'Lê Thu Hà, chủ cơ sở', role: 'owner' },
  },
  MOCK_NOW,
  'moi-sen',
);
report(otherTenant.ok, 'BR-78: lời mời chờ nhận ở cơ sở khác không cản việc mời ở cơ sở này');

const view = (token: string, session: string | null = null) =>
  inviteView(invitations, accounts, token, session, MOCK_NOW);
report(view('moi-thao').kind === 'new-account', 'BR-78: email chưa có tài khoản thì tạo tài khoản');
report(view('moi-nam').kind === 'existing-account', 'BR-78: email đã có tài khoản thì đăng nhập');
const other = view('moi-nam', LINH);
report(
  other.kind === 'other-account' && other.sessionEmail === LINH,
  'BR-78: đang đăng nhập email khác phải đăng xuất trước',
);
report(
  view('moi-nam', 'Nam.Tran@email.vn').kind === 'existing-account',
  'BR-78: đúng email đang đăng nhập thì nhận luôn',
);
report(
  [
    ['moi-khoa-het-han', 'expired'],
    ['moi-ngoc-thu-hoi', 'revoked'],
    ['moi-linh-da-nhan', 'accepted'],
    ['khong-co', 'unknown'],
  ].every(([token, reason]) => {
    const v = view(token!);
    return v.kind === 'dead' && v.reason === reason;
  }),
  'BR-78: lời mời hết hạn, thu hồi, đã dùng, link lạ đều là trang trống',
);

const baseState: AccountState = {
  accounts: [...accounts],
  members: [...members],
  invitations: [...invitations],
};
const accepted = acceptInvitation(
  baseState,
  'moi-thao',
  { fullName: 'Nguyễn Phương Thảo', password: 'mot cau mat khau moi dai' },
  MOCK_NOW,
);
if (accepted.ok) {
  report(
    accepted.createdAccount &&
      accepted.account.email === 'thao.nguyen@email.vn' &&
      accepted.member.role === 'technician' &&
      accepted.member.staffResourceId === `may-staff-${accepted.account.id}`,
    'BR-78: nhận lời mời thì tạo tài khoản và thành viên có cột lịch',
    show(accepted.member),
  );
  const again = acceptInvitation(accepted.state, 'moi-thao', { fullName: '', password: '' }, at(1));
  report(!again.ok && again.reason === 'accepted', 'BR-78: link chỉ dùng một lần');
  const { staff, resource } = blankStaffMember({
    resourceId: accepted.member.staffResourceId!,
    tenantId: 'may',
    branchId: 'may-q3',
    staffTypeId: 'may-rt-stylist',
    account: accepted.account,
    role: accepted.member.role,
    now: MOCK_NOW,
  });
  report(
    staff.skillServiceIds.length === 0 &&
      staff.profile.displayName === 'Thảo' &&
      !staff.profile.bookableOnline &&
      resource.name === 'Thảo' &&
      staff.profile.joinedAt === '2026-11',
    'BR-78: người mới nhận khách có hồ sơ trống, chưa có kỹ năng (BR-03)',
    show(staff.profile),
  );
  report(
    memberRows(accepted.state.accounts, accepted.state.members, 'may').some(
      (r) => r.account.email === 'thao.nguyen@email.vn' && r.takesBookings,
    ),
    'BR-78: người mới có trong danh sách nhân viên',
  );
} else {
  report(false, 'BR-78: nhận lời mời của thao.nguyen', show(accepted));
}
const lateAccept = acceptInvitation(
  baseState,
  'moi-khoa-het-han',
  { fullName: 'A', password: 'x' },
  MOCK_NOW,
);
report(!lateAccept.ok && lateAccept.reason === 'expired', 'BR-78: lời mời hết hạn không nhận được');
const dup = acceptInvitation(
  {
    ...baseState,
    invitations: [{ ...thao, email: LINH, token: 'moi-trung' }, ...baseState.invitations],
  },
  'moi-trung',
  { fullName: '', password: '' },
  MOCK_NOW,
);
report(!dup.ok && dup.reason === 'member', 'BR-78: một tài khoản chỉ có một vai trò ở mỗi cơ sở');
const declined = declineInvitation(invitations, 'moi-linh-bong', MOCK_NOW);
const declinedView = inviteView(declined, accounts, 'moi-linh-bong', null, MOCK_NOW);
report(
  declinedView.kind === 'dead' && declinedView.reason === 'declined',
  'BR-78: từ chối thì link báo đã từ chối',
);
const waiting = pendingInvitationsFor(invitations, LINH, MOCK_NOW);
report(
  waiting.length === 1 && waiting[0]?.workspaceId === 'bong',
  'BR-79: trang chọn cơ sở chỉ liệt kê lời mời còn nhận được',
  show(waiting.map((w) => w.id)),
);

// ---- BR-79: where to go after signing in ----

const doorsOf = (email: string): Door[] => {
  const id = accounts.find((a) => a.email === email)!.id;
  return members
    .filter((m) => m.accountId === id)
    .map((m) => ({
      workspaceId: m.workspaceId,
      role: m.role,
      status: workspaces.find((w) => w.id === m.workspaceId)!.status,
    }));
};
const dest = (d: ReturnType<typeof afterLogin>) => show(d);
report(
  dest(afterLogin(doorsOf('mai@tocmay.vn'), null)) ===
    dest({ kind: 'enter', workspaceId: 'may', entry: 'open' }),
  'BR-79: thuộc một cơ sở thì vào thẳng',
);
report(
  dest(afterLogin(doorsOf(LINH), 'may')) === dest({ kind: 'choose' }),
  'BR-79: thuộc nhiều cơ sở thì qua trang chọn cơ sở',
);
report(
  dest(afterLogin(doorsOf(LINH), 'may', { resumeLast: true })) ===
    dest({ kind: 'enter', workspaceId: 'may', entry: 'open' }),
  'BR-79: sau đặt lại mật khẩu vào cơ sở dùng gần nhất',
);
report(
  dest(afterLogin(doorsOf(LINH), 'havy', { resumeLast: true })) === dest({ kind: 'choose' }),
  'BR-79: cơ sở dùng gần nhất đã tạm dừng thì qua trang chọn',
);
report(
  dest(afterLogin([{ workspaceId: 'havy', role: 'owner', status: 'expired' }], null)) ===
    dest({ kind: 'enter', workspaceId: 'havy', entry: 'plan' }),
  'BR-79: cơ sở hết gói, chủ cơ sở chỉ vào trang Gói Sapio',
);
report(
  dest(afterLogin(doorsOf('nam.tran@email.vn'), null)) === dest({ kind: 'choose' }),
  'BR-79: cơ sở hết gói, nhân viên không vào được: thấy "Tạm dừng" ở trang chọn',
);
report(
  doorEntry('owner', 'locked') === 'locked' &&
    doorEntry('technician', 'locked') === 'locked' &&
    dest(afterLogin([{ workspaceId: 'may', role: 'receptionist', status: 'locked' }], null)) ===
      dest({ kind: 'enter', workspaceId: 'may', entry: 'locked' }),
  'BR-79: cơ sở bị khóa thì ai vào cũng gặp trang khóa',
);

// ---- Dữ liệu mẫu ----

const linhId = accounts.find((a) => a.email === LINH)!.id;
report(
  members
    .filter((m) => m.accountId === linhId && m.role === 'receptionist')
    .map((m) => m.workspaceId)
    .sort()
    .join() === 'havy,la-sen,may',
  'BR-78: Linh là Lễ tân ở Tóc Mây, Lá Sen và Nail Hạ Vy',
);
report(
  members.filter((m) => m.accountId === linhId && m.staffResourceId !== undefined).length === 0,
  'BR-78: Linh không nhận khách trên lịch',
);
report(
  tenantFixtures.every((f) => f.actors.receptionist === 'Linh'),
  'Người thu tiền của lễ tân ở cả hai cơ sở là Linh',
);
const onePerTenant = members.every(
  (m, i) =>
    members.findIndex((n) => n.workspaceId === m.workspaceId && n.accountId === m.accountId) === i,
);
report(onePerTenant, 'BR-78: mỗi tài khoản một vai trò ở mỗi cơ sở');
report(
  new Set(accounts.map((a) => a.email)).size === accounts.length &&
    accounts.every((a) => a.email === a.email.toLowerCase() && a.password === SAMPLE_PASSWORD),
  'BR-76: email duy nhất, chữ thường; mọi tài khoản mẫu dùng chung một mật khẩu',
);
for (const f of tenantFixtures) {
  const ws = workspaces.find((w) => w.slug === f.tenant.slug)!;
  const bookable = members.filter((m) => m.workspaceId === ws.id && m.staffResourceId);
  report(
    f.staff.every((s) =>
      bookable.some((m) => m.staffResourceId === s.resourceId && m.role === s.role),
    ) && bookable.length === f.staff.length,
    `BR-78: ${f.tenant.name}: mỗi nhân viên trên lịch là một thành viên cùng vai trò`,
  );
  report(
    members.filter((m) => m.workspaceId === ws.id && m.role === 'owner').length === 1,
    `${f.tenant.name}: có đúng một chủ cơ sở`,
  );
}
const salonMembers = memberRows(accounts, members, 'may');
report(
  salonMembers.map((r) => r.account.fullName).join('|') ===
    'Chính Nguyễn|Lê Văn Hùng|Phạm Khánh Linh|Trần Thị Mai|Phạm Ngọc Lan' &&
    salonMembers.find((r) => r.member.role === 'receptionist')?.takesBookings === false &&
    salonMembers.find((r) => r.member.role === 'manager')?.takesBookings === true,
  'BR-78: danh sách nhân viên gồm cả Linh (không có cột lịch) và Hùng (có cột lịch)',
  show(salonMembers.map((r) => r.account.fullName)),
);
const hung = memberForRole(members, 'may', 'manager');
report(
  hung?.staffResourceId === 'may-hung' &&
    memberForRole(members, 'la-sen', 'manager')?.accountId === 'acc-khoa' &&
    memberForRole(members, 'may', 'receptionist')?.accountId === linhId &&
    memberForRole(members, 'may', 'technician', 'may-lan')?.staffResourceId === 'may-lan' &&
    memberForRole(members, 'may', 'technician')?.staffResourceId === 'may-mai',
  'Bộ chọn vai trò: Lễ tân là Linh, Quản lý là Hùng (Lá Sen là Khoa), Kỹ thuật viên theo người chọn',
);
report(
  hasOwnCommission(hung) &&
    !hasOwnCommission(memberForRole(members, 'may', 'receptionist')) &&
    !hasOwnCommission(memberForRole(members, 'may', 'owner')),
  'BR-44: Hoa hồng của tôi chỉ có với người có cột lịch (Hùng có, Linh và chủ cơ sở không)',
);

// ---- Thư và đường vào cơ sở ----

const mayWs = workspaces.find((w) => w.id === 'may')!;
const memberOf = (email: string, workspaceId: string) =>
  members.find(
    (m) =>
      m.workspaceId === workspaceId && m.accountId === accounts.find((a) => a.email === email)!.id,
  )!;
report(
  entryHref(mayWs, memberOf('chinh@tocmay.vn', 'may'), 'open') === '/mock/app/toc-may/calendar' &&
    entryHref(mayWs, memberOf(LINH, 'may'), 'open') ===
      '/mock/app/toc-may/calendar?role=receptionist' &&
    entryHref(mayWs, memberOf('mai@tocmay.vn', 'may'), 'open') ===
      '/mock/app/toc-may/my/schedule?role=technician&me=may-mai' &&
    entryHref(mayWs, memberOf('chinh@tocmay.vn', 'may'), 'plan') ===
      '/mock/app/toc-may/settings/plan' &&
    entryHref(mayWs, memberOf(LINH, 'may'), 'paused') === null,
  'BR-79: vào cơ sở theo vai trò; hết gói chủ cơ sở vào trang Gói Sapio',
);
const havy = workspaces.find((w) => w.id === 'havy')!;
report(
  entryHref(havy, memberOf(LINH, 'havy'), 'open') === null,
  'Cơ sở chỉ là dữ liệu của tài khoản không có trang để mở',
);
const mail = resetMail(
  accounts.find((a) => a.email === LINH)!,
  'dat-lai-1',
  at(30),
  MOCK_NOW,
  1,
);
report(
  mail.action?.href === '/mock/reset-password?token=dat-lai-1' &&
    mail.rows[0]?.[1] === '10:50, 07/11/2026',
  'BR-77: thư đặt lại có link bấm được và giờ hết hạn',
  show(mail.rows),
);
const invite = inviteMail({
  invitation: thao,
  workspaceName: 'Salon Tóc Mây',
  roleLabel: 'Kỹ thuật viên',
  branchLabel: branchLabel(thao.branchId),
  now: MOCK_NOW,
  seq: 1,
});
report(
  invite.action?.href === '/mock/invite/moi-thao' &&
    invite.rows.some(([k, v]) => k === 'Hết hạn' && v === '10:05, 14/11/2026') &&
    branchLabel(null) === 'Tất cả chi nhánh' &&
    branchLabel('may-q3') !== 'may-q3',
  'BR-78: thư mời có link nhận và hạn 10:05, 14/11/2026',
  show(invite.rows),
);
report(
  formatWait(900) === '15:00' && formatWait(45) === '0:45',
  'BR-76, BR-77: đếm ngược hiện phút:giây',
);

// ---- BR-79: pages by role, locks ----

const roles = ['owner', 'manager', 'receptionist', 'technician'] as const;
const opens = (role: (typeof roles)[number], path: string) =>
  canOpenPage(role, path.split('/').filter(Boolean));
report(
  roles.every((r) => opens(r, '') === (r === 'owner' || r === 'manager')) &&
    !opens('receptionist', 'reports') &&
    opens('manager', 'reports') &&
    opens('owner', 'reports'),
  'BR-79: Tổng quan và Báo cáo chỉ chủ cơ sở và quản lý; lễ tân mở Báo cáo thì ngoài quyền',
);
report(
  !opens('manager', 'commission') &&
    !opens('manager', 'commission/periods/2026-10') &&
    opens('owner', 'commission/periods/2026-10') &&
    !opens('technician', 'commission'),
  'BR-44: quy tắc và các kỳ hoa hồng chỉ chủ cơ sở',
);
report(
  opens('manager', 'my/commission') &&
    !opens('manager', 'my/schedule') &&
    opens('technician', 'my/schedule') &&
    opens('technician', 'my/commission') &&
    !opens('receptionist', 'my/commission'),
  'BR-44: Hoa hồng của tôi mở cho kỹ thuật viên và quản lý, không cho lễ tân',
);
report(
  opens('manager', 'settings/staff') &&
    !opens('manager', 'settings') &&
    !opens('manager', 'settings/staff/may-mai') &&
    !opens('manager', 'settings/policies') &&
    !opens('receptionist', 'settings/staff') &&
    opens('owner', 'settings/policies') &&
    !opens('manager', 'audit-log'),
  'BR-78: quản lý chỉ mở được Nhân sự trong Cài đặt; chủ cơ sở mở hết',
);
report(
  ['today', 'calendar', 'customers', 'invoices', 'refunds'].every((p) =>
    opens('receptionist', p),
  ) &&
    !opens('receptionist', 'shifts') &&
    !opens('receptionist', 'time-off') &&
    !opens('technician', 'calendar') &&
    opens('receptionist', 'cho-chua-lam'),
  'BR-79: lễ tân mở các trang quầy; trang chưa dựng ai cũng thấy trang giữ chỗ',
);
report(
  pageTitle(['reports']) === 'Báo cáo' &&
    pageTitle(['my', 'schedule']) === 'trang này' &&
    homeOf('technician').path === 'my/schedule' &&
    homeOf('receptionist').label === 'Hôm nay',
  'BR-79: trang 403 gọi tên trang và dẫn về trang đầu của vai trò',
);
const lockedMay = lockedStatuses({ may: { at: MOCK_NOW, reason: 'x' } });
report(
  dest(
    afterLogin(
      doorsWithLocks(
        accounts.find((a) => a.email === 'mai@tocmay.vn')!.id,
        members,
        workspaces,
        lockedMay,
      ),
      null,
    ),
  ) === dest({ kind: 'enter', workspaceId: 'may', entry: 'locked' }) &&
    doorsWithLocks(accounts.find((a) => a.email === LINH)!.id, members, workspaces, lockedMay).find(
      (d) => d.workspaceId === 'la-sen',
    )?.status === 'active',
  'BR-75: khóa một cơ sở thì chỉ cơ sở đó dừng; cơ sở khác của tài khoản vẫn mở',
);

// ---- T-18: two doors, one for staff and one for the platform administrators ----
const adminIn = attemptLogin(
  accounts,
  {},
  PLATFORM_ADMIN_EMAIL,
  SAMPLE_PASSWORD,
  MOCK_NOW,
  'admin',
);
report(adminIn.outcome.kind === 'ok', 'T-18: quản trị nền tảng đăng nhập được ở cửa quản trị');
const adminAtStaff = attemptLogin(accounts, {}, PLATFORM_ADMIN_EMAIL, SAMPLE_PASSWORD, MOCK_NOW);
report(
  adminAtStaff.outcome.kind === 'wrong',
  'T-18: quản trị nền tảng ở cửa nhân sự bị từ chối, dù mật khẩu đúng',
  show(adminAtStaff.outcome),
);
const staffAtAdmin = attemptLogin(accounts, {}, LINH, SAMPLE_PASSWORD, MOCK_NOW, 'admin');
report(
  staffAtAdmin.outcome.kind === 'wrong',
  'T-18: tài khoản nhân sự ở cửa quản trị bị từ chối, dù mật khẩu đúng',
  show(staffAtAdmin.outcome),
);
let wrongDoor: LoginRecords = {};
let wrongDoorOutcome: LoginOutcome = { kind: 'wrong', remaining: null };
for (let i = 0; i < 5; i++) {
  const result = attemptLogin(accounts, wrongDoor, PLATFORM_ADMIN_EMAIL, SAMPLE_PASSWORD, MOCK_NOW);
  wrongDoor = result.records;
  wrongDoorOutcome = result.outcome;
}
report(
  wrongDoorOutcome.kind === 'locked' &&
    wrongDoorOutcome.until === at(15) &&
    lockedUntil(wrongDoor, PLATFORM_ADMIN_EMAIL, at(14)) !== null,
  'BR-76: đăng nhập sai cửa được đếm, lần 5 khóa email 15 phút',
  show(wrongDoorOutcome),
);
const adminReset = requestReset(accounts, [], {}, PLATFORM_ADMIN_EMAIL, MOCK_NOW, 'dat-lai-1');
report(
  adminReset.issued === null && adminReset.tokens.length === 0,
  'T-18: quản trị nền tảng không tự đặt lại mật khẩu, không cấp link',
);

// ---- MH-06 item 11: the link to sign up shows only while the account has no trial tenant ----
report(
  canCreateTrial(linhId, members) &&
    !canCreateTrial(accounts.find((a) => a.email === 'chinh@tocmay.vn')!.id, members) &&
    !canCreateTrial(accounts.find((a) => a.email === 'ha.le@lasen.vn')!.id, members),
  'BR-74.19: Linh chưa tạo cơ sở dùng thử nên còn nút đăng ký; chủ Tóc Mây và chủ Lá Sen thì không',
);

// ---- D-16: sign-up has four steps ----
const stepsSource = readFileSync(new URL('../mock/signup.ts', import.meta.url), 'utf8');
const stepsList = /export const STEPS = \[([^\]]*)\]/.exec(stepsSource)?.[1] ?? '';
report(
  stepsList.replace(/[\s']/g, '') === 'account,verify,business,done',
  'D-16: đăng ký có bốn bước: tài khoản, mã, cơ sở, xong',
  stepsList,
);

// ---- BR-95: staff, levels, invitations in detail ----
{
  const may = tenantFixtures.find((f) => f.tenant.id === 'may')!;
  const mayBranches = may.branches;

  // BR-95.32: one minute between two sendings; twenty new invitations a day; fifty waiting.
  const inviter = {
    accountId: 'acc-chinh',
    label: 'Chính Nguyễn, chủ cơ sở',
    role: 'owner' as const,
  };
  const input = (email: string) => ({
    workspaceId: 'may',
    email,
    role: 'receptionist' as const,
    branchId: 'may-q3',
    takesBookings: false,
    inviter,
  });
  const justSent = sendInvitation(invitations, [], input('moi.gui@email.vn'), MOCK_NOW, 'tg');
  const sentList = justSent.ok ? justSent.invitations : invitations;
  const sentId = justSent.ok ? justSent.invitation.id : '';
  const tooSoon = resendInvitation(sentList, sentId, 'owner', at(0), 'x');
  report(
    tooSoon.invitation === null && tooSoon.waitSeconds > 0,
    'BR-95.32: gửi lại trong vòng 60 giây bị chặn, báo số giây còn phải chờ',
    show(tooSoon.waitSeconds),
  );
  const lateResend = resendInvitation(sentList, sentId, 'owner', at(2), 'y');
  report(lateResend.invitation?.token === 'y', 'BR-95.32: sau 60 giây gửi lại được');
  let flood: Invitation[] = [...invitations];
  let lastError = '';
  for (let i = 0; i < 25; i++) {
    const sent = sendInvitation(flood, [], input(`khach${i}@email.vn`), MOCK_NOW, `t${i}`);
    if (sent.ok) flood = sent.invitations;
    else lastError = sent.error;
  }
  report(
    flood.filter((i) => i.workspaceId === 'may' && i.createdAt.startsWith('2026-11-07')).length <=
      20 && lastError.includes('20'),
    'BR-95.32: một cơ sở gửi tối đa 20 lời mời mới mỗi ngày',
    lastError,
  );

  // BR-95.31: an invitation that ran out is closed when a new one goes to the same email.
  const reinvite = sendInvitation(
    invitations,
    [],
    input('khoa.do@email.vn'),
    MOCK_NOW,
    'moi-khoa-2',
  );
  report(
    reinvite.ok &&
      reinvite.invitations.find((i) => i.id === 'inv-khoa')?.status === 'expired' &&
      reinvite.invitation.staffBranchId === null,
    'BR-95.31: mời lại email có lời mời hết hạn thì lời mời cũ đóng lại',
  );
  const techInvite = sendInvitation(
    invitations,
    [],
    { ...input('moi@email.vn'), role: 'technician' },
    MOCK_NOW,
    'moi-kt',
  );
  report(
    techInvite.ok &&
      techInvite.invitation.takesBookings &&
      techInvite.invitation.staffBranchId === 'may-q3',
    'BR-95.12: kỹ thuật viên luôn nhận khách, cột lịch ở chi nhánh của phạm vi',
  );
  const allBranches = sendInvitation(
    invitations,
    [],
    {
      ...input('quan@email.vn'),
      role: 'manager',
      branchId: null,
      takesBookings: true,
      staffBranchId: 'may-q3',
    },
    MOCK_NOW,
    'moi-ql',
  );
  report(
    allBranches.ok &&
      allBranches.invitation.branchId === null &&
      allBranches.invitation.staffBranchId === 'may-q3',
    'BR-95.12: phạm vi tất cả chi nhánh kèm chi nhánh có cột lịch',
  );

  // BR-95.7, BR-95.8: put out, then taken back by a new invitation.
  const out = disableMember(members, 'may', 'acc-linh', MOCK_NOW);
  report(
    out.find((m) => m.accountId === 'acc-linh' && m.workspaceId === 'may')?.disabledAt ===
      MOCK_NOW &&
      !doorsWithLocks('acc-linh', out, workspaces).some((d) => d.workspaceId === 'may') &&
      !memberEmails(accounts, out, 'may').includes(LINH) &&
      memberForRole(out, 'may', 'receptionist') === undefined,
    'BR-95.7: thành viên đã gỡ không còn cơ sở ở Chọn cơ sở, không còn là nhân viên, không được chọn theo vai',
  );
  report(
    disableMember(members, 'may', 'acc-chinh', MOCK_NOW).every((m) => !m.disabledAt),
    'BR-95.4: chủ cơ sở không bị gỡ',
  );
  const comeBack = acceptInvitation(
    {
      accounts: [...accounts],
      members: out,
      invitations: [
        ...invitations,
        {
          ...invitations.find((i) => i.id === 'inv-thao')!,
          id: 'inv-linh-lai',
          email: LINH,
          role: 'manager',
          takesBookings: false,
          staffBranchId: null,
          token: 'moi-linh-lai',
        },
      ],
    },
    'moi-linh-lai',
    { fullName: '', password: '' },
    MOCK_NOW,
  );
  report(
    comeBack.ok &&
      comeBack.reopened &&
      comeBack.state.members.filter((m) => m.workspaceId === 'may' && m.accountId === 'acc-linh')
        .length === 1 &&
      comeBack.member.role === 'manager' &&
      comeBack.member.disabledAt === undefined,
    'BR-95.8: mời lại người đã gỡ mở lại dòng cũ với vai trò mới, không có dòng thứ hai',
    show(comeBack.ok ? comeBack.member : comeBack),
  );

  // BR-95.3: what a manager sees.
  const mayViews = memberViews(accounts, members, 'may', may.staff, may.resources, mayBranches);
  const hungMember = memberForRole(members, 'may', 'manager')!;
  report(
    mayViews.filter((v) => visibleTo(hungMember, v)).every((v) => v.member.branchId === 'may-q3') &&
      mayViews.filter((v) => visibleTo(memberForRole(members, 'may', 'owner'), v)).length ===
        mayViews.length,
    'BR-95.3: quản lý một chi nhánh chỉ thấy thành viên của chi nhánh đó; chủ cơ sở thấy tất cả',
  );
  report(
    mayViews[0]?.member.role === 'owner' &&
      mayViews.find((v) => v.account.id === 'acc-mai')?.takesBookings === true &&
      mayViews.find((v) => v.account.id === 'acc-linh')?.takesBookings === false,
    'BR-95.10: danh sách xếp chủ cơ sở đầu; người có cột lịch đang dùng là "Có"',
  );
  const stoppedHung = memberViews(
    accounts,
    members,
    'may',
    may.staff.map((s) => (s.resourceId === 'may-hung' ? { ...s, archivedAt: MOCK_NOW } : s)),
    may.resources,
    mayBranches,
  ).find((v) => v.account.id === 'acc-hung')!;
  report(
    stoppedHung.stopped && !stoppedHung.takesBookings && stoppedHung.profile !== undefined,
    'BR-95.14: ngừng nhận khách giữ hồ sơ nhưng không còn cột lịch',
  );
  report(
    filterViews(mayViews, { status: 'all', q: 'HÙNG', online: false }).length === 1 &&
      filterViews(mayViews, { status: 'disabled', q: '', online: false }).length === 0,
    'BR-95.39: tìm không phân biệt hoa thường và dấu; lọc đã gỡ',
  );
  const archivedQ3 = mayBranches.map((b) =>
    b.id === 'may-q3' ? { ...b, archivedAt: MOCK_NOW } : b,
  );
  const maiArchived = memberViews(
    accounts,
    members,
    'may',
    may.staff,
    may.resources,
    archivedQ3,
  ).find((v) => v.account.id === 'acc-mai')!;
  report(
    maiArchived.scopeArchived && maiArchived.columnArchived && !maiArchived.takesBookings,
    'BR-95.9: chi nhánh ngừng dùng thì phạm vi có cờ, cột lịch ở đó không nhận khách',
  );
  report(
    invitableBranches({ role: 'manager', branchId: 'may-q3' }, mayBranches).all === false &&
      invitableBranches({ role: 'manager', branchId: null }, mayBranches).all === true,
    'BR-95.3: quản lý một chi nhánh chỉ mời vào chi nhánh đó, không có "tất cả"',
  );

  // BR-95.15 to BR-95.17: levels.
  const levelNames = ['Cấp 1', 'Thợ chính'];
  report(
    levelNameProblem(levelNames, ' thợ  CHÍNH ') !== null &&
      levelNameProblem(levelNames, 'Thợ cả') === null &&
      levelNameProblem(levelNames, 'Thợ chính', 'Thợ chính') === null &&
      levelNameProblem(levelNames, '') !== null,
    'BR-95.15, BR-95.16: tên cấp không trùng cấp khác (không phân biệt hoa thường), đổi hoa thường của chính nó thì được',
  );
  const useOf = levelUse(may.staff, may.services, 3);
  report(
    levelUse(may.staff, may.services, 2).people === 2 &&
      useOf.variants === 2 &&
      levelDeleteBlock(['Thợ', 'Thợ chính', 'Thợ cả'], useOf) !== null &&
      levelDeleteBlock(['Thợ', 'Thợ chính', 'Thợ cả'], { people: 0, variants: 0 }) === null &&
      levelDeleteBlock(['Cấp 1'], { people: 0, variants: 0 }) !== null,
    'BR-95.17: không xóa cấp còn người hoặc phụ thu; cấp duy nhất không xóa',
    show(useOf),
  );

  // BR-95.17: a member put out does not hold a level; the profile goes to level 1 with it.
  const maiOut = memberViews(
    accounts,
    disableMember(members, 'may', 'acc-mai', MOCK_NOW),
    'may',
    may.staff,
    may.resources,
    mayBranches,
  );
  report(
    levelUse(staffOfActiveMembers(maiOut), may.services, 2).people === 1 &&
      goneAtLevel(maiOut, 2)
        .map((p) => p.resourceId)
        .join() === 'may-mai' &&
      goneAtLevel(maiOut, 1).length === 0,
    'BR-95.17: cấp không đếm hồ sơ của thành viên đã gỡ; hồ sơ đó về cấp 1 khi cấp bị xóa',
  );

  // BR-95.11, BR-95.20, BR-95.21: the profile.
  const lan2 = freeColumnName(may.resources, 'may-q3', 'Lan');
  report(
    lan2 === 'Lan 2' && freeColumnName(may.resources, 'may-q3', 'Thu') === 'Thu',
    'BR-95.11: tên cột trùng thì thêm số',
  );
  const draftOk = {
    displayName: 'Mai Anh',
    title: '',
    specialty: '',
    bookableOnline: false,
    fullName: 'Trần Mai Anh',
    employeeCode: '',
    phone: '',
  };
  const maiRes = 'may-mai';
  report(
    Object.keys(profileProblems(draftOk, { branchId: 'may-q3', resourceId: maiRes }, may.resources))
      .length === 0 &&
      profileProblems(
        { ...draftOk, displayName: ' lan ' },
        { branchId: 'may-q3', resourceId: maiRes },
        may.resources,
      ).displayName !== undefined &&
      profileProblems(
        { ...draftOk, displayName: 'x'.repeat(41), phone: '123', fullName: '' },
        { branchId: 'may-q3', resourceId: maiRes },
        may.resources,
      ).phone !== undefined &&
      phoneOf('0912 345 678') === '+84912345678' &&
      phoneOf('') === '',
    'BR-95.20, BR-95.21: tên hiển thị không trùng người khác cùng chi nhánh, họ tên bắt buộc, số điện thoại tùy chọn nhưng đúng khuôn',
  );
  report(
    upcomingOf(may.appointments, 'may-lan') + upcomingOf(may.appointments, 'may-mai') > 0 &&
      upcomingProblem(3, 'Lan') === 'Còn 3 lịch sắp tới của Lan. Đổi người cho các lịch đó trước.',
    'BR-95.7, BR-95.14: đếm lịch sắp tới của người trong dữ liệu mẫu để chặn gỡ, đổi chi nhánh',
  );
}

console.log(failures === 0 ? '\nTất cả đạt.' : `\n${failures} lỗi.`);
process.exit(failures === 0 ? 0 : 1);
