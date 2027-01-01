---
title: Thanh toán cọc
description: Đọc trạng thái khoản cọc của một lịch để trả cọc ở MH-15, nút giả lập chuyển khoản, webhook thanh toán idempotent có chữ ký HMAC, tiền về muộn và hoàn cọc tự động.
---

Nghiệp vụ ở [Đặt cọc và hoàn cọc](../features/deposit.md). Quy ước chung (lỗi, `Origin`, thời gian, tiền) ở [Quy ước API](./index.md). Mục này gồm ba endpoint của riêng thanh toán cọc; phần cọc nằm trong endpoint của nhóm khác ghi ở [Phần mở rộng của các nhóm khác](#phần-mở-rộng-của-các-nhóm-khác).

## Danh sách

| # | Endpoint | Thành công | Lỗi nghiệp vụ | Ai gọi | Quy tắc |
|---|---|---|---|---|---|
| 1 | `GET /v1/sites/{slug}/me/appointments/{appointmentId}/deposit` | 200 | | Khách có phiên | BR-102.19, BR-102.20 |
| 2 | `POST /v1/sites/{slug}/me/appointments/{appointmentId}/deposit/simulate` | 202 | | Khách có phiên, chỉ khi `PAYMENT_SIMULATOR=true` | BR-102.15 |
| 3 | `POST /v1/payments/webhooks/{provider}` | 200 | `WEBHOOK_SIGNATURE_INVALID`, `PAYMENT_NOT_FOUND`, `PAYMENT_AMOUNT_MISMATCH` | Provider (máy chủ gọi máy chủ) | BR-102.21 đến BR-102.30 |

#1 và #2 nằm dưới `/v1/sites/{slug}` và đi qua `SiteGuard` ([T-23](../decisions/t23-customer-site-api.md)); cả hai **không** có `@SiteBooking()` (gói hết hạn hay dùng thử vẫn đọc được, BR-98.37). #3 không có `slug`, không có phiên, không đi qua `SiteGuard`.

## Thứ tự chung

**#1 và #2:**

1. `POST`: kiểm nguồn gốc như [Quy ước API](./index.md#xác-thực): 403 `ORIGIN_NOT_ALLOWED`, trước `SiteGuard`.
2. `SiteGuard`: slug không có 404 `NOT_FOUND` (kèm `currentSlug` khi là slug cũ); cơ sở bị khóa 403 `TENANT_LOCKED`.
3. Giới hạn theo IP trong cơ sở: #1 120 mỗi phút, #2 20 mỗi phút; quá hạn: 429 `RATE_LIMITED` kèm `Retry-After`.
4. Tham số `appointmentId` không phải uuid, thân sai schema: 400 `VALIDATION_FAILED`. Thân không nhận trường lạ.
5. Phiên khách của cơ sở (BR-98.35): không có thì 401 `UNAUTHENTICATED`.
6. Lịch phải có `customer_id` là hồ sơ của phiên và có khoản `payments` `purpose = 'deposit'`; không thì 404 `NOT_FOUND` cùng thân với id không có (BR-102.20, BR-101.58). Điều kiện `customer_id` nằm ở repository.
7. Các bước riêng.

**#3:** theo [BR-102.22](../features/deposit.md#webhook-idempotent-br-10221-đến-br-10230): chữ ký, schema, provider, tra khoản, rồi transaction.

## Mã lỗi của nhóm này

| Status | `code` | Trường thêm | Khi nào |
|---|---|---|---|
| 401 | `WEBHOOK_SIGNATURE_INVALID` | | #3: thiếu header `X-Sapio-Signature`, sai định dạng, hay chữ ký không khớp thân thô (BR-102.22). `detail`: "Chữ ký không hợp lệ." |
| 404 | `PAYMENT_NOT_FOUND` | | #3: không có khoản thanh toán nào với `(provider, providerRef)` (BR-102.22). `detail`: "Không tìm thấy khoản thanh toán." |
| 409 | `PAYMENT_AMOUNT_MISMATCH` | | #3: `amountVnd` của webhook khác số tiền của khoản (BR-102.26). `detail`: "Số tiền không khớp với khoản thanh toán." |

Provider lạ ở `{provider}`: 404 `NOT_FOUND`. Thân sai schema: 400 `VALIDATION_FAILED`.

## Hình dạng dùng chung

**`deposit`** (thân 200 của #9 [Đặt lịch](./booking.md#9-xác-nhận-lịch), `null` khi lịch không có cọc):

```json
{
  "amountVnd": 100000,
  "reason": "service",
  "holdExpiresAt": "2026-11-07T01:10:00.000Z"
}
```

`reason` là `service` (cọc của dịch vụ, BR-102.2) hoặc `no_show_policy` (cọc bắt buộc đặt hay nâng số cọc của lịch, BR-102.9). `reason` không lưu thành cột: #1 suy ra khi đọc, là `no_show_policy` khi `appointments.deposit_vnd` lớn hơn tổng cọc hiện tại của các mục, còn lại là `service`; đổi cọc của dịch vụ sau khi đặt có thể đổi kết quả. `holdExpiresAt` là hạn giữ chỗ đã chốt từ lúc chọn giờ, không đổi (BR-102.12).

**`outcome`** của #1, tính lúc đọc từ lịch, khoản `payments`, khoản `refunds` và `Clock.now()` (BR-102.19):

| `outcome` | Khi nào | Ý nghĩa với MH-15 |
|---|---|---|
| `waiting` | Lịch `awaiting_deposit`, khoản `pending`, `Clock.now() < hold_expires_at` | Hiện QR, số tiền, nội dung chuyển khoản, đếm ngược |
| `expired` | Khoản `pending` và (lịch `awaiting_deposit` đã quá `hold_expires_at`, hay lịch `expired`) | Hết giữ chỗ, chưa nhận tiền; trang vẫn chờ tiền về muộn |
| `confirmed` | Khoản `succeeded`, lịch đã xác nhận (`confirmed` hay trạng thái sau), `paid_at < hold_expires_at` | Đã nhận cọc đúng hạn |
| `confirmed_late` | Như `confirmed` nhưng `paid_at ≥ hold_expires_at` | Tiền về sau khi hết giữ chỗ, giờ còn trống nên lịch vẫn xác nhận |
| `refunded` | Khoản `succeeded` và có khoản hoàn `trigger = 'late_payment'` | Tiền về sau hạn, giờ đã có người đặt, cọc được hoàn đủ |
| `cancelled` | Lịch `cancelled` và không có khoản hoàn `late_payment` | Lịch đã hủy (khách hủy, kể cả sau khi trả); chưa nhận tiền thì MH-15 vẫn hỏi tiếp tới 30 phút sau `holdExpiresAt` |

## 1. Đọc trạng thái khoản cọc

Tham chiếu: [Đọc trạng thái khoản cọc](./reference/payments/depositStatusRead.mdx)

`GET /v1/sites/{slug}/me/appointments/{appointmentId}/deposit`

Không có tham số truy vấn. Sau các bước chung, tính `outcome` ở bảng trên và trả 200. Chỉ đọc: không ghi gì, không đổi `version`. MH-15 gọi mỗi 3 giây (BR-102.19).

```json
{
  "appointmentId": "0195…",
  "outcome": "waiting",
  "status": "awaiting_deposit",
  "amountVnd": 100000,
  "reason": "service",
  "serverNow": "2026-11-07T01:03:00.000Z",
  "holdExpiresAt": "2026-11-07T01:10:00.000Z",
  "contactEmail": "thu@example.com",
  "payment": {
    "provider": "mock",
    "providerRef": "7K2Q9",
    "transferContent": "SP 7K2Q9",
    "payeeName": "SAPIO PAY · TOC MAY",
    "qrPayload": "00020101021238…6304ABCD"
  },
  "simulator": true,
  "appointment": {
    "startsAt": "2026-11-07T07:00:00.000Z",
    "endsAt": "2026-11-07T09:30:00.000Z",
    "branch": { "id": "0193…", "name": "Tóc Mây Quận 3" },
    "items": [
      { "serviceName": "Nhuộm tóc", "variantName": "Tóc ngắn", "staffName": "Lan", "staffChoice": "any", "guestName": null }
    ],
    "totalVnd": 650000
  },
  "paidVnd": 0,
  "paidAt": null,
  "refund": null,
  "suggestions": [],
  "rebook": null
}
```

- `status` là `appointments.status`. `serverNow` là `Clock.now()`, để đếm ngược không phụ thuộc đồng hồ máy khách. `holdExpiresAt` là `hold_expires_at` đã chốt (giữ nguyên cả sau khi xác nhận).
- `contactEmail` là email của bản chụp liên hệ của lịch (BR-98.30), để MH-15 nói thư xác nhận đã gửi tới đâu; có ở mọi `outcome`.
- `payment` có giá trị khi `outcome = 'waiting'`, `null` ở các `outcome` khác. `provider` là tên provider (`mock`), web dùng để hiện ghi chú môi trường thử. `qrPayload` là chuỗi VietQR (EMVCo) để web dựng QR (BR-102.14). `payeeName`, `transferContent` hiển thị cạnh QR.
- `simulator` là `true` khi `PAYMENT_SIMULATOR=true` và outcome là `waiting` hay `expired` (để demo cả luồng tiền về muộn); ngoài hai outcome đó, và khi tắt, là `false`.
- `appointment` có ở mọi `outcome`: `items` như [#5 của Khách tự đổi, hủy và không đến](./customer-changes.md#5-chi-tiết-lịch-của-tôi); không có `note`, `cancel_reason`, số điện thoại, id tài nguyên (BR-101.13).
- `paidVnd` là cọc đã trả (BR-102.35), `paidAt` là `payments.paid_at`; `0` và `null` khi chưa trả. "Còn trả ở tiệm" là `totalVnd − paidVnd` do web tính.
- `refund` có giá trị khi `outcome = 'refunded'`, `null` ở các `outcome` khác: `{ "amountVnd": 100000, "status": "approved" | "done", "code": "RF-7K2Q9" }`; `code` là "RF-" cộng `providerRef`. `status = 'approved'` là đang hoàn, `done` là đã hoàn.
- `suggestions` chỉ có phần tử khi `outcome = 'refunded'`: tối đa 3 giờ gần giờ đã chọn nhất còn trống cho cùng dịch vụ (BR-97.13, tính lúc đọc); cùng dạng phần tử của `suggestions` ở 409 `SLOT_TAKEN` của [Đặt lịch #2](./booking.md#2-tạo-giữ-chỗ). Rỗng ở các `outcome` khác.
- `rebook` cùng dạng và cùng quy tắc với `rebook` của [#4 Khách tự đổi, hủy và không đến](./customer-changes.md#4-lịch-của-tôi) (BR-101.12): `{ "variantIds": ["0192…"] }` gồm biến thể của các mục không có `guestName`, bỏ biến thể đã ngừng hay đã ẩn. Có giá trị khi `outcome` là `refunded` hay `expired`, để giờ gợi ý và "Chọn giờ khác" của MH-15 mở MH-12 với đúng biến thể; `null` ở các `outcome` khác.

## 2. Giả lập chuyển khoản

Tham chiếu: [Giả lập chuyển khoản](./reference/payments/depositSimulateSimulate.mdx)

`POST /v1/sites/{slug}/me/appointments/{appointmentId}/deposit/simulate`

```json
{ "repeat": 10 }
```

`repeat` là tùy chọn, nguyên từ 1 đến 10, mặc định 1: số lần gửi lặp cùng một webhook (demo BT3). Thân rỗng hay không có thân là `repeat = 1`.

Xử lý, sau các bước chung:

1. `PAYMENT_SIMULATOR` tắt: **404** `NOT_FOUND`, thân như route không tồn tại. Route không có trong OpenAPI khi tắt.
2. `repeat` ngoài 1 đến 10: 400 `OUT_OF_RANGE` ở `repeat`.
3. Khoản `payments` của lịch phải `pending`; đã `succeeded`: **409** `PAYMENT_ALREADY_PAID` (chỉ ở simulate: nút chỉ hiện với `waiting` và `expired`).
4. `MockPaymentProvider` đưa `repeat` việc `payment-webhook` vào hàng đợi BullMQ. Mỗi việc dựng thân `{ eventId, providerRef, amountVnd }` của khoản, ký HMAC-SHA256 bằng `PAYMENT_WEBHOOK_SECRET` và gửi `POST` tới `/v1/payments/webhooks/mock` của chính API. Việc đưa vào hàng đợi không đổi trạng thái lịch; kết quả thấy ở #1.

Trả về 202 `{ "queued": 10 }`.

| Status | `code` | Khi nào |
|---|---|---|
| 409 | `PAYMENT_ALREADY_PAID` | Khoản đã `succeeded`; cũng dùng ở giả lập của [Hóa đơn #11](./invoices.md#11-giả-lập-chuyển-khoản). `detail`: "Khoản thanh toán đã được ghi nhận." |

## 3. Webhook thanh toán

Tham chiếu: [Webhook thanh toán](./reference/payments/paymentWebhookReceive.mdx)

`POST /v1/payments/webhooks/{provider}`

`{provider}` là `mock` ở bản này. Header `X-Sapio-Signature: sha256=<hex>` với `<hex>` là HMAC-SHA256 của thân thô bằng khóa `PAYMENT_WEBHOOK_SECRET`; `Content-Type: application/json`.

```json
{ "eventId": "evt_0195…", "providerRef": "7K2Q9", "amountVnd": 100000 }
```

| Trường | Ghi chú |
|---|---|
| `eventId` | Chuỗi 1 đến 100 ký tự, chỉ để ghi log và đối soát (BR-102.21) |
| `providerRef` | Mã chuyển khoản 5 ký tự |
| `amountVnd` | Số nguyên dương; phải bằng số tiền của khoản (BR-102.26) |

Xử lý theo [BR-102.22 đến BR-102.30](../features/deposit.md#webhook-idempotent-br-10221-đến-br-10230):

1. Chữ ký so bằng `timingSafeEqual` trên thân thô, trước khi đọc DB. Sai: 401 `WEBHOOK_SIGNATURE_INVALID`, không ghi gì.
2. Schema của thân: 400 `VALIDATION_FAILED`. `provider` lạ: 404 `NOT_FOUND`.
3. `withPaymentRef(provider, providerRef, …)` đọc `tenant_id`, `purpose` và `appointment_id` (khoản cọc, khoản của hóa đơn), `topup_id` (khoản của lần nạp ví) hay `package_sale_id` (khoản của lần bán gói); không có: 404 `PAYMENT_NOT_FOUND`.
4. Một transaction `withTenant(tenant_id)`: khóa lịch (`FOR UPDATE`), rồi khóa hóa đơn của lịch nếu có, rồi khóa lần thu của khoản (khoản của hóa đơn), rồi khóa `payments` (`FOR UPDATE`) ([Hóa đơn và thu tiền](../features/invoices.md), BR-103.29).
   1. Khoản `succeeded`: kết thúc, `duplicate`.
   2. `amountVnd` khác số tiền: 409 `PAYMENT_AMOUNT_MISMATCH`.
   3. Khoản cọc: khoản `succeeded` và `paid_at = Clock.now()`; rẽ nhánh theo lịch (BR-102.27 đến BR-102.29): `confirmed`, `confirmed_late` hay `refunded`. Khoản của hóa đơn: rẽ nhánh theo lần thu (BR-103.27, BR-103.28): lần thu `pending` thì mọi khoản của nó `succeeded` và hóa đơn `paid` (`collected`); lần thu `cancelled` (hay hóa đơn đã `paid` bằng lần thu khác) thì chỉ khoản này `succeeded` rồi hoàn đủ (`refunded`). Khoản của lần nạp ví: khóa lần nạp rồi khoản rồi dòng ví (BR-105.14); lần nạp `pending` thì khoản và lần nạp `succeeded` và ví tăng (`collected`); lần nạp `cancelled` thì chỉ khoản `succeeded` rồi hoàn đủ (`refunded`) (BR-105.6, [Ví](./wallet.md)). Khoản của lần bán gói: khóa lần bán rồi khoản (BR-106.30); lần bán `pending` thì khoản và lần bán `succeeded` và tạo gói của khách (`collected`); lần bán `cancelled` thì chỉ khoản `succeeded` rồi hoàn đủ (`refunded`) (BR-106.9, [Gói liệu trình](./packages.md)). Mọi nhánh ghi bút toán trong cùng transaction ([Sổ cái](../features/ledger.md), BR-104.4, BR-104.6, BR-105.5, BR-106.12).
   4. Ghi outbox `payment.succeeded`, `appointment.changed` (nhánh đổi lịch), `refund.approved` và nhật ký `deposit.refunded` (nhánh hoàn cọc); nhánh `collected` ghi `invoice.paid` và nhật ký `payment.collected`; nhánh hoàn của hóa đơn ghi `refund.approved` và nhật ký `payment.refunded`; lần bán gói `collected` ghi nhật ký `package.sold`, nhánh hoàn ghi `refund.approved` và nhật ký `package.sale_refunded`.
5. Sau commit: nudge outbox (BR-100.60). Thư "Đã đặt lịch" hay "Hoàn cọc" gửi từ hàng đợi mail (BR-102.16, BR-102.39).

Trả về 200:

```json
{ "result": "confirmed" }
```

`result` là `confirmed`, `confirmed_late`, `refunded`, `collected` (lần thu của hóa đơn đã ghi) hay `duplicate`. Gọi cùng thân nhiều lần cho cùng khoản chỉ có lần đầu đổi dữ liệu (E3).

Thân lỗi 401:

```json
{
  "status": 401,
  "code": "WEBHOOK_SIGNATURE_INVALID",
  "detail": "Chữ ký không hợp lệ.",
  "requestId": "0195…"
}
```

## Phần mở rộng của các nhóm khác

| Nhóm | Thay đổi | Quy tắc |
|---|---|---|
| [Dịch vụ](./services.md) #8, #9 | Chi tiết dịch vụ trả `depositVnd` (`null` khi không cọc); `PUT` nhận `depositVnd` (bắt buộc, `null` được; 1.000 đến 100.000.000, bội của 1.000) | BR-102.1 |
| [Đặt lịch](./booking.md) #6, #2 | #6 trả `depositVnd` của từng biến thể; #2 trả `depositVnd` là tổng cọc đã chốt | BR-102.2 đến BR-102.4 |
| [Đặt lịch](./booking.md) #9 | Lịch có cọc trả `status = 'awaiting_deposit'` và `deposit`; lịch không cọc `deposit = null`. Việc đếm không đến và chốt cọc bắt buộc nằm ở bước 3 | BR-102.7 đến BR-102.13 |
| [Khách tự đổi, hủy và không đến](./customer-changes.md) #5 | Chi tiết trả `depositPaidVnd`; `cancelPreview` là `{ depositPaidVnd, refundPercent, refundVnd }` theo `refund_rules` đã chốt và cọc đã trả | BR-102.40 |
| [Khách tự đổi, hủy và không đến](./customer-changes.md) #8 | Hủy tạo khoản hoàn tự động; `appointment.cancelled` mang `depositPaidVnd`, `refundPercent`, `refundVnd` | BR-102.34 đến BR-102.37 |
| [Khách tự đổi, hủy và không đến](./customer-changes.md) #9, #10 | Thêm `depositAfterNoShows`, `forcedDepositVnd`, `refundRules` | BR-102.6, BR-102.31 |
| [Lịch lễ tân](./front-desk.md) #2, #12 | Chi tiết trả `depositPaidVnd`; hủy hoàn 100% cọc đã trả | BR-102.34 |
| [Nghỉ phép](./leave.md) #7 | Lịch bị ảnh hưởng trả `depositPaidVnd`; hủy do nghỉ hoàn 100% cọc đã trả | BR-102.34 |
| [Hóa đơn](./invoices.md) | Khoản chuyển khoản của hóa đơn dùng chung webhook #3 và mã chuyển khoản; `result` thêm `collected`; thứ tự khóa lịch, hóa đơn, lần thu, khoản, dòng ví | BR-103.27 đến BR-103.29 |
| [Ví](./wallet.md) | Khoản chuyển khoản của lần nạp ví dùng chung webhook #3 và mã chuyển khoản; `collected` và `refunded` cho lần nạp `pending` và `cancelled`; outbox `payment.succeeded` của nhánh hoàn mang `purpose = 'wallet_topup'` và `topupId` | BR-105.6 |
| [Gói liệu trình](./packages.md) | Khoản chuyển khoản của lần bán gói dùng chung webhook #3 và mã chuyển khoản; `collected` và `refunded` cho lần bán `pending` và `cancelled`; outbox `payment.succeeded` của nhánh hoàn mang `purpose = 'package_sale'` và `packageSaleId` | BR-106.9 |

## Công việc nền

| Hàng đợi (BullMQ) | Ghi khi | Việc làm |
|---|---|---|
| `payment-webhook` | #2 | Ký và gửi `repeat` webhook tới #3; chỉ khi `PAYMENT_SIMULATOR=true` |
| `refund-pay` | Outbox `refund.approved` sau commit | Gọi `provider.refund`, đặt `refunds` `done` kèm bút toán `refund_paid`, ghi `refund.done`, gửi thư "Hoàn cọc" (chỉ khoản hoàn cọc); thử lại tối đa 5 lần, hết lần thì đặt `pay_failed_at` (BR-102.37, BR-107.11). Cũng chạy cho yêu cầu hoàn tiền chuyển khoản đã duyệt và cho "Thử lại" ([Hoàn tiền](./refunds.md)) |

Cả hai chạy với `withTenant()` của cơ sở của khoản; không có đường tắt bỏ qua RLS.

## Sự kiện outbox của nhóm này

| Sự kiện | Ghi khi | Xử lý |
|---|---|---|
| `payment.succeeded` | #3 chuyển khoản cọc sang `succeeded` (cả ba nhánh `confirmed`, `confirmed_late`, `refunded`); khoản chuyển khoản của hóa đơn về cho lần thu đã hủy | Sổ cái không đọc sự kiện này (bút toán ghi cùng transaction, BR-102.42); mang `paymentId`, `appointmentId`, `amountVnd`, `paidAt`; khoản của hóa đơn mang thêm `purpose = 'invoice'` và `invoiceId`, khoản của lần nạp ví `purpose = 'wallet_topup'` và `topupId`, khoản của lần bán gói `purpose = 'package_sale'` và `packageSaleId` (không có `appointmentId`). Nhánh `confirmed` và `confirmed_late` còn kích thư "Đã đặt lịch" |
| `appointment.changed` | #3 nhánh `confirmed`, `confirmed_late` | Phát socket sau commit (BR-100.58) |
| `refund.approved` | Khoản hoàn tự động được tạo (#3 nhánh `refunded`; hủy ở #8, #12, nghỉ phép); duyệt hay thử lại yêu cầu hoàn tiền chuyển khoản ([Hoàn tiền](./refunds.md)) | Kích job `refund-pay` |
| `refund.done` | `refund-pay` đặt `done` | Không ghi sổ (bút toán `refund_paid` ghi cùng transaction với việc đặt `done`, BR-104.5); mang `refundId`, `paymentId`, `amountVnd`; kích thư "Hoàn cọc" cho khoản hoàn cọc, bỏ qua khoản hoàn tiền thủ công (BR-107.13) |

## Thử trong Scalar

Dữ liệu mẫu do bước D6 và D8 thêm vào `scripts/seed.ts` (id cố định, ngày theo ngày chạy seed), khách là Chị Quyên (`quyen@example.com`, đăng nhập bằng #1, #2 của [Khách tự đổi, hủy và không đến](./customer-changes.md#thử-trong-scalar)). Scalar không tính được HMAC, nên ví dụ của #3 mang chữ ký đã tính bằng khóa dev của `PAYMENT_WEBHOOK_SECRET` (chạy được khi biến này để mặc định ở dev), trên thân thụt hai dấu cách như ô soạn thảo hiện; thân gửi khác từng ký tự thì trả 401. #2 dùng được khi `PAYMENT_SIMULATOR=true`: khi biến này tắt, route trả 404 và Scalar không liệt kê nó, còn `openapi.json` luôn có route này.

Ngày của bốn lịch tính từ ngày chạy seed N: `lich-d1` N+14, `lich-d2` và `lich-d3` N+15, `lich-d4` N+16.

| Lịch | Trạng thái | Khoản | Ca thử | Kết quả |
|---|---|---|---|---|
| `lich-d1` | `expired` (giữ chỗ đã hết hạn), Nhuộm tóc ngắn, giờ còn trống | `pending`, mã `7K2Q9`, 100.000 ₫ | #1; webhook `7K2Q9`; webhook lần hai | #1 `expired`; 200 `confirmed_late`; 200 `duplicate`; #1 `confirmed_late` |
| `lich-d2` | `expired`, Nhuộm tóc ngắn, giờ đã có `lich-d3` của Chị Thư | `pending`, mã `9XM4B`, 100.000 ₫ | Webhook `9XM4B` | 200 `refunded`; #1 `refunded` kèm `suggestions` và `refund.code` `RF-9XM4B` |
| `lich-d4` | `confirmed`, cọc đã trả 100.000 ₫, N+16, nằm trong nhóm `upcoming` của Chị Quyên | `succeeded` | #5 của khách (chi tiết); #8 (hủy) | `cancelPreview` 100% (100.000 ₫); hủy tạo `refunds` `approved` rồi `done` |
| Lịch tạo bằng tay ở MH-12 (Nhuộm tóc, xác nhận bằng mã trong Mailpit) | `awaiting_deposit`; hạn giữ chỗ chỉ 10 phút nên không có mẫu sẵn | `pending` | #1; #2 với `repeat` 3 | #1 `waiting`; 202 `{ "queued": 3 }`; #1 `confirmed`; ba webhook, hai `duplicate` |
| (không có) | | | Webhook chữ ký sai; webhook `providerRef` không có; webhook `amountVnd` sai | 401 `WEBHOOK_SIGNATURE_INVALID`; 404 `PAYMENT_NOT_FOUND`; 409 `PAYMENT_AMOUNT_MISMATCH` |
| `hd-h4` (mã `4HJ7K`, 420.000 ₫) và `hd-h5` (mã `8PM3X`) của [Hóa đơn](./invoices.md#thử-trong-scalar) | Khoản chuyển khoản của hóa đơn `awaiting_transfer` | Webhook `4HJ7K` hai lần; hủy `hd-h5` bằng #10 của hóa đơn rồi webhook `8PM3X` | 200 `collected` rồi `duplicate`; 200 `refunded`, hóa đơn vẫn `draft`, không thư cho khách |
