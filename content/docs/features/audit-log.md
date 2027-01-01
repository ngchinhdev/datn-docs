---
title: Nhật ký thao tác
description: Thao tác nhạy cảm được ghi một dòng cùng transaction; chỉ thêm, giữ 12 tháng; chủ cơ sở lọc, xem và xuất CSV.
---

## Phạm vi

| Có trong tính năng này | Ở tính năng khác |
|---|---|
| Bảng `audit_logs`, dịch vụ ghi nhật ký, các thao tác của Nhân sự, Dịch vụ và Nghỉ phép (BR-63.1) | Nhật ký của quản trị nền tảng (khóa, mở khóa, gia hạn thủ công): `platform_audit_logs`, BR-75 |
| Đọc có lọc, phân trang, danh sách người, xuất CSV (MH-57) | Thao tác của tính năng chưa làm: mục "Để sau" |
| Chặn sửa, xóa và script dọn sau 12 tháng | Cô lập giữa các cơ sở: [Cô lập dữ liệu](../architecture/tenant-isolation.md) |

## Để sau

Mỗi thao tác dưới đây có mã riêng. Tính năng nào làm sau thì ghi nhật ký **trong cùng bước** làm ra thao tác đó: thêm mã vào `AUDIT_ACTIONS` của `packages/shared`, ghi cùng transaction (BR-63.8), thêm câu "Chi tiết" (BR-63.17) và một dòng AC.

| Mã | Khi nào ghi | Tính năng |
|---|---|---|
| `customers.exported` | Xuất danh sách khách | Khách hàng (MH-32), giai đoạn 3 |
| `commission_rule.saved` | Thêm, sửa quy tắc hoa hồng (BR-41) | Hoa hồng (MH-56), giai đoạn 5 |
| `commission_period.closed` | Chốt kỳ hoa hồng (BR-42) | Hoa hồng (MH-56), giai đoạn 5 |

## Khái niệm

| Tên | Trong code | Nghĩa |
|---|---|---|
| Nhật ký thao tác | `audit_logs` | Danh sách chỉ thêm các thao tác nhạy cảm của một cơ sở |
| Dòng nhật ký | `AuditLogEntry` | Một thao tác: giờ, người, mã, đối tượng, `data`, `request_id` |
| Mã thao tác | `action` | Mã ổn định `nhóm.sự_kiện`, như `service.price_changed`. Không đổi sau khi đã ghi |
| Người | `actor` | Tài khoản làm thao tác, hoặc "Hệ thống" khi không có người (`actor_user_id` rỗng) |
| Đối tượng | `target` | Thứ bị thao tác: loại, id, nhãn |
| Chụp lại | `actor_name`, `actor_role`, `target_label` | Giá trị tại lúc làm, vì tên và vai trò có thể đổi sau |
| Câu "Chi tiết" | `auditDetail(action, data)` | Chữ hiển thị sinh từ mã và `data`, ở `packages/shared` |

## Quy tắc

### Thao tác được ghi (BR-63.1, BR-63.2)

| Mã | Quy tắc |
|---|---|
| BR-63.1 | Các thao tác dưới đây ghi **đúng một dòng** khi thành công. Ngoài bảng, không thao tác nào của Nhân sự, Dịch vụ và Nghỉ phép ghi nhật ký (gửi lại và từ chối lời mời, tạo dịch vụ, nhóm dịch vụ, cấp nhân viên, hồ sơ, kỹ năng, bật tắt nhận khách, thứ tự, gửi và rút đơn nghỉ, lưu, đổi và hoàn tác cách xử lý một lịch) |
| BR-63.2 | Thao tác của tính năng chưa làm có mã giữ chỗ ở mục "Để sau". Mã giữ chỗ chưa nằm trong `AUDIT_ACTIONS`, nên chưa lọc và chưa ghi được |

Mã ghi ngay:

| Mã | Khi nào | Người | Đối tượng (loại, nhãn) | `data` |
|---|---|---|---|---|
| `invitation.sent` | Gửi lời mời mới ([Nhân sự #6](../api/staff.md#6-gửi-lời-mời)) | Người gửi (chủ cơ sở, quản lý) | `invitation`, email của lời mời | `role`, `branchId`, `branchName` (rỗng là mọi chi nhánh), `takesBookings`, `expiresAt` |
| `invitation.revoked` | Thu hồi lời mời đang chờ ([#8](../api/staff.md#8-thu-hồi-lời-mời)) | Người thu hồi | `invitation`, email | `role`, `branchId`, `branchName` |
| `invitation.accepted` | Nhận lời mời, bằng link ([#14](../api/staff.md#14-nhận-lời-mời-bằng-link)) hoặc từ Chọn cơ sở ([#17](../api/staff.md#17-nhận-lời-mời-từ-chọn-cơ-sở)) | Người nhận: tài khoản vừa nhận, vai trò của lời mời | `invitation`, email | `role`, `branchId`, `branchName`, `reopened` (`true` khi mở lại thành viên đã gỡ, BR-95.8) |
| `member.updated` | `PUT` thành viên ([#3](../api/staff.md#3-lưu-thành-viên)) làm đổi vai trò, phạm vi vào, chi nhánh có cột lịch hoặc cấp (BR-63.7) | Chủ cơ sở | `member`, họ tên của thành viên | Trường đổi: `role`, `branch`, `staffBranch`, `level` (dạng trước → sau) |
| `member.disabled` | Gỡ thành viên ([#4](../api/staff.md#4-gỡ-thành-viên)) | Chủ cơ sở | `member`, họ tên | `role`, `branchId`, `branchName` của thành viên lúc bị gỡ |
| `service.price_changed` | `PUT` dịch vụ ([Dịch vụ #9](../api/services.md#9-lưu-cả-dịch-vụ)) làm đổi một trường quyết định giá | Chủ cơ sở | `service`, tên dịch vụ lúc lưu | `variants`: mỗi biến thể có trường giá đổi, dạng trước → sau |
| `leave.approved` | Duyệt đơn nghỉ ([Nghỉ phép #11](../api/leave.md#11-duyệt)), cùng transaction với việc áp các cách xử lý (BR-99.37) | Người duyệt (chủ cơ sở, quản lý) | `leave_request`, tên hiển thị của người nghỉ | `staffName`, `firstDate`, `lastDate`, `from`, `to` (rỗng là cả ngày), `swapped`, `moved`, `cancelled` |
| `leave.rejected` | Từ chối đơn nghỉ ([Nghỉ phép #12](../api/leave.md#12-từ-chối), BR-99.34) | Người từ chối | `leave_request`, tên hiển thị của người nghỉ | `staffName`, `firstDate`, `lastDate`, `from`, `to`, `reason` |
| `policy.updated` | `PUT` chính sách đặt lịch ([Khách tự đổi, hủy và không đến #10](../api/customer-changes.md#10-sửa-chính-sách-đặt-lịch)) làm đổi ít nhất một trường (BR-101.45) | Chủ cơ sở | `booking_policies`, "Chính sách đặt lịch" | Mỗi trường đổi dạng trước → sau: `minLeadMinutes`, `maxDaysAhead`, `changeCutoffMinutes`, `maxReschedules`, `noShowAfterMinutes`, `depositAfterNoShows`, `forcedDepositVnd`, `refundRules` |
| `deposit.refunded` | Tạo khoản hoàn cọc tự động: khách hủy, cơ sở hủy, hoặc tiền cọc về muộn (hết chỗ hay lịch đã hủy) ([Đặt cọc và hoàn cọc](./deposit.md), BR-102.36, BR-102.43), cùng transaction với việc đó | Người hủy khi là nhân sự (lễ tân, người duyệt nghỉ phép); **Hệ thống** khi khách tự hủy hay hoàn muộn | `appointment`, "{HH:mm dd/MM} · {khách}" | `amountVnd`, `percent`, `trigger` (`customer_cancel`, `tenant_cancel`, `late_payment`) |
| `invoice.discount_applied` | Đặt, đổi hay gỡ giảm giá của hóa đơn nháp ([Hóa đơn #8](../api/invoices.md#8-đặt-giảm-giá), BR-103.15); không ghi khi đặt y nguyên | Người đặt (chủ cơ sở, quản lý) | `invoice`, "{số} · {khách}" | `invoiceNumber`, `before`, `after` (mỗi giá trị là `null` hay `{ kind, value, amountVnd, reason }`; `after` rỗng là gỡ) |
| `payment.collected` | Thu xong một hóa đơn, cùng transaction với việc hóa đơn thành `paid` ([Hóa đơn và thu tiền](./invoices.md), BR-103.30) | Người tạo lần thu (lễ tân, quản lý, chủ cơ sở), kể cả khi chuyển khoản về sau | `invoice`, "{số} · {khách}" | `invoiceNumber`, `dueVnd`, `payments` (mỗi khoản `method`, `amountVnd`; rỗng khi còn phải thu bằng 0) |
| `payment.refunded` | Hoàn đủ tự động khoản chuyển khoản của hóa đơn về cho lần thu đã hủy (BR-103.28), cùng transaction với việc ghi nhận khoản | **Hệ thống** | `invoice`, "{số} · {khách}" | `invoiceNumber`, `amountVnd`, `percent` (100), `trigger` (`late_payment`) |
| `wallet.topped_up` | Nạp ví xong: tiền mặt và thẻ lúc tạo lần nạp, chuyển khoản lúc tiền về ([Ví của khách](./wallet.md), BR-105.5, BR-105.6), cùng transaction với việc đó | Người tạo lần nạp (lễ tân, quản lý, chủ cơ sở), kể cả khi chuyển khoản về sau | `customer`, tên khách | `amountVnd`, `bonusVnd`, `method` (`cash`, `card`, `transfer`) |
| `wallet.withdrawn` | Rút tiền thật ([Ví #9](../api/wallet.md#9-rút-tiền-thật), BR-105.12) | Người rút (quản lý, chủ cơ sở) | `customer`, tên khách | `amountVnd`, `reason` |
| `wallet.bonus_updated` | `PUT` mức tặng ([Ví #2](../api/wallet.md#2-đặt-mức-tặng), BR-105.3) làm đổi ít nhất một trường | Chủ cơ sở | `wallet_settings`, "Mức tặng khi nạp ví" | Mỗi trường đổi dạng trước → sau: `bonusEnabled`, `bonusMinVnd`, `bonusPercent` |
| `wallet.topup_refunded` | Hoàn đủ tự động khoản chuyển khoản về cho lần nạp đã hủy (BR-105.6), cùng transaction với việc ghi nhận khoản | **Hệ thống** | `customer`, tên khách | `amountVnd`, `percent` (100), `trigger` (`late_payment`) |
| `package.created` | Tạo gói ([Gói liệu trình #2](../api/packages.md#2-tạo-gói), BR-106.1) | Chủ cơ sở | `package`, tên gói | `name`, `variant` (`{ id, name }` của dịch vụ và biến thể), `sessions`, `priceVnd`, `validDays`, `selling` |
| `package.updated` | `PUT` gói ([Gói liệu trình #3](../api/packages.md#3-sửa-gói), BR-106.2) làm đổi ít nhất một trường | Chủ cơ sở | `package`, tên gói lúc lưu | Mỗi trường đổi dạng trước → sau: `name`, `variant`, `sessions`, `priceVnd`, `validDays`, `selling` |
| `package.fee_updated` | `PUT` phí hủy gói ([Gói liệu trình #5](../api/packages.md#5-đặt-phí-hủy-gói), BR-106.3) làm đổi mức | Chủ cơ sở | `package_settings`, "Phí hủy gói" | `cancelFeeVnd` dạng trước → sau |
| `package.sold` | Bán gói xong: tiền mặt và thẻ lúc tạo lần bán, chuyển khoản lúc tiền về ([Gói liệu trình](./packages.md), BR-106.7, BR-106.9), cùng transaction với việc đó | Người tạo lần bán (lễ tân, quản lý, chủ cơ sở), kể cả khi chuyển khoản về sau | `customer`, tên khách | `packageName`, `priceVnd`, `method` (`cash`, `card`, `transfer`), `expiresOn` |
| `package.sale_refunded` | Hoàn đủ tự động khoản chuyển khoản về cho lần bán gói đã hủy (BR-106.9), cùng transaction với việc ghi nhận khoản | **Hệ thống** | `customer`, tên khách | `amountVnd`, `percent` (100), `trigger` (`late_payment`) |
| `package.session_used` | Mỗi buổi gói trừ lúc hóa đơn thu xong (BR-106.19), cùng transaction với việc hóa đơn thành `paid` | Người tạo lần thu (lễ tân, quản lý, chủ cơ sở), kể cả khi chuyển khoản về sau | `customer`, tên khách | `packageName`, `sessionNo`, `sessionsTotal`, `invoiceNumber`, `revenueVnd` |
| `package.extended` | Gia hạn gói ([Gói liệu trình #12](../api/packages.md#12-gia-hạn), BR-106.25) | Người gia hạn (lễ tân, quản lý, chủ cơ sở) | `customer`, tên khách | `packageName`, `days`, `reason`, `expiresOn` dạng trước → sau |
| `package.refunded` | Hoàn gói ([Gói liệu trình #13](../api/packages.md#13-hoàn-gói), BR-106.28) | Người hoàn (quản lý, chủ cơ sở) | `customer`, tên khách | `packageName`, `amountVnd`, `forfeitedVnd`, `reason` |
| `refund.requested` | Tạo yêu cầu hoàn tiền hay trả lại buổi ([Hoàn tiền #5](../api/refunds.md#5-tạo-yêu-cầu), BR-107.1, BR-107.16) | Người tạo (lễ tân, quản lý, chủ cơ sở) | `refund`, "{số hóa đơn} · {khách}" (trả lại buổi: "{gói} · buổi {n}") | `kind` (`money`, `session`), `invoiceNumber`, `amountVnd`, `method` (`null` ở `session`), `lineDescription`, `reason`; `session` thêm `packageName`, `sessionNo`, `sessionsTotal` |
| `refund.approved` | Duyệt yêu cầu ([Hoàn tiền #6](../api/refunds.md#6-duyệt), BR-107.8), cùng transaction với việc ghi sổ | Người duyệt (quản lý, chủ cơ sở); người tạo ở `data.requestedBy` | như `refund.requested` | `kind`, `invoiceNumber`, `amountVnd`, `method`, `status` (`done`, `approved`), `requestedBy` (`{ id, name }`), `wallet` (`{ realVnd, bonusVnd }` hay `null`); `session` thêm `packageName`, `sessionNo`, `sessionsTotal`, `revenueVnd` |
| `refund.rejected` | Từ chối yêu cầu ([Hoàn tiền #7](../api/refunds.md#7-từ-chối), BR-107.7) | Người từ chối (quản lý, chủ cơ sở) | như `refund.requested` | `kind`, `invoiceNumber`, `amountVnd`, `method`, `note`; `session` thêm `packageName`, `sessionNo`, `sessionsTotal` |
| `refund.retried` | Thử lại khoản hoàn bị kẹt ([Hoàn tiền #8](../api/refunds.md#8-thử-lại), BR-107.12) | Người bấm (quản lý, chủ cơ sở) | `refund`, "{số hóa đơn} · {khách}" hay nhãn của lịch ở hoàn cọc | `amountVnd`, `method`, `attempt` (số lần thử lại), `trigger` |

**Trường quyết định giá.** Giá khách trả của một biến thể là giá gốc, hoặc giá riêng của chi nhánh nếu có, cộng phụ thu theo cấp của người làm (BR-95.27). Vì vậy `service.price_changed` ghi khi đổi một trong ba trường:

| Trường | Chỗ lưu | Quy tắc |
|---|---|---|
| Giá gốc của biến thể | `variants[].priceVnd` | BR-94.19 |
| Giá riêng chi nhánh (thêm, đổi, bỏ) | `variants[].branchPrices` | BR-94.29 |
| Phụ thu theo cấp (thêm, đổi, bỏ) | `variants[].levelSurcharges` | BR-95.26 |

Cấp của nhân viên là đầu vào thứ tư của giá (BR-95.27), nên đổi cấp ghi ở `member.updated`. Không phải đổi giá: tạo dịch vụ, thêm hay ẩn biến thể, đổi tên, mô tả, đoạn, thời lượng, dọn dẹp, nhóm, thứ tự, "Nhận đặt online", ngừng dùng và dùng lại dịch vụ, giá riêng của chi nhánh đã ngừng dùng (BR-94.29: không hiện, không bị lần lưu nào đổi), thêm, đổi tên, xóa cấp nhân viên (xóa cấp chỉ được khi không còn phụ thu đang dùng, BR-95.17).

### Nội dung một dòng (BR-63.3 đến BR-63.6)

| Mã | Quy tắc |
|---|---|
| BR-63.3 | Một dòng có: `id` (UUIDv7), `tenant_id`, `at` (giờ theo `Clock`), người, mã thao tác, đối tượng, `data`, `request_id` (bằng `X-Request-Id` của request; rỗng khi thao tác không đến từ request) |
| BR-63.4 | Người gồm `actor_user_id`, `actor_name` (họ tên của tài khoản) và `actor_role` (vai trò ở cơ sở) **chụp tại lúc làm**; đổi tên hay vai trò sau đó không sửa dòng cũ. Việc hệ thống tự làm (không có người) để cả ba rỗng và hiện là "Hệ thống". Người nhận lời mời (`invitation.accepted`) là tài khoản vừa nhận, với vai trò của lời mời |
| BR-63.5 | Đối tượng gồm `target_type`, `target_id` (rỗng khi đối tượng không có id, như một dòng chính sách) và `target_label` chụp lại: tên dịch vụ, họ tên thành viên, email của lời mời |
| BR-63.6 | `data` là một đối tượng JSON, hình dạng kiểm bằng schema Zod theo từng mã ở `packages/shared`. Thao tác **đổi giá trị** (`member.updated`, `service.price_changed`) chỉ ghi trường đổi, mỗi trường `{ "from": ..., "to": ... }`. Thao tác **sự kiện** (gửi, thu hồi, nhận, gỡ) ghi vài thuộc tính mô tả, không có `from` và `to`. **Không bao giờ** ghi token, mật khẩu, hash, mã OTP, hay giá trị bí mật nào khác; tên khóa không được chứa `token`, `password`, `hash`, `otp`, `secret` |

Hình dạng `data` của hai mã đổi giá trị:

```json
{
  "role": { "from": "receptionist", "to": "manager" },
  "branch": { "from": { "id": "0193…", "name": "Tóc Mây Quận 3" }, "to": null },
  "staffBranch": { "from": { "id": "0193…", "name": "Tóc Mây Quận 3" }, "to": { "id": "0194…", "name": "Tóc Mây Quận 7" } },
  "level": { "from": { "level": 1, "name": "Thợ" }, "to": { "level": 2, "name": "Thợ chính" } }
}
```

`branch` rỗng là mọi chi nhánh (BR-95.5). `staffBranch` chỉ có khi trước và sau đều có cột lịch (BR-95.13). Mỗi trường chỉ có mặt khi đổi.

```json
{
  "variants": [
    {
      "variantId": "0193…",
      "name": "Tóc ngắn",
      "base": { "from": 500000, "to": 520000 },
      "branches": [{ "branchId": "0193…", "name": "Tóc Mây Quận 7", "from": null, "to": 540000 }],
      "levels": [{ "level": 2, "name": "Thợ chính", "from": 50000, "to": 60000 }]
    }
  ]
}
```

Chỉ biến thể có trường giá đổi mới có mặt, và mỗi biến thể chỉ có `base`, `branches`, `levels` khi trường đó đổi. Tiền là số nguyên VND; `null` là "không đặt" (giá riêng chưa đặt hoặc đã bỏ, phụ thu 0). Một lần lưu dịch vụ đổi giá ở nhiều biến thể vẫn ghi một dòng.

### Ghi nhật ký (BR-63.7, BR-63.8)

| Mã | Quy tắc |
|---|---|
| BR-63.7 | Thao tác không đổi gì thì không ghi: `PUT` dịch vụ giữ nguyên ba trường giá, `PUT` thành viên giữ nguyên vai trò, phạm vi, chi nhánh có cột lịch và cấp, thao tác bị từ chối (400, 403, 404, 409). Đổi hồ sơ, danh sách dịch vụ của nhân viên (`serviceIds`) hay của dịch vụ (`staffIds`), bật tắt nhận khách không ghi `member.updated` hay `service.price_changed` |
| BR-63.8 | Dịch vụ ghi nhật ký nhận **đúng transaction của thao tác** (`tx` của `withTenant()`) và không mở transaction riêng. Ghi nhật ký lỗi thì thao tác lỗi theo (rollback, 500 `INTERNAL_ERROR`): không có thao tác nào thành công mà thiếu nhật ký. Nhật ký không đi qua outbox, vì outbox chỉ bảo đảm gửi, còn nhật ký phải có ngay khi thao tác có |

```mermaid
sequenceDiagram
  participant A as Application service
  participant DB as PostgreSQL
  A->>DB: BEGIN, đặt app.tenant_id
  A->>DB: ghi thay đổi nghiệp vụ
  A->>DB: INSERT audit_logs (at = Clock.now())
  alt INSERT lỗi
    A->>DB: ROLLBACK (thay đổi nghiệp vụ mất theo)
  else
    A->>DB: COMMIT
  end
```

### Chỉ thêm, giữ 12 tháng (BR-63.9, BR-63.10)

| Mã | Quy tắc |
|---|---|
| BR-63.9 | `app_user` chỉ có `SELECT` và `INSERT` trên `audit_logs`. Trigger chặn `UPDATE` trong mọi trường hợp (SQLSTATE `UA001`). `DELETE` chỉ được khi role là `datn_owner` và dòng cũ hơn 12 tháng (so với `now()` của DB); role khác, hay dòng trong 12 tháng, bị từ chối (SQLSTATE `UA002`) |
| BR-63.10 | Nhật ký giữ 12 tháng. Script dọn `apps/api/scripts/audit-purge.ts` (`pnpm --filter @datn/api audit:purge`) kết nối bằng `DATABASE_OWNER_URL` (`datn_owner`), đặt `app.tenant_id` cho từng cơ sở trong một transaction riêng (`FORCE` áp cho cả `datn_owner`), rồi xóa `at < now() - interval '12 months'` của cơ sở đó (`now()` của DB, không phải `Clock`: cùng mốc với trigger `BEFORE DELETE`; script bảo trì, không phải nghiệp vụ) và in số dòng đã xóa theo cơ sở. Script nằm ngoài `apps/api/src`; lịch chạy do môi trường triển khai đặt |

### Ai xem (BR-63.11, BR-63.12)

| Mã | Quy tắc |
|---|---|
| BR-63.11 | Chỉ **chủ cơ sở** xem, lọc và xuất nhật ký (MH-57). Mỗi cơ sở chỉ thấy nhật ký của mình: `audit_logs` có RLS và mọi truy vấn có điều kiện `tenant_id` (BR-68.6, BR-68.12) |
| BR-63.12 | Ba endpoint đọc đi qua guard theo cơ sở và vai trò với `@Roles('owner')`: quản lý, lễ tân, kỹ thuật viên nhận 403 `FORBIDDEN`; tài khoản không thuộc cơ sở, kể cả người đã gỡ: 404 `NOT_FOUND`; gói hết hạn: 402 `SUBSCRIPTION_EXPIRED`; cơ sở bị khóa: 403 `TENANT_LOCKED` ([Quy ước API](../api/index.md#quyền-theo-cơ-sở-và-vai-trò)) |

### Đọc (BR-63.13 đến BR-63.15)

| Mã | Quy tắc |
|---|---|
| BR-63.13 | Bộ lọc: `actor` (một tài khoản, hoặc `system` là "Hệ thống"), `action` (một hay nhiều mã, khớp một trong các mã), `from` và `to` (ngày, gồm cả hai đầu). Các bộ lọc ghép bằng "và". Không có `from`, `to` thì mặc định 7 ngày: `to` là hôm nay, `from` là 6 ngày trước. Chỉ có `from` thì `to` là hôm nay; chỉ có `to` thì `from` là 6 ngày trước `to`. Ngày tính theo **múi giờ của chi nhánh đầu tiên** (theo ngày tạo), như hạn mời mỗi ngày (BR-95.32). `from` sau `to`, kể cả `to` là hôm nay vì không gửi `to`: 400 `VALIDATION_FAILED` ở `to` |
| BR-63.14 | Chỉ trả dòng trong 12 tháng gần nhất (`at` không trước `Clock.now()` trừ 12 tháng), kể cả khi `from` xa hơn. Mốc đọc theo `Clock` và mốc dọn theo `now()` của DB (BR-63.10) có thể lệch vài giây; việc dọn không ảnh hưởng tới kết quả đọc, trừ dòng sát mốc. Sắp mới nhất trước (`at` rồi `id` giảm dần). Phân trang bằng con trỏ `(at, id)`: mỗi trang 50 dòng, thêm dòng mới giữa hai lần gọi không làm trùng hay sót dòng ở trang sau. Con trỏ là chuỗi đục; con trỏ sai: 400 `VALIDATION_FAILED` ở `cursor` |
| BR-63.15 | Danh sách người cho ô lọc gồm mọi tài khoản có ít nhất một dòng trong 12 tháng, kể cả người đã bị gỡ khỏi cơ sở (kèm `removed`). Tên và vai trò là của dòng mới nhất của người đó. "Hệ thống" không nằm trong danh sách mà có cờ `hasSystem` |

### Xuất CSV (BR-63.16)

| Mã | Quy tắc |
|---|---|
| BR-63.16 | Xuất theo bộ lọc đang chọn (cùng quy tắc mặc định và 12 tháng của BR-63.13, BR-63.14), không phân trang, tối đa **10.000 dòng**. Nhiều hơn thì 409 `AUDIT_EXPORT_TOO_LARGE` kèm `max`, không cắt ngầm. UTF-8 có BOM, ngăn dòng bằng CRLF, ô có dấu phẩy, nháy kép hay xuống dòng đặt trong nháy kép (RFC 4180). Ô bắt đầu bằng `=`, `+`, `-`, `@` hay tab thêm `'` ở đầu, để bảng tính không chạy thành công thức. Giờ theo múi giờ của chi nhánh đầu tiên, dạng `dd/MM/yyyy HH:mm`. Cột giống màn hình: Giờ, Người, Thao tác, Đối tượng, Chi tiết (Người ghi `{tên} ({vai trò})`, hoặc "Hệ thống"). Xuất và đọc nhật ký **không** ghi nhật ký |

### Chữ hiển thị (BR-63.17)

| Mã | Quy tắc |
|---|---|
| BR-63.17 | API trả dữ liệu có cấu trúc, không trả câu đã ghép. Nhãn thao tác và câu "Chi tiết" sinh từ `action` và `data` bằng hàm thuần `auditActionLabel(action)` và `auditDetail(action, data)` ở `packages/shared`; màn hình và CSV dùng cùng hàm. Hàm không đọc `Clock`, không ném lỗi với `data` sai hình dạng (trả chuỗi rỗng), và với mã không có trong `AUDIT_ACTIONS` thì nhãn là chính mã đó. Mỗi mã trong `AUDIT_ACTIONS` có nhãn và ít nhất một ví dụ có test |

Nhãn và ví dụ câu "Chi tiết":

| Mã | Nhãn | Chi tiết (ví dụ) |
|---|---|---|
| `invitation.sent` | Gửi lời mời | `Kỹ thuật viên · Tóc Mây Quận 3 · nhận khách trên lịch` |
| `invitation.revoked` | Thu hồi lời mời | `Lễ tân · mọi chi nhánh` |
| `invitation.accepted` | Nhận lời mời | `Kỹ thuật viên · Tóc Mây Quận 3` (thêm ` · mở lại thành viên cũ` khi `reopened`) |
| `member.updated` | Sửa thành viên | `Vai trò: Lễ tân → Quản lý; Chi nhánh: Tóc Mây Quận 3 → Mọi chi nhánh; Cấp: Thợ → Thợ chính` |
| `member.disabled` | Gỡ thành viên | `Lễ tân · Tóc Mây Quận 3` |
| `service.price_changed` | Đổi giá dịch vụ | `Tóc ngắn: giá 500.000 ₫ → 520.000 ₫; Tóc Mây Quận 7: chưa đặt → 540.000 ₫; phụ thu Thợ chính: 50.000 ₫ → 60.000 ₫` (nhiều biến thể ngăn nhau bằng `. `) |
| `leave.approved` | Duyệt đơn nghỉ | `Lan · Thứ Ba 10/11, cả ngày · đổi người 2, dời giờ 1, hủy 1` ([câu đầy đủ](./leave.md#nhật-ký-br-9937)) |
| `leave.rejected` | Từ chối đơn nghỉ | `Hùng · Thứ Bảy 14/11, 14:00–17:00 · Lý do: Cuối tuần đông khách` |
| `deposit.refunded` | Hoàn cọc | `Hoàn 50.000 ₫ (50%) · Khách hủy` (khách và giờ ở cột đối tượng; hậu tố theo `trigger`: "Khách hủy", "Cơ sở hủy", "Tiền về muộn") |
| `invoice.discount_applied` | Giảm giá hóa đơn | `Giảm 10% (62.000 ₫) · Lý do: Khách quen`; đổi: `10% → 20% (124.000 ₫) · Lý do: Khách thân thiết`; gỡ: `Gỡ giảm giá 10% (62.000 ₫)`; số tiền viết `Giảm 50.000 ₫` (số hóa đơn và khách ở cột đối tượng) |
| `payment.collected` | Thu tiền hóa đơn | `Thu 520.000 ₫: tiền mặt 320.000 ₫, thẻ 200.000 ₫`; còn phải thu bằng 0: `Hoàn tất, không thu thêm` (phương thức viết "tiền mặt", "thẻ", "chuyển khoản", "ví" theo thứ tự đó; có ví: `Thu 520.000 ₫: tiền mặt 320.000 ₫, ví 200.000 ₫`) |
| `payment.refunded` | Hoàn tiền tự động | `Hoàn 420.000 ₫ (100%) · Tiền về cho lần thu đã hủy` |
| `wallet.topped_up` | Nạp ví | `Nạp 1.000.000 ₫ tiền mặt, tặng 100.000 ₫`; không tặng: `Nạp 500.000 ₫ thẻ` (phương thức viết "tiền mặt", "thẻ", "chuyển khoản"; khách ở cột đối tượng) |
| `wallet.withdrawn` | Rút ví | `Rút 300.000 ₫ tiền thật · Lý do: Khách chuyển đi nơi khác` |
| `wallet.bonus_updated` | Sửa mức tặng khi nạp ví | `Tặng khi nạp: bật → tắt; Nạp từ: 1.000.000 ₫ → 2.000.000 ₫; Tặng: 10% → 15%` (nhãn "Tặng khi nạp" bật hay tắt, "Nạp từ" tiền, "Tặng" phần trăm; theo thứ tự đó, ngăn nhau bằng `; `) |
| `wallet.topup_refunded` | Hoàn tiền nạp ví tự động | `Hoàn 2.000.000 ₫ (100%) · Tiền về cho lần nạp đã hủy` |
| `package.created` | Tạo gói | `Tạo "Gói 10 lần gội sấy": Gội sấy · Tiêu chuẩn, 10 buổi, 700.000 ₫, hạn 180 ngày` (hậu tố `, ngừng bán` khi `selling` tắt) |
| `package.updated` | Sửa gói | `Số buổi: 10 → 12; Giá: 700.000 ₫ → 650.000 ₫; Đang bán: bật → tắt` (nhãn "Tên", "Dịch vụ", "Số buổi", "Giá", "Hạn" viết `180 ngày → 120 ngày`, "Đang bán" bật hay tắt; theo thứ tự đó, ngăn nhau bằng `; `; tên gói ở cột đối tượng) |
| `package.fee_updated` | Sửa phí hủy gói | `Phí hủy gói: 0 ₫ → 50.000 ₫` |
| `package.sold` | Bán gói | `Bán "Gói 10 lần gội sấy" 700.000 ₫ tiền mặt, hạn 06/05/2027` (phương thức viết "tiền mặt", "thẻ", "chuyển khoản"; khách ở cột đối tượng) |
| `package.sale_refunded` | Hoàn tiền mua gói tự động | `Hoàn 700.000 ₫ (100%) · Tiền về cho lần bán đã hủy` |
| `package.session_used` | Dùng buổi gói | `Dùng buổi 1/10 của "Gói 10 lần gội sấy" ở HĐ-0190, doanh thu 70.000 ₫` |
| `package.extended` | Gia hạn gói | `Gia hạn "Gói 5 lần gội sấy" 30 ngày: 05/02/2027 → 12/03/2027 · Lý do: Khách đi công tác` |
| `package.refunded` | Hoàn gói | `Hoàn "Gói 10 lần gội sấy" 490.000 ₫, giữ 70.000 ₫ · Lý do: Khách chuyển đi nơi khác` |
| `refund.requested` | Yêu cầu hoàn tiền | `Yêu cầu hoàn 120.000 ₫ tiền mặt cho "Dầu xả giữ màu 250 ml" · Lý do: Khách trả lại chai chưa mở`; trả lại buổi: `Yêu cầu trả lại buổi 2/10 của "Gói 10 lần gội sấy" · Lý do: Dùng nhầm buổi` (phương thức viết "tiền mặt", "thẻ", "chuyển khoản", "ví") |
| `refund.approved` | Duyệt hoàn tiền | `Duyệt hoàn 120.000 ₫ tiền mặt · Người tạo: Thu`; ví: `Duyệt hoàn 99.999 ₫ vào ví (74.999 ₫ thật, 25.000 ₫ tặng) · Người tạo: Thu`; chuyển khoản: `Duyệt hoàn 100.000 ₫ chuyển khoản · Người tạo: Thu`; trả lại buổi: `Duyệt trả lại buổi 2/10 của "Gói 10 lần gội sấy", doanh thu 70.000 ₫ · Người tạo: Thu` |
| `refund.rejected` | Từ chối hoàn tiền | `Từ chối hoàn 120.000 ₫ tiền mặt · Ghi chú: Khách đã nhận lại tiền tại quầy`; trả lại buổi: `Từ chối trả lại buổi 2/10 của "Gói 10 lần gội sấy" · Ghi chú: Khách dùng thật` |
| `refund.retried` | Thử lại hoàn tiền | `Thử lại hoàn 100.000 ₫ chuyển khoản (lần 1)` |
| `policy.updated` | Sửa chính sách đặt lịch | `Tự đổi, hủy trước: 24 giờ → 12 giờ; Không đến sau: 15 phút → 30 phút` (nhãn: "Đặt trước ít nhất" giờ, "Đặt xa nhất" ngày, "Tự đổi, hủy trước" giờ, "Tự đổi tối đa" lần, "Không đến sau" phút, "Bắt buộc cọc sau" lần, "Cọc bắt buộc" tiền, "Hoàn cọc" ba bậc viết `24 giờ 100% · 4 giờ 50% · dưới 4 giờ 0%`; theo thứ tự đó, ngăn nhau bằng `; `; `data` lưu phút, câu hiển thị đổi "Đặt trước ít nhất" và "Tự đổi, hủy trước" sang giờ) |

Tiền viết `520.000 ₫`; "không đặt" viết "chưa đặt" khi là giá trước, "bỏ" khi là giá sau; vai trò viết "Chủ cơ sở", "Quản lý", "Lễ tân", "Kỹ thuật viên". Phạm vi rỗng viết "mọi chi nhánh" ở câu của lời mời và của việc gỡ, và "Mọi chi nhánh" sau "Chi nhánh:" của `member.updated`; chi nhánh có cột lịch viết `Chi nhánh có cột lịch: Tóc Mây Quận 3 → Tóc Mây Quận 7`. Câu của `member.updated` nối các trường đổi bằng `; ` theo thứ tự vai trò, chi nhánh, chi nhánh có cột lịch, cấp.

## Tiêu chí chấp nhận

Mỗi dòng là ít nhất một test; tên test bắt đầu bằng mã quy tắc (`it('BR-63.7: ...')`). Cột "Bước" là bước làm ra dòng đó: N1 là ghi, chặn sửa xóa và script dọn; N2 là API đọc, CSV, hàm câu "Chi tiết" và cô lập; N3 là màn hình. Số thứ tự tiếp từ AC-431. Đồng hồ giả dùng `Clock`. Dữ liệu mẫu: `toc-may` và `la-sen` như ở [Nhân sự](./staff.md#tiêu-chí-chấp-nhận).

### Ghi nhật ký (N1)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-431 | Chủ `toc-may`, `Clock` đặt 10:00 | Gửi lời mời Kỹ thuật viên Quận 3 nhận khách | Đúng một dòng `invitation.sent` trong cùng lần gọi: `at` = 10:00, `actor_user_id` là chủ, `actor_name` và `actor_role = owner` chụp lại, `target_type = invitation`, `target_id` là id lời mời, `target_label` là email, `data` có `role`, `branchId`, `branchName`, `takesBookings`, `expiresAt` và không có khóa nào khác, `request_id` bằng `X-Request-Id` của phản hồi | BR-63.1, BR-63.3, BR-63.5 | N1 |
| AC-432 | Quản lý `hung@tocmay.vn` gửi lời mời Lễ tân; sau đó chủ đổi Hùng thành Lễ tân | Đọc dòng của Hùng và dòng `member.updated` vừa ghi | Dòng cũ giữ `actor_role = manager`; dòng mới có `actor_role = owner`. Đổi tên tài khoản không sửa `actor_name` của dòng cũ | BR-63.4 | N1 |
| AC-433 | Lời mời đang chờ | Thu hồi; thu hồi lần nữa; gửi lại một lời mời khác; từ chối một lời mời (link và Chọn cơ sở) | Thu hồi đầu: một dòng `invitation.revoked` với `role`, `branchId`, `branchName`. Thu hồi lần hai (409), gửi lại, từ chối: không dòng nào | BR-63.1, BR-63.7 | N1 |
| AC-434 | Lời mời cho email chưa có tài khoản; lời mời cho Linh đã gỡ (BR-95.8); lời mời cho tài khoản có sẵn nhận từ Chọn cơ sở | Nhận từng lời mời | Mỗi lần một dòng `invitation.accepted`, người là tài khoản vừa nhận (tên vừa nhập, vai trò của lời mời); `reopened` là `true` ở lời mời của Linh, `false` ở hai lời mời kia. Hai yêu cầu nhận cùng một link cùng lúc: một dòng | BR-63.1, BR-63.4 | N1 |
| AC-435 | Lễ tân Linh, phạm vi Quận 3 | Chủ `PUT` đổi sang Quản lý, phạm vi "tất cả" | Một dòng `member.updated`, `data` chỉ có `role` (`receptionist` → `manager`) và `branch` (`{id, name}` → `null`) | BR-63.1, BR-63.6 | N1 |
| AC-436 | Quản lý phạm vi "tất cả" có cột lịch ở Quận 3 (như AC-181); Mai cấp 2 | `PUT` quản lý đổi chi nhánh có cột lịch sang Quận 7; `PUT` Mai đổi cấp 2 → 3 | Dòng của quản lý: `data` chỉ có `staffBranch` (`{id, name}` → `{id, name}`). Dòng của Mai: `data` chỉ có `level` (`{level: 2, name}` → `{level: 3, name}`) | BR-63.1, BR-63.6 | N1 |
| AC-437 | Thành viên và dịch vụ có sẵn | `PUT` thành viên chỉ đổi hồ sơ; chỉ đổi `serviceIds`; bật nhận khách cho Linh; `PUT` y nguyên; `PUT` dịch vụ chỉ đổi `staffIds`; `PUT` thành viên bị từ chối (409 `OWNER_PROTECTED`, 400) | Không dòng nào | BR-63.7 | N1 |
| AC-438 | Kỹ thuật viên Lan | Gỡ; gỡ lần nữa | Lần đầu một dòng `member.disabled` với `role`, `branchId`, `branchName` của Lan lúc đó; lần hai (409 `MEMBER_DISABLED`) không dòng | BR-63.1, BR-63.7 | N1 |
| AC-439 | Biến thể "Tóc ngắn" giá 500.000, chưa có giá Quận 7, phụ thu cấp 2 là 50.000; biến thể "Tóc dài" giá 700.000 | `PUT` dịch vụ: Tóc ngắn giá 520.000, giá Quận 7 là 540.000, phụ thu cấp 2 là 60.000 và cấp 3 là 100.000; Tóc dài giá 750.000 | Một dòng `service.price_changed`, `target_label` là tên dịch vụ lúc lưu; `data.variants` có hai biến thể, Tóc ngắn với `base`, `branches` (`null` → 540000) và `levels` (cấp 2: 50000 → 60000, cấp 3: `null` → 100000), Tóc dài chỉ có `base` | BR-63.1, BR-63.6 | N1 |
| AC-440 | Dịch vụ có giá, giá chi nhánh, phụ thu | `PUT` giữ nguyên ba trường giá nhưng đổi tên, mô tả, đoạn, nhóm; thêm một biến thể; ẩn một biến thể; phụ thu 0 thay cho phụ thu chưa đặt; đổi giá của chi nhánh đã ngừng dùng bằng `PUT` (không đổi được); tạo dịch vụ mới; `PATCH` đặt online; ngừng dùng; dùng lại; đổi thứ tự | Không dòng `service.price_changed` nào | BR-63.7 | N1 |
| AC-441 | Mọi dòng `audit_logs` do bộ test N1 sinh ra | Quét `data` đệ quy | Không khóa nào chứa `token`, `password`, `hash`, `otp`, `secret` (không phân biệt hoa thường); không giá trị chuỗi nào bằng token hay hash của lời mời, mật khẩu hay mã OTP đã dùng trong test | BR-63.6 | N1 |
| AC-442 | Mỗi thao tác của AC-431, AC-433, AC-434, AC-435, AC-438, AC-439; bảng `audit_logs` có một trigger tạm do `datn_owner` thêm, báo lỗi với mọi `INSERT` (xóa sau test) | Làm thao tác | 500 `INTERNAL_ERROR`; dữ liệu thao tác y nguyên (không lời mời mới, lời mời vẫn đang chờ, thành viên và giá không đổi, không thư trong hàng đợi); không dòng `audit_logs` | BR-63.8 | N1 |
| AC-443 | Như AC-431 đến AC-439 | Làm từng thao tác | Số dòng `outbox_events` không đổi vì nhật ký; dòng `audit_logs` đọc được ngay trong cùng transaction trước khi commit | BR-63.8 | N1 |
| AC-444 | `app_user` | Đọc `has_table_privilege` trên `audit_logs`; chạy `UPDATE`, `DELETE`, `TRUNCATE` | Chỉ có `SELECT` và `INSERT`; ba lệnh kia bị từ chối bằng SQLSTATE `42501` | BR-63.9 | N1 |
| AC-445 | `audit_logs` có dòng 13 tháng và 11 tháng của A, dựng theo `now()` của DB | `datn_owner` (đặt `app.tenant_id` = A): `UPDATE` một dòng bất kỳ; `DELETE` dòng 11 tháng; `DELETE` dòng 13 tháng. Superuser của container: `DELETE` dòng 13 tháng. `datn_owner` không đặt `app.tenant_id`: `DELETE` | `UPDATE` bị trigger từ chối (`UA001`) kể cả dòng 13 tháng; `DELETE` dòng 11 tháng bị từ chối (`UA002`); `DELETE` dòng 13 tháng xóa đúng một dòng; superuser bị từ chối (`UA002`); không đặt cơ sở thì chạm 0 dòng | BR-63.9 | N1 |
| AC-446 | A và B đều có dòng 13 tháng và 11 tháng, dựng theo `now()` của DB | Chạy script dọn bằng `DATABASE_OWNER_URL`; chạy lại; chạy bằng `DATABASE_URL` (`app_user`) | Mọi dòng quá 12 tháng của cả A và B bị xóa, dòng trong 12 tháng còn nguyên; in số dòng đã xóa theo cơ sở; lần hai xóa 0 dòng; bằng `app_user` script dừng với lỗi quyền, dữ liệu không đổi | BR-63.10 | N1 |
| AC-447 | Bộ cô lập tầng DB (AC-406 đến AC-408) chạy trên `audit_logs` | `update`, `delete` bằng `app_user` trong `withTenant(A)` và không đặt cơ sở; đối chứng: trong một transaction cấp tạm `UPDATE`, `DELETE` cho `app_user`, chạy `update` và `delete` nhắm dòng của B, rồi rollback | Hai lệnh bị từ chối `42501` và tính là bị chặn; ở đối chứng hai lệnh chạm 0 dòng của B (RLS của bảng này tự chặn, không chỉ nhờ quyền); `insert` bản sao của dòng A với `tenant_id` = B bị từ chối `42501` | BR-63.11 | N1 |

### Đọc và xuất (N2)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-448 | Chủ `toc-may`, vài dòng, hai dòng cùng `at` | `GET /v1/tenants/toc-may/audit-log` | 200, mỗi phần tử có `id`, `at`, `actor` (`{id, name, role}` hoặc `null`), `action`, `target` (`{type, id, label}`), `data`, `requestId`; mới nhất trước, hai dòng cùng `at` theo `id` giảm dần; không phần tử nào có câu đã ghép (không khóa `detail`, `text`, `message`) | BR-63.14, BR-63.17 | N2 |
| AC-449 | Dòng của chủ, của Hùng (đã gỡ), của Hệ thống (chèn trực tiếp), mã khác nhau | `actor` là chủ; `actor` là Hùng; `actor=system`; hai `action` cùng lúc; `actor` ghép `action`; `actor` là id của cơ sở khác; `action` là mã giữ chỗ hoặc mã lạ; `actor` không phải UUID cũng không phải `system` | Đúng tập dòng của từng bộ lọc; hai `action` là hợp của hai mã; ghép là giao; `actor` của cơ sở khác trả danh sách rỗng như một UUID không tồn tại; `action` là mã giữ chỗ (`customers.exported`) hay mã lạ: 400 `VALIDATION_FAILED` ở `action`; `actor` sai dạng: 400 ở `actor` | BR-63.2, BR-63.13 | N2 |
| AC-450 | `Clock` 12/12/2026 10:00 giờ Việt Nam; dòng lúc 06/12 00:30 và lúc 05/12 23:30 (giờ Việt Nam); chi nhánh đầu tiên `Asia/Ho_Chi_Minh` | Không có `from`, `to`; `from=2026-12-06&to=2026-12-06`; `from` sau `to`; `from` sau hôm nay; chỉ `from`; chỉ `to` | Mặc định gồm dòng 06/12 00:30, không gồm dòng 05/12 23:30 (7 ngày từ 06/12 đến 12/12); khoảng một ngày 06/12 chỉ có dòng 06/12 00:30, dù dòng đó lưu là 17:30 UTC ngày 05/12; `from` sau `to`, và `from` sau hôm nay khi không có `to`: 400 ở `to`; chỉ `from`: đến hôm nay; chỉ `to`: 7 ngày kết thúc ở `to`. Phản hồi có `range: { from, to, timeZone }` | BR-63.13 | N2 |
| AC-451 | Dòng 13 tháng, dòng 11 tháng 29 ngày | `from` bằng 2 năm trước, `to` hôm nay; `GET` actors; `GET` CSV cùng khoảng | Danh sách, người và CSV không có dòng 13 tháng, có dòng 11 tháng 29 ngày; người chỉ có dòng 13 tháng không có trong danh sách người | BR-63.14, BR-63.15 | N2 |
| AC-452 | 120 dòng trong 12 tháng, nhiều cặp cùng `at` | Gọi lần lượt theo `nextCursor`; chèn thêm một dòng mới giữa trang 1 và trang 2; `cursor=abc` | Ba trang 50, 50, 20 dòng, trang cuối `nextCursor` là `null`; hợp ba trang là toàn bộ 120 dòng cũ, không trùng, không sót, dòng chèn thêm không xuất hiện ở trang 2 và 3; `cursor` sai 400 ở `cursor`. Con trỏ lấy từ dòng của cơ sở khác dùng ở A: không lộ dòng nào của cơ sở đó | BR-63.14 | N2 |
| AC-453 | Hùng, Lan đã gỡ, chủ, và một dòng Hệ thống; dòng 13 tháng của Mai | `GET .../audit-log/actors` | Mỗi người có dòng trong 12 tháng đúng một lần, `removed` là `true` với Hùng, Lan; tên, vai trò là của dòng mới nhất của người đó; `hasSystem` là `true`; Mai không có; sắp theo tên | BR-63.15 | N2 |
| AC-454 | Dòng có mọi mã; một dòng có nhãn đối tượng `=1+1`, một dòng có dấu phẩy, nháy kép và xuống dòng | `GET .../audit-log.csv` | 200, `Content-Type: text/csv; charset=utf-8`, `Content-Disposition: attachment`; ba byte đầu là BOM `EF BB BF`; tiêu đề năm cột Giờ, Người, Thao tác, Đối tượng, Chi tiết; ngăn dòng CRLF; ô đặc biệt đúng RFC 4180; ô `=1+1` thành `'=1+1`; giờ dạng `dd/MM/yyyy HH:mm` theo giờ Việt Nam; ô "Chi tiết" bằng `auditDetail(action, data)`, ô "Người" bằng `{tên} ({vai trò})` hoặc "Hệ thống" | BR-63.16, BR-63.17 | N2 |
| AC-455 | Bộ lọc `actor`, `action`, `from`, `to` | CSV và danh sách (đọc hết các trang) | Cùng tập dòng, cùng thứ tự; CSV không phân trang | BR-63.16 | N2 |
| AC-456 | Đúng 10.000 dòng; rồi 10.001 dòng trong bộ lọc | `GET` CSV | 200 với 10.000 dòng dữ liệu; 409 `AUDIT_EXPORT_TOO_LARGE` kèm `max = 10000`, không phần thân nào của file | BR-63.16 | N2 |
| AC-457 | Đếm dòng `audit_logs` của `toc-may` | `GET` danh sách, actors, CSV | Số dòng không đổi | BR-63.16 | N2 |
| AC-458 | Hàm `auditActionLabel`, `auditDetail` | Với mỗi mã của `AUDIT_ACTIONS` và các ví dụ ở bảng nhãn; với `data` thiếu trường; với mã lạ | Mỗi mã có nhãn và ít nhất một ví dụ đúng từng chữ; `data` sai hình dạng trả chuỗi rỗng, không ném lỗi; mã lạ có nhãn là chính mã; thêm một mã vào `AUDIT_ACTIONS` mà thiếu nhãn hay ví dụ làm test đỏ | BR-63.17 | N2 |
| AC-459 | Chủ, quản lý, lễ tân, kỹ thuật viên của `toc-may` | Gọi ba endpoint đọc | Chủ: 200. Ba vai còn lại: 403 `FORBIDDEN`. Phiên quản trị nền tảng: 401 `UNAUTHENTICATED` | BR-63.11, BR-63.12 | N2 |
| AC-460 | Chưa đăng nhập; chưa xác thực email; tài khoản chỉ ở `la-sen`; Linh đã gỡ khỏi `toc-may`; gói `toc-may` hết hạn; `toc-may` bị khóa | Gọi ba endpoint đọc | 401 `UNAUTHENTICATED`; 403 `EMAIL_NOT_VERIFIED`; 404 `NOT_FOUND`; 404 `NOT_FOUND`; 402 `SUBSCRIPTION_EXPIRED`; 403 `TENANT_LOCKED`; không có dòng nào đổi | BR-63.12 | N2 |
| AC-461 | Cơ sở A và B có dòng nhật ký, mọi nhãn và tên của B mang `MARK_B`; dữ liệu mẫu của hai cơ sở có dòng ở bảng `audit_logs` | Catalog (AC-400, AC-409); `GET` danh sách, actors, CSV của A bằng chủ A; cùng lời gọi bằng chủ B; slug của B bằng phiên của A | `audit_logs` có `ENABLE` và `FORCE` RLS và policy đúng BR-68.6, và có dòng của cả A và B; thân của A không chứa `MARK_B` hay khóa dòng của B; thân của B có `MARK_B`; slug của B trả 404 như slug không có; ba route nằm trong bảng ca cô lập (AC-417) | BR-63.11 | N2 |
| AC-462 | Schema `auditLogQuerySchema`, `auditLogExportQuerySchema` | Duyệt tên thuộc tính (AC-418) | Không có `tenantId` hay `tenant_id` | BR-63.11 | N2 |

### Màn hình (N3)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-463 | Chủ `toc-may`, 120 dòng | Mở `/app/toc-may/audit-log` | Bảng năm cột Giờ, Người, Thao tác, Đối tượng, Chi tiết; 50 dòng mới nhất trước; nút "Xem thêm" nối thêm 50 dòng, rồi 20 dòng và nút biến mất; mặc định 7 ngày | BR-63.14 | N3 |
| AC-464 | Màn hình đang mở | Chọn Người, Thao tác (nhiều mã), khoảng ngày (7 ngày, 30 ngày, tùy chọn); tải lại; "Bỏ lọc" | Bộ lọc lưu ở `?actor=&action=&from=&to=` và còn sau khi tải lại; danh sách đúng bộ lọc; ô Người có "Hệ thống" chỉ khi `hasSystem`, và người đã gỡ ghi "đã gỡ"; "Bỏ lọc" về mặc định | BR-63.13, BR-63.15 | N3 |
| AC-465 | Cơ sở chưa có dòng; bộ lọc không khớp dòng nào; API chậm; API 500; "Xem thêm" lỗi | Mở, lọc | Trạng thái rỗng, rỗng do lọc kèm "Bỏ lọc", đang tải, lỗi tải kèm "Thử lại" và mã lỗi, lỗi "Xem thêm" giữ các dòng đã có; đúng chữ ở [Nhật ký thao tác](../screens/audit-log.md#trạng-thái) | BR-63.14 | N3 |
| AC-466 | Dòng của Hệ thống; dòng của người đã gỡ; dòng đối tượng là dịch vụ, thành viên, lời mời | Xem bảng | Hệ thống: tên "Hệ thống", dòng phụ "Tự động", không đường dẫn. Dịch vụ và thành viên là liên kết tới MH-45, MH-48; lời mời là chữ | BR-63.4, BR-63.5 | N3 |
| AC-467 | Bộ lọc đang chọn | Bấm "Xuất CSV"; thử với hơn 10.000 dòng | Tải file đúng bộ lọc; hơn 10.000 dòng hiện hộp báo thu hẹp bộ lọc, không tải file; danh sách rỗng thì nút khóa | BR-63.16 | N3 |
| AC-468 | Một dòng trên màn hình | So ô "Chi tiết" với dòng cùng id trong file CSV | Cùng chữ | BR-63.17 | N3 |
| AC-469 | Chủ cơ sở; quản lý; lễ tân; tài khoản ngoài cơ sở; gói hết hạn; cơ sở bị khóa | Mở màn hình | Chủ thấy mục "Nhật ký thao tác" ở Cài đặt; quản lý, lễ tân, kỹ thuật viên thấy 403 trong khung; ngoài cơ sở 404; hết hạn về Gói Sapio; bị khóa về trang khóa | BR-63.11, BR-63.12 | N3 |
| AC-470 | Có dữ liệu, rỗng, lỗi tải; 390×844 và 1440×900; sáng và tối | Chạy Playwright với axe | Không vi phạm mức nghiêm trọng; ở 390×844 là thẻ thay bảng, không cuộn ngang | BR-63.14 | N3 |

## Liên quan

- Màn hình: [Nhật ký thao tác](../screens/audit-log.md) (MH-57), [Danh sách màn hình](../screens/index.md)
- API: [Nhật ký thao tác](../api/audit-log.md), [Quy ước API](../api/index.md#quyền-theo-cơ-sở-và-vai-trò)
- Bảng: `audit_logs`, `platform_audit_logs` trong [ERD](../architecture/erd.md)
- Cô lập giữa các cơ sở: BR-68 trong [Cô lập dữ liệu](../architecture/tenant-isolation.md)
- Thao tác được ghi: [Nhân sự](./staff.md), [Dịch vụ](./services.md), [Hoàn tiền](./refunds.md)
