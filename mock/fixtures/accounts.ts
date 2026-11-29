/*
 * Accounts, who works where, and the invitations in flight (BR-76 to BR-79). One account has one
 * role in each tenant it belongs to; a member who takes bookings has a calendar column, whose
 * resource id is `staffResourceId`.
 */
import type { StaffRoleId } from './types.ts';

/**
 * Every sample account, of every role, signs in with this one short password so the mock is quick
 * to try. It is shorter than BR-73 allows on purpose: only sign-up and reset check the length.
 */
export const SAMPLE_PASSWORD = '123456';

/** The account of the platform administration: it belongs to no tenant. */
export const PLATFORM_ADMIN_EMAIL = 'quantri@sapio.vn';

export interface Account {
  id: string;
  /** Lower case; the address is unique (BR-76). */
  email: string;
  fullName: string;
  password: string;
  /** Works for the platform, not for a tenant: signs in to the administration, no tenant to pick. */
  platformAdmin?: boolean;
}

/** A tenant as the account pages list it. Tenants without a fixture have no screens behind them. */
export interface Workspace {
  id: string;
  slug: string;
  name: string;
  monogram: string;
  /** Which accent of the Sapio design system the mark wears. */
  tone: 'may' | 'la-sen';
  /** `false`: only data of the account, there is no app behind it. */
  built: boolean;
  /** Where the plan stands; a locked tenant is the platform's doing (BR-75). */
  status: 'active' | 'expired' | 'locked';
}

export interface Member {
  workspaceId: string;
  accountId: string;
  role: StaffRoleId;
  /** `null`: every branch. */
  branchId: string | null;
  /** A member with a calendar column; the resource is a person of the tenant. */
  staffResourceId?: string;
  /** ISO 8601, UTC. Put out of the tenant; the row stays so an invitation can open it again (BR-95.7). */
  disabledAt?: string;
}

export type InviteRole = Exclude<StaffRoleId, 'owner'>;

/** `expired` is stored only when a newer invitation to the same email replaced one that ran out (BR-95.31). */
export type InvitationStatus = 'pending' | 'accepted' | 'declined' | 'revoked' | 'expired';

export interface Invitation {
  id: string;
  workspaceId: string;
  /** Lower case; the link belongs to this address (BR-78). */
  email: string;
  role: InviteRole;
  /** `null`: every branch. */
  branchId: string | null;
  takesBookings: boolean;
  /** Where the calendar column stands; `null` without a column (BR-95.12). */
  staffBranchId: string | null;
  /** The part of the link that names the invitation; sending again makes a new one. */
  token: string;
  /** Name and role of who invited, e.g. `Chính Nguyễn, chủ cơ sở`. */
  invitedBy: string;
  invitedByAccountId: string;
  /** ISO 8601, UTC: the first time it was sent; sending again does not move it. */
  createdAt: string;
  /** ISO 8601, UTC: the last time it was sent. */
  sentAt: string;
  /** ISO 8601, UTC: seven days after `sentAt`; there is no job that flips it (BR-78). */
  expiresAt: string;
  status: InvitationStatus;
  /** ISO 8601, UTC. */
  decidedAt?: string;
}

export const workspaces: Workspace[] = [
  {
    id: 'may',
    slug: 'toc-may',
    name: 'Salon Tóc Mây',
    monogram: 'M',
    tone: 'may',
    built: true,
    status: 'active',
  },
  {
    id: 'la-sen',
    slug: 'la-sen',
    name: 'Spa Lá Sen',
    monogram: 'L',
    tone: 'la-sen',
    built: true,
    status: 'active',
  },
  {
    id: 'havy',
    slug: 'nail-ha-vy',
    name: 'Nail Hạ Vy',
    monogram: 'H',
    tone: 'may',
    built: false,
    status: 'expired',
  },
  {
    id: 'bong',
    slug: 'tiem-goi-bong',
    name: 'Tiệm gội Bống',
    monogram: 'B',
    tone: 'la-sen',
    built: false,
    status: 'active',
  },
];

export const accounts: Account[] = [
  {
    id: 'acc-chinh',
    email: 'chinh@tocmay.vn',
    fullName: 'Chính Nguyễn',
    password: SAMPLE_PASSWORD,
  },
  {
    id: 'acc-quantri',
    email: PLATFORM_ADMIN_EMAIL,
    fullName: 'Quản trị Sapio',
    password: SAMPLE_PASSWORD,
    platformAdmin: true,
  },
  { id: 'acc-mai', email: 'mai@tocmay.vn', fullName: 'Trần Thị Mai', password: SAMPLE_PASSWORD },
  { id: 'acc-lan', email: 'lan@tocmay.vn', fullName: 'Phạm Ngọc Lan', password: SAMPLE_PASSWORD },
  { id: 'acc-hung', email: 'hung@tocmay.vn', fullName: 'Lê Văn Hùng', password: SAMPLE_PASSWORD },
  {
    id: 'acc-linh',
    email: 'linh.pham@email.vn',
    fullName: 'Phạm Khánh Linh',
    password: SAMPLE_PASSWORD,
  },
  { id: 'acc-ha', email: 'ha.le@lasen.vn', fullName: 'Lê Thu Hà', password: SAMPLE_PASSWORD },
  {
    id: 'acc-khoa',
    email: 'khoa@lasen.vn',
    fullName: 'Nguyễn Đăng Khoa',
    password: SAMPLE_PASSWORD,
  },
  {
    id: 'acc-thao',
    email: 'thao@lasen.vn',
    fullName: 'Phạm Thanh Thảo',
    password: SAMPLE_PASSWORD,
  },
  {
    id: 'acc-ngan',
    email: 'ngan@lasen.vn',
    fullName: 'Đặng Bảo Ngân',
    password: SAMPLE_PASSWORD,
  },
  {
    id: 'acc-nam',
    email: 'nam.tran@email.vn',
    fullName: 'Trần Quốc Nam',
    password: SAMPLE_PASSWORD,
  },
];

export const members: Member[] = [
  { workspaceId: 'may', accountId: 'acc-chinh', role: 'owner', branchId: null },
  {
    workspaceId: 'may',
    accountId: 'acc-mai',
    role: 'technician',
    branchId: 'may-q3',
    staffResourceId: 'may-mai',
  },
  {
    workspaceId: 'may',
    accountId: 'acc-lan',
    role: 'technician',
    branchId: 'may-q3',
    staffResourceId: 'may-lan',
  },
  {
    workspaceId: 'may',
    accountId: 'acc-hung',
    role: 'manager',
    branchId: 'may-q3',
    staffResourceId: 'may-hung',
  },
  { workspaceId: 'may', accountId: 'acc-linh', role: 'receptionist', branchId: 'may-q3' },
  { workspaceId: 'la-sen', accountId: 'acc-ha', role: 'owner', branchId: null },
  { workspaceId: 'la-sen', accountId: 'acc-khoa', role: 'manager', branchId: 'sen-q7' },
  {
    workspaceId: 'la-sen',
    accountId: 'acc-thao',
    role: 'technician',
    branchId: 'sen-q7',
    staffResourceId: 'sen-thao',
  },
  {
    workspaceId: 'la-sen',
    accountId: 'acc-ngan',
    role: 'technician',
    branchId: 'sen-q7',
    staffResourceId: 'sen-ngan',
  },
  { workspaceId: 'la-sen', accountId: 'acc-linh', role: 'receptionist', branchId: 'sen-q7' },
  { workspaceId: 'havy', accountId: 'acc-linh', role: 'receptionist', branchId: null },
  { workspaceId: 'havy', accountId: 'acc-nam', role: 'technician', branchId: null },
];

const OWNER = { invitedBy: 'Chính Nguyễn, chủ cơ sở', invitedByAccountId: 'acc-chinh' };

/** Sent 07/11 10:05 (Vietnam), so they run out at 10:05 on 14/11 (BR-78). */
const SENT = '2026-11-07T03:05:00Z';
const EXPIRES = '2026-11-14T03:05:00Z';

const sampleInvitations: Omit<Invitation, 'createdAt'>[] = [
  {
    id: 'inv-thao',
    workspaceId: 'may',
    email: 'thao.nguyen@email.vn',
    role: 'technician',
    branchId: 'may-q3',
    takesBookings: true,
    staffBranchId: 'may-q3',
    token: 'moi-thao',
    ...OWNER,
    sentAt: SENT,
    expiresAt: EXPIRES,
    status: 'pending',
  },
  {
    id: 'inv-khoa',
    workspaceId: 'may',
    email: 'khoa.do@email.vn',
    role: 'receptionist',
    branchId: 'may-q3',
    takesBookings: false,
    staffBranchId: null,
    token: 'moi-khoa-het-han',
    invitedBy: 'Hùng, quản lý',
    invitedByAccountId: 'acc-hung',
    sentAt: '2026-10-29T09:20:00Z',
    expiresAt: '2026-11-05T09:20:00Z',
    status: 'pending',
  },
  {
    id: 'inv-nam',
    workspaceId: 'la-sen',
    email: 'nam.tran@email.vn',
    role: 'receptionist',
    branchId: 'sen-q7',
    takesBookings: false,
    staffBranchId: null,
    token: 'moi-nam',
    invitedBy: 'Lê Thu Hà, chủ cơ sở',
    invitedByAccountId: 'acc-ha',
    sentAt: SENT,
    expiresAt: EXPIRES,
    status: 'pending',
  },
  {
    id: 'inv-ngoc',
    workspaceId: 'may',
    email: 'ngoc.le@email.vn',
    role: 'receptionist',
    branchId: 'may-q3',
    takesBookings: false,
    staffBranchId: null,
    token: 'moi-ngoc-thu-hoi',
    ...OWNER,
    sentAt: '2026-11-05T03:00:00Z',
    expiresAt: '2026-11-12T03:00:00Z',
    status: 'revoked',
    decidedAt: '2026-11-06T04:00:00Z',
  },
  {
    id: 'inv-minh',
    workspaceId: 'may',
    email: 'minh.vu@email.vn',
    role: 'technician',
    branchId: 'may-q3',
    takesBookings: true,
    staffBranchId: 'may-q3',
    token: 'moi-da-tu-choi',
    ...OWNER,
    sentAt: '2026-11-03T03:00:00Z',
    expiresAt: '2026-11-10T03:00:00Z',
    status: 'declined',
    decidedAt: '2026-11-04T03:00:00Z',
  },
  {
    id: 'inv-linh-sen',
    workspaceId: 'la-sen',
    email: 'linh.pham@email.vn',
    role: 'receptionist',
    branchId: 'sen-q7',
    takesBookings: false,
    staffBranchId: null,
    token: 'moi-linh-da-nhan',
    invitedBy: 'Lê Thu Hà, chủ cơ sở',
    invitedByAccountId: 'acc-ha',
    sentAt: '2026-10-20T03:00:00Z',
    expiresAt: '2026-10-27T03:00:00Z',
    status: 'accepted',
    decidedAt: '2026-10-21T03:00:00Z',
  },
  {
    id: 'inv-linh-bong',
    workspaceId: 'bong',
    email: 'linh.pham@email.vn',
    role: 'receptionist',
    branchId: null,
    takesBookings: false,
    staffBranchId: null,
    token: 'moi-linh-bong',
    invitedBy: 'Bống Trần, chủ cơ sở',
    invitedByAccountId: 'acc-bong',
    sentAt: '2026-11-05T03:00:00Z',
    expiresAt: '2026-11-12T03:00:00Z',
    status: 'pending',
  },
];

export const invitations: Invitation[] = sampleInvitations.map((i) => ({
  ...i,
  createdAt: i.sentAt,
}));
