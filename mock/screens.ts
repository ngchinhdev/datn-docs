import { fixtureBySlug, type Role } from './selection';
import { members, workspaces } from './fixtures/accounts';

export type ScreenStatus = 'todo' | 'in_progress' | 'approved';

export const screenStatusLabel: Record<ScreenStatus, string> = {
  todo: 'Chưa làm',
  in_progress: 'Đang làm',
  approved: 'Đã chốt',
};

/** Who uses a screen: a role, the platform admin, anyone, or any signed-in staff. */
export type ScreenRole = Role | 'admin' | 'public' | 'staff';

export const screenRoleLabel: Record<ScreenRole, string> = {
  customer: 'Khách hàng',
  receptionist: 'Lễ tân',
  technician: 'Kỹ thuật viên',
  manager: 'Quản lý chi nhánh',
  owner: 'Chủ cơ sở',
  admin: 'Quản trị nền tảng',
  public: 'Ai cũng xem',
  staff: 'Nhân sự',
};

export type Zone = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';

export const zoneTitle: Record<Zone, string> = {
  A: 'Tài khoản và đăng ký cơ sở',
  B: 'Khung chung',
  C: 'Khách hàng',
  D: 'Lễ tân và thu ngân',
  E: 'Kỹ thuật viên',
  F: 'Quản lý chi nhánh',
  G: 'Chủ cơ sở',
  H: 'Quản trị nền tảng',
};

/** How a screen is designed: drawn on the canvas, from the list or form template, or plain. */
export type ScreenLevel = 'Vẽ' | 'DS' | 'Form' | 'Nhẹ';

export type Wave = 1 | 2 | 3;

export interface MockScreen {
  code: string;
  title: string;
  zone: Zone;
  roles: ScreenRole[];
  wave: Wave;
  level: ScreenLevel;
  /** Real route patterns from the screen list, `[tenant]` and `[id]` as placeholders. */
  routes: string[];
  note: string;
}

export interface ScreenLink {
  label: string;
  href: (tenantSlug: string) => string;
  /** One link for the whole platform instead of one per tenant (the sign-up flow). */
  platform?: boolean;
}

const app = (path: string) => (slug: string) => `/mock/app/${slug}/${path}`;
const site = (path: string) => (slug: string) => `/mock/${slug}${path}`;
/** The account of the first person with a column; the profile page is named after the account (BR-95). */
const firstStaffId = (slug: string) => {
  const workspace = workspaces.find((w) => w.slug === slug);
  return members.find((m) => m.workspaceId === workspace?.id && m.staffResourceId)?.accountId ?? '';
};

/** An appointment already checked in, so its detail has a payment to take. */
const checkedInId = (slug: string) =>
  fixtureBySlug(slug)?.appointments.find((a) => a.status === 'checked_in')?.id ?? '';

/** A completed appointment waiting for its payment: only a completed one has an invoice to collect (BR-103.1). */
const awaitingPaymentId = (slug: string) => {
  const appointments = fixtureBySlug(slug)?.appointments ?? [];
  return (
    appointments.find((a) => a.status === 'completed' && !a.settled)?.id ??
    appointments.find((a) => a.status === 'completed')?.id ??
    ''
  );
};

/** An invoice that is collected, so its detail has payments and a history. */
const firstInvoiceId = (slug: string) =>
  fixtureBySlug(slug)?.money.invoices.find((i) => i.paidAt)?.id ?? '';

/** A leave request still waiting for a decision, with appointments to deal with. */
const pendingLeaveId = (slug: string) =>
  fixtureBySlug(slug)?.staffTimeOff.find((l) => l.status === 'pending')?.id ?? '';

/** The service with a waiting segment: Nhuộm tóc at Tóc Mây, Ngâm bùn, xông hơi at Lá Sen. */
const waitingServiceId = (slug: string) =>
  fixtureBySlug(slug)?.services.find((s) =>
    s.variants.some((v) => v.segments.some((segment) => segment.kind === 'wait')),
  )?.id ?? '';

/** A booking of the customer logged in by default, the one with a question of the shop open if any. */
const customerAppointmentId = (slug: string) => {
  const fixture = fixtureBySlug(slug);
  const asked = fixture?.appointments.find((a) =>
    fixture.staffTimeOff.some((l) => l.handling?.[a.id]?.kind === 'asked'),
  );
  const customerId = slug === 'la-sen' ? 'sen-c-linh' : 'may-c-quyen';
  return (
    asked?.id ??
    fixture?.appointments.find((a) => a.customerId === customerId && a.status === 'confirmed')
      ?.id ??
    ''
  );
};

/** Screens that have a mock page, with the links that open them. Everything else is not built. */
const built: Record<string, ScreenLink[]> = {
  'MH-01': [{ label: 'Trang giới thiệu', href: () => '/mock/landing', platform: true }],
  'MH-02': [{ label: 'Đăng ký cơ sở', href: () => '/mock/signup', platform: true }],
  'MH-03': [
    { label: 'Đăng nhập', href: () => '/mock/login', platform: true },
    {
      label: 'Đăng nhập, email của Linh',
      href: () => '/mock/login?email=linh.pham%40email.vn',
      platform: true,
    },
  ],
  'MH-04': [
    { label: 'Quên mật khẩu', href: () => '/mock/forgot-password', platform: true },
    { label: 'Hộp thư mẫu (link đặt lại)', href: () => '/mock/mailbox', platform: true },
  ],
  'MH-05': [
    {
      label: 'Nhận lời mời, email chưa có tài khoản',
      href: () => '/mock/invite/moi-thao',
      platform: true,
    },
    {
      label: 'Nhận lời mời, email đã có tài khoản',
      href: () => '/mock/invite/moi-nam',
      platform: true,
    },
    { label: 'Lời mời hết hạn', href: () => '/mock/invite/moi-khoa', platform: true },
  ],
  'MH-06': [{ label: 'Chọn cơ sở', href: () => '/mock/select-workspace', platform: true }],
  'MH-07': [{ label: 'Khung ứng dụng', href: app('customers') }],
  'MH-08': [{ label: 'Khách hàng', href: app('customers') }],
  'MH-09': [
    { label: 'Hồ sơ nhân viên', href: (slug) => app(`settings/staff/${firstStaffId(slug)}`)(slug) },
  ],
  'MH-10': [
    { label: '403, lễ tân mở Báo cáo', href: app('reports?role=receptionist') },
    { label: '404, cơ sở không có', href: () => '/mock/toc-mayy', platform: true },
    { label: '500', href: () => '/mock/server-error', platform: true },
  ],
  'MH-11': [{ label: 'Trang cơ sở', href: site('') }],
  'MH-12': [{ label: 'Đặt lịch', href: site('/book') }],
  'MH-13': [{ label: 'Chọn nhiều dịch vụ', href: site('/book') }],
  'MH-14': [{ label: 'Đặt nhóm', href: site('/book') }],
  'MH-15': [{ label: 'Trả cọc (đặt lịch có cọc, tới Xác nhận)', href: site('/book') }],
  'MH-16': [{ label: 'Đăng nhập', href: site('/login') }],
  'MH-17': [{ label: 'Lịch hẹn của tôi', href: site('/me') }],
  'MH-18': [
    {
      label: 'Chi tiết lịch hẹn',
      href: (slug) => site('/me/appointments/' + customerAppointmentId(slug))(slug),
    },
  ],
  'MH-20': [{ label: 'Gói và ví', href: site('/me/wallet') }],
  'MH-21': [{ label: 'Thông tin', href: site('/me/profile') }],
  'MH-22': [
    {
      label: 'Khung chat',
      href: (slug) =>
        slug === 'la-sen' ? '/mock/la-sen?plan=trial&chat=1' : `/mock/${slug}?chat=1`,
    },
  ],
  'MH-23': [{ label: 'Các mẫu email', href: site('/emails') }],
  'MH-24': [
    { label: 'Theo nhân viên', href: app('calendar') },
    { label: 'Theo tài nguyên', href: app('calendar?view=resources') },
  ],
  'MH-25': [{ label: 'Hôm nay', href: app('today') }],
  'MH-26': [{ label: 'Tạo lịch hẹn', href: app('calendar?create=1') }],
  'MH-27': [{ label: 'Lịch, kéo thả', href: app('calendar') }],
  'MH-28': [
    { label: 'Chi tiết lịch hẹn', href: (slug) => app(`appointments/${checkedInId(slug)}`)(slug) },
  ],
  'MH-29': [
    { label: 'Thu tiền', href: (slug) => app(`checkout/${awaitingPaymentId(slug)}`)(slug) },
  ],
  'MH-30': [
    { label: 'Bán gói', href: app('sales/new?type=package') },
    { label: 'Nạp ví', href: app('sales/new?type=wallet') },
  ],
  'MH-31': [
    { label: 'Danh sách hóa đơn', href: app('invoices') },
    {
      label: 'Chi tiết hóa đơn',
      href: (slug) => app(`invoices/${firstInvoiceId(slug)}`)(slug),
    },
  ],
  'MH-32': [{ label: 'Khách hàng', href: app('customers') }],
  'MH-33': [
    {
      label: 'Hồ sơ khách',
      href: (slug) => app(`customers/${slug === 'la-sen' ? 'sen-c-linh' : 'may-c-ha'}`)(slug),
    },
  ],
  'MH-34': [{ label: 'Hoàn tiền', href: app('refunds?role=manager') }],
  'MH-35': [{ label: 'Lịch của tôi', href: app('my/schedule?role=technician') }],
  'MH-36': [{ label: 'Xin nghỉ', href: app('my/time-off?role=technician') }],
  'MH-37': [{ label: 'Hoa hồng của tôi', href: app('my/commission?role=technician') }],
  'MH-38': [
    { label: 'Xếp ca, vai Quản lý', href: app('shifts?role=manager') },
    { label: 'Xếp ca, vai Chủ cơ sở', href: app('shifts') },
  ],
  'MH-39': [{ label: 'Nghỉ phép', href: app('time-off?role=manager') }],
  'MH-40': [
    {
      label: 'Xử lý đơn nghỉ',
      href: (slug) => app(`time-off/${pendingLeaveId(slug)}?role=manager`)(slug),
    },
  ],
  'MH-44': [{ label: 'Dịch vụ', href: app('settings/services') }],
  'MH-45': [
    {
      label: 'Chi tiết dịch vụ',
      href: (slug) => app(`settings/services/${waitingServiceId(slug)}`)(slug),
    },
  ],
  'MH-47': [
    { label: 'Nhân sự', href: app('settings/staff') },
    { label: 'Nhân sự, vai Quản lý', href: app('settings/staff?role=manager') },
  ],
  'MH-41': [{ label: 'Tổng quan', href: app('?role=owner') }],
  'MH-42': [
    { label: 'Chi nhánh', href: app('settings/branches') },
    { label: 'Chi nhánh, gói Cơ bản (đã đủ giới hạn)', href: app('settings/branches?plan=basic') },
  ],
  'MH-43': [
    {
      label: 'Chi tiết chi nhánh',
      href: (slug) => app(`settings/branches/${fixtureBySlug(slug)?.branches[0]?.id ?? ''}`)(slug),
    },
  ],
  'MH-46': [{ label: 'Tài nguyên', href: app('settings/resources') }],
  'MH-49': [{ label: 'Chính sách', href: app('settings/policies') }],
  'MH-50': [{ label: 'Thương hiệu', href: app('settings/branding') }],
  'MH-51': [{ label: 'Gói liệu trình', href: app('settings/packages') }],
  'MH-52': [{ label: 'Thanh toán', href: app('settings/payments') }],
  'MH-53': [{ label: 'Thông báo', href: app('settings/notifications') }],
  'MH-54': [{ label: 'Chatbot', href: app('settings/chatbot') }],
  'MH-55': [{ label: 'Báo cáo', href: app('reports?role=owner') }],
  'MH-56': [
    { label: 'Hoa hồng', href: app('commission?role=owner') },
    {
      label: 'Kỳ của một người',
      href: app('commission/periods/2026-11?role=owner&staff=' + 'may-mai'),
    },
  ],
  'MH-57': [{ label: 'Nhật ký thao tác', href: app('audit-log') }],
  'MH-58': [
    { label: 'Danh sách khách thuê', href: () => '/mock/admin/tenants', platform: true },
    { label: 'Chi tiết Salon Tóc Mây', href: () => '/mock/admin/tenants/may', platform: true },
    { label: 'Nail Hạ Vy (hết hạn)', href: () => '/mock/admin/tenants/havy', platform: true },
    { label: 'Nhật ký nền tảng', href: () => '/mock/admin/audit-log', platform: true },
  ],
  'MH-60': [{ label: 'Tổng quan nền tảng', href: () => '/mock/admin', platform: true }],
  'MH-63': [{ label: 'Đăng nhập quản trị', href: () => '/mock/admin/login', platform: true }],
  'MH-62': [{ label: 'Gói và giá', href: () => '/mock/admin/plans', platform: true }],
  'MH-61': [
    { label: 'Gói Sapio', href: app('settings/plan') },
    { label: 'Dùng thử', href: app('calendar?plan=trial') },
    { label: 'Tính năng bị khóa (gói Cơ bản)', href: app('settings/chatbot?plan=basic') },
    { label: 'Hết hạn', href: app('calendar?plan=expired') },
  ],
  'MH-48': [
    { label: 'Hồ sơ nhân viên', href: (slug) => app(`settings/staff/${firstStaffId(slug)}`)(slug) },
  ],
};

type Row = Omit<MockScreen, 'level' | 'zone'> & { level: string; zone: string };

/** Mirror of the table in content/docs/screens/index.md; status is set by `built`. */
const rows: Row[] = [
  {
    code: 'MH-01',
    title: 'Trang giới thiệu Sapio',
    zone: 'A',
    roles: ['public'],
    wave: 1,
    level: 'Nhẹ',
    routes: ['/'],
    note: 'Sapio là gì, ảnh lịch nhiều cột, nút "Đăng ký cơ sở"',
  },
  {
    code: 'MH-02',
    title: 'Đăng ký cơ sở',
    zone: 'A',
    roles: ['owner'],
    wave: 1,
    level: 'Vẽ',
    routes: ['/signup'],
    note: 'Tài khoản → mã 6 số qua email → tên, slug, chi nhánh đầu, giờ mở cửa, số Ghế, Giường, Phòng → đã tạo, dùng thử 7 ngày. BR-72, BR-74, BR-80',
  },
  {
    code: 'MH-03',
    title: 'Đăng nhập',
    zone: 'A',
    roles: ['staff'],
    wave: 1,
    level: 'Nhẹ',
    routes: ['/login'],
    note: 'Email + mật khẩu; khóa tạm sau nhiều lần sai',
  },
  {
    code: 'MH-04',
    title: 'Quên và đặt lại mật khẩu',
    zone: 'A',
    roles: ['staff'],
    wave: 1,
    level: 'Nhẹ',
    routes: ['/forgot-password', '/reset-password'],
    note: '',
  },
  {
    code: 'MH-05',
    title: 'Nhận lời mời',
    zone: 'A',
    roles: ['receptionist', 'technician', 'manager'],
    wave: 1,
    level: 'Nhẹ',
    routes: ['/invite/[token]'],
    note: 'Thấy tên cơ sở, vai trò được mời; đặt mật khẩu hoặc nhận bằng tài khoản có sẵn; hết hạn, thu hồi, đã nhận, đã từ chối, link lạ có trang riêng (BR-78, BR-95.35)',
  },
  {
    code: 'MH-06',
    title: 'Chọn cơ sở',
    zone: 'A',
    roles: ['staff'],
    wave: 1,
    level: 'Nhẹ',
    routes: ['/select-workspace'],
    note: 'Khi tài khoản thuộc nhiều cơ sở',
  },
  {
    code: 'MH-07',
    title: 'Khung ứng dụng',
    zone: 'B',
    roles: ['staff'],
    wave: 1,
    level: 'Vẽ',
    routes: [],
    note: 'Thanh bên theo vai trò, đổi chi nhánh, tìm nhanh khách, menu tài khoản, nút sáng/tối. Máy tính: thanh bên; iPad: thu gọn thành icon; điện thoại: thanh điều hướng dưới (như LeTanDienThoai)',
  },
  {
    code: 'MH-08',
    title: 'Mẫu trang danh sách',
    zone: 'B',
    roles: [],
    wave: 1,
    level: 'Vẽ',
    routes: [],
    note: 'Dùng cho mọi màn mức DS',
  },
  {
    code: 'MH-09',
    title: 'Mẫu trang form',
    zone: 'B',
    roles: [],
    wave: 1,
    level: 'Vẽ',
    routes: [],
    note: 'Dùng cho mọi màn mức Form; có thanh "Còn thay đổi chưa lưu"',
  },
  {
    code: 'MH-10',
    title: 'Trang lỗi và trạng thái',
    zone: 'B',
    roles: ['public'],
    wave: 1,
    level: 'Nhẹ',
    routes: [],
    note: '404, 403 "Không có quyền", lỗi máy chủ, cơ sở bị khóa (trang khách và nội bộ nói khác nhau), mất kết nối realtime',
  },
  {
    code: 'MH-11',
    title: 'Trang cơ sở',
    zone: 'C',
    roles: ['customer'],
    wave: 1,
    level: 'Vẽ',
    routes: ['/[tenant]'],
    note: 'Tên, ảnh, địa chỉ chi nhánh, giờ mở cửa, nhóm dịch vụ và giá, nhân viên (hồ sơ công khai, BR-15), chính sách hủy; nút "Đặt lịch"',
  },
  {
    code: 'MH-12',
    title: 'Luồng đặt lịch',
    zone: 'C',
    roles: ['customer'],
    wave: 1,
    level: 'Vẽ',
    routes: ['/[tenant]/book'],
    note: 'Đang làm (D-12, D-13, D-14). BR-03, BR-06, BR-07, BR-13, BR-14, BR-16, BR-17',
  },
  {
    code: 'MH-13',
    title: 'Đặt nhiều dịch vụ',
    zone: 'C',
    roles: ['customer'],
    wave: 1,
    level: 'Vẽ',
    routes: ['/[tenant]/book'],
    note: 'Thêm dịch vụ vào giỏ, thứ tự làm, cùng hay khác thợ; giờ trống tính cho cả chuỗi (BT1)',
  },
  {
    code: 'MH-14',
    title: 'Đặt nhóm',
    zone: 'C',
    roles: ['customer'],
    wave: 1,
    level: 'Vẽ',
    routes: ['/[tenant]/book'],
    note: 'Người đặt cùng tối đa 3 người đi cùng, mỗi người một dịch vụ; không đủ chỗ thì gợi ý giờ lệch nhau',
  },
  {
    code: 'MH-15',
    title: 'Trả tiền cọc',
    zone: 'C',
    roles: ['customer'],
    wave: 2,
    level: 'Vẽ',
    routes: ['/[tenant]/book/pay'],
    note: 'QR của provider giả lập (D-09), đếm ngược giữ chỗ (không gia hạn), hỏi trạng thái mỗi 3 giây; ba kết quả: đã xác nhận, tiền về muộn vẫn xác nhận, đã hoàn kèm giờ gợi ý (BR-29, BR-102)',
  },
  {
    code: 'MH-16',
    title: 'Đăng nhập khách',
    zone: 'C',
    roles: ['customer'],
    wave: 1,
    level: 'Nhẹ',
    routes: ['/[tenant]/login'],
    note: 'Email → mã 6 số (BR-16); dùng lại mã và phiên của luồng đặt lịch; phiên gắn với cơ sở; email chưa có hồ sơ nhận cùng câu trả lời (BR-101.2)',
  },
  {
    code: 'MH-17',
    title: 'Lịch của tôi',
    zone: 'C',
    roles: ['customer'],
    wave: 1,
    level: 'Nhẹ',
    routes: ['/[tenant]/me'],
    note: 'Hai nhóm Sắp tới và Đã qua, chỉ lịch của khách đang đăng nhập; đặt lại lịch cũ với cùng dịch vụ',
  },
  {
    code: 'MH-18',
    title: 'Chi tiết lịch hẹn của khách',
    zone: 'C',
    roles: ['customer'],
    wave: 1,
    level: 'Vẽ',
    routes: ['/[tenant]/me/appointments/[id]'],
    note: 'Đổi giờ cả lịch (BR-08: trước X giờ, tối đa N lần), hủy cả lịch kèm hộp hỏi lại, cọc đã trả và mức hoàn theo chính sách đã chốt (BR-102); hết hạn tự đổi hay đủ N lần thì ẩn nút và hiện số điện thoại cơ sở; chế độ đổi giờ cho "Chọn lại giờ" từ MH-64 (BR-101)',
  },
  {
    code: 'MH-20',
    title: 'Gói và ví',
    zone: 'C',
    roles: ['customer'],
    wave: 2,
    level: 'Nhẹ',
    routes: ['/[tenant]/me/wallet'],
    note: 'Số buổi còn và hạn của gói; số dư tiền thật, tiền tặng; lịch sử',
  },
  {
    code: 'MH-21',
    title: 'Thông tin cá nhân',
    zone: 'C',
    roles: ['customer'],
    wave: 1,
    level: 'Form',
    routes: ['/[tenant]/me/profile'],
    note: 'Họ tên, số điện thoại, email; đồng ý nhận quảng cáo (BR-64)',
  },
  {
    code: 'MH-22',
    title: 'Khung chat đặt lịch',
    zone: 'C',
    roles: ['customer'],
    wave: 3,
    level: 'Vẽ',
    routes: [],
    note: 'BT7: hỏi giá, giờ; giữ chỗ rồi chuyển sang bước OTP; "Gặp lễ tân"',
  },
  {
    code: 'MH-23',
    title: 'Email gửi khách',
    zone: 'C',
    roles: ['customer'],
    wave: 1,
    level: 'Nhẹ',
    routes: ['/[tenant]/emails'],
    note: 'Mã OTP, xác nhận lịch, nhắc 24h và 2h, đã đổi, đã hủy, đã hoàn tiền, hỏi ý đổi người hoặc dời giờ (BR-99.36)',
  },
  {
    code: 'MH-64',
    title: 'Khách trả lời đề nghị',
    zone: 'C',
    roles: ['customer'],
    wave: 1,
    level: 'Nhẹ',
    routes: ['/[tenant]/reply/[token]'],
    note: 'Link ký trong thư hỏi ý, không đăng nhập, dùng một lần: xem đề nghị đổi người hoặc dời giờ, "Đồng ý" hoặc "Không đồng ý" trước hạn trả lời; câu hỏi đổi người của lịch lễ tân có "Đồng ý" và "Chọn lại giờ" (BR-100.42); trạng thái hết hạn, đã trả lời, đã đóng, link sai (BR-33, BR-99.27). Mock chưa có',
  },
  {
    code: 'MH-24',
    title: 'Lịch',
    zone: 'D',
    roles: ['receptionist', 'manager', 'owner'],
    wave: 1,
    level: 'Vẽ',
    routes: ['/app/[tenant]/calendar'],
    note: 'Hai kiểu xem không trộn (Nhân viên mặc định, Tài nguyên); khoảng mờ ngoài ca, ngoài giờ mở cửa, nghỉ phép; bảng chi tiết bên phải, ngăn trượt trên iPad, từng nhân viên bằng tab trên điện thoại; check-in có Hoàn tác, không đến, hủy; cập nhật realtime (D-12, BR-100)',
  },
  {
    code: 'MH-25',
    title: 'Hôm nay',
    zone: 'D',
    roles: ['receptionist'],
    wave: 1,
    level: 'Vẽ',
    routes: ['/app/[tenant]/today'],
    note: 'Đang làm. Đang làm, chờ thanh toán, sắp đến',
  },
  {
    code: 'MH-26',
    title: 'Tạo lịch hẹn',
    zone: 'D',
    roles: ['receptionist', 'manager', 'owner'],
    wave: 1,
    level: 'Vẽ',
    routes: ['/app/[tenant]/appointments/new'],
    note: 'Tìm khách theo số điện thoại chuẩn hóa (BR-61) hoặc tạo hồ sơ mới, khách lẻ; 1 đến 4 dịch vụ nối tiếp; "Bất kỳ ai" mặc định, tick "Khách yêu cầu đích danh"; giờ lệch lưới; xác nhận ngay, không giữ chỗ; bấm ô trống thì điền sẵn giờ và cột (BR-30, BR-100)',
  },
  {
    code: 'MH-27',
    title: 'Kéo thả đổi giờ, đổi người',
    zone: 'D',
    roles: ['receptionist', 'manager', 'owner'],
    wave: 1,
    level: 'Vẽ',
    routes: [],
    note: 'Chỉ máy tính và tablet. Khoảng thả hợp lệ đọc lúc bắt đầu kéo (ô không hợp lệ tô danger-soft); kéo dọc dời cả lịch, kéo ngang đổi người của mục; "Bất kỳ ai" đổi ngay có Hoàn tác 5 giây, đích danh thì hỏi lại và hỏi ý khách bằng thư; nút "Đổi giờ, đổi người" làm được việc tương đương không cần kéo (D-14, BR-32, BR-100)',
  },
  {
    code: 'MH-28',
    title: 'Chi tiết lịch hẹn',
    zone: 'D',
    roles: ['receptionist', 'manager', 'owner'],
    wave: 1,
    level: 'Nhẹ',
    routes: ['/app/[tenant]/appointments/[id]'],
    note: 'Trang riêng cho điện thoại; nội dung như bảng chi tiết của MH-24. Kỹ thuật viên xem lịch của mình ở MH-35',
  },
  {
    code: 'MH-29',
    title: 'Thu tiền',
    zone: 'D',
    roles: ['receptionist', 'manager', 'owner'],
    wave: 2,
    level: 'Vẽ',
    routes: ['/app/[tenant]/checkout/[appointmentId]'],
    note: 'Hóa đơn nháp của lịch đã hoàn thành, dòng bán lẻ, giảm tay một lần (quản lý, chủ cơ sở), trừ cọc đã trả, tiền mặt, thẻ, chuyển khoản QR, kết hợp, ví; dùng buổi gói ở từng dòng dịch vụ (dòng thành 0, trừ buổi khi thu xong); bấm hai lần chỉ ghi một lần',
  },
  {
    code: 'MH-30',
    title: 'Bán gói, nạp ví',
    zone: 'D',
    roles: ['receptionist', 'manager', 'owner'],
    wave: 2,
    level: 'Form',
    routes: ['/app/[tenant]/sales/new'],
    note: 'Chọn loại bán: bán gói (chọn gói, thu tại chỗ, khối "Gói của khách" có gia hạn và hoàn gói) hay nạp ví (số tiền nạp, tiền tặng kèm, bảng ví và rút tiền thật); thu tại chỗ, không qua MH-29; phương thức và hộp QR chưa có ở mock',
  },
  {
    code: 'MH-31',
    title: 'Hóa đơn',
    zone: 'D',
    roles: ['receptionist', 'manager', 'owner'],
    wave: 2,
    level: 'DS',
    routes: ['/app/[tenant]/invoices', '/invoices/[id]'],
    note: 'Lọc theo ngày, phương thức, trạng thái, tìm; dòng tổng; cột: số, giờ, khách, tổng thu, phương thức, trạng thái; chi tiết có các khoản, lịch sử và in; "Yêu cầu hoàn tiền" để sau',
  },
  {
    code: 'MH-32',
    title: 'Khách hàng',
    zone: 'D',
    roles: ['receptionist', 'owner'],
    wave: 1,
    level: 'DS',
    routes: ['/app/[tenant]/customers'],
    note: 'Tìm theo tên, số điện thoại chuẩn hóa; cột: lần đến gần nhất, số lần, số lần không đến',
  },
  {
    code: 'MH-33',
    title: 'Hồ sơ khách',
    zone: 'D',
    roles: ['receptionist', 'owner'],
    wave: 1,
    level: 'Vẽ',
    routes: ['/app/[tenant]/customers/[id]'],
    note: 'Lịch sử, ghi chú nội bộ (BR-62), gói, ví, số lần không đến trong 6 tháng và có bị bắt buộc cọc ở lần đặt sau không (BR-10, đếm khi xem, không lưu cờ)',
  },
  {
    code: 'MH-34',
    title: 'Hoàn tiền',
    zone: 'D',
    roles: ['receptionist', 'manager', 'owner'],
    wave: 2,
    level: 'DS',
    routes: ['/app/[tenant]/refunds'],
    note: 'Lý do bắt buộc, chờ duyệt (BR-28); duyệt thì thu hồi hoa hồng và hoàn buổi gói',
  },
  {
    code: 'MH-35',
    title: 'Lịch của tôi',
    zone: 'E',
    roles: ['technician'],
    wave: 1,
    level: 'Vẽ',
    routes: ['/app/[tenant]/my/schedule'],
    note: 'Chỉ lịch của mình, theo ngày và tuần; cập nhật trạng thái dịch vụ; ghi chú về khách (không thấy số điện thoại nếu cơ sở tắt)',
  },
  {
    code: 'MH-36',
    title: 'Xin nghỉ',
    zone: 'E',
    roles: ['technician'],
    wave: 1,
    level: 'Form',
    routes: ['/app/[tenant]/my/time-off'],
    note: 'Chọn 1 đến 14 ngày liền (ngày đầu tới 12 tuần sau), cả ngày hay vài giờ bước 15 phút, lý do; thấy trước số lịch bị ảnh hưởng; rút đơn chờ duyệt (BR-99)',
  },
  {
    code: 'MH-37',
    title: 'Hoa hồng tạm tính',
    zone: 'E',
    roles: ['technician'],
    wave: 3,
    level: 'Nhẹ',
    routes: ['/app/[tenant]/my/commission'],
    note: 'Kỳ đang mở, từng dịch vụ, khoản bị thu hồi',
  },
  {
    code: 'MH-38',
    title: 'Xếp ca',
    zone: 'F',
    roles: ['manager', 'owner'],
    wave: 1,
    level: 'Vẽ',
    routes: ['/app/[tenant]/shifts'],
    note: 'Lưới tuần × nhân viên đang nhận khách của một chi nhánh (bộ chọn chi nhánh khi có từ hai), nhiều khung mỗi ngày, ngày chưa xếp ca làm theo giờ mở cửa; chỉ sửa ngày từ hôm nay tới 12 tuần sau; áp cho mọi Thứ X trong 1 đến 12 tuần, chép tuần trước rồi lưu cả tuần; hàng "Mở cửa" cảnh báo giờ không ai trực (BR-35, BR-96). Bớt ca mà còn lịch thì cảnh báo: áp dụng khi có lịch hẹn',
  },
  {
    code: 'MH-39',
    title: 'Đơn nghỉ phép',
    zone: 'F',
    roles: ['manager', 'owner'],
    wave: 1,
    level: 'DS',
    routes: ['/app/[tenant]/time-off'],
    note: 'Cột: nhân viên, thời gian, lý do, số lịch bị ảnh hưởng, trạng thái, gửi lúc; đơn chờ duyệt trước; lọc chờ duyệt, sắp tới, nhân viên; số đơn chờ ở menu (BR-99)',
  },
  {
    code: 'MH-40',
    title: 'Xử lý lịch bị ảnh hưởng',
    zone: 'F',
    roles: ['manager', 'owner'],
    wave: 1,
    level: 'Vẽ',
    routes: ['/app/[tenant]/time-off/[id]'],
    note: 'BR-11, BR-34: từng lịch bị ảnh hưởng có một cách xử lý (đổi người, dời giờ, hủy và báo khách), gợi ý người thay còn trống, hỏi ý khách bằng email hoặc ghi nhận qua điện thoại; chỉ duyệt được khi mọi lịch đã xử lý, duyệt là một transaction kiểm lại từng cách; từ chối cần lý do (BR-99). Màn "Cần xếp lại" dùng lại sau',
  },
  {
    code: 'MH-41',
    title: 'Tổng quan',
    zone: 'G',
    roles: ['owner', 'manager'],
    wave: 3,
    level: 'Vẽ',
    routes: ['/app/[tenant]'],
    note: 'Hôm nay: số lịch, đang làm, doanh thu; tuần: lấp đầy, không đến; việc cần xử lý (nghỉ phép, hoàn tiền chờ duyệt)',
  },
  {
    code: 'MH-42',
    title: 'Chi nhánh',
    zone: 'G',
    roles: ['owner'],
    wave: 1,
    level: 'DS',
    routes: ['/app/[tenant]/settings/branches'],
    note: 'Danh sách chi nhánh, lọc trạng thái; thêm chi nhánh trong giới hạn của gói, vượt thì báo PLAN_LIMIT_REACHED (BR-93.2)',
  },
  {
    code: 'MH-43',
    title: 'Chi tiết chi nhánh',
    zone: 'G',
    roles: ['owner'],
    wave: 1,
    level: 'Vẽ',
    routes: ['/app/[tenant]/settings/branches/[id]'],
    note: 'Thông tin, giờ mở cửa nhiều khung mỗi ngày, ngày đặc biệt (BR-02), ngừng dùng chi nhánh. Giá riêng của chi nhánh làm cùng Dịch vụ',
  },
  {
    code: 'MH-44',
    title: 'Dịch vụ',
    zone: 'G',
    roles: ['owner'],
    wave: 1,
    level: 'DS',
    routes: ['/app/[tenant]/settings/services'],
    note: 'Dịch vụ theo nhóm, tìm theo tên, lọc theo nhóm và trạng thái; nhóm dịch vụ (thêm, đổi tên, xóa, Lên/Xuống); hộp thêm dịch vụ; bật/tắt đặt online; ngừng dùng và dùng lại (BR-94)',
  },
  {
    code: 'MH-45',
    title: 'Chi tiết dịch vụ',
    zone: 'G',
    roles: ['owner'],
    wave: 1,
    level: 'Vẽ',
    routes: ['/app/[tenant]/settings/services/[id]'],
    note: 'Màn đặc trưng thứ hai. Biến thể khách tự chọn, tên không trùng (BR-13, BR-55); các đoạn chiếm dụng vẽ trên trục thời gian, mỗi đoạn chọn loại tài nguyên, dãy đoạn hợp lệ (BR-50 đến BR-52, BR-94); giá gốc và giá riêng chi nhánh, cảnh báo chi nhánh thiếu tài nguyên; xem trước khối lịch hẹn như trên lịch lễ tân. Giá theo cấp, ai làm được, đặt cọc: bản nháp, làm cùng Nhân sự và giai đoạn 4',
  },
  {
    code: 'MH-46',
    title: 'Tài nguyên',
    zone: 'G',
    roles: ['owner'],
    wave: 1,
    level: 'DS',
    routes: ['/app/[tenant]/settings/resources'],
    note: 'Nhóm theo loại, chi nhánh, đổi thứ tự, loại tài nguyên (thêm, đổi tên, xóa), tạm ngưng bảo trì, ngừng dùng; số lịch bị ảnh hưởng áp dụng khi có lịch hẹn',
  },
  {
    code: 'MH-47',
    title: 'Nhân sự',
    zone: 'G',
    roles: ['owner', 'manager'],
    wave: 1,
    level: 'DS',
    routes: ['/app/[tenant]/settings/staff'],
    note: 'Mọi thành viên kèm cột "Nhận khách trên lịch", bộ lọc Đang làm và Đã gỡ, lời mời đang chờ (gửi lại, thu hồi, mời lại), hộp "Mời nhân viên", bảng bên "Cấp nhân viên", gỡ thành viên. Quản lý chỉ thấy và mời Lễ tân, Kỹ thuật viên của chi nhánh mình (BR-78, BR-95)',
  },
  {
    code: 'MH-48',
    title: 'Hồ sơ nhân viên',
    zone: 'G',
    roles: ['owner'],
    wave: 1,
    level: 'Form',
    routes: ['/app/[tenant]/settings/staff/[id]'],
    note: 'Vai trò, chi nhánh được vào, bật tắt nhận khách trên lịch, hai lớp hồ sơ (BR-15), cấp, kỹ năng, gỡ khỏi cơ sở (BR-95)',
  },
  {
    code: 'MH-49',
    title: 'Chính sách',
    zone: 'G',
    roles: ['owner'],
    wave: 1,
    level: 'Form',
    routes: ['/app/[tenant]/settings/policies'],
    note: 'Đặt trước ít nhất, đặt xa nhất (BR-06), hạn tự đổi X, số lần N (BR-08), không đến sau M (BR-09), bắt buộc cọc sau K lần không đến và cọc bắt buộc (BR-10), mức hoàn cọc ba bậc (BR-23), kèm câu ví dụ',
  },
  {
    code: 'MH-50',
    title: 'Thương hiệu và trang đặt lịch',
    zone: 'G',
    roles: ['owner'],
    wave: 1,
    level: 'Form',
    routes: ['/app/[tenant]/settings/branding'],
    note: 'Logo, ảnh bìa, màu nhấn (kiểm tương phản 4.5:1 như token tenant-*), slug, xem trước MH-11',
  },
  {
    code: 'MH-51',
    title: 'Gói liệu trình',
    zone: 'G',
    roles: ['owner'],
    wave: 2,
    level: 'Form',
    routes: ['/app/[tenant]/settings/packages'],
    note: 'Số buổi, dịch vụ áp dụng, giá, hạn dùng, đang bán; phí hủy gói chung của cơ sở',
  },
  {
    code: 'MH-52',
    title: 'Thanh toán',
    zone: 'G',
    roles: ['owner'],
    wave: 2,
    level: 'Nhẹ',
    routes: ['/app/[tenant]/settings/payments'],
    note: 'Provider giả lập (D-09), phương thức nhận tại quầy',
  },
  {
    code: 'MH-53',
    title: 'Thông báo',
    zone: 'G',
    roles: ['owner'],
    wave: 3,
    level: 'Form',
    routes: ['/app/[tenant]/settings/notifications'],
    note: 'Bật/tắt nhắc 24h, 2h; xem trước email',
  },
  {
    code: 'MH-54',
    title: 'Chatbot',
    zone: 'G',
    roles: ['owner'],
    wave: 3,
    level: 'Form',
    routes: ['/app/[tenant]/settings/chatbot'],
    note: 'Bật/tắt, lời chào, giới hạn lượt',
  },
  {
    code: 'MH-55',
    title: 'Báo cáo',
    zone: 'G',
    roles: ['owner', 'manager'],
    wave: 3,
    level: 'Vẽ',
    routes: ['/app/[tenant]/reports'],
    note: 'Doanh thu, tiền trả trước và doanh thu thực hiện, lấp đầy, không đến; lọc chi nhánh và khoảng ngày',
  },
  {
    code: 'MH-56',
    title: 'Hoa hồng',
    zone: 'G',
    roles: ['owner'],
    wave: 3,
    level: 'Vẽ',
    routes: ['/app/[tenant]/commission', '/commission/periods/[id]'],
    note: 'Quy tắc có ngày hiệu lực (BR-41), chốt kỳ, khoản thu hồi vào kỳ của ngày duyệt hoàn (BR-42)',
  },
  {
    code: 'MH-57',
    title: 'Nhật ký thao tác',
    zone: 'G',
    roles: ['owner'],
    wave: 1,
    level: 'DS',
    routes: ['/app/[tenant]/audit-log'],
    note: 'BR-63; cột giờ, người, thao tác, đối tượng, chi tiết; lọc người, thao tác, khoảng ngày; "Xem thêm"; xuất CSV',
  },
  {
    code: 'MH-58',
    title: 'Khách thuê',
    zone: 'H',
    roles: ['admin'],
    wave: 1,
    level: 'DS',
    routes: ['/admin/tenants', '/admin/tenants/[id]'],
    note: 'Khóa, mở khóa, gia hạn thủ công; chi tiết chỉ có số liệu tổng (số chi nhánh, số lịch tháng), không xem dữ liệu khách của cơ sở',
  },
  {
    code: 'MH-60',
    title: 'Tổng quan nền tảng',
    zone: 'H',
    roles: ['admin'],
    wave: 3,
    level: 'Nhẹ',
    routes: ['/admin'],
    note: 'Số cơ sở theo trạng thái, doanh thu tháng, cơ sở mới',
  },
  {
    code: 'MH-61',
    title: 'Gói Sapio',
    zone: 'G',
    roles: ['owner'],
    wave: 2,
    level: 'Vẽ',
    routes: ['/app/[tenant]/settings/plan'],
    note: 'Trạng thái gói, hai thẻ gói, chọn kỳ 1/3/12 tháng, thanh toán QR, lịch sử thanh toán (BR-83, BR-84). Hết hạn: mọi route khu nội bộ chuyển về đây, kèm bảng lịch đã đặt sau hạn chỉ để đọc (BR-82). Trang của tính năng bị khóa có bảng tiền nâng gói (BR-85, BR-87)',
  },
  {
    code: 'MH-63',
    title: 'Đăng nhập quản trị nền tảng',
    zone: 'H',
    roles: ['admin'],
    wave: 2,
    level: 'Nhẹ',
    routes: ['/admin/login'],
    note: 'Email + mật khẩu của tài khoản quản trị, phiên và cookie riêng (T-18); sai cửa báo câu chung của BR-76',
  },
  {
    code: 'MH-62',
    title: 'Gói và giá',
    zone: 'H',
    roles: ['admin'],
    wave: 2,
    level: 'Form',
    routes: ['/admin/plans'],
    note: 'Giá tháng, tính năng và giới hạn của từng gói (BR-83); mức giảm theo kỳ; đổi giá không ảnh hưởng kỳ đã trả',
  },
];

/** Screens that are signed off; every other screen with links is in progress. */
const APPROVED = new Set([
  'MH-02',
  'MH-05',
  'MH-06',
  'MH-15',
  'MH-16',
  'MH-17',
  'MH-18',
  'MH-24',
  'MH-26',
  'MH-27',
  'MH-28',
  'MH-29',
  'MH-30',
  'MH-31',
  'MH-36',
  'MH-38',
  'MH-39',
  'MH-40',
  'MH-42',
  'MH-43',
  'MH-44',
  'MH-45',
  'MH-46',
  'MH-47',
  'MH-48',
  'MH-49',
  'MH-51',
  'MH-57',
]);

/** Screens to agree on with the supervisor. */
export const mockScreens: (MockScreen & { status: ScreenStatus; links: ScreenLink[] })[] = (
  rows as MockScreen[]
).map((row) => ({
  ...row,
  status: APPROVED.has(row.code) ? 'approved' : built[row.code] ? 'in_progress' : 'todo',
  links: built[row.code] ?? [],
}));

const segments = (path: string) => path.split('/').filter(Boolean);

/** The screen a path inside `/app/[tenant]` belongs to, matching `[id]` against any segment. */
export function screenForAppPath(rest: string[]): (typeof mockScreens)[number] | undefined {
  return mockScreens.find((screen) =>
    screen.routes.some((route) => {
      const want = segments(route).slice(2);
      return (
        segments(route)[0] === 'app' &&
        want.length === rest.length &&
        want.every((part, i) => part.startsWith('[') || part === rest[i])
      );
    }),
  );
}

/** The screen a path inside `/admin` belongs to, matching `[id]` against any segment. */
export function screenForAdminPath(rest: string[]): (typeof mockScreens)[number] | undefined {
  return mockScreens.find((screen) =>
    screen.routes.some((route) => {
      const want = segments(route).slice(1);
      return (
        segments(route)[0] === 'admin' &&
        want.length === rest.length &&
        want.every((part, i) => part.startsWith('[') || part === rest[i])
      );
    }),
  );
}
