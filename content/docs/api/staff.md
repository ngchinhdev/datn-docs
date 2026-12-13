---
title: Nhân sự
description: Thành viên, lời mời, cấp nhân viên của cơ sở; nhận, từ chối lời mời bằng link hoặc từ trang Chọn cơ sở. Phần của hồ sơ, kỹ năng và phụ thu nằm ở chi tiết thành viên và chi tiết dịch vụ.
---

Nghiệp vụ ở [Nhân sự](../features/staff.md). Quy ước chung (cookie, lỗi, `Origin`, guard theo cơ sở và vai trò) ở [Quy ước API](./index.md).

## Danh sách

**Của một cơ sở** (#1 đến #12): có `{slug}` trong đường dẫn (`/v1/tenants/{slug}/...`), đi qua guard theo cơ sở và vai trò.

| # | Endpoint | Vai trò | Thành công | Lỗi nghiệp vụ | Quy tắc |
|---|---|---|---|---|---|
| 1 | `GET /v1/tenants/{slug}/members` | owner, manager | 200 | | BR-95.3, 95.39 |
| 2 | `GET /v1/tenants/{slug}/members/{memberId}` | owner | 200 | | BR-95.39 |
| 3 | `PUT /v1/tenants/{slug}/members/{memberId}` | owner | 200 | `OWNER_PROTECTED`, `MEMBER_DISABLED`, `TECHNICIAN_MUST_TAKE_BOOKINGS`, `BRANCH_ARCHIVED`, `NAME_TAKEN`, `SERVICE_ARCHIVED`, `STAFF_HAS_UPCOMING_APPOINTMENTS` | BR-95.4 đến 95.14, 95.19 đến 95.24 |
| 4 | `POST /v1/tenants/{slug}/members/{memberId}/disable` | owner | 200 | `OWNER_PROTECTED`, `MEMBER_DISABLED`, `STAFF_HAS_UPCOMING_APPOINTMENTS` | BR-95.7 |
| 5 | `GET /v1/tenants/{slug}/invitations` | owner, manager | 200 | | BR-95.3 |
| 6 | `POST /v1/tenants/{slug}/invitations` | owner, manager | 201 | `ALREADY_MEMBER`, `INVITATION_PENDING`, `INVITATION_LIMIT`, `BRANCH_ARCHIVED` | BR-95.30 đến 95.33 |
| 7 | `POST /v1/tenants/{slug}/invitations/{invitationId}/resend` | owner, manager | 200 | `INVITATION_NOT_PENDING`, `RATE_LIMITED` | BR-95.32, 95.34 |
| 8 | `POST /v1/tenants/{slug}/invitations/{invitationId}/revoke` | owner, manager | 200 | `INVITATION_NOT_PENDING` | BR-95.34 |
| 9 | `GET /v1/tenants/{slug}/staff-levels` | owner | 200 | | BR-95.15 |
| 10 | `POST /v1/tenants/{slug}/staff-levels` | owner | 201 | `NAME_TAKEN`, `STAFF_LEVEL_LIMIT` | BR-95.15 |
| 11 | `PATCH /v1/tenants/{slug}/staff-levels/{level}` | owner | 200 | `NAME_TAKEN` | BR-95.16 |
| 12 | `DELETE /v1/tenants/{slug}/staff-levels/{level}` | owner | 204 | `STAFF_LEVEL_NOT_LAST`, `STAFF_LEVEL_PROTECTED`, `STAFF_LEVEL_IN_USE` | BR-95.17 |

**Của người nhận lời mời** (#13 đến #18): không có `{slug}`, nên không qua guard theo cơ sở; không bị chặn khi gói hết hạn hay cơ sở bị khóa (BR-95.2).

| # | Endpoint | Ai gọi | Thành công | Lỗi nghiệp vụ | Quy tắc |
|---|---|---|---|---|---|
| 13 | `POST /v1/invitations/lookup` | Công khai, đọc phiên nếu có | 200 | `INVITATION_INVALID` | BR-95.35 |
| 14 | `POST /v1/invitations/accept` | Công khai, đọc phiên nếu có | 200, đặt cookie nếu chưa có phiên | `INVITATION_INVALID`, `INVITATION_OTHER_ACCOUNT`, `ALREADY_MEMBER`, `BRANCH_ARCHIVED`, `INVALID_CREDENTIALS`, `LOGIN_LOCKED` | BR-95.36 |
| 15 | `POST /v1/invitations/decline` | Công khai | 204 | `INVITATION_INVALID` | BR-95.37 |
| 16 | `GET /v1/auth/invitations` | Nhân sự đã đăng nhập | 200 | | BR-95.38 |
| 17 | `POST /v1/auth/invitations/{invitationId}/accept` | Nhân sự đã đăng nhập | 200 | `ALREADY_MEMBER`, `BRANCH_ARCHIVED` | BR-95.38 |
| 18 | `POST /v1/auth/invitations/{invitationId}/decline` | Nhân sự đã đăng nhập | 204 | | BR-95.38 |

Các endpoint của nhóm khác đổi theo, ghi ở trang đó:

| Endpoint | Đổi |
|---|---|
| [Dịch vụ #6, #8, #9](./services.md) | `staffCount`, `priceFromVnd` theo BR-95.28; `levels`, `staff`, `levelSurcharges`, `staffIds` |
| [Xác thực #4, #5](./auth.md) | Thành viên đã gỡ không còn trong danh sách và không vào được |
| [Chi nhánh và tài nguyên #1](./branch-settings.md) | `staffCount` chỉ đếm nhân viên đang nhận khách |
| [Xếp ca #1, #2](./shifts.md) | Hàng của lưới là nhân viên đang nhận khách (BR-96.4); ngừng nhận khách, đổi chi nhánh, gỡ thì xóa ca chưa bắt đầu (BR-96.18) |

## Thứ tự chung của #1 đến #12

1. Guard theo cơ sở và vai trò với `@Roles(...)` như ở bảng ([Quy ước API](./index.md#quyền-theo-cơ-sở-và-vai-trò)): 401 `UNAUTHENTICATED`, 403 `EMAIL_NOT_VERIFIED`, 404 `NOT_FOUND`, 403 `FORBIDDEN`, 403 `TENANT_LOCKED`, 402 `SUBSCRIPTION_EXPIRED`. Bước 3 của guard chỉ nhận thành viên chưa gỡ (BR-95.1).
2. Body hoặc tham số sai schema: 400 `VALIDATION_FAILED`. Schema không nhận trường lạ: trường thừa báo `INVALID_VALUE` ở chính trường đó.
3. Tìm đối tượng trong đường dẫn theo `tenant_id` (RLS, T-07). Không có, thuộc cơ sở khác, hoặc ngoài phạm vi của quản lý (BR-95.3): 404 `NOT_FOUND`.
4. Các bước riêng của từng endpoint, ghi dưới đây. Việc ghi nằm trong một transaction qua `withTenant()`. Vi phạm ràng buộc duy nhất, khóa ngoại hay `check` của DB (hai yêu cầu cùng lúc) trả đúng mã nghiệp vụ của ràng buộc đó, không trả 500.

## Giới hạn theo phiên

#1 đến #12, #16 đến #18: cùng hạn mức với [Chi nhánh và tài nguyên](./branch-settings.md#giới-hạn-theo-phiên), 300 `GET` và 60 yêu cầu ghi mỗi phút, `RATE_LIMITED` kèm `Retry-After`. #13 đến #15: 20 lần mỗi phút theo IP (BR-95.32). Hạn riêng của #7 và #6 ở BR-95.32.

## Mã lỗi của nhóm này

| Status | `code` | Trường thêm | Khi nào |
|---|---|---|---|
| 409 | `OWNER_PROTECTED` | | Gỡ, đổi vai trò của chủ cơ sở (BR-95.4) |
| 409 | `MEMBER_DISABLED` | | Sửa hoặc gỡ thành viên đã gỡ (BR-95.7) |
| 409 | `TECHNICIAN_MUST_TAKE_BOOKINGS` | | Tắt nhận khách của kỹ thuật viên (BR-95.10) |
| 409 | `BRANCH_ARCHIVED` | | Phạm vi, chi nhánh có cột lịch, hoặc chi nhánh của lời mời đã ngừng dùng (BR-95.5, 95.12, 95.36) |
| 409 | `NAME_TAKEN` | | Tên hiển thị trùng ở chi nhánh (BR-95.21); tên cấp trùng (BR-95.15) |
| 409 | `SERVICE_ARCHIVED` | | Kỹ năng gồm dịch vụ đã ngừng dùng (BR-95.23) |
| 409 | `STAFF_HAS_UPCOMING_APPOINTMENTS` | `count` | Còn lịch sắp tới khi gỡ, ngừng nhận khách, đổi chi nhánh có cột lịch (**áp dụng khi có lịch hẹn**) |
| 409 | `STAFF_LEVEL_LIMIT` | | Đã đủ 5 cấp (BR-95.15) |
| 409 | `STAFF_LEVEL_NOT_LAST` | | Xóa cấp không phải cấp cuối (BR-95.17) |
| 409 | `STAFF_LEVEL_PROTECTED` | | Xóa cấp 1 khi chỉ còn một cấp (BR-95.17) |
| 409 | `STAFF_LEVEL_IN_USE` | `staffCount`, `surchargeCount` | Còn nhân viên của thành viên đang làm hoặc phụ thu của biến thể đang dùng ở cấp (BR-95.17) |
| 409 | `ALREADY_MEMBER` | | Mời hoặc nhận lời mời của email đã là thành viên (BR-95.31, 95.36) |
| 409 | `INVITATION_PENDING` | `invitationId` | Email đã có lời mời đang chờ (BR-95.31) |
| 409 | `INVITATION_NOT_PENDING` | | Gửi lại, thu hồi lời mời đã nhận, từ chối, thu hồi (BR-95.34) |
| 409 | `INVITATION_LIMIT` | `limit`, `max` | `limit` là `daily` hoặc `pending` (BR-95.32) |
| 409 | `INVITATION_OTHER_ACCOUNT` | `sessionEmail` | Nhận lời mời khi đang đăng nhập email khác (BR-95.36) |
| 410 | `INVITATION_INVALID` | `reason`, `inviter`, `expiresAt` | `reason` là `expired`, `revoked`, `accepted`, `declined` hoặc `unknown` (BR-95.35). `inviter` là `{ name, email }` của người mời, có khi link có lời mời phía sau; `expiresAt` có với `expired`, `revoked`, `declined`. `unknown` không có hai trường kia. `detail`: "Link không còn dùng được." |

## Hình dạng dùng chung

Một dòng của danh sách thành viên (#1; #2 trả thêm [Chi tiết thành viên](#chi-tiết-thành-viên)):

```json
{
  "id": "0193…",
  "name": "Phạm Ngọc Lan",
  "email": "lan@tocmay.vn",
  "role": "technician",
  "branchId": "0193…",
  "branchName": "Tóc Mây Quận 3",
  "branchArchived": false,
  "createdAt": "2026-11-02T03:15:00.000Z",
  "disabledAt": null,
  "takesBookings": true,
  "staff": {
    "resourceId": "0193…",
    "branchId": "0193…",
    "branchName": "Tóc Mây Quận 3",
    "displayName": "Lan",
    "title": "Thợ",
    "bookableOnline": true,
    "level": 1,
    "archived": false
  }
}
```

- `name` là họ tên của tài khoản; `email` là email đăng nhập. `branchId` là phạm vi vào, `null` là mọi chi nhánh; khi đó `branchName` là `null`. `branchArchived` là `true` khi phạm vi, hoặc chi nhánh có cột lịch, là chi nhánh đã ngừng dùng (BR-95.9).
- `staff` là `null` khi thành viên chưa từng có cột lịch. Có tài nguyên thì có `staff`, kể cả khi đã ngừng dùng (`archived = true`). `takesBookings` là `true` khi `staff` có, `archived` là `false` và chi nhánh có cột lịch đang dùng (BR-95.10).
- Sắp theo vai trò (`owner`, `manager`, `receptionist`, `technician`), rồi `name` (BR-95.39).

### Chi tiết thành viên

Chi tiết (#2, trả về ở #3 và #4) là một dòng như trên, thêm:

```json
{
  "profile": {
    "displayName": "Lan",
    "title": "Thợ",
    "specialty": "Cắt layer, uốn",
    "bookableOnline": true,
    "fullName": "Phạm Ngọc Lan",
    "employeeCode": "NV02",
    "phone": "+84912345678"
  },
  "level": 1,
  "serviceIds": ["0193…", "0193…"],
  "upcomingAppointments": 0
}
```

- `profile`, `level`, `serviceIds` là `null` khi `staff` là `null`. `phone` là `null` khi không có. Email không nằm trong `profile`: nó thuộc tài khoản.
- `serviceIds` gồm cả dịch vụ đã ngừng dùng mà người đó còn kỹ năng.
- `upcomingAppointments` là số lịch sắp tới của người đó; **áp dụng khi có lịch hẹn**, trước đó luôn 0.

### Lời mời

```json
{
  "id": "0193…",
  "email": "thao.nguyen@email.vn",
  "role": "technician",
  "branchId": "0193…",
  "branchName": "Tóc Mây Quận 3",
  "takesBookings": true,
  "staffBranchId": "0193…",
  "invitedBy": { "name": "Nguyễn Ngọc Chính", "role": "owner" },
  "sentAt": "2026-11-07T03:05:00.000Z",
  "expiresAt": "2026-11-14T03:05:00.000Z",
  "status": "pending"
}
```

`status` là `pending` hoặc `expired` (suy ra từ `Clock`, BR-95.34). `branchId` là phạm vi; `null` là mọi chi nhánh. `staffBranchId` là chi nhánh có cột lịch, `null` khi không nhận khách.

### Cấp nhân viên

```json
{ "level": 2, "name": "Thợ chính", "staffCount": 2 }
```

`staffCount` đếm nhân viên của thành viên đang làm ở cấp, kể cả người đã ngừng nhận khách; hồ sơ của thành viên đã gỡ không tính.

## 1. Danh sách thành viên

Tham chiếu: [Danh sách thành viên](./reference/staff/membersList.mdx)

`GET /v1/tenants/{slug}/members?status=active|disabled|all&q=&online=`

| Tham số | Ghi chú |
|---|---|
| `status` | Mặc định `active` |
| `q` | Tối đa 80 ký tự; khớp họ tên, tên hiển thị hoặc email, chứa chuỗi, không phân biệt hoa thường và dấu |
| `online` | `1` là chỉ người có hồ sơ nhận đặt online |

Trả về 200 `{ "items": [...], "branches": [{ "id", "name" }] }`, mỗi phần tử của `items` như [Một dòng của danh sách](#hình-dạng-dùng-chung). Quản lý chỉ nhận phần trong phạm vi của họ (BR-95.3). `branches` là các chi nhánh đang dùng mà người gọi làm việc ở đó, sắp theo ngày tạo: mọi chi nhánh với chủ cơ sở và quản lý phạm vi tất cả, một chi nhánh với quản lý phạm vi một chi nhánh. Quản lý không đọc được API chi nhánh (BR-93.1), nên hộp mời lấy danh sách chi nhánh từ đây. Không phân trang: một cơ sở có vài chục thành viên; giao diện phân trang trên máy.

## 2. Chi tiết thành viên

Tham chiếu: [Chi tiết thành viên](./reference/staff/membersDetail.mdx)

`GET /v1/tenants/{slug}/members/{memberId}`

Trả về 200 với [Chi tiết thành viên](#chi-tiết-thành-viên). Xem được cả thành viên đã gỡ.

## 3. Lưu thành viên

Tham chiếu: [Lưu thành viên](./reference/staff/membersUpdate.mdx)

`PUT /v1/tenants/{slug}/members/{memberId}`

Một lần lưu vai trò, phạm vi, nhận khách trên lịch, hồ sơ, cấp và kỹ năng (BR-95.4 đến 95.25), như một thanh lưu ở MH-48.

| Trường | Kiểu | Bắt buộc | Ghi chú |
|---|---|---|---|
| `role` | `manager`, `receptionist`, `technician`, `owner` | Có | Với chủ cơ sở chỉ nhận `owner`; với người khác `owner` là sai (BR-95.4) |
| `branchId` | uuid hoặc `null` | Có | Phạm vi vào. `null` không dùng cho kỹ thuật viên; chủ cơ sở chỉ nhận `null` (BR-95.5) |
| `takesBookings` | boolean | Có | `false` với kỹ thuật viên: 409 `TECHNICIAN_MUST_TAKE_BOOKINGS` |
| `staffBranchId` | uuid hoặc `null` | Không | Chi nhánh có cột lịch. Bắt buộc khi `takesBookings` và `branchId` là `null`; có thì phải bằng `branchId` nếu `branchId` có giá trị (BR-95.12) |
| `profile` | đối tượng | Không | Không gửi thì hồ sơ không đổi. Gửi khi `takesBookings` là `false` thì bỏ qua, cả `level` và `serviceIds` cũng vậy: người không có cột lịch không có hồ sơ, cấp, kỹ năng. Trường bên dưới |
| `profile.displayName` | string, 1 đến 40 | Có (khi có `profile`) | Bỏ khoảng trắng hai đầu và thừa ở giữa (NFC) |
| `profile.title` | string, 0 đến 40 | Có | |
| `profile.specialty` | string, 0 đến 40 | Có | |
| `profile.bookableOnline` | boolean | Có | |
| `profile.fullName` | string, 1 đến 80 | Có | |
| `profile.employeeCode` | string, 0 đến 20 | Có | |
| `profile.phone` | string hoặc `null` | Có | Rỗng hoặc `null` là không có; có thì theo BR-93.5, lưu E.164 |
| `level` | integer | Không | Cấp có trong `staff_levels`; không gửi thì không đổi |
| `serviceIds` | mảng uuid | Không | Dịch vụ đang dùng; thay cả tập; không gửi thì không đổi |

Xử lý, sau các bước chung (#3):

1. Schema (bước chung 2). Lỗi theo trường: `role` (`INVALID_VALUE`), `branchId` (`INVALID_VALUE`: `null` với kỹ thuật viên, khác `null` với chủ cơ sở, BR-95.5), `staffBranchId` (`REQUIRED`, `INVALID_VALUE`), `profile.displayName` (`REQUIRED`, `TOO_LONG`), `profile.title`, `profile.specialty`, `profile.employeeCode` (`TOO_LONG`), `profile.fullName` (`REQUIRED`, `TOO_LONG`), `profile.phone` (`INVALID_VALUE`), `level` (`INVALID_VALUE`), `serviceIds` (`INVALID_VALUE` khi một id hai lần).
2. Khóa dòng thành viên (`SELECT ... FOR NO KEY UPDATE`). Có `serviceIds` (và người đó nhận khách) thì khóa mọi dịch vụ của cơ sở (`FOR SHARE`, theo `id`), rồi mới khóa dòng tài nguyên nhân viên nếu có; không thì khóa luôn dòng tài nguyên. Thành viên đã gỡ: **409** `MEMBER_DISABLED`. Chủ cơ sở gửi `role` khác `owner`: **409** `OWNER_PROTECTED`.
3. Tìm id trong body theo `tenant_id`: `branchId`, `staffBranchId`, `serviceIds` không thuộc cơ sở: **404** `NOT_FOUND`. Rồi chi nhánh đã ngừng dùng: **409** `BRANCH_ARCHIVED`; dịch vụ đã ngừng dùng trong `serviceIds`: **409** `SERVICE_ARCHIVED`. `level` không có trong `staff_levels`: **400** `VALIDATION_FAILED` ở `level` (dòng cấp được khóa `FOR KEY SHARE` tới hết transaction, nên xóa cấp chạy cùng lúc phải chờ).
4. Kiểm luật phạm vi và chi nhánh có cột lịch (BR-95.5, 95.12), báo **400** `VALIDATION_FAILED` ở `branchId` hoặc `staffBranchId`.
5. Vai trò `technician` mà `takesBookings = false`: **409** `TECHNICIAN_MUST_TAKE_BOOKINGS`.
6. Nhận khách trên lịch:
   - Chưa có tài nguyên và `takesBookings`: tạo tài nguyên loại nhân viên ở chi nhánh có cột lịch và hồ sơ trống (BR-95.11).
   - Có tài nguyên đang dùng, `takesBookings = false`: ngừng nhận khách (BR-95.14).
   - Có tài nguyên đã ngừng dùng, `takesBookings`: nhận khách lại (BR-95.14).
   - Đổi chi nhánh có cột lịch (BR-95.13).
   - **Áp dụng khi có lịch hẹn:** ngừng nhận khách, hoặc đổi chi nhánh có cột lịch, khi còn lịch sắp tới: **409** `STAFF_HAS_UPCOMING_APPOINTMENTS` kèm `count`.
   - Ngừng nhận khách hoặc đổi chi nhánh có cột lịch: xóa các dòng `shifts` của tài nguyên có `starts_at` sau `Clock.now()`, trong cùng transaction; ca đã bắt đầu giữ nguyên (BR-96.18, [Xếp ca](./shifts.md)). Ngừng nhận khách cũng đặt `withdrawn` cho các đơn nghỉ đang chờ duyệt của người đó trong transaction này (BR-99.16, [Nghỉ phép](./leave.md)). Nhận khách lại không dựng lại ca.
7. Hồ sơ, cấp, kỹ năng (nếu gửi): tên hiển thị trùng tài nguyên đang dùng khác cùng chi nhánh: **409** `NAME_TAKEN`. Mọi điều có thể từ chối được xét trước khi ghi dòng nào, nên một lần bị từ chối không để lại gì. Thay cả tập `staff_skills` của người đó cho dịch vụ đang dùng (BR-95.23); dòng của dịch vụ đã ngừng dùng không bị chạm tới. Thứ tự khóa khi ghi kỹ năng: dịch vụ trước, tài nguyên sau, cùng thứ tự với [Dịch vụ #9](./services.md#9-lưu-cả-dịch-vụ).
8. Ghi vai trò, phạm vi, `updated_at` của thành viên và của hồ sơ. Vi phạm chỉ mục duy nhất của tên tài nguyên do hai yêu cầu cùng lúc: **409** `NAME_TAKEN`; vi phạm khóa ngoại của cấp: **400** ở `level`.

Cùng transaction ghi một dòng nhật ký `member.updated` khi vai trò, phạm vi vào, chi nhánh có cột lịch hoặc cấp đổi; không đổi thì không ghi ([BR-63.1](../features/audit-log.md#thao-tác-được-ghi-br-631-br-632), BR-63.7).

Trả về 200 với [Chi tiết thành viên](#chi-tiết-thành-viên). **Áp dụng khi có lịch hẹn:** bỏ kỹ năng của người còn lịch sắp tới thì phản hồi có thêm `affectedAppointments` (số lịch cần xử lý, BR-95.24).

| Status | `code` | Câu hiển thị (MH-48) |
|---|---|---|
| 409 | `OWNER_PROTECTED` | "Chủ cơ sở không đổi được vai trò." |
| 409 | `MEMBER_DISABLED` | Tải lại: hiện chế độ chỉ đọc kèm nút "Mời lại" |
| 409 | `TECHNICIAN_MUST_TAKE_BOOKINGS` | Dưới công tắc: "Kỹ thuật viên luôn có cột trên lịch. Đổi vai trò nếu {tên} không nhận khách." |
| 409 | `BRANCH_ARCHIVED` | Dưới ô chi nhánh: "Chi nhánh {tên} đã ngừng dùng." |
| 409 | `NAME_TAKEN` | Dưới ô tên hiển thị: "Đã có người tên này ở chi nhánh này." |
| 409 | `SERVICE_ARCHIVED` | Hộp thông báo "Dịch vụ vừa ngừng dùng, tải lại trang." và tải lại |
| 409 | `STAFF_HAS_UPCOMING_APPOINTMENTS` | Hộp thông báo "Còn {count} lịch sắp tới của {tên}. Đổi người cho các lịch đó trước." |
| 404 | `NOT_FOUND` | Của `memberId`: trang 404 trong khung. Còn lại tải lại trang |

## 4. Gỡ thành viên

Tham chiếu: [Gỡ thành viên](./reference/staff/membersDisable.mdx)

`POST /v1/tenants/{slug}/members/{memberId}/disable`, không có body.

1. Khóa dòng thành viên. Chủ cơ sở: **409** `OWNER_PROTECTED`. Đã gỡ: **409** `MEMBER_DISABLED`.
2. **Áp dụng khi có lịch hẹn:** còn lịch sắp tới của người đó: **409** `STAFF_HAS_UPCOMING_APPOINTMENTS`.
3. Đặt `disabled_at` bằng `Clock.now()`. Có tài nguyên đang dùng thì đặt `archived_at`, xóa các dòng `shifts` của nó có `starts_at` sau `Clock.now()` và đặt `withdrawn` cho các đơn nghỉ đang chờ duyệt của nó, trong cùng transaction (BR-96.18, BR-99.16). Phiên của người đó không bị thu hồi: guard từ chối ở bước 3 từ lần gọi kế tiếp.

Cùng transaction ghi một dòng nhật ký `member.disabled` ([BR-63.1](../features/audit-log.md#thao-tác-được-ghi-br-631-br-632)).

Trả về 200 với [Chi tiết thành viên](#chi-tiết-thành-viên).

## 5. Danh sách lời mời

Tham chiếu: [Danh sách lời mời](./reference/staff/tenantInvitationsList.mdx)

`GET /v1/tenants/{slug}/invitations?status=waiting|all`

`status` mặc định `waiting`: lời mời đang chờ và hết hạn, mới gửi trước. `all` thêm lời mời đã nhận, từ chối, thu hồi. Trả về 200 `{ "items": [...] }`, mỗi phần tử như [Lời mời](#lời-mời), trong phạm vi của người gọi (BR-95.3).

## 6. Gửi lời mời

Tham chiếu: [Gửi lời mời](./reference/staff/tenantInvitationsCreate.mdx)

`POST /v1/tenants/{slug}/invitations`

| Trường | Kiểu | Bắt buộc | Ghi chú |
|---|---|---|---|
| `email` | string, email, tối đa 254 | Có | Chuẩn hóa: bỏ khoảng trắng hai đầu, chữ thường |
| `role` | `manager`, `receptionist`, `technician` | Có | `owner` là sai |
| `branchId` | uuid hoặc `null` | Có | Phạm vi vào, như BR-95.5 |
| `takesBookings` | boolean | Có | Kỹ thuật viên phải `true` |
| `staffBranchId` | uuid hoặc `null` | Không | Như [#3](#3-lưu-thành-viên) |

Xử lý, sau các bước chung:

1. Schema. Lỗi theo trường: `email` (`REQUIRED`, `INVALID_VALUE`), `role` (`INVALID_VALUE`), `branchId`, `takesBookings`, `staffBranchId` như BR-95.30 và BR-95.12.
2. Quản lý gửi `role = manager`, hoặc `branchId` ngoài phạm vi của mình (BR-95.3): **403** `FORBIDDEN`.
3. `branchId`, `staffBranchId` không thuộc cơ sở: **404**; chi nhánh đã ngừng dùng: **409** `BRANCH_ARCHIVED`.
4. Khóa dòng `tenants` của cơ sở (`FOR NO KEY UPDATE`) để các yêu cầu mời cùng cơ sở xếp hàng. Đếm lời mời mới hôm nay (giờ chi nhánh đầu tiên) và lời mời đang chờ: vượt thì **409** `INVITATION_LIMIT`.
5. Email là thành viên chưa gỡ: **409** `ALREADY_MEMBER`. Có lời mời đang chờ chưa quá hạn: **409** `INVITATION_PENDING` kèm `invitationId`. Lời mời quá hạn của email đó được đặt `expired`.
6. Tạo lời mời: token ngẫu nhiên 32 byte, lưu bản băm, `expires_at` bằng `Clock.now()` cộng 7 ngày. Đưa thư vào hàng đợi (BR-95.33) sau khi transaction ghi xong. Vi phạm chỉ mục duy nhất lời mời đang chờ của `(tenant_id, email)`: **409** `INVITATION_PENDING`.

Cùng transaction với bước 6 ghi một dòng nhật ký `invitation.sent` ([BR-63.1](../features/audit-log.md#thao-tác-được-ghi-br-631-br-632)); ghi nhật ký lỗi thì lời mời không được tạo (BR-63.8).

Trả về 201 với [Lời mời](#lời-mời).

| Status | `code` | Câu hiển thị (MH-47) |
|---|---|---|
| 409 | `ALREADY_MEMBER` | Dưới ô email: "Email này đã là nhân viên của cơ sở." |
| 409 | `INVITATION_PENDING` | Dưới ô email: "Email này đang có lời mời chờ nhận. Dùng Gửi lại ở bảng bên dưới." |
| 409 | `INVITATION_LIMIT` | Lỗi chung của hộp: "Hôm nay đã gửi đủ {max} lời mời." hoặc "Đang có {max} lời mời chờ nhận, thu hồi bớt rồi mời tiếp." |
| 409 | `BRANCH_ARCHIVED` | Dưới ô chi nhánh: "Chi nhánh {tên} đã ngừng dùng." |
| 403 | `FORBIDDEN` | Lỗi chung của hộp: "Vai trò hoặc chi nhánh này bạn chưa mời được." |

## 7. Gửi lại lời mời

Tham chiếu: [Gửi lại lời mời](./reference/staff/tenantInvitationsResend.mdx)

`POST /v1/tenants/{slug}/invitations/{invitationId}/resend`, không có body.

1. Lời mời đã nhận, từ chối, thu hồi: **409** `INVITATION_NOT_PENDING`. Quản lý với lời mời vai Quản lý: **403** `FORBIDDEN`.
2. Lần gửi gần nhất cách chưa tới 60 giây: **429** `RATE_LIMITED` kèm `Retry-After`.
3. Tạo token mới, đặt `sent_at` bằng `Clock.now()` và `expires_at` cộng 7 ngày, bỏ token cũ. Đưa thư vào hàng đợi.

Trả về 200 với [Lời mời](#lời-mời) (`status = pending`).

## 8. Thu hồi lời mời

Tham chiếu: [Thu hồi lời mời](./reference/staff/tenantInvitationsRevoke.mdx)

`POST /v1/tenants/{slug}/invitations/{invitationId}/revoke`, không có body.

Lời mời đang chờ thì đặt `revoked`. Hết hạn, đã nhận, từ chối, thu hồi: **409** `INVITATION_NOT_PENDING`. Quản lý với lời mời vai Quản lý: **403** `FORBIDDEN`. Cùng transaction ghi một dòng nhật ký `invitation.revoked` ([BR-63.1](../features/audit-log.md#thao-tác-được-ghi-br-631-br-632)). Trả về 200 với [Lời mời](#lời-mời) (`status = revoked`).

## 9. Danh sách cấp nhân viên

Tham chiếu: [Danh sách cấp nhân viên](./reference/staff/staffLevelsList.mdx)

`GET /v1/tenants/{slug}/staff-levels`

Trả về 200 `{ "items": [...] }`, mỗi phần tử như [Cấp nhân viên](#cấp-nhân-viên), sắp theo `level`.

## 10. Thêm cấp

Tham chiếu: [Thêm cấp nhân viên](./reference/staff/staffLevelsAdd.mdx)

`POST /v1/tenants/{slug}/staff-levels`, body `{ "name": "..." }`, 1 đến 40 ký tự.

Khóa dòng `tenants` của cơ sở (`FOR NO KEY UPDATE`) để hai lần thêm xếp hàng: khóa các dòng cấp hiện có không đủ, vì lần chờ không thấy cấp mà lần kia vừa thêm. Đã đủ 5 cấp: **409** `STAFF_LEVEL_LIMIT`. Tên trùng cấp khác (không phân biệt hoa thường): **409** `NAME_TAKEN`. Tạo cấp có `level` bằng lớn nhất cộng 1. Trả về 201 với một phần tử như [Cấp nhân viên](#cấp-nhân-viên).

| Status | `code` | Câu hiển thị (MH-47) |
|---|---|---|
| 409 | `NAME_TAKEN` | "Đã có cấp tên này." |
| 409 | `STAFF_LEVEL_LIMIT` | "Tối đa 5 cấp." |

## 11. Đổi tên cấp

Tham chiếu: [Đổi tên cấp nhân viên](./reference/staff/staffLevelsRename.mdx)

`PATCH /v1/tenants/{slug}/staff-levels/{level}`, body `{ "name": "..." }`. Giữ nguyên tên và chỉ đổi hoa thường không phải trùng. Cấp không có, hoặc `level` không phải số từ 1 đến 5: 404. Trả về 200 với một phần tử như [Cấp nhân viên](#cấp-nhân-viên).

## 12. Xóa cấp

Tham chiếu: [Xóa cấp nhân viên](./reference/staff/staffLevelsRemove.mdx)

`DELETE /v1/tenants/{slug}/staff-levels/{level}`

1. Khóa dòng `tenants` của cơ sở, rồi các dòng cấp (`FOR UPDATE`). Cấp không có: **404** `NOT_FOUND`.
2. Cấp 1 khi chỉ còn một cấp: **409** `STAFF_LEVEL_PROTECTED`. Cấp không phải cấp lớn nhất: **409** `STAFF_LEVEL_NOT_LAST`.
3. Đếm nhân viên của thành viên đang làm ở cấp (kể cả đã ngừng nhận khách) và phụ thu của biến thể đang dùng ở cấp (kể cả biến thể của dịch vụ đã ngừng dùng). Còn: **409** `STAFF_LEVEL_IN_USE` kèm `staffCount`, `surchargeCount`. Khóa ngoại chờ khóa `FOR UPDATE` của dòng cấp: một nhân viên được đặt vào cấp trước đó thì được đếm; sau đó thì lần lưu nhân viên chờ rồi báo lỗi ở `level` ([#3](#3-lưu-thành-viên) bước 8).
4. Đặt `level` về 1 cho hồ sơ của thành viên đã gỡ ở cấp đó, xóa dòng phụ thu của biến thể đã xóa ở cấp đó (BR-95.17), rồi xóa dòng cấp. Lịch đã đặt không đổi (BR-95.29).

Trả về 204.

| Status | `code` | Câu hiển thị (MH-47) |
|---|---|---|
| 409 | `STAFF_LEVEL_IN_USE` | "Còn {staffCount} người ở cấp này." hoặc "Còn phụ thu của cấp này ở {surchargeCount} biến thể." hoặc cả hai nối bằng " "; nút "Xóa" khóa sẵn kèm dòng phụ như vậy |
| 409 | `STAFF_LEVEL_NOT_LAST`, `STAFF_LEVEL_PROTECTED` | Tải lại bảng bên |

## 13. Xem lời mời

Tham chiếu: [Xem lời mời](./reference/staff/invitationsLookup.mdx)

`POST /v1/invitations/lookup`, body `{ "token": "..." }`. Token trong body, không trong URL của API, để không vào log truy cập.

Trả về 200:

```json
{
  "tenant": { "slug": "toc-may", "name": "Salon Tóc Mây", "monogram": "M" },
  "email": "thao.nguyen@email.vn",
  "role": "technician",
  "branchName": "Tóc Mây Quận 3",
  "invitedBy": "Nguyễn Ngọc Chính, chủ cơ sở",
  "expiresAt": "2026-11-14T03:05:00.000Z",
  "account": "new",
  "session": "none"
}
```

- `account`: `new` khi email chưa có tài khoản hoặc tài khoản chưa xác thực email; `existing` khi đã xác thực (BR-95.36).
- `session`: `none` khi chưa đăng nhập; `same` khi đang đăng nhập đúng email; `other` khi đang đăng nhập email khác (kèm `sessionEmail`).
- `branchName` là `null` với phạm vi "tất cả".
- Link không dùng được: **410** `INVITATION_INVALID` với `reason` (BR-95.35). Link có lời mời phía sau thêm `inviter` (`{ name, email }`) và, trừ `accepted`, `expiresAt`; link không có lời mời (`unknown`) không có hai trường đó. Trang lời mời không dùng được dùng chúng cho nút "Liên hệ {người mời}" và dòng giờ hết hạn.

## 14. Nhận lời mời bằng link

Tham chiếu: [Nhận lời mời bằng link](./reference/staff/invitationsAccept.mdx)

`POST /v1/invitations/accept`

| Trường | Kiểu | Bắt buộc | Ghi chú |
|---|---|---|---|
| `token` | string | Có | |
| `fullName` | string, 1 đến 80 | Khi `account = new` | |
| `password` | string, 1 đến 1024 | Khi `account = new` hoặc `existing` mà chưa đăng nhập đúng email | `new`: kiểm BR-73; `existing`: không kiểm độ dài (BR-73.5) |

Xử lý, theo thứ tự:

1. Schema; lỗi theo trường: `fullName` (`REQUIRED`, `TOO_LONG`), `password` (`REQUIRED`).
2. Đọc lời mời theo bản băm của token (`withInvitation`, T-07). Không dùng được: **410** `INVITATION_INVALID`.
3. Phiên đang có của email khác: **409** `INVITATION_OTHER_ACCOUNT`.
4. `account = new`: mật khẩu theo BR-73 (`TOO_SHORT`, `TOO_LONG`, `TOO_COMMON` ở `password`: 400); lời mời vẫn nhận được. `existing` chưa đăng nhập: so mật khẩu bằng argon2id và đếm sai chung với đăng nhập (BR-76): **401** `INVALID_CREDENTIALS`, **423** `LOGIN_LOCKED`.
5. Một transaction qua `withTenant()`: khóa dòng lời mời; còn `pending` chưa hết hạn thì tiếp, không thì **410**. Chi nhánh đã ngừng dùng: **409** `BRANCH_ARCHIVED`. Đã là thành viên chưa gỡ: **409** `ALREADY_MEMBER`.
6. Tạo hoặc ghi đè tài khoản (`account = new`: đặt `email_verified_at`, thu hồi mã xác thực cũ, thu hồi phiên cũ của tài khoản chưa xác thực). Tạo thành viên, hoặc mở lại thành viên đã gỡ (BR-95.8). Nhận khách thì tạo hoặc mở tài nguyên và hồ sơ trống (BR-95.11). Đặt lời mời `accepted`.
7. Chưa có phiên thì tạo phiên `staff` với `remember = false` và đặt cookie. Ghi `users.last_tenant_id`.

Cùng transaction với bước 5 và 6 ghi một dòng nhật ký `invitation.accepted` (người là tài khoản vừa nhận; [BR-63.1](../features/audit-log.md#thao-tác-được-ghi-br-631-br-632)); #17 ghi cùng dòng đó.

Trả về 200 `{ "user": { "id", "email", "name" }, "redirectTo": "/app/toc-may/calendar" }`. `redirectTo` theo vai trò như [đăng nhập](./auth.md): Lịch, hoặc Lịch của tôi với kỹ thuật viên.

| Status | `code` | Câu hiển thị (MH-05) |
|---|---|---|
| 410 | `INVITATION_INVALID` | Chuyển sang trang lời mời không dùng được theo `reason` |
| 409 | `INVITATION_OTHER_ACCOUNT` | Thẻ báo "Lời mời này gửi cho {email}", nút "Đăng xuất" |
| 409 | `ALREADY_MEMBER` | `Notice`: "Bạn đã là nhân viên của {cơ sở}." kèm nút "Vào cơ sở" |
| 409 | `BRANCH_ARCHIVED` | `Notice`: "Chi nhánh trong lời mời không còn. Liên hệ {người mời}." |
| 401 | `INVALID_CREDENTIALS` | Dưới ô mật khẩu: câu của đăng nhập, kèm số lần còn lại từ lần sai thứ 3 |
| 423 | `LOGIN_LOCKED` | Dưới ô mật khẩu: câu khóa của đăng nhập |

## 15. Từ chối lời mời bằng link

Tham chiếu: [Từ chối lời mời bằng link](./reference/staff/invitationsDecline.mdx)

`POST /v1/invitations/decline`, body `{ "token": "..." }`. Lời mời không dùng được: **410** `INVITATION_INVALID`. Đặt `declined`. Trả về 204. Không cần đăng nhập: người nhận link từ chối được dù chưa có tài khoản.

## 16. Lời mời của tài khoản

Tham chiếu: [Lời mời của tài khoản](./reference/staff/accountInvitationsList.mdx)

`GET /v1/auth/invitations`

Đọc lời mời đang chờ chưa hết hạn của email của phiên, trong `withUser(userId, ...)` (T-07). Trả về 200 `{ "items": [...] }`:

```json
{ "id": "0193…", "tenant": { "slug": "toc-may", "name": "Salon Tóc Mây", "monogram": "M" }, "role": "technician", "branchName": "Tóc Mây Quận 3", "expiresAt": "2026-11-14T03:05:00.000Z" }
```

Sắp theo `expiresAt` tăng dần (BR-95.38).

## 17. Nhận lời mời từ Chọn cơ sở

Tham chiếu: [Nhận lời mời từ Chọn cơ sở](./reference/staff/accountInvitationsAccept.mdx)

`POST /v1/auth/invitations/{invitationId}/accept`, không có body. Cần phiên `staff` đã xác thực email.

Lời mời không phải của email phiên: **404** `NOT_FOUND`. Không còn dùng được: **410** `INVITATION_INVALID`. Xử lý như [#14](#14-nhận-lời-mời-bằng-link) từ bước 5, không cần mật khẩu. Trả về 200 `{ "redirectTo": "..." }`.

## 18. Từ chối lời mời từ Chọn cơ sở

Tham chiếu: [Từ chối lời mời từ Chọn cơ sở](./reference/staff/accountInvitationsDecline.mdx)

`POST /v1/auth/invitations/{invitationId}/decline`, không có body. Như [#17](#17-nhận-lời-mời-từ-chọn-cơ-sở) cho 404 và 410. Trả về 204.

## Thử trong Scalar

Mọi tài khoản mẫu có mật khẩu `123456`. Dữ liệu mẫu của `toc-may` và `la-sen` như ở [Chi nhánh và tài nguyên](./branch-settings.md#thử-trong-scalar) và [Dịch vụ](./services.md#thử-trong-scalar), kèm nhân sự:

| Cơ sở | Thành viên (vai trò, phạm vi, cột lịch, cấp) |
|---|---|
| `toc-may` | `chinh@tocmay.vn` chủ; `hung@tocmay.vn` quản lý, Quận 3, cột lịch "Hùng", cấp 2; `datlai@tocmay.vn` quản lý, mọi chi nhánh; `mai@tocmay.vn` kỹ thuật viên, cột "Mai", cấp 2; `lan@tocmay.vn` kỹ thuật viên, cột "Lan", cấp 1; `linh.pham@email.vn`, `sapkhoa@tocmay.vn`, `dakhoa@tocmay.vn` lễ tân, Quận 3, không cột. Ba cấp: Thợ, Thợ chính, Thợ cả |
| `la-sen` | `ha.le@lasen.vn` chủ; `khoa@lasen.vn` quản lý; `thao@lasen.vn` (cột "Thảo") và `ngan@lasen.vn` (cột "Ngân") kỹ thuật viên; `linh.pham@email.vn` lễ tân. Một cấp "Cấp 1" |
| `nail-ha-vy` | `havy.nail@email.vn` chủ; `linh.pham@email.vn` lễ tân; `nam.tran@email.vn` kỹ thuật viên, cột "Nam". Một cấp "Cấp 1" |

Mai, Lan và Hùng làm được cả ba dịch vụ của Tóc Mây (Cắt tóc, Gội sấy, Nhuộm tóc); Thảo và Ngân làm được cả bốn dịch vụ của Lá Sen. Phụ thu theo cấp của hai biến thể Nhuộm tóc ở [Dịch vụ](./services.md#thử-trong-scalar).

Lời mời mẫu, với token cố định để Scalar dùng được (hạn một năm, như link đặt lại mật khẩu mẫu):

| Token | Cơ sở | Email | Trạng thái |
|---|---|---|---|
| `moi-thao` | `toc-may` | `thao.nguyen@email.vn` (chưa có tài khoản) | Đang chờ, Kỹ thuật viên Quận 3, nhận khách |
| `moi-nam` | `la-sen` | `nam.tran@email.vn` (có tài khoản) | Đang chờ, Lễ tân |
| `moi-nam-toc-may` | `toc-may` | `nam.tran@email.vn` | Đang chờ, Lễ tân Quận 3 |
| `moi-khoa-het-han` | `toc-may` | `khoa.do@email.vn` | Hết hạn, Lễ tân, do `hung@tocmay.vn` gửi |
| `moi-ngoc-thu-hoi` | `toc-may` | `ngoc.le@email.vn` | Đã thu hồi |
| `moi-linh-da-nhan` | `la-sen` | `linh.pham@email.vn` | Đã nhận |
| `moi-da-tu-choi` | `toc-may` | `minh.vu@email.vn` | Đã từ chối |

Danh sách ca nằm ở `apps/api/src/openapi/examples/staff.ts`, và một test chạy từng ca theo thứ tự của bảng trên dữ liệu mẫu để kiểm kết quả ghi dưới đây. Ca nào làm đổi dữ liệu thì chạy lại cho kết quả khác; `db:seed -- --reset` đưa về như ban đầu.

| Ca | Endpoint | Đăng nhập là | Đầu vào | Kết quả |
|---|---|---|---|---|
| Danh sách thành viên | #1 | `chinh@tocmay.vn` | `slug = toc-may` | 200, chủ cơ sở đứng đầu, rồi quản lý, lễ tân, kỹ thuật viên (Lan, Mai) |
| Quản lý xem trong phạm vi | #1 | `hung@tocmay.vn` | `slug = toc-may` | 200, chỉ thành viên có phạm vi Quận 3, không có chủ cơ sở |
| Lễ tân xem | #1 | `linh.pham@email.vn` | `slug = toc-may` | 403 `FORBIDDEN` |
| Không thuộc cơ sở | #1 | `ha.le@lasen.vn` | `slug = toc-may` | 404 `NOT_FOUND` |
| Chi tiết Mai | #2 | `chinh@tocmay.vn` | Mai | 200, hồ sơ, `level` 2, `serviceIds` có ba dịch vụ của Tóc Mây |
| Đổi vai lễ tân sang quản lý | #3 | `chinh@tocmay.vn` | Linh, `role` `manager`, Quận 3, `takesBookings` `false` | 200 |
| Chủ cơ sở đổi vai | #3 | `chinh@tocmay.vn` | Chính, `role` `manager` | 409 `OWNER_PROTECTED` |
| Tắt nhận khách của kỹ thuật viên | #3 | `chinh@tocmay.vn` | Mai, `takesBookings` `false` | 409 `TECHNICIAN_MUST_TAKE_BOOKINGS` |
| Chủ bật nhận khách | #3 | `chinh@tocmay.vn` | Chính, `takesBookings` `true`, `staffBranchId` Quận 3 | 200, `staff.displayName` "Chính", cấp 1, không kỹ năng |
| Đổi hồ sơ và kỹ năng | #3 | `chinh@tocmay.vn` | Mai, thế mạnh "Nhuộm, uốn, tạo kiểu", `serviceIds` Cắt tóc và Nhuộm tóc | 200, `serviceIds` có hai dịch vụ, Gội sấy mất khỏi kỹ năng |
| Tên hiển thị trùng | #3 | `chinh@tocmay.vn` | Mai, `displayName` "lan" | 409 `NAME_TAKEN` |
| Gỡ lễ tân | #4 | `chinh@tocmay.vn` | Linh | 200, `disabledAt` có giá trị |
| Gỡ chủ cơ sở | #4 | `chinh@tocmay.vn` | Chính | 409 `OWNER_PROTECTED` |
| Xem lời mời | #13 | Chưa đăng nhập | `moi-thao` | 200, `account` `new`, `session` `none` |
| Xem lời mời, có tài khoản | #13 | Chưa đăng nhập | `moi-nam` | 200, `account` `existing` |
| Link hết hạn | #13 | Chưa đăng nhập | `moi-khoa-het-han` | 410 `INVITATION_INVALID`, `reason` `expired` |
| Link đã thu hồi | #13 | Chưa đăng nhập | `moi-ngoc-thu-hoi` | 410, `reason` `revoked` |
| Link đã nhận | #13 | Chưa đăng nhập | `moi-linh-da-nhan` | 410, `reason` `accepted` |
| Link lạ | #13 | Chưa đăng nhập | `gõ-sai` | 410, `reason` `unknown` |
| Mời kỹ thuật viên | #6 | `chinh@tocmay.vn` | `moi@email.vn`, `technician`, Quận 3, `takesBookings` `true` | 201, thư trong Mailpit |
| Quản lý mời quản lý | #6 | `hung@tocmay.vn` | `role` `manager` | 403 `FORBIDDEN` |
| Mời email đang làm | #6 | `chinh@tocmay.vn` | `mai@tocmay.vn` | 409 `ALREADY_MEMBER` |
| Mời email đang có lời mời | #6 | `chinh@tocmay.vn` | `thao.nguyen@email.vn` | 409 `INVITATION_PENDING` |
| Danh sách lời mời | #5 | `chinh@tocmay.vn` | `status = waiting` | 200, `moi@email.vn`, `nam.tran@email.vn`, `thao.nguyen@email.vn` (`pending`) và `khoa.do@email.vn` (`expired`) |
| Gửi lại ngay | #7 | `chinh@tocmay.vn` | Lời mời vừa gửi | 429 `RATE_LIMITED` |
| Mời lại lời mời hết hạn | #7 | `chinh@tocmay.vn` | Lời mời của `khoa.do@email.vn` | 200, `status` `pending`; link `moi-khoa-het-han` thành `unknown` |
| Thu hồi | #8 | `chinh@tocmay.vn` | Lời mời vừa gửi cho `moi@email.vn` | 200, `revoked` |
| Thu hồi lần nữa | #8 | `chinh@tocmay.vn` | Lời mời đó | 409 `INVITATION_NOT_PENDING` |
| Danh sách cấp | #9 | `chinh@tocmay.vn` | `slug = toc-may` | 200, ba cấp Thợ, Thợ chính, Thợ cả; `staffCount` 2, 2, 0 |
| Thêm cấp | #10 | `chinh@tocmay.vn` | "Chuyên gia" | 201, `level` 4 |
| Đổi tên cấp trùng tên cấp khác | #11 | `chinh@tocmay.vn` | Cấp 4, "thợ chính" | 409 `NAME_TAKEN` |
| Đổi tên cấp | #11 | `chinh@tocmay.vn` | Cấp 4, "Chuyên viên" | 200, `level` 4, `name` "Chuyên viên" |
| Đặt Mai ở cấp cuối | #3 | `chinh@tocmay.vn` | Mai, `level` 4 | 200, `level` 4 |
| Xóa cấp cuối còn người | #12 | `chinh@tocmay.vn` | Cấp 4 | 409 `STAFF_LEVEL_IN_USE`, `staffCount` 1, `surchargeCount` 0 |
| Xóa cấp không phải cấp cuối | #12 | `chinh@tocmay.vn` | Cấp 2 | 409 `STAFF_LEVEL_NOT_LAST` |
| Thêm cấp thứ năm | #10 | `chinh@tocmay.vn` | "Chuyên gia cao cấp" | 201, `level` 5 |
| Đủ 5 cấp | #10 | `chinh@tocmay.vn` | "Cấp thứ sáu" | 409 `STAFF_LEVEL_LIMIT` |
| Lời mời của tài khoản | #16 | `nam.tran@email.vn` | | 200, lời mời của `la-sen` và `toc-may` |
| Nhận từ Chọn cơ sở | #17 | `nam.tran@email.vn` | Lời mời của `toc-may` | 200, `redirectTo` là `/app/toc-may/calendar` |
| Nhận, mật khẩu ngắn | #14 | Chưa đăng nhập | `moi-thao`, mật khẩu `123456` | 400 `VALIDATION_FAILED`, `password` `TOO_SHORT` |
| Nhận, tài khoản mới | #14 | Chưa đăng nhập | `moi-thao`, `fullName`, mật khẩu 15 ký tự | 200, cookie phiên, `redirectTo` là `/app/toc-may/my/schedule` |
| Nhận khi đang đăng nhập email khác | #14 | `chinh@tocmay.vn` | `moi-nam` | 409 `INVITATION_OTHER_ACCOUNT` |
| Nhận, tài khoản có sẵn | #14 | Chưa đăng nhập | `moi-nam`, mật khẩu `123456` | 200, cookie phiên, `redirectTo` là `/app/la-sen/calendar` |
