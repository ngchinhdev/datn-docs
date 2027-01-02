---
title: Ví
description: Mức tặng khi nạp, số dư và sổ ví của khách, nạp ví bằng tiền mặt, thẻ hay chuyển khoản QR, hủy lần nạp, giả lập chuyển khoản, rút tiền thật; phần mở rộng của hóa đơn và webhook thanh toán.
---

Nghiệp vụ ở [Ví của khách](../features/wallet.md) và [Sổ cái](../features/ledger.md). Quy ước chung (cookie, lỗi, `Origin`, guard theo cơ sở và vai trò, tiền, thời gian) ở [Quy ước API](./index.md). Chuyển khoản về qua webhook của [Thanh toán cọc](./payments.md#3-webhook-thanh-toán). Trả hóa đơn bằng ví là phương thức `wallet` của [Hóa đơn #9](./invoices.md#9-thu-tiền).

## Danh sách

Chín endpoint có `{slug}` trong đường dẫn (`/v1/tenants/{slug}/...`). Đọc (#1, #3, #4, #6) không cần tính năng `packages_wallet`; ghi (#2, #5, #7, #8) có `@RequiresFeature('packages_wallet')`: gói thiếu tính năng nhận 403 `PLAN_FEATURE_REQUIRED` kèm `feature` (BR-87, BR-105.2). Rút tiền thật (#9) không có `@RequiresFeature`: tiền của khách, gói nào cũng rút được.

| # | Endpoint | Vai trò | Thành công | Lỗi nghiệp vụ | Quy tắc |
|---|---|---|---|---|---|
| 1 | `GET /v1/tenants/{slug}/wallet/settings` | chủ, quản lý, lễ tân | 200 | | BR-105.3 |
| 2 | `PUT /v1/tenants/{slug}/wallet/settings` | chủ | 200 | | BR-105.3 |
| 3 | `GET /v1/tenants/{slug}/customers/{customerId}/wallet` | chủ, quản lý, lễ tân | 200 | | BR-105.1, BR-105.19 |
| 4 | `GET /v1/tenants/{slug}/customers/{customerId}/wallet/entries` | chủ, quản lý, lễ tân | 200 | | BR-105.19 |
| 5 | `POST /v1/tenants/{slug}/wallet/topups` | chủ, quản lý, lễ tân | 201 (200 khi gửi lại) | `BRANCH_ARCHIVED`, `IDEMPOTENCY_KEY_REUSED` | BR-105.4, BR-105.5, BR-105.8 |
| 6 | `GET /v1/tenants/{slug}/wallet/topups/{id}` | chủ, quản lý, lễ tân | 200 | | BR-105.5 |
| 7 | `POST /v1/tenants/{slug}/wallet/topups/{id}/cancel` | chủ, quản lý, lễ tân | 200 | `WALLET_TOPUP_NOT_PENDING` | BR-105.7 |
| 8 | `POST /v1/tenants/{slug}/wallet/topups/{id}/simulate` | chủ, quản lý, lễ tân | 202 | `PAYMENT_ALREADY_PAID` | BR-105.5 |
| 9 | `POST /v1/tenants/{slug}/customers/{customerId}/wallet/withdrawals` | chủ, quản lý | 201 (200 khi gửi lại) | `WALLET_INSUFFICIENT`, `IDEMPOTENCY_KEY_REUSED` | BR-105.12 |

#1, #3, #4 và #6 chỉ đọc: không ghi gì, không tạo tài khoản sổ cái; chúng tính vào hạn mức đọc. #8 chỉ đăng ký route khi `PAYMENT_SIMULATOR=true`. Phần mở rộng của nhóm khác ở cuối trang.

## Thứ tự chung

Với #1 đến #9:

1. Guard theo cơ sở và vai trò ([Quy ước API](./index.md#quyền-theo-cơ-sở-và-vai-trò)): 401 `UNAUTHENTICATED`, 403 `EMAIL_NOT_VERIFIED`, 404 `NOT_FOUND`, 403 `FORBIDDEN` (kỹ thuật viên ở mọi endpoint; lễ tân ở #2 và #9; quản lý ở #2), 403 `TENANT_LOCKED`, 402 `SUBSCRIPTION_EXPIRED` (BR-105.16). Với #2, #5, #7, #8: 403 `PLAN_FEATURE_REQUIRED`.
2. Tham số hoặc thân sai schema: 400 `VALIDATION_FAILED`. Schema không nhận trường lạ: trường thừa báo `INVALID_VALUE` ở chính trường đó.
3. Khách, lần nạp, chi nhánh: tìm theo `tenant_id` (RLS, T-07); không có hay của cơ sở khác: 404 `NOT_FOUND` như id không có (BR-68.5). `branchId` của #5 phải trong phạm vi người gọi (404 nếu ngoài), chưa ngừng dùng (409 `BRANCH_ARCHIVED`).
4. Thao tác ghi, trong một transaction qua `withTenant()`: khóa lần nạp và khoản (#7, #8) rồi dòng ví (BR-105.14); gửi lại cùng `idempotencyKey` (#5, #9) được xét sau khi khóa. `40P01` trả 409 `DESK_RETRY` ([Lịch lễ tân](./front-desk.md#mã-lỗi-của-nhóm-này)).
5. Ghi xong trong cùng transaction: bút toán ([Sổ cái](../features/ledger.md)) và nhật ký của endpoint.

## Giới hạn theo phiên

Cùng hạn mức với [Chi nhánh và tài nguyên](./branch-settings.md#giới-hạn-theo-phiên): 300 yêu cầu đọc và 60 yêu cầu ghi mỗi phút theo phiên, `RATE_LIMITED` kèm `Retry-After`. MH-30 hỏi #6 mỗi 3 giây khi chờ tiền về (20 lần mỗi phút).

## Mã lỗi của nhóm này

| Status | `code` | Trường thêm | Khi nào |
|---|---|---|---|
| 409 | `WALLET_INSUFFICIENT` | `availableRealVnd`, `availableBonusVnd` | Số tiền vượt khả dụng: trả bằng ví ở [Hóa đơn #9](./invoices.md#9-thu-tiền) (tiền thật cộng tiền tặng) hay rút ở #9 (chỉ tiền thật) (BR-105.9, BR-105.12). `detail`: "Số dư ví không đủ." |
| 409 | `WALLET_NEEDS_CUSTOMER` | | Trả bằng ví cho hóa đơn không có hồ sơ khách (BR-105.9). `detail`: "Hóa đơn của khách lẻ không trả bằng ví được." |
| 409 | `WALLET_TOPUP_NOT_PENDING` | `topupStatus` | Hủy lần nạp không còn `pending` (BR-105.7). `detail`: "Lần nạp này không còn chờ tiền." |

Dùng lại: `IDEMPOTENCY_KEY_REUSED` ([Hóa đơn](./invoices.md#mã-lỗi-của-nhóm-này)), `PAYMENT_ALREADY_PAID`, `PAYMENT_AMOUNT_MISMATCH`, `PAYMENT_NOT_FOUND`, `WEBHOOK_SIGNATURE_INVALID` ([Thanh toán cọc](./payments.md#mã-lỗi-của-nhóm-này)), `DESK_RETRY`, `BRANCH_ARCHIVED`, `PLAN_FEATURE_REQUIRED`.

## Hình dạng dùng chung

Ví của một khách (`wallet`, trả ở #3, #5, #9):

```json
{
  "customer": { "id": "0197…", "name": "Lê Thu Hà", "phone": "+84934567890" },
  "balance": { "realVnd": 150000, "bonusVnd": 100000, "totalVnd": 250000 },
  "reserved": { "realVnd": 150000, "bonusVnd": 50000, "totalVnd": 200000 },
  "available": { "realVnd": 0, "bonusVnd": 50000, "totalVnd": 50000 }
}
```

`balance` là số đối của tổng bút toán hai tài khoản ví (BR-104.1); `reserved` là tổng khoản `wallet` `pending` của khách (BR-105.10); `available` là hiệu của hai số trên. Khách chưa có ví trả toàn số 0.

Một lần nạp (`topup`, trả ở #5, #6, #7):

```json
{
  "id": "019d…",
  "customer": { "id": "0197…", "name": "Lê Thu Hà" },
  "branch": { "id": "0193…", "name": "Tóc Mây Quận 3" },
  "method": "transfer",
  "status": "pending",
  "amountVnd": 2000000,
  "bonusVnd": 200000,
  "bonusRule": { "minVnd": 1000000, "percent": 10 },
  "tenderedVnd": null,
  "changeVnd": null,
  "createdAt": "2026-11-07T03:45:00.000Z",
  "createdBy": { "id": "0192…", "name": "Thu" },
  "completedAt": null,
  "cancelledAt": null,
  "transfer": {
    "provider": "mock",
    "providerRef": "6TQ8M",
    "transferContent": "SP 6TQ8M",
    "payeeName": "SAPIO PAY · TOC MAY",
    "qrPayload": "00020101021238…6304ABCD"
  },
  "simulator": true
}
```

`status` thuộc `pending`, `succeeded`, `cancelled`. `bonusRule` là mức đã chốt lúc tạo (`null` khi lúc đó tắt). `transfer` chỉ có ở `method = 'transfer'` (khi `succeeded` hay `cancelled` vẫn trả mã để hiện lại); `tenderedVnd` và `changeVnd` chỉ ở `cash`. `simulator` là `PAYMENT_SIMULATOR`.

Một lần rút (`withdrawal`, trả ở #9):

```json
{
  "id": "019f…",
  "customer": { "id": "0197…", "name": "Lê Thu Hà" },
  "amountVnd": 300000,
  "reason": "Khách chuyển đi nơi khác",
  "createdAt": "2026-11-07T04:10:00.000Z",
  "createdBy": { "id": "0191…", "name": "Hùng" }
}
```

## 1. Đọc mức tặng

Tham chiếu: [Đọc mức tặng khi nạp ví](./reference/wallet/walletSettingsGet.mdx)

`GET /v1/tenants/{slug}/wallet/settings`

```json
{ "bonusEnabled": true, "bonusMinVnd": 1000000, "bonusPercent": 10, "updatedAt": "2026-11-01T02:00:00.000Z" }
```

Cơ sở mới và cơ sở có sẵn có dòng mặc định (BR-105.3). `updatedAt` là `null` khi chưa ai sửa.

## 2. Đặt mức tặng

Tham chiếu: [Đặt mức tặng khi nạp ví](./reference/wallet/walletSettingsUpdate.mdx)

`PUT /v1/tenants/{slug}/wallet/settings`

```json
{ "bonusEnabled": true, "bonusMinVnd": 1000000, "bonusPercent": 15 }
```

Thay cả ba trường. Sau các bước chung:

1. Schema (BR-105.3): `bonusEnabled` boolean; `bonusMinVnd` nguyên từ 10.000 đến 50.000.000; `bonusPercent` nguyên từ 1 đến 100. Thiếu: `REQUIRED`; ngoài khoảng: `OUT_OF_RANGE`; sai kiểu: `INVALID_VALUE`. Mỗi lần chỉ báo một lỗi.
2. Một transaction: ghi các trường đổi và `updated_at`, ghi `wallet.bonus_updated` kèm `data` là các trường đổi dạng trước → sau. Không trường nào đổi thì không ghi gì, không ghi nhật ký.

Trả 200 như #1. Lần nạp đã tạo giữ mức đã chốt.

## 3. Ví của một khách

Tham chiếu: [Ví của một khách](./reference/wallet/walletReadWallet.mdx)

`GET /v1/tenants/{slug}/customers/{customerId}/wallet`

Trả 200 `wallet` ([Hình dạng dùng chung](#hình-dạng-dùng-chung)). Khách của cơ sở khác hay không có: 404 `NOT_FOUND`. Đọc `balance` và `reserved` trong một câu lệnh (BR-105.14).

## 4. Sổ ví

Tham chiếu: [Sổ ví](./reference/wallet/walletReadEntries.mdx)

`GET /v1/tenants/{slug}/customers/{customerId}/wallet/entries?cursor=`

Mỗi giao dịch sổ cái chạm tài khoản ví của khách là một phần tử, mới nhất trước (`at` rồi `id` giảm dần), 50 phần tử một trang theo con trỏ `(at, id)` (BR-105.19):

```json
{
  "items": [
    {
      "id": "019e…",
      "at": "2026-11-07T03:48:00.000Z",
      "kind": "invoice_paid",
      "source": { "type": "invoice", "id": "0195…", "number": "HĐ-0187" },
      "realVnd": -150000,
      "bonusVnd": -50000,
      "balanceRealVnd": 0,
      "balanceBonusVnd": 50000
    },
    {
      "id": "019c…",
      "at": "2026-10-01T03:00:00.000Z",
      "kind": "wallet_topup",
      "source": { "type": "topup", "id": "019b…", "number": null },
      "realVnd": 1000000,
      "bonusVnd": 100000,
      "balanceRealVnd": 1000000,
      "balanceBonusVnd": 100000
    }
  ],
  "nextCursor": null
}
```

`kind` thuộc `wallet_topup`, `invoice_paid`, `deposit_excess`, `invoice_refunded` (hoàn tiền về ví, [Hoàn tiền](../features/refunds.md), BR-107.10; nguồn là hóa đơn của yêu cầu, tiền dương), `wallet_withdrawal`; `source.type` thuộc `topup`, `invoice`, `withdrawal`; `number` là số hóa đơn (`null` ở nguồn không có). `realVnd` và `bonusVnd` theo nghĩa của ví: nạp dương, trả và rút âm; `balance*Vnd` là số dư sau giao dịch. `nextCursor` là chuỗi đục, `null` ở trang cuối; con trỏ sai: 400 `VALIDATION_FAILED` ở `cursor`.

## 5. Nạp ví

Tham chiếu: [Nạp ví](./reference/wallet/walletTopupCreate.mdx)

`POST /v1/tenants/{slug}/wallet/topups`

```json
{
  "customerId": "0197…",
  "branchId": "0193…",
  "method": "cash",
  "amountVnd": 1000000,
  "tenderedVnd": 1200000,
  "idempotencyKey": "0195c8a2-3e1b-7d4a-9f20-6a1c5b0d9e88"
}
```

`method` thuộc `cash`, `card`, `transfer`. `tenderedVnd` chỉ ở `cash`, không nhỏ hơn `amountVnd` (bỏ trống là đưa đúng số). `idempotencyKey` 8 đến 100 ký tự `A-Z a-z 0-9 _ -`. Sau các bước chung:

1. Schema (BR-105.4): `amountVnd` nguyên từ 10.000 đến 50.000.000 (`OUT_OF_RANGE`; không nguyên `INVALID_VALUE`); `method` ngoài ba giá trị (kể cả `wallet`, `gateway`): `INVALID_VALUE`; `tenderedVnd` nhỏ hơn số nạp: `OUT_OF_RANGE` ở `tenderedVnd`; `tenderedVnd` kèm `card` hay `transfer`: `INVALID_VALUE`.
2. Gửi lại cùng `idempotencyKey` và cùng nội dung: 200 trả lần nạp ở trạng thái hiện tại, không ghi thêm; cùng khóa khác nội dung (khách, chi nhánh, phương thức, số tiền, tiền khách đưa): 409 `IDEMPOTENCY_KEY_REUSED` và không trả dữ liệu của lần nạp kia (BR-105.8).
3. Tính tặng theo mức hiện hành và chốt vào lần nạp (BR-105.3).
4. `cash`, `card`: lần nạp và khoản `succeeded`, bút toán `wallet_topup`, nhật ký `wallet.topped_up` (BR-105.5). `transfer`: lần nạp và khoản `pending`, `provider.createPayment` cho mã chuyển khoản; chưa ghi sổ.

Trả 201:

```json
{ "topup": { "id": "019d…", "status": "succeeded", "method": "cash", "amountVnd": 1000000, "bonusVnd": 100000, "tenderedVnd": 1200000, "changeVnd": 200000, "transfer": null }, "wallet": { "balance": { "realVnd": 1150000, "bonusVnd": 200000, "totalVnd": 1350000 } } }
```

`topup` là hình dạng đầy đủ, `wallet` là hình dạng đầy đủ, rút gọn ở ví dụ. Lần nạp `transfer` trả `status = 'pending'`, `transfer` đủ bốn trường và `wallet` chưa đổi.

## 6. Một lần nạp

Tham chiếu: [Một lần nạp](./reference/wallet/walletTopupGet.mdx)

`GET /v1/tenants/{slug}/wallet/topups/{id}`

Trả 200 `topup`. MH-30 hỏi mỗi 3 giây khi lần nạp `pending`, tạm dừng khi thẻ trình duyệt ẩn (BR-105.5). Lần nạp của cơ sở khác hay chi nhánh ngoài phạm vi của người gọi: 404 `NOT_FOUND`.

## 7. Hủy lần nạp

Tham chiếu: [Hủy lần nạp](./reference/wallet/walletTopupCancel.mdx)

`POST /v1/tenants/{slug}/wallet/topups/{id}/cancel`

Thân rỗng `{}`. Sau các bước chung, khóa lần nạp rồi khoản:

1. Lần nạp không `pending`: 409 `WALLET_TOPUP_NOT_PENDING` kèm `topupStatus`.
2. Lần nạp và khoản thành `cancelled` (`cancelled_at`, `cancelled_by`); ví không đổi; không ghi nhật ký (BR-105.7).

Trả 200 `topup`. Tiền chuyển khoản về sau khi đã hủy được ghi rồi hoàn đủ ([Thanh toán cọc #3](./payments.md#3-webhook-thanh-toán), BR-105.6).

## 8. Giả lập chuyển khoản

Tham chiếu: [Giả lập chuyển khoản nạp ví](./reference/wallet/walletSimulateSimulate.mdx)

`POST /v1/tenants/{slug}/wallet/topups/{id}/simulate`

Chỉ khi `PAYMENT_SIMULATOR=true`; tắt thì 404 `NOT_FOUND` như route không tồn tại. Thân `{ "repeat": 1 }` (`repeat` nguyên từ 1 đến 10, mặc định 1; ngoài khoảng `OUT_OF_RANGE`). Lần nạp `pending` hay `cancelled` (để thử tiền về muộn) đưa `repeat` việc `payment-webhook` vào hàng đợi như [Hóa đơn #11](./invoices.md#11-giả-lập-chuyển-khoản); khoản đã `succeeded`: 409 `PAYMENT_ALREADY_PAID`. Trả 202 `{ "queued": 1 }`.

## 9. Rút tiền thật

Tham chiếu: [Rút tiền thật](./reference/wallet/walletWithdrawWithdraw.mdx)

`POST /v1/tenants/{slug}/customers/{customerId}/wallet/withdrawals`

```json
{
  "amountVnd": 300000,
  "reason": "Khách chuyển đi nơi khác",
  "idempotencyKey": "0195c8a2-3e1b-7d4a-9f20-6a1c5b0d9e99"
}
```

Sau các bước chung:

1. Schema (BR-105.12): `amountVnd` nguyên từ 1 (`OUT_OF_RANGE`; không nguyên `INVALID_VALUE`); `reason` 1 đến 200 ký tự sau khi cắt khoảng trắng (`REQUIRED`, `TOO_LONG`); `idempotencyKey` như #5.
2. Khóa dòng ví (BR-105.14). Các bước sau, và giờ của `Clock`, chỉ xét khi đã giữ khóa.
3. Gửi lại cùng khóa và cùng nội dung (khách, số tiền, lý do đã cắt khoảng trắng): 200 trả thân của lần đầu; khác nội dung: 409 `IDEMPOTENCY_KEY_REUSED`, kể cả khi hai yêu cầu cùng lúc và khác khách.
4. `amountVnd` lớn hơn tiền thật khả dụng: 409 `WALLET_INSUFFICIENT` kèm `availableRealVnd`, `availableBonusVnd`, không ghi gì. Tiền tặng không rút được.
5. Ghi `wallet_withdrawals`, bút toán `wallet_withdrawal` (nợ ví thật, có `cash`), nhật ký `wallet.withdrawn`, cùng một transaction.

Trả 201 `{ "withdrawal": { … }, "wallet": { … } }`.

## Phần mở rộng của các nhóm khác

| Nhóm | Thay đổi | Quy tắc |
|---|---|---|
| [Hóa đơn](./invoices.md) #9 | `payments` nhận `{ "method": "wallet", "amountVnd": 200000 }`; thêm `WALLET_INSUFFICIENT`, `WALLET_NEEDS_CUSTOMER`, `PLAN_FEATURE_REQUIRED` | BR-105.9, BR-105.10 |
| [Hóa đơn](./invoices.md) #3 | Khoản `wallet` trả kèm `wallet: { realVnd, bonusVnd }`; `totals` thêm `depositAppliedVnd`, `depositExcessVnd` | BR-105.11, BR-105.13 |
| [Hóa đơn](./invoices.md) #5 đến #8 | Không còn `INVOICE_TOTAL_BELOW_DEPOSIT` khi hóa đơn có khách và cơ sở có ví | BR-105.13 |
| [Thanh toán cọc](./payments.md#3-webhook-thanh-toán) #3 | Khoản chuyển khoản của lần nạp dùng chung webhook và mã chuyển khoản; `result` là `collected` (lần nạp `pending`) hay `refunded` (lần nạp đã `cancelled`) | BR-105.6 |
| [Nhật ký thao tác](./audit-log.md) | Bốn mã mới: `wallet.topped_up`, `wallet.withdrawn`, `wallet.bonus_updated`, `wallet.topup_refunded` | BR-105.18 |

## Công việc nền

| Hàng đợi (BullMQ) | Ghi khi | Việc làm |
|---|---|---|
| `payment-webhook` | #8 | Ký và gửi `repeat` webhook tới [#3 của Thanh toán cọc](./payments.md#3-webhook-thanh-toán); chỉ khi `PAYMENT_SIMULATOR=true` |
| `refund-pay` | Outbox `refund.approved` sau commit | Hoàn đủ khoản chuyển khoản của lần nạp đã hủy, như hoàn cọc (BR-102.37) |

## Sự kiện outbox của nhóm này

| Sự kiện | Ghi khi | Xử lý |
|---|---|---|
| `payment.succeeded` | Webhook của lần nạp đã `cancelled` (nhánh `refunded`) | Mang `paymentId`, `amountVnd`, `paidAt`, `purpose = 'wallet_topup'`, `topupId`, không có `appointmentId`; không ghi sổ từ sự kiện (BR-104.2) |
| `refund.approved`, `refund.done` | Khoản hoàn tự động của lần nạp đã hủy | Như [Thanh toán cọc](./payments.md#sự-kiện-outbox-của-nhóm-này) |

Nạp ví và rút ví thành công không ghi sự kiện: sổ ghi cùng transaction và nhật ký là bản ghi của việc đó.

## Thử trong Scalar

Dữ liệu mẫu ở `scripts/seed.ts` (id cố định): khách Lê Thu Hà của `toc-may` có ví 150.000 ₫ tiền thật và 100.000 ₫ tiền tặng, dựng như nghiệp vụ ghi: một lần nạp tiền mặt 1.000.000 ₫ (tặng 100.000 ₫) rồi một lần rút 850.000 ₫, mỗi lần có khoản, bút toán và dòng nguồn của nó. Chị Quyên (`quyen@example.com`) chưa có ví; mỗi cơ sở có mức tặng mặc định. Mọi tài khoản nhân sự mẫu có mật khẩu `123456`: Chính (`chinh@tocmay.vn`, chủ), Hùng (`hung@tocmay.vn`, quản lý Quận 3), Thu (`linh.pham@email.vn`, lễ tân Quận 3). Các ca đổi dữ liệu; `db:seed -- --reset` đưa về như ban đầu. Webhook của ca chuyển khoản ký bằng khóa dev như ở [Thanh toán cọc](./payments.md#thử-trong-scalar).

| Ca | Gọi bằng | Thân | Kết quả |
|---|---|---|---|
| Đọc ví | `linh.pham@email.vn` | #3 của Lê Thu Hà | 200 `balance` 150.000 thật và 100.000 tặng |
| Chưa có ví | `linh.pham@email.vn` | #3 của Chị Quyên | 200 toàn số 0 |
| Nạp tiền mặt | `linh.pham@email.vn` | #5 `cash` 1.000.000, `tenderedVnd` 1.200.000 | 201, `bonusVnd` 100.000, `changeVnd` 200.000, ví 1.150.000 thật và 200.000 tặng |
| Nạp chuyển khoản | `linh.pham@email.vn` | #5 `transfer` 2.000.000 rồi webhook của mã trả về | 201 `pending` kèm QR; webhook 200 `collected`; #6 `succeeded` |
| Hủy rồi tiền về | `linh.pham@email.vn` | #5 `transfer`, #7, webhook | 200 `cancelled`; webhook `refunded`, ví không đổi |
| Số tiền sai | `linh.pham@email.vn` | #5 `amountVnd` 9.999 | 400 `OUT_OF_RANGE` ở `amountVnd` |
| Rút | `hung@tocmay.vn` | #9 300.000, lý do | 201, ví thật giảm 300.000 |
| Rút quá | `hung@tocmay.vn` | #9 vượt tiền thật | 409 `WALLET_INSUFFICIENT` kèm `availableRealVnd` |
| Lễ tân rút | `linh.pham@email.vn` | #9 | 403 `FORBIDDEN` |
| Đổi mức tặng | `chinh@tocmay.vn` | #2 `bonusPercent` 15 | 200; nhật ký có `wallet.bonus_updated` |
