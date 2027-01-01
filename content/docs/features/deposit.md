---
title: Đặt cọc và hoàn cọc
description: Cọc theo dịch vụ, bắt buộc cọc sau K lần không đến, trả cọc bằng QR của provider giả lập, webhook idempotent, tiền về muộn, hoàn cọc tự động theo chính sách đã chốt trên lịch.
---

## Phạm vi

| Có trong tính năng này | Ở tính năng khác |
|---|---|
| Cọc theo dịch vụ: chủ cơ sở nhập ở MH-45, cọc của lịch chốt lúc giữ chỗ (BR-29) | Giá, giữ chỗ, xác nhận lịch: [Tìm giờ và giữ chỗ](./booking.md), [Xác nhận lịch](./booking-confirm.md) |
| Bắt buộc cọc sau K lần không đến trong 6 tháng (BR-10) | Đánh dấu "không đến": [Lịch lễ tân](./front-desk.md) (BR-100.49), [Khách tự đổi, hủy và không đến](./customer-changes.md) (BR-101.49) |
| Trạng thái `awaiting_deposit`, bảng `payments` và `refunds`, `PaymentProvider`, `MockPaymentProvider` ([T-10](../decisions/t10-payment-provider.md)) | Provider thật: mục "Để sau" |
| Webhook idempotent có chữ ký HMAC (BT3, E3), tiền về sau khi hết giữ chỗ (BR-29) | Thu tiền hóa đơn, nhiều phương thức: [Hóa đơn và thu tiền](./invoices.md) (MH-29); webhook và mã chuyển khoản dùng chung (BR-103.29) |
| Hoàn cọc tự động theo `refund_rules` đã chốt trên lịch (BR-23, BR-24) | Hoàn tiền thủ công có lý do và quản lý duyệt (BR-28, MH-34): [Hoàn tiền](./refunds.md); khoản cọc không chọn được ở đó (BR-107.3); khoản hoàn cọc bị kẹt thử lại ở MH-34 (BR-107.12) |
| Sự kiện outbox `payment.succeeded`, `refund.done`; bút toán cọc về, hoàn, hoàn xong, cọc bị giữ ghi cùng transaction (BR-102.42) | Quy tắc bút toán, số dư, E4: [Sổ cái](./ledger.md) |
| MH-15 trả cọc; cọc ở MH-12, MH-45, MH-49, MH-18 | Hiển thị cọc đã trả ở lịch lễ tân (MH-28) và hộp hủy do nghỉ phép (MH-40): cùng tính năng, bước web cuối của [kế hoạch](../../../sessions/plans/deposit.md) |

## Để sau

| Việc | Vì sao để sau | Làm cùng |
|---|---|---|
| Provider thật (payOS, VietQR có callback) | Không có sandbox ([D-09](../decisions/d09-mock-payment-provider.md)); interface đã sẵn | Tùy chọn sau M5 |
| Khách chuyển sai số tiền (thiếu, thừa) | Webhook báo `amountVnd` khác cọc: bước này chỉ từ chối bằng 409 `PAYMENT_AMOUNT_MISMATCH` và không ghi gì | Đối soát, giai đoạn 4 |
| Cọc cho lịch lễ tân tạo ở quầy; lễ tân thu cọc tại quầy | Lịch ở quầy không giữ chỗ, xác nhận ngay (BR-100.22) | Thu tiền (MH-29) |
| Nút "Trả cọc" ở MH-17 và MH-18 cho lịch chờ cọc | Lịch chờ cọc chỉ sống tối đa 10 phút; MH-15 mở lại được bằng đúng link | Khi giữ chỗ trả cọc dài hơn |
| Thư nhắc trả cọc sắp hết giữ chỗ | Cần job nhắc theo lịch | Thông báo, giai đoạn 5 |
| Cơ sở tắt tính năng cọc theo chi nhánh | Cọc tính theo dịch vụ và chính sách của cả cơ sở | |

## Hạn chế

| Hạn chế | Hệ quả |
|---|---|
| `createPayment` của mock không gọi mạng; provider thật sẽ gọi ngoài transaction | Thêm provider thật thì tạo `payments` rồi gọi provider ở bước riêng, ghi lại ở bước đó |
| Lịch xác nhận muộn (BR-102.28) chỉ kiểm bằng exclusion constraint, không kiểm lại ca, nghỉ phép đã duyệt, tạm ngưng tài nguyên, giờ mở cửa | Nghỉ phép được duyệt trong khoảng giữ chỗ hết hạn tới lúc tiền về có thể làm lịch muộn rơi vào người đang nghỉ; lễ tân xử lý như lịch bị ảnh hưởng thông thường |
| Webhook sai số tiền bị từ chối, không có hàng chờ xử lý | Tiền về sai số tiền ở bước này không tự ghi nhận (BR-102.26) |
| `refunds` lỗi hết 5 lần thử ở lại `approved` (BR-102.37) | MH-34 hiện "Chưa hoàn được" kèm nút "Thử lại" cho quản lý và chủ cơ sở (BR-107.12) |
| Một lịch một khoản cọc; lịch đổi giờ giữ khoản cũ | Đổi dịch vụ, bỏ mục: qua cơ sở (BR-08), cọc không tính lại |
| Mã chuyển khoản 5 ký tự, tra theo `(provider, provider_ref)` toàn cầu | Hai cơ sở không có cùng mã; thử trùng mã thì sinh mã khác |
| Hết hạn giữ chỗ quyết định bằng `Clock.now()` so với `hold_expires_at`, không bằng thời điểm provider báo tiền | Tiền chuyển trước hạn nhưng provider báo sau hạn: tính là muộn (BR-102.28) |

## Khái niệm

| Tên | Trong code | Nghĩa |
|---|---|---|
| Cọc của dịch vụ | `services.deposit_vnd` | Số tiền cọc chủ cơ sở đặt cho một dịch vụ; rỗng là không cần cọc (BR-102.1) |
| Cọc của lịch | `appointments.deposit_vnd` | Tổng cọc các mục, chốt lúc giữ chỗ (BR-102.3); lịch bắt buộc cọc có thể được nâng lên lúc xác nhận (BR-102.9) |
| Bắt buộc cọc | `deposit_after_no_shows`, `forced_deposit_vnd` | K lần không đến trong 6 tháng thì lần đặt sau phải có cọc (BR-10, BR-102.6) |
| Chờ cọc | `awaiting_deposit` | Lịch đã xác nhận mã, chờ tiền cọc trong đúng thời gian giữ chỗ (BR-102.12) |
| Khoản thanh toán cọc | `payments` (`purpose = 'deposit'`) | Một dòng cho mỗi lịch có cọc; `pending` rồi `succeeded` (BR-102.13) |
| Mã chuyển khoản | `payments.provider_ref` | Mã 5 ký tự khách ghi vào nội dung chuyển khoản: "SP 7K2Q9" (BR-102.14) |
| Provider thanh toán | `PaymentProvider` | Interface `createPayment`, `verifyWebhook`, `refund`; bản chính là `MockPaymentProvider` (T-10) |
| Giả lập chuyển khoản | `PAYMENT_SIMULATOR` | Nút ở MH-15, chỉ khi biến môi trường bật; provider gửi webhook ký HMAC qua hàng đợi (BR-102.15) |
| Webhook thanh toán | `POST /v1/payments/webhooks/{provider}` | Provider báo tiền đã về; ký HMAC-SHA256 (BR-102.21) |
| Tiền về muộn | `outcome = 'confirmed_late'` hay `'refunded'` | Tiền về sau `hold_expires_at` (BR-102.28, BR-102.29) |
| Mức hoàn | `appointments.refund_rules` | Danh sách ba bậc giờ và phần trăm, chốt lên lịch lúc xác nhận (BR-102.31, BR-102.32) |
| Khoản hoàn | `refunds` | Hoàn tự động `approved` rồi `done`; không qua quản lý duyệt (BR-102.36) |
| Cọc đã trả | tổng `payments.amount_vnd` `succeeded` của lịch | Chỉ phần này được hoàn (BR-102.35) |

## Quy tắc

### Cọc theo dịch vụ (BR-102.1 đến BR-102.5)

| Mã | Quy tắc |
|---|---|
| BR-102.1 | `services.deposit_vnd` rỗng là dịch vụ không cần cọc. Chủ cơ sở nhập một số cho cả dịch vụ (mọi biến thể) ở trang chi tiết dịch vụ (MH-45); số là nguyên từ 1.000 đến 100.000.000, bội của 1.000 (sai bội hay không phải số nguyên: `INVALID_VALUE`, xét trước; bội của 1.000 mà ngoài khoảng: `OUT_OF_RANGE`; 0 không hợp lệ, để tắt thì để trống). #8 và #9 của [Dịch vụ](../api/services.md) trả và nhận `depositVnd` (`null` khi trống); #9 thay toàn bộ nên luôn gửi trường này. Đổi cọc không ghi `service.price_changed` và không vào nhật ký: cọc không phải giá khách trả cho dịch vụ |
| BR-102.2 | **Cọc của một mục** là số nhỏ hơn trong `deposit_vnd` của dịch vụ và giá chốt của mục (BR-97.14); dịch vụ không có cọc thì 0. **Cọc của lịch** là tổng cọc các mục: chuỗi cộng từng dịch vụ (BR-18), nhóm cộng từng người kể cả người đi cùng (BR-19). Tổng bằng 0 thì `appointments.deposit_vnd` để rỗng |
| BR-102.3 | **Chốt lúc giữ chỗ:** #2 của [Đặt lịch](../api/booking.md) ghi `appointments.deposit_vnd` cùng lúc và cùng transaction với giá (BR-38, BR-97.14). Sửa `deposit_vnd` của dịch vụ sau đó không đổi lịch đã giữ chỗ. Lịch có từ trước tính năng giữ `deposit_vnd` như đã ghi |
| BR-102.4 | **Hiện cọc:** danh mục #6 trả `depositVnd` cho từng biến thể, bằng số nhỏ hơn trong `deposit_vnd` của dịch vụ và `priceVnd` (giá "Bất kỳ ai"), `null` khi không cọc. #2 trả `depositVnd` là tổng đã chốt (`null` khi 0). MH-12 hiện dòng "Cọc {tiền}" ở giỏ, phần tóm tắt, thanh dưới và bước Xác nhận: trước khi giữ chỗ là tổng `depositVnd` của #6 theo từng mục, sau khi giữ chỗ là số của #2 |
| BR-102.5 | Lịch lễ tân tạo ở quầy hay điện thoại không có cọc (`deposit_vnd` rỗng) và không bị BR-10 (BR-100.22). Mục "Cọc: Không cần" ở MH-26 giữ như vậy |

### Bắt buộc cọc sau K lần không đến (BR-102.6 đến BR-102.11)

| Mã | Quy tắc |
|---|---|
| BR-102.6 | K là `booking_policies.deposit_after_no_shows`, nguyên từ 0 đến 10, mặc định 2; 0 là tắt. Mức cọc bắt buộc là `booking_policies.forced_deposit_vnd` (cọc của lịch không thấp hơn mức này, BR-102.9), nguyên từ 1.000 đến 100.000.000, bội của 1.000, mặc định 100.000. Chủ cơ sở sửa cả hai ở MH-49 qua #10 của [Khách tự đổi, hủy và không đến](../api/customer-changes.md#10-sửa-chính-sách-đặt-lịch) |
| BR-102.7 | **Lúc xác nhận** (BR-98.22), sau khi tìm hoặc tạo hồ sơ khách, đếm số lịch `no_show` của hồ sơ đó ở cơ sở này có `starts_at` trong 6 tháng tính tới `Clock.now()` (khoảng nửa mở: sau `now − 6 tháng`, tới `now`). K lớn hơn 0 và số đếm từ K trở lên thì lịch này **phải có cọc**. Hồ sơ vừa tạo đếm được 0. Tính cả lịch đánh dấu bằng tay (BR-100.49) lẫn bằng job (BR-101.49); lịch `no_show` của cơ sở khác không tính (BR-60) |
| BR-102.8 | **Không lưu cờ.** Mỗi lần xác nhận đếm lại từ lịch `no_show`; cột `customers.requires_deposit` không còn trong mô hình, và code xóa cột bằng một migration mới. Việc đánh dấu "không đến" không tính lại gì (sửa BR-101.52, BR-100.49) |
| BR-102.9 | **Số cọc bắt buộc:** gọi `cọc dịch vụ` là `deposit_vnd` đã chốt lúc giữ chỗ (BR-102.3, 0 khi rỗng). Khi khách bị bắt buộc cọc, `deposit_vnd = max(cọc dịch vụ, min(forced_deposit_vnd, tổng giá của lịch))`: không cộng hai số, cọc dịch vụ lớn hơn mức bắt buộc thì giữ cọc dịch vụ, nhỏ hơn thì nâng lên mức bắt buộc (nhưng không vượt tổng giá); tổng giá 0 và không cọc dịch vụ thì không cọc. Ghi vào `appointments.deposit_vnd` trong transaction xác nhận |
| BR-102.10 | **Không lộ trước khi mã đúng:** #2, #6 và bước Xác nhận chỉ nói cọc của dịch vụ (BR-102.4), để việc một email có hồ sơ và có lịch sử không đến không lộ ra trước khi khách chứng minh email (BR-101.2). Thân 200 của #9 nêu số cọc cuối cùng và lý do (`deposit.reason` là `no_show_policy` khi cọc bắt buộc đặt hay nâng số cọc của lịch, `service` khi cọc dịch vụ đã đủ hay khách không bị bắt buộc) |
| BR-102.11 | Bắt buộc cọc không ghi nhật ký thao tác, không có thư riêng, không có việc tự bật (sửa BR-63). MH-15 nói lý do bằng một câu chung ở `reason = 'no_show_policy'` (screens/deposit.md) |

### Trả cọc (BR-102.12 đến BR-102.20)

| Mã | Quy tắc |
|---|---|
| BR-102.12 | **Xác nhận lịch có cọc.** Khi #9 xác nhận lịch có `deposit_vnd` lớn hơn 0 (sau BR-102.9), transaction của BR-98.22 đặt `status = 'awaiting_deposit'` thay `confirmed`; đặt chỗ vẫn `hold` và `hold_expires_at` giữ nguyên: **không gia hạn**, vẫn 10 phút tính từ lúc chọn giờ (BR-29 thắng BR-07 gia hạn). `hold_token_hash` rỗng và cookie giữ chỗ xóa như BR-98.23. Hồ sơ khách, phiên khách, chốt X, N và `refund_rules` làm như lịch không cọc (BR-101.15, BR-102.32). Thân 200 có `status = 'awaiting_deposit'` và `deposit` ([Thanh toán cọc](../api/payments.md#hình-dạng-dùng-chung)). Lịch không cọc: như cũ |
| BR-102.13 | **Khoản thanh toán.** Cùng transaction tạo một dòng `payments`: `purpose = 'deposit'`, `method = 'transfer'`, `status = 'pending'`, `amount_vnd = deposit_vnd`, `appointment_id`, `provider`, `provider_ref` (mã chuyển khoản), `idempotency_key = 'deposit\|{appointment_id}'`. Mỗi lịch có tối đa một dòng `deposit` (chỉ mục duy nhất một phần). `payments` có RLS ENABLE và FORCE như mọi bảng nghiệp vụ |
| BR-102.14 | **`PaymentProvider`** (T-10): `createPayment({ amountVnd, reference, tenantName })` trả `{ providerRef, qrPayload, transferContent, payeeName }`; `verifyWebhook(rawBody, signature)` trả sự kiện đã xác thực hoặc ném lỗi chữ ký; `refund({ providerRef, amountVnd, idempotencyKey })` trả `{ refundRef }`. `MockPaymentProvider`: `providerRef` là mã 5 ký tự trong bảng `23456789ABCDEFGHJKMNPQRSTUVWXYZ` (bỏ 0, 1, I, L, O), `transferContent = 'SP ' + providerRef`, `qrPayload` là chuỗi VietQR (EMVCo) dựng từ số tiền và nội dung, `payeeName` là "SAPIO PAY · " cộng tên cơ sở viết hoa không dấu. Mã trùng thì sinh mã khác. Khóa HMAC là `PAYMENT_WEBHOOK_SECRET` (bắt buộc ở production; không có thì API không khởi động) |
| BR-102.15 | **Giả lập chuyển khoản.** Route `POST …/deposit/simulate` chỉ có khi `PAYMENT_SIMULATOR=true` (dev, demo, e2e); tắt thì 404 `NOT_FOUND` như route không tồn tại. Bấm nút thì `MockPaymentProvider` đưa `repeat` việc `payment-webhook` (1 đến 10, mặc định 1) vào hàng đợi BullMQ; mỗi việc dựng thân webhook của khoản đang chờ, ký HMAC-SHA256 và gửi `POST` tới endpoint webhook thật. `repeat` lớn hơn 1 là cách demo BT3. Khoản đã `succeeded` thì 409 `PAYMENT_ALREADY_PAID` |
| BR-102.16 | **Thư "Đã đặt lịch"** (BR-98.24) chỉ gửi khi lịch đã `confirmed`: lịch không cọc ở transaction xác nhận như cũ, lịch có cọc ở transaction webhook (BR-102.27, BR-102.28), thêm hai dòng "Đã cọc {tiền}" và "Còn trả ở tiệm {tiền}". Lịch `awaiting_deposit` không có thư này. Thư mã (BR-98.16) gửi như cũ |
| BR-102.17 | **Hết hạn giữ chỗ.** Hết `hold_expires_at` thì lịch `awaiting_deposit` hết hạn như lịch `held`: dọn lúc giữ chỗ mới (BR-97.6) và job dọn (BR-97.17) đưa lịch về `expired`, đặt chỗ về `released`. `payments` giữ `pending` để tiền về muộn vẫn được ghi nhận (BR-102.28). Khoảng thời gian job chưa kịp dọn: trang và webhook tính theo `Clock.now()`, không theo trạng thái đã lưu |
| BR-102.18 | **Khách hủy khi chưa trả:** lịch `awaiting_deposit` hủy được như BR-101.18 (hạn X, N không áp) thành `cancelled`; đặt chỗ `released`; `payments` giữ `pending`; chưa có cọc đã trả nên không hoàn (BR-102.35). Nếu tiền về sau đó thì được hoàn đủ, không xác nhận lại (BR-102.29) |
| BR-102.19 | **Đọc trạng thái (#1 của [Thanh toán cọc](../api/payments.md)).** MH-15 hỏi máy chủ mỗi 3 giây bằng phiên khách. Mỗi lần trả một `outcome`: `waiting` (còn chờ, còn hạn), `confirmed` (đã nhận cọc đúng hạn), `confirmed_late` (tiền về sau hạn, vẫn xác nhận), `refunded` (tiền về sau hạn, hết chỗ hay lịch đã hủy, đã hoàn đủ), `expired` (hết hạn, chưa nhận tiền), `cancelled` (khách hủy, không có hoàn do tiền về muộn). `waiting` kèm QR, số tiền, nội dung chuyển khoản; `refunded` kèm mã hoàn và tối đa 3 giờ gần nhất (BR-97.13). MH-15 ở `expired` hỏi tiếp trong 30 phút tính từ `hold_expires_at` rồi ngừng (nút "Kiểm tra lại", [screens/deposit.md](../screens/deposit.md#các-trạng-thái-khác)); webhook không có hạn như vậy (BR-102.30) |
| BR-102.20 | Lịch của khách khác, của cơ sở khác, lịch không có khoản cọc: 404 `NOT_FOUND` cùng thân với id không có (BR-101.9, BR-101.58). Khách rời MH-15 rồi quay lại bằng cùng link `/book/pay?appointment={id}` và cùng phiên vẫn xem được, ở mọi `outcome`, kể cả sau khi hết hạn giữ chỗ |

### Webhook idempotent (BR-102.21 đến BR-102.30)

| Mã | Quy tắc |
|---|---|
| BR-102.21 | `POST /v1/payments/webhooks/{provider}`, công khai: không phiên, không `Origin`, không `SiteGuard` (provider gọi từ máy chủ của họ). Thân `{ eventId, providerRef, amountVnd }`; header `X-Sapio-Signature: sha256=<hex>` là HMAC-SHA256 của **thân thô** với `PAYMENT_WEBHOOK_SECRET`, so bằng `timingSafeEqual`. `eventId` chỉ để ghi log và đối soát. Không có giới hạn theo IP: chữ ký là rào chắn |
| BR-102.22 | **Thứ tự kiểm:** (1) chữ ký trước mọi thứ, chưa đọc DB: thiếu hay sai thì 401 `WEBHOOK_SIGNATURE_INVALID`, không ghi gì; (2) schema thân: 400 `VALIDATION_FAILED`; (3) `provider` không có: 404 `NOT_FOUND`; (4) tra khoản thanh toán (BR-102.23): không có thì 404 `PAYMENT_NOT_FOUND`; (5) transaction ở BR-102.24 |
| BR-102.23 | **Tra cơ sở.** Webhook không có `slug` hay phiên, nên bước tra dùng `withPaymentRef(provider, providerRef, fn)`: một policy `SELECT` của `payments` theo hai biến phiên `app.payment_provider` và `app.payment_ref` (cùng kiểu `withInvitation` ở [T-07](../decisions/t07-row-level-security.md)), chỉ đọc `tenant_id` và `appointment_id`. Phần ghi chạy trong `withTenant(tenant_id)`. Không có đường tắt bỏ qua RLS; `app_user` vẫn không có `BYPASSRLS` |
| BR-102.24 | **Một transaction** qua `withTenant()`: khóa dòng lịch (`FOR UPDATE`), rồi khóa dòng `payments` theo `(provider, provider_ref)` (`FOR UPDATE`), rồi đọc trạng thái. Mọi đường ghi lịch khác (hủy, đổi giờ, job dọn giữ chỗ, job không đến) cũng khóa dòng lịch trước và đọc `payments` sau, nên không có khóa chéo. Lịch đã có hóa đơn thì khóa dòng hóa đơn giữa hai bước (BR-103.29); lịch đặt cọc chưa hoàn thành không có hóa đơn nên không đổi gì. Một lỗi ở bước nào thì không đổi gì |
| BR-102.25 | **Trùng:** `payments.status = 'succeeded'` thì trả 200 `{ "result": "duplicate" }` và không làm gì thêm: không ghi, `version` không đổi, không outbox, không thư. Gửi cùng một webhook 10 lần tuần tự hay song song cho đúng một khoản `succeeded`, `version` của lịch tăng đúng 1, một sự kiện outbox và một thư (E3) |
| BR-102.26 | `amountVnd` khác `payments.amount_vnd`: 409 `PAYMENT_AMOUNT_MISMATCH`, không ghi gì (chuyển khoản sai số tiền: mục "Để sau") |
| BR-102.27 | **Đúng hạn:** khoản `pending`, lịch `awaiting_deposit` và `Clock.now() < hold_expires_at`: `payments` thành `succeeded`, `paid_at = Clock.now()`; lịch `confirmed`; đặt chỗ `hold` thành `active`, `expires_at` rỗng; `hold_expires_at` giữ nguyên (mốc để phân biệt đúng hạn và muộn ở BR-102.19); `recordAppointmentChanged` (`version + 1`, một `appointment.changed`); ghi outbox `payment.succeeded` và sự kiện thư "Đã đặt lịch" (BR-102.16); nudge outbox sau commit (BR-100.60). Trả `{ "result": "confirmed" }` |
| BR-102.28 | **Muộn, còn trống:** khoản `pending` và lịch ở một trong hai trạng thái: `awaiting_deposit` đã quá `hold_expires_at` (job dọn chưa chạy), hay `expired`. Lịch `expired` trước hết dọn các giữ chỗ quá hạn của khách khác trên cùng tài nguyên bằng bước dọn của BR-97.6, cùng transaction, khóa các lịch theo thứ tự `id`, mỗi lịch bị dọn ghi một `appointment.changed`: exclusion constraint vẫn tính chúng là trùng khi job chưa chạy. Rồi thử chuyển các đặt chỗ của giờ mà lịch đang có về `active` trong một savepoint: các dòng `hold` và, với lịch `expired`, các dòng `released` do hết hạn (còn `expires_at` của giữ chỗ). Dòng bị thay khi lịch dời giờ (BR-99.31; `expires_at` của chúng bị bỏ) không được mở lại, nên giờ cũ của lịch đã dời vẫn trống; các dòng được ghi theo tài nguyên rồi theo giờ, như giữ chỗ mới. Không có dòng nào để mở thì xử lý như hết chỗ (BR-102.29). Exclusion constraint không báo trùng thì lịch thành `confirmed`, `hold_expires_at` giữ nguyên, xử lý như BR-102.27. Lịch `cancelled` không bao giờ được xác nhận lại (BR-102.29). Trả `{ "result": "confirmed_late" }`. Chỉ exclusion constraint được kiểm lại ("Hạn chế") |
| BR-102.29 | **Muộn, hoàn đủ, không xác nhận:** (a) lịch `expired` mà exclusion constraint báo trùng (savepoint lùi) vì đặt chỗ cũ đã có người khác. Lịch `awaiting_deposit` quá hạn còn giữ đặt chỗ `hold` của chính nó nên không ai chen vào được; nếu vẫn gặp trùng thì xử lý như lịch `expired`; (b) lịch `cancelled` do khách hủy trước khi trả (`cancelled_by = 'customer'`), dù đặt chỗ cũ còn trống: không thử đặt lại chỗ, vì khách đã chủ động bỏ lịch. Cả hai: lịch giữ nguyên (lịch `awaiting_deposit` quá hạn chuyển `expired`, đặt chỗ `released`; lịch `cancelled` giữ `cancelled`); `payments` thành `succeeded`; tạo ngay khoản hoàn đủ (BR-102.38). Trả `{ "result": "refunded" }`. Lịch ở trạng thái khác (không xảy ra trong luồng bình thường) cũng xử lý theo cách này |
| BR-102.30 | Webhook không kiểm gói hết hạn, dùng thử hay cơ sở bị khóa: tiền đã chuyển phải được ghi nhận (BR-82). Thân 200 luôn có `result` thuộc `confirmed`, `confirmed_late`, `refunded`, `duplicate`; provider coi mọi 2xx là đã nhận. Webhook nhận tiền về muộn không giới hạn thời gian kể từ `hold_expires_at` |

### Hoàn cọc (BR-102.31 đến BR-102.41)

| Mã | Quy tắc |
|---|---|
| BR-102.31 | `booking_policies.refund_rules` (jsonb) là đúng **ba bậc** `[{ "hoursBefore": 24, "percent": 100 }, { "hoursBefore": 4, "percent": 50 }, { "hoursBefore": 0, "percent": 0 }]` (mặc định, BR-23): hủy khi còn từ 24 giờ hoàn 100%, từ 4 giờ hoàn 50%, dưới 4 giờ hoàn 0%. Hợp lệ khi `hoursBefore` bậc đầu và bậc giữa là nguyên từ 1 đến 720 và bậc đầu lớn hơn bậc giữa, bậc cuối luôn 0; `percent` nguyên từ 0 đến 100 và không tăng theo bậc. Sai: 400 `VALIDATION_FAILED` ở `refundRules`. Hình dạng kiểm bằng Zod ở `packages/shared` (quy tắc 8) |
| BR-102.32 | **Chốt lên lịch** (BR-38): lúc xác nhận (BR-98.22), cùng lúc chốt X và N (BR-101.15), `appointments.refund_rules` nhận bản của `booking_policies`. Rỗng ở lịch `held` và `expired` chưa từng xác nhận. Sửa chính sách sau đó không đổi lịch đã xác nhận; lịch có từ trước migration nhận bản của cơ sở lúc chạy migration |
| BR-102.33 | **Mức hoàn khi khách hủy:** `còn lại = starts_at − Clock.now()` tính bằng phút; lấy bậc đầu tiên (theo thứ tự đã chốt) có `hoursBefore × 60 ≤ còn lại`; không có thì 0%. Số tiền hoàn là phần nguyên của `cọc đã trả × percent / 100`, tính bằng đồng. Số 0 thì không tạo `refunds` |
| BR-102.34 | **Ai hủy:** khách tự hủy (#8, `cancelled_by = 'customer'`) hoàn theo mức đã chốt (BR-102.33). Cơ sở hủy (lễ tân #12, duyệt nghỉ phép BR-99.23, mọi đường `cancelled_by = 'tenant'`) hoàn **100% cọc đã trả** (BR-24). Không đến (bằng tay hay job): giữ cọc, không hoàn (BR-23). Lịch hết hạn giữ chỗ chưa có cọc đã trả: không có gì để hoàn |
| BR-102.35 | **Chỉ cọc đã thật sự trả:** cọc đã trả của lịch là tổng `payments.amount_vnd` có `purpose = 'deposit'` và `status = 'succeeded'`. Lịch `awaiting_deposit` chưa trả thì hoàn 0, không có `refunds`, không có nhật ký. Mục này cũng là chỗ gỡ mục nợ "thư và `refundPercent` khi hủy lịch `awaiting_deposit`" của [Khách tự đổi, hủy và không đến](./customer-changes.md) |
| BR-102.36 | **Hoàn tự động, không cần quản lý duyệt** (khác BR-28): trong cùng transaction với việc hủy, tạo `refunds` ở `approved` (`approved_at = Clock.now()`, `approved_by` rỗng, `requested_by` rỗng, `trigger`, `reason`, `idempotency_key = 'refund\|{payment_id}\|{trigger}'`), ghi outbox `refund.approved` và nhật ký `deposit.refunded` (BR-102.43). Mỗi khoản `payments` có tối đa một khoản hoàn tự động (chỉ mục duy nhất một phần) |
| BR-102.37 | **Thực hiện:** job `refund-pay` (BullMQ) nhận `refund.approved` sau commit, gọi `provider.refund` với khóa idempotency là id của `refunds`, rồi đặt `done`, `done_at`, `provider_ref` ("RF-" cộng mã chuyển khoản), ghi outbox `refund.done`. Gọi lại không hoàn hai lần: khóa dòng `refunds` rồi kiểm `status` trước khi gọi. Provider lỗi: thử lại tối đa 5 lần (BR-66); hết lần thì `refunds` ở lại `approved`, ghi log lỗi và đặt `pay_failed_at`; quản lý hay chủ cơ sở bấm "Thử lại" ở MH-34 (BR-107.12, "Hạn chế") |
| BR-102.38 | **Hoàn đủ khi tiền về muộn** (BR-102.29, cả hết chỗ lẫn lịch đã hủy): `trigger = 'late_payment'` (một giá trị cho cả hai trường hợp), số tiền bằng cọc đã trả, cùng cách thực hiện như BR-102.36 và BR-102.37, nhật ký ghi người là Hệ thống |
| BR-102.39 | **Thư "Hoàn cọc"** (BR-66, MH-23): gửi khi `refunds` thành `done`, một thư mỗi khoản hoàn, tới email của hồ sơ: số tiền, mã hoàn `RF-…`, "ngân hàng xử lý trong 1 đến 3 ngày làm việc". Hoàn muộn (BR-102.38) kèm 3 giờ gần nhất còn trống cho dịch vụ đã chọn (cùng thuật toán như `suggestions` của 409 `SLOT_TAKEN`, BR-97.13, tính lúc gửi) và link đặt lại `/book?step=service&branch=…&variant=…` (BR-101.12); không có giờ trống thì thư vẫn có link. Với thợ đã chọn mà hết giờ, route giữ chỗ trả `SLOT_UNAVAILABLE` thay `SLOT_TAKEN`, cùng danh sách giờ. Tên việc theo `refunds.id`, nên xử lý lại không gửi hai lần |
| BR-102.40 | **Chỗ khác đọc mức hoàn:** `cancelPreview` của #5 ([Khách tự đổi, hủy và không đến](../api/customer-changes.md#5-chi-tiết-lịch-của-tôi)) tính theo `refund_rules` đã chốt của lịch và cọc đã trả (BR-102.33, BR-102.35), `null` khi chưa trả cọc; sự kiện `appointment.cancelled` mang `depositPaidVnd`, `refundPercent`, `refundVnd`; thư "Bạn đã hủy lịch" và thư hủy của cơ sở nêu số tiền hoàn nếu lớn hơn 0 (sửa BR-101.33, BR-101.34, BR-100.51, BR-100.67) |
| BR-102.41 | **Đổi giờ không đổi cọc:** `deposit_vnd`, `payments`, `refund_rules` đi theo lịch. Hủy sau khi đổi giờ tính mức hoàn theo `starts_at` mới |

### Sổ cái, nhật ký, realtime, cô lập, đồng thời (BR-102.42 đến BR-102.46)

| Mã | Quy tắc |
|---|---|
| BR-102.42 | `payments` và `refunds` là nguồn dữ liệu; mọi thay đổi của chúng ghi bút toán cùng transaction qua `LedgerService.post`, không từ handler outbox ([T-25](../decisions/t25-ledger-in-transaction.md)): cọc về `payment_received` (BR-104.4), khoản hoàn `approved` `refund_approved` và `done` `refund_paid` (BR-104.5), phần cọc bị giữ khi khách hủy muộn hay không đến `deposit_forfeited` (BR-104.8). Cọc thừa của hóa đơn vào ví ở [Hóa đơn và thu tiền](./invoices.md) (BR-105.13). Sự kiện outbox `payment.succeeded` (`paymentId`, `appointmentId`, `amountVnd`, `paidAt`) ghi cùng transaction với `succeeded`, và `refund.done` (`refundId`, `paymentId`, `amountVnd`) khi hoàn xong, cho hoa hồng và thư; sổ cái không đọc chúng |
| BR-102.43 | Nhật ký `deposit.refunded` (BR-63) ghi một dòng cho mỗi khoản `refunds` được tạo, cùng transaction: đối tượng là lịch hẹn; `data` có `amountVnd`, `percent`, `trigger`. Người thao tác là nhân sự khi họ hủy (lễ tân, người duyệt nghỉ phép), là "Hệ thống" khi khách tự hủy hay hoàn muộn. Mã này thay `deposit.required_enabled` và `deposit.auto_refunded` ở mục "Để sau" của [Nhật ký thao tác](./audit-log.md) |
| BR-102.44 | Mọi đường ghi mới (xác nhận có cọc, webhook đúng hạn và muộn) gọi `recordAppointmentChanged` trong transaction và nudge sau commit (BR-100.60): đúng một `appointment.changed` mỗi lần đổi trạng thái; webhook trùng và hoàn muộn khi lịch không đổi thì không có sự kiện |
| BR-102.45 | **Cô lập:** #1 và `simulate` là route khách có `slug`, nằm trong bảng ca cô lập (BR-68.11); webhook không có `slug`, nằm trong danh sách miễn kèm lý do và có ca riêng: mã của cơ sở khác chỉ tra được qua `withPaymentRef` và chữ ký. `payments` và `refunds` có RLS ENABLE và FORCE, `isolation-world.ts` có dòng của hai cơ sở (BR-68) |
| BR-102.46 | **Đồng thời:** webhook trùng song song (BR-102.25); webhook cùng lúc khách hủy lịch chờ cọc; webhook cùng lúc job dọn giữ chỗ: cùng khóa dòng lịch rồi `payments` (BR-102.24); mỗi lịch có đúng một kết cục (`confirmed`, `confirmed_late` hay `refunded`), không 500, không hai đặt chỗ `active` trùng nhau, không hai khoản hoàn |

## Luồng

Đặt lịch có cọc và webhook:

```mermaid
sequenceDiagram
  participant K as Khách (MH-12, MH-15)
  participant A as API
  participant P as MockPaymentProvider
  participant DB as PostgreSQL
  participant O as Outbox, MailQueue
  K->>A: POST holds/current/confirm (mã đúng)
  A->>DB: BEGIN, hồ sơ, đếm no_show, chốt cọc, awaiting_deposit
  A->>P: createPayment (mã ngắn, QR)
  A->>DB: payments pending, COMMIT
  A-->>K: 200 awaiting_deposit, deposit
  loop mỗi 3 giây
    K->>A: GET deposit
    A-->>K: outcome waiting, QR, đếm ngược
  end
  P->>A: POST webhook (HMAC)
  A->>A: kiểm chữ ký
  A->>DB: BEGIN, khóa lịch, khóa payments
  alt đã succeeded
    A-->>P: 200 duplicate
  else còn hạn
    A->>DB: succeeded, confirmed, active, version + 1, outbox
    A-->>P: 200 confirmed
    O-->>K: thư Đã đặt lịch (có dòng cọc)
  end
  K->>A: GET deposit
  A-->>K: outcome confirmed
```

Tiền về sau khi hết giữ chỗ:

```mermaid
flowchart TD
  W[Webhook hợp lệ, khoản pending] --> S{Lịch}
  S -->|awaiting_deposit còn hạn| C[confirmed]
  S -->|quá hạn, expired| T{Đặt chỗ cũ còn trống?}
  S -->|khách đã hủy| R
  T -->|có| L[confirmed, outcome confirmed_late]
  T -->|không| R[succeeded, refunds approved, outcome refunded]
  R --> J[refund-pay: provider.refund, done]
  J --> M[Thư Hoàn cọc kèm 3 giờ gần nhất]
```

Hoàn cọc khi hủy:

```mermaid
flowchart TD
  H[Hủy lịch có cọc đã trả] --> W{Ai hủy}
  W -->|khách| P[Mức theo refund_rules đã chốt]
  W -->|cơ sở| F[100%]
  W -->|không đến| N[Giữ cọc, không hoàn]
  P --> Q{Số tiền hoàn lớn hơn 0}
  F --> Q
  Q -->|có| R[refunds approved, nhật ký deposit.refunded, outbox refund.approved]
  R --> J[refund-pay: done, refund.done, thư Hoàn cọc]
```

## Thực nghiệm E3

E3 chứng minh webhook idempotent (BT3): gửi **cùng một webhook** 10 lần tuần tự và 10 lần song song, mỗi chế độ trên một lịch `awaiting_deposit` mới. Đo bốn số đếm, không đo thời gian:

| Số đo | Phải bằng |
|---|---|
| Số `payments` ở `succeeded` của lịch | 1 |
| Độ tăng `version` của lịch (sau trừ trước) | 1 |
| Số dòng outbox `payment.succeeded` | 1 |
| Số thư "Đã đặt lịch" | 1 |

Test integration (AC-737, AC-738) chạy trên PostgreSQL thật và gọi thẳng route webhook; script `pnpm --filter @datn/api e3` (`datn-saas/experiments/e3/run.ts`) chạy cùng kịch bản bằng nút giả lập `repeat = 10` qua hàng đợi và ghi kết quả vào `datn-saas/experiments/e3/result.json` (ngày và commit), như E5 ([Kiểm thử](../architecture/testing.md#lưu-kết-quả-thực-nghiệm)).

## Tiêu chí chấp nhận

Mỗi dòng là ít nhất một test; tên test bắt đầu bằng mã quy tắc (`it('BR-102.25: ...')`). Cột "Bước" là bước làm ra dòng đó ([kế hoạch](../../../sessions/plans/deposit.md)). Số thứ tự tiếp từ AC-716. Đồng hồ giả dùng `Clock`.

**Dữ liệu:** `toc-may` và `la-sen` như ở [Nhân sự](./staff.md#tiêu-chí-chấp-nhận) và [Xếp ca](./shifts.md), `Clock` là Thứ Bảy 07/11/2026 08:00 giờ Việt Nam, chính sách mặc định (K 2, cọc bắt buộc 100.000 ₫, hoàn 24 giờ 100%, 4 giờ 50%, dưới 4 giờ 0%, giữ chỗ 10 phút). Dịch vụ mẫu: "Nhuộm tóc" (Tóc ngắn 500.000 ₫) có `deposit_vnd` 100.000; "Cắt tóc" (Tóc ngắn 150.000 ₫) và "Gội sấy" không cọc. Khách mẫu: Chị Quyên (`quyen@example.com`, không có lịch `no_show`), Anh Vàng (`vang@example.com`, hai lịch `no_show` cách đây 2 và 5 tháng, một lịch `no_show` cách đây 7 tháng), Chị Bé (`be@example.com`, một lịch `no_show`). Webhook trong các dòng dưới là thân đúng và chữ ký đúng khi không nói khác.

### Cọc theo dịch vụ (D1, D2)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-716 | Chủ cơ sở sửa "Nhuộm tóc" | `PUT` dịch vụ với `depositVnd` 100.000; `null`; 0; 999; 1.500; 100.001.000; 12,5; thiếu trường | 100.000 và `null` lưu được, `GET` trả đúng; 0 và 100.001.000: 400 `OUT_OF_RANGE` ở `depositVnd`; 999, 1.500, 12,5: 400 `INVALID_VALUE`; thiếu: 400 `REQUIRED`; lỗi thì không đổi gì; không có dòng `audit_logs`, không `service.price_changed`; quản lý, lễ tân: 403 | BR-102.1 | D1 |
| AC-717 | "Nhuộm tóc" cọc 100.000 ₫ (Tóc ngắn 500.000 ₫) và một biến thể giá 80.000 ₫ của dịch vụ cùng cọc 100.000 ₫; "Cắt tóc" không cọc | Giữ chỗ chuỗi Cắt rồi Nhuộm; chuỗi hai lần Nhuộm; nhóm hai người cùng Nhuộm; mục là biến thể 80.000 ₫; chuỗi chỉ có Cắt | Chuỗi Cắt, Nhuộm: `deposit_vnd` 100.000; chuỗi hai Nhuộm và nhóm hai người: 200.000; mục 80.000 ₫ có cọc 80.000 (không vượt giá của mục); chuỗi chỉ có Cắt: `deposit_vnd` rỗng | BR-102.2 | D1 |
| AC-718 | Lịch vừa giữ chỗ Nhuộm (cọc 100.000); chủ cơ sở rồi sửa cọc của dịch vụ sang 150.000 và sang trống; lịch có từ trước tính năng có `deposit_vnd` 100.000 | Đọc `appointments.deposit_vnd` của lịch giữ chỗ; giữ chỗ Nhuộm lần nữa | Lịch đã giữ chỗ giữ 100.000 sau cả hai lần sửa; lịch giữ chỗ mới nhận 150.000 rồi rỗng; lịch có sẵn giữ nguyên | BR-102.3 | D1 |
| AC-719 | Như AC-717 | `GET` danh mục #6 của chi nhánh; `POST` giữ chỗ #2 | #6: Nhuộm mỗi biến thể có `depositVnd` bằng số nhỏ hơn trong 100.000 và `priceVnd`; Cắt, Gội sấy: `null`; #2 trả `depositVnd` là tổng đã chốt, `null` khi 0; #6 không có `depositVnd` ngoài biến thể | BR-102.4 | D1 |
| AC-720 | Lịch lễ tân tạo bằng #5 của [Lịch lễ tân](../api/front-desk.md) với dịch vụ Nhuộm; khách Anh Vàng | Tạo lịch tại quầy; đọc chi tiết | `deposit_vnd` rỗng, trạng thái `confirmed`, không `payments`, dù dịch vụ có cọc và khách có hai lịch `no_show` | BR-102.5, BR-100.22 | D1, D5 |
| AC-721 | MH-45 và MH-12 trên web, 390×844 và 1440×900, sáng và tối | Nhập cọc ở MH-45; mở MH-12 chọn Nhuộm, Cắt rồi Nhuộm, nhóm hai người | Ô "Đặt cọc khi đặt online" lưu bằng thanh lưu, lỗi dưới ô đúng chữ ở [Dịch vụ](../screens/services.md); MH-12 hiện dòng "Cọc {tiền}" ở giỏ, tóm tắt, thanh dưới, bước Xác nhận; dịch vụ không cọc thì không có dòng; axe không vi phạm mức nghiêm trọng | BR-102.1, BR-102.4 | D2 |

### Bắt buộc cọc và chính sách (D3, D5)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-722 | Chủ cơ sở | `PUT` chính sách với `depositAfterNoShows` 0, 2, 10, 11, -1; `forcedDepositVnd` 1.000, 100.000, 0, 999, 1.500; `refundRules` mặc định; bậc đầu 3 giờ bậc giữa 4 giờ; `percent` 50 rồi 60; thiếu một bậc; bậc cuối khác 0 | 0, 2, 10 nhận; 11 và -1: 400 `OUT_OF_RANGE`; cọc 1.000 và 100.000 nhận; 0, 999: `OUT_OF_RANGE`; 1.500: `INVALID_VALUE`; bậc giữa lớn hơn hoặc bằng bậc đầu, `percent` tăng, không đủ ba bậc, bậc cuối khác 0: 400 `INVALID_VALUE` ở `refundRules`; thiếu trường: `REQUIRED`; lỗi thì không đổi gì | BR-102.6, BR-102.31 | D3 |
| AC-723 | Chủ cơ sở sửa K 2 → 3, cọc bắt buộc 100.000 → 150.000 và bậc giữa 50% → 40% | `PUT`; đọc nhật ký; `PUT` y nguyên | Một dòng `policy.updated` cùng transaction, `data` chỉ có `depositAfterNoShows`, `forcedDepositVnd`, `refundRules` dạng trước → sau; câu "Chi tiết" ghi `Bắt buộc cọc sau: 2 lần → 3 lần; Cọc bắt buộc: 100.000 ₫ → 150.000 ₫; Hoàn cọc: …`; `PUT` y nguyên không ghi dòng nào | BR-102.6, BR-63 | D3 |
| AC-724 | Anh Vàng (2 `no_show` trong 6 tháng, 1 lịch 7 tháng trước); Chị Bé (1); Chị Quyên (0); `Clock` 07/11 | Xác nhận lịch Cắt (không cọc) bằng từng email; đổi K thành 3 rồi 0 và xác nhận lại; lịch `no_show` đúng mốc `now − 6 tháng` | Vàng: bắt buộc cọc (đếm 2, bỏ lịch 7 tháng); Bé, Quyên: không; K 3: Vàng không bị; K 0: không ai bị; mốc `now − 6 tháng` không tính, một phút sau mốc thì tính; email mới tạo hồ sơ trong chính transaction: không bị | BR-102.7 | D5 |
| AC-725 | Anh Vàng; lịch Cắt 150.000 ₫ (không cọc dịch vụ); lịch có tổng giá 80.000 ₫ (cọc bắt buộc 100.000 ₫ lớn hơn tổng giá); lịch có cọc dịch vụ 50.000 ₫; lịch có cọc dịch vụ 100.000 ₫ (Nhuộm 500.000 ₫); lịch có cọc dịch vụ 200.000 ₫; chủ cơ sở sửa cọc bắt buộc thành 150.000 ₫ | Xác nhận từng lịch; xác nhận một lịch Cắt nữa sau khi sửa | Cắt 150.000 ₫: `deposit_vnd` 100.000; lịch 80.000 ₫: 80.000 (không vượt tổng giá); cọc dịch vụ 50.000 ₫: nâng lên 100.000; cọc dịch vụ 100.000 ₫ (Nhuộm): 100.000 (không cộng thêm); cọc dịch vụ 200.000 ₫: giữ 200.000 (lớn hơn mức bắt buộc); lịch Cắt sau khi sửa: 150.000; thân #9 có `deposit.reason` là `no_show_policy` cho các lịch đầu (kể cả lịch cọc 50.000 được nâng) và `service` cho lịch cọc dịch vụ 100.000 và 200.000 | BR-102.9 | D5 |
| AC-726 | Anh Vàng và Chị Quyên đang giữ chỗ Cắt; cùng IP | Gửi mã (#8) và đọc #2, bước Xác nhận; xác nhận bằng mã đúng; xác nhận bằng mã sai | #2, #8 và các thân trước #9 giống hệt nhau giữa hai email (không `depositVnd`, không cờ); chỉ thân 200 của #9 có `deposit`; mã sai: 400 `OTP_INVALID` không lộ gì về hồ sơ | BR-102.10, BR-101.2 | D5 |
| AC-727 | Cơ sở sau migration của D3 | Đọc cột `customers.requires_deposit`; đánh dấu "không đến" bằng tay và bằng job; xem nhật ký và hàng đợi mail | Cột không còn (migration mới, migration cũ không sửa); đánh dấu không đến không đổi bảng nào ngoài lịch; xác nhận lịch bắt buộc cọc không ghi `audit_logs`, không có thư riêng | BR-102.8, BR-102.11 | D3, D5 |

### Trả cọc (D4, D5)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-728 | Lịch giữ chỗ Nhuộm 14:00 lúc 08:00 (`hold_expires_at` 08:10), mã đúng; `Clock` 08:03 | `POST` xác nhận | 200 `status = 'awaiting_deposit'`, `deposit.amountVnd` 100.000; `appointments.status = 'awaiting_deposit'`, `hold_expires_at` vẫn 08:10, đặt chỗ vẫn `hold` hết hạn 08:10; cookie giữ chỗ `Max-Age=0`, cookie phiên khách có; `refund_rules`, X, N đã chốt; một `payments` `pending`; không thư "Đã đặt lịch" (chỉ thư mã); một `appointment.changed` | BR-102.12, BR-102.13, BR-102.16, BR-102.44 | D5 |
| AC-729 | `MockPaymentProvider` | `createPayment` 1.000 lần; mã trùng; hai cơ sở | `providerRef` 5 ký tự trong bảng 31 ký tự (không 0, 1, I, L, O), `transferContent` "SP {mã}", `qrPayload` là chuỗi VietQR chứa số tiền và nội dung, `payeeName` "SAPIO PAY · TOC MAY"; mã trùng thì sinh mã khác; `(provider, provider_ref)` duy nhất toàn bảng; mỗi lịch một dòng `deposit` (hai dòng: lỗi duy nhất); `payments` có RLS ENABLE và FORCE; thiếu `PAYMENT_WEBHOOK_SECRET` ở production: API không khởi động | BR-102.13, BR-102.14 | D4 |
| AC-730 | Lịch `awaiting_deposit` của Quyên; Thư (khách khác cùng cơ sở); cookie của `la-sen` | `GET` #1 bằng phiên Quyên, phiên Thư, không phiên, cookie `la-sen`; id lịch không có khoản cọc | Quyên: 200 `outcome = 'waiting'` kèm `qrPayload`, `amountVnd`, `transferContent`, `holdExpiresAt`; Thư và id không có khoản cọc: 404 `NOT_FOUND` cùng thân với id không có; không phiên và cookie `la-sen`: 401 `UNAUTHENTICATED`; `GET` không ghi gì, `version` không đổi | BR-102.19, BR-102.20 | D7 |
| AC-731 | Lịch `awaiting_deposit` giữ chỗ lúc 08:00 (hết 08:10); khoản `pending` | `Clock` 08:10:01, chạy job dọn; xin #1; giữ chỗ mới cùng giờ trước khi job chạy | Job đưa lịch về `expired`, đặt chỗ `released`, `payments` vẫn `pending`; #1 trả `outcome = 'expired'`; trước khi job chạy #1 đã trả `expired` (tính theo `Clock`); giữ chỗ mới dọn đặt chỗ hết hạn của lịch này (BR-97.6) | BR-102.17 | D5 |
| AC-732 | `PAYMENT_SIMULATOR` tắt; rồi bật; lịch `awaiting_deposit` | `POST` simulate với `repeat` 1, 10, 11, 0, thiếu thân; phiên khác | Tắt: 404 `NOT_FOUND` (route không tồn tại), `GET` #1 không có trường `simulator`; bật: 202, `repeat` việc `payment-webhook` vào hàng đợi, mỗi việc gửi `POST` webhook ký đúng; `repeat` 11 và 0: 400 `OUT_OF_RANGE`; thiếu thân là `repeat = 1`; phiên khác: 404 | BR-102.15 | D7 |
| AC-733 | Lịch Cắt không cọc, mã đúng | `POST` xác nhận | Như trước tính năng: `confirmed`, đặt chỗ `active`, thư "Đã đặt lịch" một lần, không `payments`, thân #9 có `deposit: null`; `refund_rules` vẫn chốt lên lịch | BR-102.12, BR-102.16, BR-102.32 | D5 |
| AC-734 | Lịch `awaiting_deposit` chưa trả, `deposit_vnd` 100.000 | Khách hủy bằng #8 | 200 `cancelled`; đặt chỗ `released`; `payments` vẫn `pending`; không `refunds`, không dòng `deposit.refunded`; thư "Bạn đã hủy lịch" không nêu tiền hoàn | BR-102.18, BR-102.35 | D9 |

### Webhook, E3 (D6)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-735 | Khoản `pending` của Quyên (mã `7K2Q9`, 100.000 ₫) | `POST` webhook: không header chữ ký; chữ ký sai; chữ ký đúng của thân khác; thân đúng đổi một ký tự sau khi ký; `provider` lạ; thân sai schema; `providerRef` không có | 401 `WEBHOOK_SIGNATURE_INVALID` cho bốn ca đầu, không đọc DB (bộ đếm truy vấn bằng 0), không ghi gì; `provider` lạ 404 `NOT_FOUND`; thân sai schema: 400 `VALIDATION_FAILED`; `providerRef` không có: 404 `PAYMENT_NOT_FOUND`; chữ ký so bằng `timingSafeEqual` (test quét mã) | BR-102.21, BR-102.22 | D6 |
| AC-736 | Khoản `pending`, `Clock` 08:05 (còn hạn tới 08:10) | `POST` webhook đúng | 200 `{ "result": "confirmed" }`; `payments` `succeeded`, `paid_at` 08:05; lịch `confirmed`, `hold_expires_at` vẫn 08:10, đặt chỗ `active` `expires_at` rỗng; `version` tăng đúng 1; một `appointment.changed`; một `payment.succeeded` với `amountVnd` 100.000; một thư "Đã đặt lịch" tới email của hồ sơ có "Đã cọc 100.000 ₫", "Còn trả ở tiệm 400.000 ₫" và tệp `.ics`; socket của chi nhánh nhận một sự kiện; `GET` #1 trả `confirmed` | BR-102.27, BR-102.16, BR-102.42, BR-102.44 | D6 |
| AC-737 | Như AC-736 | Cùng một webhook 10 lần **tuần tự** | Lần đầu `confirmed`, chín lần sau 200 `duplicate`; đúng 1 `payments` `succeeded`; `version` tăng đúng 1; 1 dòng outbox `payment.succeeded`; 1 thư; 1 `appointment.changed` | BR-102.25 (E3) | D6 |
| AC-738 | Như AC-736 | Cùng một webhook 10 lần **song song** (Postgres thật, 10 kết nối) | Một `confirmed`, chín `duplicate`; cùng các số đếm như AC-737; không 500, không khóa chết, không hai đặt chỗ `active` | BR-102.24, BR-102.25 (E3) | D6 |
| AC-739 | Script thực nghiệm E3 (`pnpm --filter @datn/api e3`, [Thực nghiệm E3](#thực-nghiệm-e3)) | Chạy 10 lần tuần tự và 10 lần song song, mỗi chế độ trên một lịch mới; đọc `experiments/e3/result.json` | Script in và ghi: số `payments` `succeeded`, độ tăng `version`, số dòng outbox `payment.succeeded`, số thư, cho từng chế độ; cả hai chế độ ra 1, 1, 1, 1; kết quả không có số đo thời gian | BR-102.25 (E3) | D7 |
| AC-740 | Khoản `pending` 100.000 ₫ | Webhook `amountVnd` 99.000 và 101.000 | 409 `PAYMENT_AMOUNT_MISMATCH`; không ghi gì; `payments` vẫn `pending`; lịch không đổi | BR-102.26 | D6 |
| AC-741 | Khoản `pending`; `toc-may` ở các tình trạng: gói hết hạn, dùng thử, bị khóa; test quét mã | Webhook đúng ở từng tình trạng; đọc mã của module thanh toán | Cả ba: ghi nhận như bình thường (BR-102.27 hay BR-102.28), không 402, không 403; mọi truy vấn của webhook qua `withPaymentRef` hoặc `withTenant`, không có đường tắt bỏ qua RLS; chỉ `tenant_id`, `appointment_id` đọc được qua `withPaymentRef` | BR-102.23, BR-102.30 | D6 |
| AC-742 | Khoản `pending`; lịch Nhuộm; ba tác vụ cùng lúc: webhook với job dọn giữ chỗ (`Clock` 08:10:00 đúng hạn), webhook với khách hủy lịch (#8), webhook với webhook | Ép thứ tự bằng điểm dừng trong test, mỗi ca hai thứ tự | Mỗi lịch có đúng một kết cục: `confirmed`, `confirmed_late` hay `refunded`; khách hủy trước thì webhook hoàn đủ như BR-102.29, lịch ở lại `cancelled`; webhook trước thì hủy hoàn theo BR-102.34; không 500, không khóa chéo (`40P01`), không hai khoản hoàn, không hai đặt chỗ `active` trùng | BR-102.24, BR-102.46 | D6, D8 |

### Tiền về muộn (D7)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-743 | Lịch giữ chỗ 08:00 (hết 08:10), `Clock` 08:11, job dọn đã chạy: lịch `expired`, đặt chỗ `released`, Mai còn trống 14:00 | Webhook đúng | 200 `confirmed_late`; lịch `confirmed`, đặt chỗ cũ `active`, `hold_expires_at` vẫn 08:10; `version` + 1; một `payment.succeeded`; một thư "Đã đặt lịch"; không `refunds`; #1 trả `outcome = 'confirmed_late'`; lịch hiện lại trên lịch lễ tân. Khi lịch đã dời giờ trước lúc hết hạn (sang giờ không chồng, hay chồng một phần với giờ cũ; job đã chạy hay chưa): vẫn `confirmed_late` và không hoàn, chỉ đặt chỗ của giờ mới thành `active`, đặt chỗ của giờ cũ vẫn `released` và khách khác đặt được giờ cũ | BR-99.31, BR-102.28 | D8 |
| AC-744 | Như AC-743 nhưng job dọn chưa chạy (lịch còn `awaiting_deposit`, `hold_expires_at` 08:10, `Clock` 08:11) | Webhook đúng | Như AC-743: tính muộn theo `Clock`, `confirmed_late`; không phụ thuộc job. Khi chỗ cũ của Mai chỉ còn vướng một giữ chỗ quá hạn của khách khác mà job chưa dọn: giữ chỗ đó được dọn trước (`expired`, đặt chỗ `released`, một `appointment.changed`) và vẫn `confirmed_late` | BR-97.6, BR-102.17, BR-102.28 | D8 |
| AC-745 | Quyên hủy lịch `awaiting_deposit` (`cancelled_by = 'customer'`), đặt chỗ `released`, Mai còn trống; rồi tiền về | Webhook đúng | 200 `refunded`; lịch vẫn `cancelled` (`cancelled_by`, `cancelled_at`, `cancel_reason` giữ nguyên), đặt chỗ vẫn `released`, `version` giữ nguyên, không `appointment.changed`; `payments` `succeeded`; một `refunds` `approved` 100.000 ₫ (`trigger = 'late_payment'`) rồi `done`; một dòng `deposit.refunded` người là "Hệ thống"; một thư "Hoàn cọc" kèm giờ gợi ý và link đặt lại; `GET` #1 `refunded` kèm `refund` và `suggestions`; lịch `cancelled` do cơ sở hủy mà có khoản `pending` cũng ra `refunded` | BR-102.29, BR-102.38 | D8 |
| AC-746 | Lịch `expired`; khách khác đã đặt Mai 14:00 (đặt chỗ `active` trùng); `Clock` 08:11 | Webhook đúng | 200 `refunded`; lịch vẫn `expired`, đặt chỗ vẫn `released`, `version` giữ nguyên; `payments` `succeeded`; một `refunds` `approved` 100.000 ₫ (`trigger = 'late_payment'`) rồi `done` sau job `refund-pay`; `provider.refund` gọi một lần với khóa idempotency là id khoản hoàn; một `refund.done`; một dòng `deposit.refunded` có người là "Hệ thống"; không `appointment.changed` | BR-102.29, BR-102.36 đến BR-102.38, BR-102.43 | D8 |
| AC-747 | Như AC-746; `Clock` 08:11 | Đọc thư; `GET` #1 | Một thư "Hoàn cọc" tới email của hồ sơ: "Đã hoàn 100.000 ₫", mã hoàn `RF-7K2Q9`, "1 đến 3 ngày làm việc", ba giờ gần nhất còn trống cho Nhuộm (cùng danh sách `suggestions` của một 409 `SLOT_TAKEN` hay `SLOT_UNAVAILABLE` cùng giờ), link đặt lại với đúng chi nhánh và biến thể; #1 trả `outcome = 'refunded'`, `refund { amountVnd, code }`, `suggestions` tối đa 3; xử lý lại không gửi hai lần | BR-102.19, BR-102.39 | D8 |
| AC-748 | Như AC-746; cùng webhook 10 lần tuần tự và 10 lần song song | Gửi | Đúng một `refunds`, một `refund.done`, một thư "Hoàn cọc", một `deposit.refunded`; còn lại `duplicate` | BR-102.25, BR-102.36 | D8 |
| AC-749 | Lịch ở trạng thái `completed`, `no_show`, `checked_in` có khoản `pending` (dữ liệu dựng thẳng) | Webhook đúng | Xử lý như hết chỗ: lịch giữ nguyên, hoàn đủ, `refunded` | BR-102.29 | D8 |

### Hoàn cọc khi hủy (D3, D8)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-750 | Lịch 12/11 14:00 cọc đã trả 100.000 ₫, `refund_rules` mặc định; `Clock` 08/11 14:00 (4 ngày); 12/11 03:00 (11 giờ); 12/11 10:00 (đúng 4 giờ); 12/11 10:01; 11/11 14:00 (đúng 24 giờ) | Khách hủy (#8) ở từng mốc | 4 ngày: 100%; 11 giờ: 50% (50.000 ₫); đúng 4 giờ: 50%; 10:01: 0% (không `refunds`); đúng 24 giờ: 100%; hạn X vẫn áp như cũ; ca dưới 4 giờ đặt X bằng 0 để hủy được | BR-102.33 | D9 |
| AC-751 | Cọc đã trả 100.000 ₫; `refund_rules` có 33% ở bậc giữa; `refund_rules` có 0% ở bậc giữa | Hủy khi còn 10 giờ | Hoàn 33.000 ₫ (100.000 × 33 / 100); bậc giữa 0%: số hoàn 0, không `refunds`, không nhật ký | BR-102.33 | D9 |
| AC-752 | Lịch có cọc đã trả; khách tự hủy; hủy bởi lễ tân (#12); duyệt nghỉ phép có lịch cách `cancel`; không đến bằng tay và bằng job | Mỗi đường | Khách: theo mức đã chốt, người trong nhật ký là "Hệ thống"; lễ tân: 100% (100.000 ₫), người là lễ tân; nghỉ phép: 100%, người là người duyệt; không đến: không `refunds`, không nhật ký, `deposit_vnd` và `payments` giữ nguyên | BR-102.34 | D9 |
| AC-753 | Khách tự hủy lịch có cọc đã trả; bộ gửi thư lỗi một lần | `POST` hủy; chạy outbox và `refund-pay` | Trong transaction hủy: `cancelled`, `refunds` `approved` (`trigger = 'customer_cancel'`), một `deposit.refunded` (`amountVnd`, `percent`, `trigger`), outbox `refund.approved`; sau commit job gọi `provider.refund` một lần, `refunds` `done`, `provider_ref` "RF-…", một `refund.done`; thư "Bạn đã hủy lịch" nêu "hoàn {tiền}" và thư "Hoàn cọc" một lần; lỗi gửi thì thử lại, không gửi hai lần | BR-102.36, BR-102.37, BR-102.39, BR-102.43 | D9 |
| AC-754 | `provider.refund` lỗi 4 lần rồi thành công; lỗi cả 5 lần; job chạy hai lần cùng lúc cho một khoản | Chạy `refund-pay` | Lần 5 thành công: `done`, một lần hoàn thật; lỗi cả 5 lần: `refunds` ở `approved`, log lỗi, không `done`, không thư; chạy trùng: khóa dòng `refunds` rồi kiểm `status`, `provider.refund` được gọi một lần với cùng khóa idempotency | BR-102.37 | D9 |
| AC-755 | Lịch xác nhận lúc `refund_rules` bậc giữa 50%; chủ cơ sở sửa thành 20% rồi lịch khác xác nhận | Đọc cột; hủy cả hai lịch ở cùng mốc | Lịch trước giữ 50%, lịch sau 20%; lịch `held` và `expired` chưa từng xác nhận rỗng; lịch có từ trước migration nhận bản của cơ sở lúc chạy migration | BR-102.32 | D3, D9 |
| AC-756 | Lịch có cọc đã trả 100.000 ₫ ở 12/11 14:00, đổi sang 15/11 14:00; rồi hủy khi còn 10 giờ tới giờ mới | Đổi giờ (#7); hủy | Đổi giờ: `deposit_vnd`, `payments`, `refund_rules` không đổi; hủy tính theo `starts_at` mới (50%) | BR-102.41 | D9 |
| AC-757 | Lịch có cọc đã trả; `GET` chi tiết (#5); lịch `awaiting_deposit` chưa trả; lịch không cọc | Đọc chi tiết, hủy | Có cọc đã trả: `depositVnd` 100.000, `depositPaidVnd` 100.000, `cancelPreview { depositPaidVnd, refundPercent, refundVnd }` theo `refund_rules` đã chốt; chưa trả: `depositPaidVnd = 0`, `cancelPreview = null`; sau hủy, `appointment.cancelled` có `depositPaidVnd`, `refundPercent`, `refundVnd`; lịch có cọc chưa trả không có dòng "đã cọc" ở danh sách (#4) | BR-102.35, BR-102.40 | D9 |
| AC-758 | `payments` và `refunds` ở hai cơ sở; test quét mã | Chạy bộ ca cô lập (AC-417) và kiểm điều kiện (AC-427) | Webhook trong `EXEMPT` kèm lý do; #1 và simulate trong `ROUTES`; `payments`, `refunds` trong `isolation-world.ts` với `MARK_B`; ghi sai cơ sở bị `42501`; mã chuyển khoản của B dùng trong webhook chỉ tra được qua `withPaymentRef`; thêm route thanh toán mà không có ca thì AC-417 đỏ | BR-102.45 | D4, D7 |
| AC-759 | Hai sự kiện outbox; test quét mã | Chạy webhook thành công và hoàn xong; đọc `ledger_*` | `payment.succeeded` và `refund.done` có đúng các trường của BR-102.42, ghi cùng transaction với `succeeded` hay chuyển `done`; bút toán `payment_received`, `refund_approved`, `refund_paid` ghi cùng transaction đó, không từ handler của hai sự kiện (AC-825, AC-826, AC-833); `deposit.refunded` có trong `AUDIT_ACTIONS` kèm nhãn và câu "Chi tiết"; hai mã cũ không còn ở mục "Để sau" của nhật ký | BR-102.42, BR-102.43 | D6, D8 |

### Màn hình (D9, D10, D11)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-760 | MH-15 trên `toc-may.localhost:3000/book/pay?appointment=…`, lịch chờ cọc 100.000 ₫, `PAYMENT_SIMULATOR=true` | Mở trang; chờ; bấm "Chép" từng ô; bấm "Giả lập chuyển khoản" | Đúng chữ ở [Trả tiền cọc](../screens/deposit.md#mh-15-trả-tiền-cọc): QR, số tiền, nội dung chuyển khoản, người nhận; khối đếm ngược đúng theo `holdExpiresAt`; hỏi #1 mỗi 3 giây; bấm giả lập thì sau khi webhook về trang chuyển sang "Đã đặt lịch" mà không tải lại; nút "Giả lập" không có khi simulator tắt | BR-102.15, BR-102.19 | D10 |
| AC-761 | MH-15 ở các `outcome`: `confirmed`, `confirmed_late`, `refunded`, `expired`, `cancelled`; tải lại giữa chừng; mở lại link sau khi hết giữ chỗ | Mở từng trạng thái | Mỗi trạng thái đúng bảng "Trạng thái" của màn: `refunded` có "Đã hoàn", mã hoàn và ba giờ gần nhất (bấm giờ thì tới MH-12 với dịch vụ đã chọn); `confirmed_late` ghi rõ tiền về sau khi hết giữ chỗ nhưng lịch vẫn xác nhận; `expired` và `cancelled`: tiếp tục chờ, trang đổi khi tiền về (`cancelled` rồi tiền về thành `refunded` với câu "đã hủy lịch", không xác nhận lại); tải lại và mở lại link vẫn thấy trang cùng phiên; khác phiên: 404 | BR-102.19, BR-102.20, BR-102.28, BR-102.29 | D10 |
| AC-762 | MH-15 ở 1440×900 và 390×844, sáng và tối | Playwright với axe | Không vi phạm mức nghiêm trọng; một `h1`; kết quả đổi trạng thái đọc qua vùng `role="status"`; nút chép có tên đọc được; QR có `aria-label` nêu số tiền; chữ đạt tương phản 4,5 : 1; bấm "Giả lập" khóa khi đang gửi | BR-102.19 | D10 |
| AC-763 | MH-49 ở `/app/toc-may/settings/policies` | Sửa K, cọc bắt buộc, ba bậc hoàn; lưu; để trống; giá trị sai | Hai nhóm "Không đến" (K, cọc bắt buộc) và "Hoàn cọc khi khách hủy" như [Chính sách](../screens/customer-changes.md#mh-49-chính-sách); ví dụ đổi theo giá trị gõ; lưu gọi #10 và nhật ký `policy.updated` có trường mới; lỗi dưới ô; hộp hỏi khi rời trang còn bản nháp | BR-102.6, BR-102.31 | D11 |
| AC-764 | MH-18 của lịch có cọc đã trả 100.000 ₫, khách hủy được hoàn 50%; lịch chờ cọc; lịch không cọc | Mở chi tiết; bấm "Hủy lịch"; xong | Bảng thông tin có "Đã cọc 100.000 ₫" chỉ khi đã trả; hộp hủy nêu "Đã cọc {tiền}. Hủy lúc này được hoàn {p}% ({tiền}), về tài khoản đã chuyển trong 1 đến 3 ngày làm việc"; lịch chờ cọc: không khối tiền; MH-17 chỉ ghi "đã cọc" khi đã trả; toast sau hủy nêu số tiền hoàn | BR-102.35, BR-102.40 | D11 |
| AC-765 | MH-28 và MH-40 ở các lịch: cọc đã trả; chờ cọc; không cọc | Mở bảng chi tiết, hộp "Hủy lịch" của lễ tân và của MH-40 | "Đã cọc {tiền}" chỉ khi đã trả, "Chờ cọc {tiền}" khi `awaiting_deposit`; hộp hủy ghi "Cơ sở hủy nên hoàn 100% cọc đã trả: {tiền}" khi đã trả, "Lịch này chưa có cọc đã trả." khi chưa; nhật ký có `deposit.refunded` | BR-102.34, BR-102.35 | D12 |
| AC-766 | Cơ sở tạo mới bằng đăng ký, dữ liệu riêng, simulator bật; Mailpit | e2e: đặt Nhuộm có cọc, nhập mã từ Mailpit, bấm "Giả lập chuyển khoản"; một lịch khác để hết giữ chỗ rồi giả lập; một lịch bị người khác đặt trùng rồi giả lập | Lịch 1: MH-15 thành "Đã đặt lịch", Mailpit có thư mã và thư "Đã đặt lịch" có dòng cọc; lịch 2: `confirmed_late`; lịch 3: MH-15 "Đã hoàn", Mailpit có thư "Hoàn cọc" kèm giờ gợi ý; lịch lễ tân đổi theo không cần tải lại; `repeat` 10 vẫn một thư | BR-102.12, BR-102.27 đến BR-102.29, BR-102.39 | D12 |
| AC-767 | Anh Vàng ở e2e có hai lịch `no_show` (dựng thẳng); K 2 | Đặt Cắt (không cọc), nhập mã, xác nhận | MH-15 hiện cọc bắt buộc 100.000 ₫ với dòng "Lần đặt này cần đặt cọc theo chính sách của tiệm."; trước khi mã đúng bước Xác nhận không hiện cọc; trả xong lịch `confirmed` | BR-102.9, BR-102.10, BR-102.11 | D12 |
| AC-768 | MH-15 ở `outcome` `expired` (hết giữ chỗ lúc 08:10, chưa nhận tiền); `Clock` giả | Mở trang lúc 08:20; để chạy tới 08:40; sau 08:40:01; bấm "Kiểm tra lại"; mở lại trang lúc 08:50; webhook đúng về lúc 09:00 rồi bấm "Kiểm tra lại" | Tới 08:40 (30 phút sau `holdExpiresAt`) trang hỏi #1 mỗi 3 giây; sau 08:40:01 ngừng hỏi, dòng phụ "Tiệm sẽ gửi email khi nhận được tiền." và nút "Kiểm tra lại"; mỗi lần bấm đúng một lần hỏi; mở lại lúc 08:50: hỏi một lần lúc mở rồi hiện nút vì vẫn `expired`; webhook vẫn nhận tiền sau 08:40, rồi "Kiểm tra lại" chuyển trang sang `confirmed_late` hay `refunded` | BR-102.19, BR-102.20, BR-102.30 | D10 |

## Liên quan

- Màn hình: [Trả tiền cọc](../screens/deposit.md) (MH-15), [Dịch vụ](../screens/services.md) (MH-45), [Trang đặt lịch](../screens/booking.md) (MH-12), [Khách đăng nhập, lịch của tôi, chính sách](../screens/customer-changes.md) (MH-18, MH-49), [Lịch lễ tân](../screens/front-desk.md) (MH-28), [Danh sách màn hình](../screens/index.md)
- API: [Thanh toán cọc](../api/payments.md), [Dịch vụ #8, #9](../api/services.md), [Đặt lịch #2, #6, #9](../api/booking.md), [Khách tự đổi, hủy và không đến #5, #8, #10](../api/customer-changes.md)
- Bảng: `payments`, `refunds`, `booking_policies`, `appointments` (`deposit_vnd`, `refund_rules`), `services` (`deposit_vnd`) trong [ERD](../architecture/erd.md)
- Quy tắc gốc: BR-10, BR-23, BR-24, BR-29, BR-38 trong [Quy tắc nghiệp vụ](./business-rules.md); quyết định: [D-09](../decisions/d09-mock-payment-provider.md), [T-10](../decisions/t10-payment-provider.md); bài toán BT3, thực nghiệm E3: [Phạm vi](../overview/scope.md)
