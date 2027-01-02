---
title: Hoàn tiền
description: Danh sách và chi tiết khoản hoàn, khối hoàn tiền của một hóa đơn, tạo yêu cầu hoàn tiền hay trả lại buổi gói, duyệt, từ chối, thử lại khoản hoàn bị kẹt; phần mở rộng của hóa đơn, gói liệu trình và nhật ký.
---

Nghiệp vụ ở [Hoàn tiền](../features/refunds.md) và [Sổ cái](../features/ledger.md). Quy ước chung (cookie, lỗi, `Origin`, guard theo cơ sở và vai trò, tiền, thời gian) ở [Quy ước API](./index.md). Hoàn gói là [Gói liệu trình #13](./packages.md#13-hoàn-gói), không qua nhóm này. Hoàn cọc tự động xảy ra ở [Khách tự đổi, hủy và không đến](./customer-changes.md) và webhook của [Thanh toán cọc](./payments.md#3-webhook-thanh-toán); nhóm này chỉ đọc chúng.

## Danh sách

Tám endpoint có `{slug}` trong đường dẫn (`/v1/tenants/{slug}/...`). Không có `@RequiresFeature`: gói Sapio nào cũng dùng được, kể cả hoàn về ví và trả lại buổi gói, vì là tiền của khách (BR-107.1, ngoại lệ của BR-87).

| # | Endpoint | Vai trò | Thành công | Lỗi nghiệp vụ | Quy tắc |
|---|---|---|---|---|---|
| 1 | `GET /v1/tenants/{slug}/refunds` | chủ, quản lý, lễ tân | 200 | `BRANCH_ARCHIVED` | BR-107.24 |
| 2 | `GET /v1/tenants/{slug}/refunds/pending-count` | chủ, quản lý, lễ tân | 200 | | BR-107.24 |
| 3 | `GET /v1/tenants/{slug}/refunds/{id}` | chủ, quản lý, lễ tân | 200 | | BR-107.24 |
| 4 | `GET /v1/tenants/{slug}/invoices/{id}/refunds` | chủ, quản lý, lễ tân | 200 | | BR-107.20 |
| 5 | `POST /v1/tenants/{slug}/invoices/{id}/refunds` | chủ, quản lý, lễ tân | 201 (200 khi gửi lại) | `REFUND_INVOICE_NOT_PAID`, `REFUND_PAYMENT_NOT_REFUNDABLE`, `REFUND_EXCEEDS_LIMIT`, `REFUND_SESSION_UNAVAILABLE`, `IDEMPOTENCY_KEY_REUSED` | BR-107.1 đến BR-107.5, BR-107.16, BR-107.17 |
| 6 | `POST /v1/tenants/{slug}/refunds/{id}/approve` | chủ, quản lý | 200 | `REFUND_NOT_PENDING`, `REFUND_EXCEEDS_LIMIT`, `REFUND_SESSION_UNAVAILABLE` | BR-107.8 đến BR-107.11 |
| 7 | `POST /v1/tenants/{slug}/refunds/{id}/reject` | chủ, quản lý | 200 | `REFUND_NOT_PENDING` | BR-107.7 |
| 8 | `POST /v1/tenants/{slug}/refunds/{id}/retry` | chủ, quản lý | 200 | `REFUND_NOT_STUCK` | BR-107.12 |

#1 đến #4 chỉ đọc: không ghi gì; chúng tính vào hạn mức đọc. #2 là lời gọi nhẹ cho số ở thanh bên. Phần mở rộng của nhóm khác ở cuối trang.

## Thứ tự chung

Với #1 đến #8:

1. Guard theo cơ sở và vai trò ([Quy ước API](./index.md#quyền-theo-cơ-sở-và-vai-trò)): 401 `UNAUTHENTICATED`, 403 `EMAIL_NOT_VERIFIED`, 404 `NOT_FOUND`, 403 `FORBIDDEN` (kỹ thuật viên ở mọi endpoint; lễ tân ở #6 đến #8), 403 `TENANT_LOCKED`, 402 `SUBSCRIPTION_EXPIRED` (BR-107.25).
2. Tham số hoặc thân sai schema: 400 `VALIDATION_FAILED`. Schema không nhận trường lạ: trường thừa báo `INVALID_VALUE` ở chính trường đó.
3. Yêu cầu, hóa đơn, khoản, dòng, gói: tìm theo `tenant_id` (RLS, T-07) và chi nhánh trong phạm vi người gọi; không có hay ngoài phạm vi: 404 `NOT_FOUND` như id không có (BR-68.5). Chi nhánh của #1 và #2: không chỉ định thì dùng chi nhánh đang dùng đầu tiên trong phạm vi (BR-100.3); ngoài phạm vi 404; đã ngừng dùng: 409 `BRANCH_ARCHIVED` ở #1.
4. Thao tác ghi (#5 đến #8), trong một transaction qua `withTenant()`, khóa theo BR-107.23: dòng lịch, dòng hóa đơn, khoản `payments`, dòng gói (trả lại buổi), hai dòng ví (duyệt khoản ví), rồi dòng `refunds`. Từ chối và thử lại chỉ khóa dòng `refunds`. Gửi lại cùng `idempotencyKey` (#5) được xét sau khi khóa. `40P01` trả 409 `DESK_RETRY` ([Lịch lễ tân](./front-desk.md#mã-lỗi-của-nhóm-này)).
5. Ghi xong trong cùng transaction: bút toán ([Sổ cái](../features/ledger.md)), nhật ký và sự kiện outbox của endpoint.

## Giới hạn theo phiên

Cùng hạn mức với [Chi nhánh và tài nguyên](./branch-settings.md#giới-hạn-theo-phiên): 300 yêu cầu đọc và 60 yêu cầu ghi mỗi phút theo phiên, `RATE_LIMITED` kèm `Retry-After`. Thanh bên hỏi #2 mỗi 60 giây và khi người dùng quay lại thẻ trình duyệt.

## Mã lỗi của nhóm này

| Status | `code` | Trường thêm | Khi nào |
|---|---|---|---|
| 409 | `REFUND_INVOICE_NOT_PAID` | `invoiceState` (`draft`, `awaiting_transfer`) | Tạo yêu cầu cho hóa đơn chưa thu hay đang chờ tiền về (BR-107.1). `detail`: "Hóa đơn chưa thu, chưa hoàn được." |
| 409 | `REFUND_PAYMENT_NOT_REFUNDABLE` | `reason` (`deposit`, `not_collected`) | Khoản là khoản cọc, hay chưa ghi sổ, đã hủy, hoặc thuộc lần thu đã hủy (BR-107.3). `detail`: "Khoản này không hoàn được." |
| 409 | `REFUND_EXCEEDS_LIMIT` | `maxVnd` | Số tiền vượt số nhỏ hơn trong phần còn lại của khoản và của dòng, lúc tạo hay lúc duyệt (BR-107.4, BR-107.8). `detail`: "Số tiền hoàn vượt phần còn lại." |
| 409 | `REFUND_NOT_PENDING` | `refundStatus` | Duyệt hay từ chối yêu cầu không còn `requested`, gồm khoản hoàn tự động (BR-107.7, BR-107.8). `detail`: "Yêu cầu này không còn chờ duyệt." |
| 409 | `REFUND_NOT_STUCK` | `refundStatus` | Thử lại khoản không ở `approved` hay chưa kẹt (BR-107.12). `detail`: "Khoản hoàn này không cần thử lại." |
| 409 | `REFUND_SESSION_UNAVAILABLE` | `reason` (`not_a_session_line`, `already_returned`, `request_open`, `package_refunded`) | Trả lại buổi cho dòng không dùng buổi gói, buổi đã trả, buổi đã có yêu cầu `requested`, hay gói đã hoàn; lúc tạo và lúc duyệt (BR-107.17). `detail`: "Buổi này không trả lại được." |

Lỗi theo trường dùng mã chung: `REQUIRED`, `TOO_LONG`, `TOO_SHORT`, `OUT_OF_RANGE`, `INVALID_VALUE` (câu ở `packages/shared/src/errors.ts`).

Dùng lại: `IDEMPOTENCY_KEY_REUSED` ([Hóa đơn](./invoices.md#mã-lỗi-của-nhóm-này)), `DESK_RETRY`, `BRANCH_ARCHIVED`, `VALIDATION_FAILED`.

## Hình dạng dùng chung

Một khoản hoàn (`refund`, trả ở #1, #3, #5 đến #8; `items` của #4):

```json
{
  "id": "01a3…",
  "kind": "money",
  "origin": "manual",
  "source": "invoice",
  "status": "requested",
  "stuck": false,
  "amountVnd": 120000,
  "reason": "Khách trả lại chai chưa mở",
  "trigger": "manual",
  "method": "cash",
  "wallet": null,
  "branch": { "id": "0193…", "name": "Tóc Mây Quận 3" },
  "customer": { "id": "0197…", "name": "Lê Thu Hà" },
  "invoice": { "id": "0195…", "number": "HĐ-0187" },
  "appointment": null,
  "line": { "id": "0199…", "description": "Dầu xả giữ màu 250 ml" },
  "package": null,
  "requestedBy": { "id": "0192…", "name": "Thu" },
  "requestedAt": "2026-11-09T02:00:00.000Z",
  "approvedBy": null,
  "approvedAt": null,
  "rejectedBy": null,
  "rejectedAt": null,
  "rejectNote": null,
  "doneAt": null,
  "providerRef": null,
  "can": { "approve": false, "reject": false, "retry": false }
}
```

- `kind` là `money` hay `session` (BR-107.16). `origin` là `manual` hay `auto` (hoàn tự động, BR-102.36). `source` là `invoice` (yêu cầu tiền), `package_session` (trả lại buổi), hay của khoản tự động: `deposit`, `invoice_late`, `wallet_topup`, `package_sale`. `trigger` là `manual`, `customer_cancel`, `tenant_cancel` hay `late_payment`.
- `status` thuộc `requested`, `approved`, `done`, `rejected`. `stuck` là `true` khi `status = 'approved'` và `pay_failed_at` có giá trị: provider lỗi hết 5 lần (BR-107.11); màn hiện "Chưa hoàn được".
- `amountVnd` là số tiền; 0 ở `session`. `method` là phương thức của khoản (`cash`, `card`, `transfer`, `wallet`), `null` ở `session`. `wallet` là `null` hay `{ "realVnd": 74999, "bonusVnd": 25000 }` khi khoản ví đã duyệt (BR-107.10).
- `invoice`, `line`, `customer` là `null` khi không có (khoản tự động của cọc, lần nạp, lần bán gói; `customer` rỗng là khách lẻ). `appointment` là `{ "id", "startsAt" }` ở hoàn cọc, `null` ở khác. `package` là `null` hay, ở `session`, `{ "id": "019e…", "name": "Gói 10 lần gội sấy", "sessionNo": 2, "sessionsTotal": 10, "revenueVnd": 70000, "expired": false }` (`expired` là `true` khi gói quá `expires_on`, để màn nhắc gia hạn, BR-107.17).
- `requestedBy` là `null` ở khoản tự động; `approvedBy` là `null` ở khoản tự động (BR-102.36). `requestedAt` là `created_at`.
- `can` do máy chủ tính theo trạng thái và vai trò người gọi: `approve` và `reject` khi `requested` và người gọi là quản lý hay chủ cơ sở; `retry` khi `stuck` và cùng vai trò. Gợi ý cho nút; mỗi thao tác vẫn kiểm lại.

Khối hoàn tiền của hóa đơn (`refund`, thêm vào `invoice` ở [Hóa đơn](./invoices.md#hình-dạng-dùng-chung) và trả ở #4):

```json
{ "refundedVnd": 320000, "refundableVnd": 520000, "pendingCount": 1 }
```

`refundedVnd` là tổng yêu cầu tiền `approved` và `done` của hóa đơn, `refundableVnd` là tổng khoản `succeeded` của các lần thu `succeeded`, không kể cọc và không kể khoản chuyển khoản về muộn của lần thu đã hủy (đã tự hoàn đủ), `pendingCount` là số yêu cầu `requested` của hóa đơn (BR-107.20).

## 1. Danh sách

`GET /v1/tenants/{slug}/refunds?view=&branchId=&cursor=`

| Tham số | Kiểu | Bắt buộc | Ghi chú |
|---|---|---|---|
| `view` | chuỗi | Không | `pending` (mặc định: yêu cầu `requested` và mọi khoản kẹt, thủ công lẫn tự động, mọi ngày) hay `recent` (30 ngày gần đây theo `created_at`, mọi trạng thái, gồm khoản tự động); giá trị khác: 400 `INVALID_VALUE` |
| `branchId` | uuid | Không | Chi nhánh trong phạm vi; không gửi thì chi nhánh đang dùng đầu tiên |
| `cursor` | chuỗi | Không | Con trỏ `(createdAt, id)` của trang trước; sai: 400 `VALIDATION_FAILED` |

Trả 200:

```json
{
  "items": [ { "id": "01a3…", "kind": "money", "status": "requested", "…": "…" } ],
  "nextCursor": null,
  "pendingCount": 1,
  "branch": { "id": "0193…", "name": "Tóc Mây Quận 3" }
}
```

Mới nhất trước; 50 khoản một trang. `pendingCount` là số khoản của `view=pending` ở chi nhánh (yêu cầu `requested` cộng khoản kẹt, thủ công lẫn tự động), không phụ thuộc `view`.

Tham chiếu: [Danh sách khoản hoàn](./reference/refunds/refundsList.mdx)

## 2. Số cần xử lý

`GET /v1/tenants/{slug}/refunds/pending-count?branchId=`

Trả 200 `{ "pendingCount": 1 }`: số khoản của `view=pending` của chi nhánh trong phạm vi người gọi, tức yêu cầu `requested` cộng khoản kẹt (BR-107.24); chi nhánh đã ngừng dùng trả 0.

Tham chiếu: [Số khoản hoàn cần xử lý](./reference/refunds/refundsCount.mdx)

## 3. Chi tiết một khoản hoàn

`GET /v1/tenants/{slug}/refunds/{id}`

Trả 200:

```json
{
  "refund": { "id": "01a3…", "status": "requested", "…": "…" },
  "payment": { "id": "019b…", "method": "cash", "amountVnd": 320000, "paidAt": "2026-11-07T03:48:00.000Z", "refundedVnd": 0, "remainingVnd": 320000 },
  "line": { "id": "0199…", "description": "Dầu xả giữ màu 250 ml", "netVnd": 120000, "refundedVnd": 0, "remainingVnd": 120000 },
  "preview": { "wallet": null, "invoiceState": "partially_refunded", "sessionsLeftAfter": null }
}
```

- `payment` và `line` là `null` khi khoản không có (hoàn cọc tự động không có `line`; trả lại buổi không có `payment`). `refundedVnd` là tổng các khoản hoàn `approved` và `done` (không tính yêu cầu này); `remainingVnd` còn trừ cả yêu cầu `requested` khác, và cộng lại yêu cầu này khi nó là `requested` (BR-107.4).
- `preview` chỉ có nghĩa khi `status = 'requested'`: `wallet` là `{ "realVnd", "bonusVnd" }` dự kiến theo BR-107.10 khi khoản là ví (có thể khác lúc duyệt nếu có khoản hoàn khác duyệt trước), `invoiceState` là `state` của hóa đơn sau khi duyệt, `sessionsLeftAfter` là số buổi còn của gói sau khi trả lại buổi (`null` ở `money`). Các trường này `null` khi yêu cầu không còn `requested`.

Tham chiếu: [Chi tiết một khoản hoàn](./reference/refunds/refundsDetail.mdx)

## 4. Khoản hoàn của một hóa đơn

`GET /v1/tenants/{slug}/invoices/{id}/refunds`

Hóa đơn ngoài phạm vi hay của cơ sở khác: 404 `NOT_FOUND`. Trả 200:

```json
{
  "invoice": { "id": "0195…", "number": "HĐ-0187", "state": "partially_refunded", "refund": { "refundedVnd": 320000, "refundableVnd": 520000, "pendingCount": 1 } },
  "items": [ { "id": "01a3…", "kind": "money", "status": "done", "…": "…" } ],
  "options": {
    "canRequest": true,
    "payments": [
      { "id": "019b…", "purpose": "invoice", "method": "cash", "amountVnd": 320000, "refundedVnd": 120000, "remainingVnd": 200000, "wallet": null, "refundable": true, "reason": null },
      { "id": "019c…", "purpose": "invoice", "method": "wallet", "amountVnd": 200000, "refundedVnd": 200000, "remainingVnd": 0, "wallet": { "realVnd": 150000, "bonusVnd": 50000 }, "refundable": false, "reason": "no_remaining" },
      { "id": "019d…", "purpose": "deposit", "method": "transfer", "amountVnd": 100000, "refundedVnd": 0, "remainingVnd": 0, "wallet": null, "refundable": false, "reason": "deposit" }
    ],
    "lines": [
      { "id": "0196…", "description": "Nhuộm tóc · Tóc ngắn", "netVnd": 500000, "refundedVnd": 200000, "remainingVnd": 300000, "session": null },
      { "id": "0199…", "description": "Dầu xả giữ màu 250 ml", "netVnd": 120000, "refundedVnd": 120000, "remainingVnd": 0, "session": null }
    ]
  }
}
```

- `items` là mọi khoản hoàn của hóa đơn (cả yêu cầu tiền và trả lại buổi), mới nhất trước.
- `options` là dữ liệu cho hộp "Yêu cầu hoàn tiền" và nút "Trả lại buổi". `payments[]` liệt kê mọi khoản `succeeded` của các lần thu `succeeded` của hóa đơn và khoản cọc của lịch (khoản của lần thu đã hủy, kể cả khoản về muộn đã tự hoàn, không có ở đây): `refundable` là `true` khi `purpose = 'invoice'`, khoản `succeeded` và `remainingVnd > 0`; không thì `reason` là `deposit` hay `not_collected` (BR-107.3), hay `no_remaining` (đã hoàn hết, gồm yêu cầu đang chờ; chỉ có ở `options`: gửi khoản đó lên #5 nhận 409 `REFUND_EXCEEDS_LIMIT` với `maxVnd` 0).
- `lines[]` có `remainingVnd` = `netVnd` trừ các yêu cầu tiền; dòng đã dùng buổi gói có `netVnd` 0 và `session`: `{ "usageId", "packageName", "sessionNo", "sessionsTotal", "returnable", "reason", "expired" }` với `reason` là `null` hay `already_returned`, `request_open`, `package_refunded` (BR-107.17). Dòng chưa có buổi (hóa đơn chưa thu, dòng không dùng gói) có `session` là `null`: chưa có buổi để trả.
- `canRequest` là `true` khi hóa đơn `paid` và có ít nhất một khoản `refundable` (chỉ nút "Yêu cầu hoàn tiền"; "Trả lại buổi" theo `session.returnable`).

Tham chiếu: [Khoản hoàn của một hóa đơn](./reference/refunds/invoiceRefundsList.mdx)

## 5. Tạo yêu cầu

`POST /v1/tenants/{slug}/invoices/{id}/refunds`

Yêu cầu tiền:

```json
{
  "kind": "money",
  "paymentId": "019b…",
  "lineId": "0199…",
  "amountVnd": 120000,
  "reason": "Khách trả lại chai chưa mở",
  "idempotencyKey": "0195c8a2-3e1b-7d4a-9f20-6a1c5b0d9e55"
}
```

Trả lại buổi:

```json
{ "kind": "session", "lineId": "0196…", "reason": "Dùng nhầm buổi", "idempotencyKey": "0195c8a2-3e1b-7d4a-9f20-6a1c5b0d9e56" }
```

Trả lại buổi khóa thêm dòng gói của khách sau dòng thanh toán và trước khi đọc đồng hồ (BR-107.23); `package` của yêu cầu có `sessionNo`, `sessionsTotal`, `revenueVnd` của buổi và `expired`.

Sau các bước chung, khóa theo BR-107.23:

1. Schema: `kind` (`REQUIRED`, `INVALID_VALUE`); `amountVnd` nguyên từ 1 (`OUT_OF_RANGE`, `INVALID_VALUE`; chỉ ở `money`); `reason` 1 đến 200 ký tự sau khi cắt khoảng trắng (`REQUIRED`, `TOO_LONG`); `idempotencyKey` 8 đến 100 ký tự `A-Z a-z 0-9 _ -` (`TOO_SHORT`, `TOO_LONG`, `INVALID_VALUE`). `paymentId` và `amountVnd` ở `session` là trường thừa: `INVALID_VALUE`.
2. Hóa đơn, dòng và khoản: của cơ sở và chi nhánh trong phạm vi, dòng và khoản thuộc hóa đơn (khoản cọc thuộc lịch của hóa đơn); không thì 404 `NOT_FOUND`.
3. Gửi lại cùng `idempotencyKey` và cùng nội dung (hóa đơn, `kind`, khoản, dòng, số tiền, lý do đã cắt khoảng trắng): 200 trả yêu cầu hiện tại; khác nội dung: 409 `IDEMPOTENCY_KEY_REUSED`, kể cả khi hai yêu cầu cùng lúc (BR-107.5).
4. Hóa đơn không `paid`: 409 `REFUND_INVOICE_NOT_PAID` kèm `invoiceState` (BR-107.1).
5. `money`: khoản cọc hay khoản không `succeeded`: 409 `REFUND_PAYMENT_NOT_REFUNDABLE` kèm `reason`; số tiền vượt trần: 409 `REFUND_EXCEEDS_LIMIT` kèm `maxVnd` (BR-107.3, BR-107.4). `session`: dòng không dùng buổi gói, buổi đã trả, đã có yêu cầu `requested`, gói đã hoàn: 409 `REFUND_SESSION_UNAVAILABLE` kèm `reason` (BR-107.17).
6. Ghi `refunds` ở `requested` (`requested_by`, `invoice_id`, `invoice_line_id`, `payment_id` hay `package_usage_id`) và nhật ký `refund.requested` cùng transaction. Không bút toán, không sự kiện, không đổi `version` của hóa đơn.

Trả 201 `{ "refund": { … } }` (200 khi gửi lại).

Tham chiếu: [Tạo yêu cầu hoàn tiền](./reference/refunds/invoiceRefundsCreate.mdx)

## 6. Duyệt

`POST /v1/tenants/{slug}/refunds/{id}/approve`

Thân là `{}`. Sau các bước chung:

1. Đọc yêu cầu không khóa để biết lịch, hóa đơn, khoản, gói; khóa chuỗi theo BR-107.23, rồi khóa dòng `refunds`. Lấy `Clock.now()` sau khóa.
2. `status` khác `requested` (kể cả khoản hoàn tự động): 409 `REFUND_NOT_PENDING` kèm `refundStatus`, không ghi gì.
3. Kiểm lại trần dưới khóa: 409 `REFUND_EXCEEDS_LIMIT` kèm `maxVnd`. Trả lại buổi: kiểm lại BR-107.17 (`package_refunded`, `already_returned`): 409 `REFUND_SESSION_UNAVAILABLE`.
4. Xử lý theo phương thức của khoản (BR-107.9 đến BR-107.11): tiền mặt và thẻ `done`; ví `done` kèm `wallet_real_vnd`, `wallet_bonus_vnd`; chuyển khoản `approved`; trả lại buổi `done` kèm `reversed_at` của buổi.
5. Ghi bút toán `invoice_refunded` hay `package_session_reversed` (BR-107.14, BR-107.15), nhật ký `refund.approved`, sự kiện `refund.manual_approved` và, với chuyển khoản, `refund.approved`, cùng transaction.

Trả 200:

```json
{
  "refund": { "id": "01a3…", "status": "done", "approvedBy": { "id": "0191…", "name": "Hùng" }, "doneAt": "2026-11-09T02:05:00.000Z", "…": "…" },
  "invoice": { "id": "0195…", "number": "HĐ-0187", "state": "partially_refunded" }
}
```

`invoice` là `state` của hóa đơn sau khi duyệt.

Tham chiếu: [Duyệt yêu cầu hoàn tiền](./reference/refunds/refundsApprove.mdx)

## 7. Từ chối

`POST /v1/tenants/{slug}/refunds/{id}/reject`

```json
{ "note": "Khách đã nhận lại tiền tại quầy" }
```

`note` 1 đến 200 ký tự sau khi cắt khoảng trắng (`REQUIRED`, `TOO_LONG`). Chỉ khóa dòng `refunds` (BR-107.23); `status` khác `requested`: 409 `REFUND_NOT_PENDING` kèm `refundStatus`. Ghi `rejected`, `rejected_by`, `rejected_at`, `reject_note` và nhật ký `refund.rejected` cùng transaction; không sổ, không sự kiện. Trả 200 `{ "refund": { … } }`.

Tham chiếu: [Từ chối yêu cầu hoàn tiền](./reference/refunds/refundsReject.mdx)

## 8. Thử lại

`POST /v1/tenants/{slug}/refunds/{id}/retry`

Thân là `{}`. Khóa dòng `refunds`; khoản không `approved` hay không kẹt (`pay_failed_at` rỗng): 409 `REFUND_NOT_STUCK` kèm `refundStatus`. Áp cho khoản thủ công và khoản hoàn cọc tự động. Xóa `pay_failed_at`, tăng `retry_count`, ghi nhật ký `refund.retried` và outbox `refund.approved` (`attempt` bằng `retry_count`) cùng transaction; job `refund-pay` mới tên `{refundId}-r{retry_count}` chạy sau commit. Trả 200 `{ "refund": { … } }` với `stuck` `false`.

Tham chiếu: [Thử lại khoản hoàn bị kẹt](./reference/refunds/refundsRetry.mdx)

## Phần mở rộng của các nhóm khác

| Nhóm | Thay đổi | Quy tắc |
|---|---|---|
| [Hóa đơn](./invoices.md) hình dạng `invoice` và `item` | `state` thêm `partially_refunded` và `refunded`; `invoice` thêm `refund` (`refundedVnd`, `refundableVnd`, `pendingCount`); `history` thêm `refund_requested`, `refund_approved`, `refund_rejected`, `refund_done`; dòng dùng buổi thêm `package.returned` | BR-107.20 |
| [Hóa đơn](./invoices.md) #2 | Tham số `status` nhận thêm `partially_refunded` và `refunded` | BR-107.20 |
| [Lịch lễ tân](./front-desk.md) hình dạng `appointment` | `invoice.state` nhận thêm hai giá trị trên | BR-107.20 |
| [Gói liệu trình](./packages.md) #10, #11, #13 | Buổi đã trả không tính vào `sessionsUsed`; `usages[]` có `reversedAt`; #13 nhận `expectedAmountVnd` và thêm `PACKAGE_REFUND_CHANGED` | BR-107.18, BR-106.28 |
| [Nhật ký thao tác](./audit-log.md) | Bốn mã mới: `refund.requested`, `refund.approved`, `refund.rejected`, `refund.retried` | BR-107.21 |

## Công việc nền

| Hàng đợi (BullMQ) | Ghi khi | Việc làm |
|---|---|---|
| `refund-pay` | Outbox `refund.approved` sau commit (duyệt khoản chuyển khoản, thử lại, hoàn cọc tự động) | Gọi `provider.refund` rồi đặt `done` và ghi `refund_paid` (BR-102.37, BR-107.11). Sau lần thử cuối mà lỗi, đặt `pay_failed_at` để màn hiện "Chưa hoàn được" |

## Sự kiện outbox của nhóm này

| Sự kiện | Ghi khi | Xử lý |
|---|---|---|
| `refund.manual_approved` | Duyệt yêu cầu tiền hay yêu cầu trả lại buổi (#6) | Mang `refundId`, `kind`, `invoiceId`, `invoiceNumber`, `branchId`, `appointmentId`, `customerId`, `lineId`, `lineNetVnd`, `staffResourceId`, `approvedAt`, `requestedBy`, `approvedBy`, và theo kind: `paymentId`, `method`, `amountVnd`, `wallet`; hay `usageId`, `customerPackageId`, `sessionNo`, `revenueVnd`. Chưa có người đọc; dành cho thu hồi hoa hồng (BR-107.22) |
| `refund.approved` | Duyệt khoản chuyển khoản, thử lại (#6, #8) | Xếp job `refund-pay` (`attempt` khi thử lại) |
| `refund.done` | Job `refund-pay` đặt `done` | Handler thư "Hoàn cọc" bỏ qua khoản thủ công (BR-107.13) |

## Thử trong Scalar

Dữ liệu mẫu ở `scripts/seed.ts` (id cố định, ngày theo ngày chạy seed; `db:seed` có cả phần dùng buổi gói và khoản kẹt ở cuối đoạn này, các test khác của cơ sở mẫu thì không): `toc-may` có HĐ-9187 của chị Hoàng Yến (nhuộm tóc 500.000 ₫ và dầu xả 120.000 ₫, cọc 100.000 ₫ đã trừ, tiền mặt 320.000 ₫ và ví 200.000 ₫ gồm 150.000 ₫ thật và 50.000 ₫ tặng; ví của chị sau đó 0 ₫ thật và 50.000 ₫ tặng), HĐ-9192 của anh Quốc Khánh (nhuộm tóc 500.000 ₫ trả chuyển khoản, mã `6QN5T`) và một khoản hoàn tự động (chuyển khoản 200.000 ₫ mã `T3Q9D` về muộn cho một lần thu đã hủy của HĐ-9192, đã hoàn đủ). HĐ-9191 của chị Hoàng Yến: chị mua "Gói 10 lần gội sấy" bằng tiền mặt 10 ngày trước, dòng gội sấy 80.000 ₫ của hóa đơn dùng buổi 1 (doanh thu 70.000 ₫), dầu xả 120.000 ₫ trả tiền mặt; gói của chị Hà vẫn chưa dùng buổi nào. Một khoản hoàn tự động của tiền chuyển khoản về muộn (120.000 ₫, mã `K7D2X`, cho một lần thu đã hủy của HĐ-9191) mà nhà cung cấp chưa hoàn được: `approved` và kẹt. Sổ khớp. Số hóa đơn mẫu bắt đầu từ `HĐ-9000` để số của hóa đơn do test tạo không đổi. Mọi tài khoản nhân sự mẫu có mật khẩu `123456`: Chính (`chinh@tocmay.vn`, chủ), Hùng (`hung@tocmay.vn`, quản lý Quận 3), Thu (`linh.pham@email.vn`, lễ tân Quận 3). Các ca đổi dữ liệu; `db:seed -- --reset` đưa về như ban đầu. Mỗi ca dùng ví dụ cùng tên ở ô "Examples" của Scalar.

| Ca | Gọi bằng | Thân | Kết quả |
|---|---|---|---|
| Đọc khối hoàn tiền | `linh.pham@email.vn` | #4 của HĐ-9187 | 200, `options.payments` có khoản cọc (`refundable` `false`, `reason` `deposit`), tiền mặt và ví |
| Vượt trần | `linh.pham@email.vn` | #5 ví dụ `vuot-tran`: 120.001 ₫ cho dòng dầu xả | 409 `REFUND_EXCEEDS_LIMIT` kèm `maxVnd` 120.000 |
| Tạo yêu cầu tiền mặt | `linh.pham@email.vn` | #5 ví dụ `tien-mat`: 120.000 ₫ cho dòng dầu xả | 201 `requested`; nhật ký `refund.requested`; sổ không đổi |
| Chọn khoản cọc | `linh.pham@email.vn` | #5 ví dụ `coc` | 409 `REFUND_PAYMENT_NOT_REFUNDABLE` `reason` `deposit` |
| Số tiền 0 | `linh.pham@email.vn` | #5 ví dụ `so-tien-sai` | 400 `OUT_OF_RANGE` ở `amountVnd` |
| Gửi lại | `linh.pham@email.vn` | #5 ví dụ `tien-mat` lần hai | 200 cùng yêu cầu |
| Lễ tân duyệt | `linh.pham@email.vn` | #6 của yêu cầu vừa tạo | 403 `FORBIDDEN` |
| Duyệt tiền mặt | `hung@tocmay.vn` | #6 của yêu cầu vừa tạo | 200 `done`; sổ: `revenue` +120.000, `cash` −120.000; hóa đơn `partially_refunded` |
| Duyệt lần hai | `hung@tocmay.vn` | #6 cùng yêu cầu | 409 `REFUND_NOT_PENDING` kèm `refundStatus` `done` |
| Hoàn về ví | `hung@tocmay.vn` | #5 ví dụ `vi` rồi #6: ví 99.999 ₫ cho dòng nhuộm | 201 rồi 200; `wallet` `{ "realVnd": 74999, "bonusVnd": 25000 }` |
| Từ chối | `hung@tocmay.vn` | #5 một yêu cầu tiền mặt cho dòng nhuộm rồi #7 ví dụ `da-tra-tai-quay` | 200 `rejected`; phần đã giữ nhả ra |
| Từ chối không ghi chú | `hung@tocmay.vn` | #7 ví dụ `thieu-ghi-chu` | 400 `REQUIRED` ở `note` |
| Hoàn chuyển khoản | `hung@tocmay.vn` | #5 ví dụ `chuyen-khoan` rồi #6: HĐ-9192, 100.000 ₫ | 200 `approved`; vài giây sau #3 `done`, `providerRef` "RF-6QN5T" |
| Đọc khối hoàn tiền của HĐ-9191 | `linh.pham@email.vn` | #4 của HĐ-9191 | 200, dòng gội sấy có `session` (buổi 1/10, `returnable` `true`), dòng dầu xả `session` `null` |
| Trả lại buổi | `linh.pham@email.vn` | #5 ví dụ `tra-buoi`: dòng gội sấy của HĐ-9191 | 201 `requested`, `kind` `session`, `amountVnd` 0; nhật ký `refund.requested`; sổ không đổi |
| Buổi đã có yêu cầu | `linh.pham@email.vn` | #5 ví dụ `tra-buoi` khóa khác | 409 `REFUND_SESSION_UNAVAILABLE` `reason` `request_open` |
| Dòng không dùng buổi | `linh.pham@email.vn` | #5 ví dụ `khong-phai-buoi`: dòng dầu xả | 409 `REFUND_SESSION_UNAVAILABLE` `reason` `not_a_session_line` |
| Duyệt trả lại buổi | `hung@tocmay.vn` | #6 của yêu cầu vừa tạo | 200 `done`; hóa đơn vẫn `paid`; gói của chị Yến còn 10 buổi (`usedSessionNos` rỗng, `deferredVnd` 700.000); sổ: `package_session_reversed` đảo bút toán dùng buổi, `deferred_revenue` của gói +70.000, `revenue` −70.000 |
| Khoản kẹt | `hung@tocmay.vn` | #1 `view=pending` | 200, có khoản `refundId` ví dụ `khoan-ket` (`stuck` `true`, `can.retry` `true`); `pendingCount` tính cả nó |
| Thử lại | `hung@tocmay.vn` | #8 của khoản kẹt mẫu (ví dụ `khoan-ket`) | 200, `stuck` `false`; nhật ký `refund.retried`; vài giây sau #3 `done`, `providerRef` "RF-K7D2X" |
| Thử lại lần hai | `hung@tocmay.vn` | #8 cùng khoản | 409 `REFUND_NOT_STUCK` kèm `refundStatus` `done` |
| Danh sách | `linh.pham@email.vn` | #1 `view=recent` | 200, mới nhất trước, có khoản tự động (`origin` `auto`) |
| Số cần xử lý | `linh.pham@email.vn` | #2 | 200 `{ "pendingCount": n }` |
| Hóa đơn chưa thu | `linh.pham@email.vn` | #5 của hóa đơn nháp `hd-h3` ([Hóa đơn](./invoices.md#thử-trong-scalar)) | 409 `REFUND_INVOICE_NOT_PAID` kèm `invoiceState` `draft` |
