---
title: Hoàn tiền
description: Yêu cầu hoàn tiền từ hóa đơn đã thu, duyệt và từ chối, hoàn về đúng phương thức của khoản, trả lại buổi gói, thử lại khoản hoàn bị kẹt, bút toán, nhật ký và sự kiện cho hoa hồng.
---

## Phạm vi

| Có trong tính năng này | Ở tính năng khác |
|---|---|
| Yêu cầu hoàn tiền tạo từ hóa đơn `paid` ở MH-31: một khoản đã trả, một dòng, số tiền, lý do (BR-107.1 đến BR-107.5) | Hoàn gói theo BR-27: quản lý hay chủ cơ sở ghi nhận tại chỗ ở MH-30, không qua yêu cầu và duyệt ([Gói liệu trình](./packages.md), BR-106.28) |
| Duyệt, từ chối, thử lại (MH-34): tiền mặt, thẻ, ví xong ngay; chuyển khoản qua job `refund-pay` (BR-107.6 đến BR-107.13) | Hoàn cọc tự động khi khách hủy, cơ sở hủy, tiền về muộn: [Đặt cọc và hoàn cọc](./deposit.md) (BR-102.36 đến BR-102.38); màn MH-34 chỉ liệt kê chúng |
| Bút toán `invoice_refunded` và đảo buổi gói `package_session_reversed` (BR-107.14, BR-107.15) | Bảng sổ cái, hàm ghi sổ, bất biến E4: [Sổ cái](./ledger.md) |
| Trả lại buổi gói đã dùng qua yêu cầu và duyệt (BR-107.16 đến BR-107.19) | Dùng buổi gói ở hóa đơn, doanh thu mỗi buổi: [Gói liệu trình](./packages.md) |
| Trạng thái "Đã hoàn một phần", "Đã hoàn" của hóa đơn; khối "Các khoản hoàn" ở chi tiết hóa đơn (BR-107.20) | Hóa đơn, thu tiền, khóa hóa đơn: [Hóa đơn và thu tiền](./invoices.md) |
| Nhật ký `refund.*` và sự kiện outbox `refund.manual_approved` (BR-107.21, BR-107.22) | Tính hoa hồng và thu hồi hoa hồng (BR-40 đến BR-42): Hoa hồng |

## Để sau

| Việc | Vì sao để sau | Làm cùng |
|---|---|---|
| Thu hồi hoa hồng khi hoàn tiền hay trả lại buổi (BR-28, BR-42) | `refund.manual_approved` mang đủ dữ liệu (BR-107.22), chưa có người đọc | Hoa hồng (MH-56) |
| Thư báo khách khi được hoàn tiền thủ công | Khách thường còn ở quầy; lễ tân nói trực tiếp (BR-107.13) | Thông báo, giai đoạn 5 |
| Hoàn nhiều dòng hay nhiều khoản trong một yêu cầu | Mỗi yêu cầu một khoản và một dòng; hoàn nhiều thì tạo nhiều yêu cầu (BR-107.2) | |
| Hạn mức hoàn theo vai trò, giới hạn số ngày sau khi thu | Chưa có yêu cầu (BR-107.1) | |
| Xuất CSV danh sách hoàn tiền | Bước này chỉ xem và duyệt | Báo cáo |
| Provider thật chi tiền hoàn | `MockPaymentProvider.refund` không chuyển tiền thật | Khi tích hợp provider thật |

## Hạn chế

| Hạn chế | Hệ quả |
|---|---|
| Hóa đơn chỉ trả bằng cọc, hay tổng sau giảm bằng 0, không có khoản nào để hoàn (BR-107.3) | MH-31 khóa nút "Yêu cầu hoàn tiền"; dòng dùng buổi gói vẫn "Trả lại buổi" được (BR-107.16) |
| Cọc đã trừ vào dịch vụ không chọn được (BR-107.3) | Phần của dòng do cọc trả không hoàn được: dòng 500.000 ₫ trả 100.000 ₫ bằng cọc hoàn tối đa 400.000 ₫ |
| Hoàn về đúng phương thức của khoản, không đổi phương thức (BR-107.2) | Khách muốn tiền mặt thay cho khoản ví thì không có đường này |
| Tiền mặt và thẻ hoàn tại quầy; hệ thống chỉ ghi số tiền (BR-107.9) | Người duyệt bảo lễ tân đưa tiền; thẻ không nối máy quẹt (như BR-103.22) |
| Khoản hoàn chuyển khoản `approved` đã tính là đã hoàn ở trạng thái của hóa đơn (BR-107.20) | Trong lúc chờ nhà cung cấp, hóa đơn đã hiện "Đã hoàn một phần" hay "Đã hoàn" |
| Nhiều lần hoàn một phần của một khoản chuyển khoản có cùng mã hoàn "RF-{mã}" (BR-107.11) | `MockPaymentProvider` suy mã hoàn từ mã chuyển khoản; phân biệt bằng id khoản hoàn |
| Hoàn một phần không đảo từng bút toán của hóa đơn (BR-107.14) | Sổ ghi một giao dịch `invoice_refunded` theo số tiền; `invoice_paid` giữ nguyên |
| Yêu cầu chờ duyệt không có hạn, không tự hủy (BR-107.7) | Người có quyền duyệt hay từ chối khi nào cũng được |
| Hoàn thủ công không gửi thư (BR-107.13) | Lễ tân báo khách |
| Khoản hoàn tự động và thủ công dùng chung bảng `refunds` (BR-107.28) | MH-34 liệt kê cả hai; khoản tự động chỉ xem, trừ "Thử lại" khi bị kẹt |

## Khái niệm

| Tên | Trong code | Nghĩa |
|---|---|---|
| Yêu cầu hoàn tiền | `refunds` (`trigger = 'manual'`, `package_usage_id` rỗng) | Đề nghị trả lại một phần tiền của một khoản đã trả cho một dòng hóa đơn; `requested` rồi `done`, `approved` hay `rejected` (BR-107.2) |
| Trả lại buổi | `refunds` (`trigger = 'manual'`, `package_usage_id` có giá trị) | Đề nghị trả lại một buổi gói đã dùng; số tiền 0 (BR-107.16) |
| Khoản hoàn tự động | `refunds` (`trigger` khác `manual`) | Hoàn cọc khi hủy, hay tiền về muộn; không qua duyệt (BR-102.36) |
| Còn lại của khoản | `remainingVnd` của khoản | `payments.amount_vnd` trừ các yêu cầu `requested`, `approved`, `done` của khoản (BR-107.4) |
| Còn lại của dòng | `remainingVnd` của dòng | `netVnd` của dòng trừ các yêu cầu tiền `requested`, `approved`, `done` của dòng (BR-107.4) |
| Trần | `maxVnd` | Số nhỏ hơn trong hai số còn lại ở trên (BR-107.4) |
| Đã hoàn, có thể hoàn | `refundedVnd`, `refundableVnd` | Tổng yêu cầu tiền `approved` và `done` của hóa đơn; tổng khoản `succeeded` không kể cọc (BR-107.20) |
| Kẹt | `pay_failed_at` | Khoản `approved` mà provider lỗi hết 5 lần; màn hiện "Chưa hoàn được" (BR-107.11, BR-107.12) |
| Bút toán hoàn | `invoice_refunded` | Giao dịch sổ cái của một yêu cầu tiền đã duyệt: nợ `revenue` (BR-107.14) |
| Đảo buổi | `package_session_reversed` | Bút toán đảo nguyên vẹn của `package_session_used` (BR-107.15) |

## Quy tắc

### Yêu cầu (BR-107.1 đến BR-107.7)

| Mã | Quy tắc |
|---|---|
| BR-107.1 | **Tạo yêu cầu.** Chủ cơ sở (mọi chi nhánh đang dùng), quản lý và lễ tân (chi nhánh trong phạm vi, BR-95.5) tạo yêu cầu từ hóa đơn `paid` ở chi tiết hóa đơn (MH-31). Hóa đơn chưa thu hay đang chờ tiền về: 409 `REFUND_INVOICE_NOT_PAID` kèm `invoiceState`. Không giới hạn số ngày sau khi thu. Không cần tính năng nào của gói Sapio, kể cả hoàn về ví, vì đó là tiền của khách (ngoại lệ của BR-87). Kỹ thuật viên: 403 `FORBIDDEN` |
| BR-107.2 | **Một yêu cầu.** Mỗi yêu cầu có: `paymentId`, khoản `succeeded` của một lần thu của hóa đơn (tiền mặt, thẻ, chuyển khoản hay ví); `lineId`, một dòng của hóa đơn; `amountVnd` nguyên từ 1 (`OUT_OF_RANGE`; không nguyên `INVALID_VALUE`); `reason` 1 đến 200 ký tự sau khi cắt khoảng trắng (`REQUIRED`, `TOO_LONG`); `idempotencyKey`. Hoàn nhiều dòng hay nhiều khoản thì tạo nhiều yêu cầu. Tiền hoàn về đúng phương thức của khoản (BR-28). Yêu cầu mới ở `requested`: chưa ghi sổ, chưa đổi tiền |
| BR-107.3 | **Khoản không chọn được.** Khoản cọc (`purpose = 'deposit'`) không chọn được: 409 `REFUND_PAYMENT_NOT_REFUNDABLE` kèm `reason = 'deposit'`; màn ghi "Cọc đã trừ vào dịch vụ đã làm; hoàn qua khoản khác". Khoản chưa ghi sổ hay đã hủy (`pending`, `cancelled`): cùng mã, `reason = 'not_collected'`. Khoản không thuộc hóa đơn, hay thuộc cơ sở khác: 404 `NOT_FOUND` (BR-68.5). Hóa đơn không có khoản nào ngoài cọc (chỉ trả bằng cọc, hay tổng sau giảm 0) không tạo được yêu cầu tiền: `refundableVnd` bằng 0, MH-31 khóa nút |
| BR-107.4 | **Trần.** `amountVnd` không vượt số nhỏ hơn trong hai số: phần còn lại của khoản (`amount_vnd` của khoản trừ các yêu cầu của khoản) và phần còn lại của dòng (`netVnd` của dòng, BR-103.17, trừ các yêu cầu tiền của dòng). "Còn lại" trừ cả yêu cầu `requested`, `approved` và `done`; yêu cầu `rejected` nhả ra. Vượt: 409 `REFUND_EXCEEDS_LIMIT` kèm `maxVnd` (0 khi hết chỗ, kể cả dòng dùng buổi gói có `netVnd` 0: dùng "Trả lại buổi"). Hàm thuần `refundCapOf` ở `packages/shared` |
| BR-107.5 | **Idempotent.** `idempotencyKey` 8 đến 100 ký tự `A-Z a-z 0-9 _ -`, duy nhất theo cơ sở (chỉ mục duy nhất của `refunds`). Gửi lại cùng khóa và cùng nội dung (hóa đơn, khoản, dòng, số tiền, lý do đã cắt khoảng trắng): 200 cùng yêu cầu, không ghi thêm, ở mọi trạng thái của yêu cầu; cùng khóa khác nội dung: 409 `IDEMPOTENCY_KEY_REUSED`, không trả dữ liệu của yêu cầu kia. Xét sau khi khóa (BR-107.23), trước mọi điều kiện khác của nội dung. Hai yêu cầu cùng khóa cùng lúc: một ghi, một nhận 200 hay 409, không bao giờ 500 |
| BR-107.6 | **Ai duyệt.** Duyệt, từ chối và thử lại: quản lý và chủ cơ sở, ở chi nhánh của hóa đơn trong phạm vi của họ. Lễ tân: 403 `FORBIDDEN`. Người tạo được tự duyệt nếu có quyền duyệt; nhật ký ghi cả hai người (BR-107.21) |
| BR-107.7 | **Từ chối.** `note` 1 đến 200 ký tự sau khi cắt khoảng trắng (`REQUIRED`, `TOO_LONG`). Yêu cầu `requested` thành `rejected` (`rejected_by`, `rejected_at`, `reject_note`); phần đã giữ trong trần nhả ra; không ghi sổ, không đổi tiền; nhật ký `refund.rejected`. Yêu cầu `rejected` không mở lại: tạo yêu cầu mới. Yêu cầu không còn `requested`: 409 `REFUND_NOT_PENDING` kèm `refundStatus` |

### Duyệt (BR-107.8 đến BR-107.13)

| Mã | Quy tắc |
|---|---|
| BR-107.8 | **Duyệt là một transaction** qua `withTenant()`: khóa theo thứ tự BR-107.23; kiểm `status = 'requested'` (409 `REFUND_NOT_PENDING` kèm `refundStatus`, không ghi gì); kiểm lại trần dưới khóa (409 `REFUND_EXCEEDS_LIMIT`) và, với trả lại buổi, điều kiện BR-107.17; rồi xử lý theo phương thức của khoản (BR-107.9 đến BR-107.11); ghi bút toán (BR-107.14, BR-107.15), nhật ký `refund.approved` và sự kiện (BR-107.22). `Clock.now()` lấy sau khóa: ngày ghi sổ và ngày tính báo cáo là ngày duyệt (BR-42, BR-45). Hai người duyệt cùng lúc: một bên 200, bên kia 409 `REFUND_NOT_PENDING` kèm trạng thái hiện tại |
| BR-107.9 | **Tiền mặt và thẻ.** Duyệt đặt yêu cầu `done` ngay trong transaction đó (`approved_by`, `approved_at`, `done_at` cùng giờ, không `provider_ref`): tiền trả tại quầy. Bút toán BR-107.14 |
| BR-107.10 | **Ví.** Duyệt đặt `done` ngay; tiền về đúng ví của khách, tiền thật và tiền tặng theo tỉ lệ của khoản, tính theo số cộng dồn để nhiều lần hoàn vẫn cộng đúng bằng khoản gốc. Gọi `A` là `amount_vnd` của khoản ví, `R` là `wallet_real_vnd` của nó, `C` là tổng các yêu cầu đã duyệt (`approved`, `done`) của khoản trước yêu cầu đang duyệt, `x` là số của yêu cầu. **Phần thật = ⌊(C + x) × R / A⌋ − ⌊C × R / A⌋; phần tặng = x − phần thật**, số nguyên, tính bằng số nguyên. Khi hoàn hết `A`, tổng phần thật là `R` và tổng phần tặng là `A − R`. Hai phần lưu ở yêu cầu (`wallet_real_vnd`, `wallet_bonus_vnd`) lúc duyệt; thứ tự tính theo lần duyệt, không theo lần tạo. Ví dụ ở "Hoàn nhiều lần khoản trả bằng ví". Hàm thuần `walletRefundSplit` |
| BR-107.11 | **Chuyển khoản.** Duyệt đặt `approved` (`approved_by`, `approved_at`), ghi bút toán BR-107.14 (`refund_payable`) và outbox `refund.approved`. Job `refund-pay` (BR-102.37) gọi `provider.refund` với mã chuyển khoản của khoản, `amountVnd` của yêu cầu và khóa idempotency là id yêu cầu; xong đặt `done` (`done_at`, `provider_ref` "RF-" cộng mã chuyển khoản), ghi `refund_paid` và outbox `refund.done`. Provider lỗi: thử lại tối đa 5 lần (BR-66); hết lần thì yêu cầu ở lại `approved` và `pay_failed_at` có giá trị: MH-34 hiện "Chưa hoàn được" kèm "Thử lại" |
| BR-107.12 | **Thử lại.** Quản lý và chủ cơ sở bấm "Thử lại" cho khoản `approved` có `pay_failed_at`: một transaction khóa dòng `refunds`, xóa `pay_failed_at`, tăng `retry_count`, ghi nhật ký `refund.retried` và outbox `refund.approved`; job mới tên `{refundId}-r{retry_count}` chạy tối đa 5 lần. Áp cho mọi khoản hoàn `approved` bị kẹt, kể cả hoàn cọc tự động (BR-102.37). Khoản không kẹt: 409 `REFUND_NOT_STUCK` kèm `refundStatus`. Chạy lại không hoàn hai lần: khóa dòng, kiểm `status`, khóa idempotency là id yêu cầu |
| BR-107.13 | **Không thư.** Hoàn tiền thủ công không gửi thư cho khách. Handler `refund.done` của thư "Hoàn cọc" bỏ qua khoản `trigger = 'manual'` và đọc được khoản không có khoản thanh toán (yêu cầu trả lại buổi) mà không lỗi. Lễ tân báo khách; thư để sau |

### Sổ cái (BR-107.14, BR-107.15)

| Mã | Quy tắc |
|---|---|
| BR-107.14 | **Bút toán hoàn** (`invoice_refunded`, khóa `invoice_refunded\|{refund_id}`, nguồn `refund`), cùng transaction với việc duyệt: nợ `revenue` bằng số hoàn; có `cash` (tiền mặt, thẻ), có `customer_wallet_real` và `customer_wallet_bonus` bằng hai phần của BR-107.10 (ví), hay có `refund_payable` (chuyển khoản). Chuyển khoản `done` dùng lại `refund_paid` (nợ `refund_payable`, có `cash`, BR-104.5). Hoàn một phần không phải bút toán đảo nguyên vẹn của `invoice_paid`, nên không có `reverses_entry_id`. `occurred_at` là ngày duyệt: `revenue` giảm vào ngày đó (BR-45). Dòng bằng 0 bỏ đi (BR-104.14) |
| BR-107.15 | **Đảo buổi** (`package_session_reversed`, khóa `package_session_reversed\|{refund_id}`, nguồn `refund`): bút toán đảo nguyên vẹn của giao dịch `package_session_used` của buổi đó; mỗi bút toán của nó có số tiền đối và `reverses_entry_id` trỏ bút toán gốc: nợ `revenue`, có `deferred_revenue` của gói, bằng `revenue_vnd` của buổi. Mỗi bút toán bị đảo tối đa một lần (chỉ mục duy nhất, BR-104.12) |

### Trả lại buổi (BR-107.16 đến BR-107.19)

| Mã | Quy tắc |
|---|---|
| BR-107.16 | **Trả lại buổi.** Dòng dùng buổi gói có thành tiền 0 (BR-106.16) nên không hoàn tiền mà "Trả lại buổi". Tạo, duyệt, từ chối như BR-107.1, BR-107.5 đến BR-107.8, ở cùng bảng `refunds`: `package_usage_id` trỏ dòng `package_usages` của buổi, không có `payment_id`, `amount_vnd = 0`; `check` của bảng phân biệt hai loại (BR-107.26). Gửi `kind = 'session'`, `lineId`, `reason`, `idempotencyKey`. Duyệt đặt `done` ngay, ghi BR-107.15, không cần tính năng `packages_wallet` (BR-106.4) |
| BR-107.17 | **Điều kiện.** Yêu cầu và lúc duyệt (kiểm lại dưới khóa dòng gói) đều phải thỏa: dòng là dòng dùng buổi gói đã thu (`not_a_session_line`); buổi chưa trả (`already_returned`); không có yêu cầu `requested` nào khác của buổi đó (`request_open`); gói chưa hoàn (`package_refunded`). Không thỏa: 409 `REFUND_SESSION_UNAVAILABLE` kèm `reason`, không ghi gì. Gói hết hạn vẫn trả được; `package.expired` của yêu cầu là `true` để màn nhắc gia hạn. Gói đã hết buổi (`used_up`) trả được và dùng lại được |
| BR-107.18 | **Đánh dấu và số thứ tự.** `package_usages` thêm `reversed_at` và `reversed_by_refund_id`; trigger chỉ cho đổi một lần, từ rỗng sang có giá trị cả hai cột cùng lúc, và không đổi gì khác. Buổi đã trả không tính là đã dùng: `sessionsUsed`, `used_up`, `usedSessions` và phần còn lại của hoàn gói chỉ đếm buổi chưa trả. Buổi dùng tiếp lấy **số thứ tự nhỏ nhất chưa có buổi chưa trả**, nên số của buổi đã trả được dùng lại và doanh thu theo số đó (`sessionRevenue`, BR-106.21); tổng doanh thu các buổi chưa trả bằng giá gói khi dùng hết. Chỉ mục duy nhất `(customer_package_id, session_no)` thành chỉ mục một phần `where reversed_at is null` |
| BR-107.19 | **Hệ quả lên gói.** Sau khi duyệt: `sessionsUsed` giảm 1, `sessionsLeft` tăng 1, `deferredVnd` tăng bằng doanh thu của buổi, `state` `used_up` thành `active` (hay `expired` nếu quá hạn); hoàn gói (BR-106.27) tính `đã dùng` và `phần còn lại` trên các buổi chưa trả. Dòng hóa đơn và hóa đơn giữ nguyên: dòng vẫn ghi buổi đã dùng, kèm "Đã trả lại" ở chi tiết |

### Hóa đơn, nhật ký, sự kiện, khóa (BR-107.20 đến BR-107.23)

| Mã | Quy tắc |
|---|---|
| BR-107.20 | **Hóa đơn sau hoàn.** Hóa đơn vẫn `paid` và vẫn khóa (BR-103.30). `state` suy ra lúc đọc có thêm `partially_refunded` ("Đã hoàn một phần") và `refunded` ("Đã hoàn"): `refundedVnd` là tổng yêu cầu tiền `approved` và `done` của hóa đơn, `refundableVnd` là tổng khoản `succeeded` của hóa đơn không kể cọc; `0 < refundedVnd < refundableVnd` là `partially_refunded`, `refundedVnd = refundableVnd > 0` là `refunded`, còn lại giữ `paid`. Trả lại buổi không đổi `state`. Danh sách (`state`, bộ lọc `status`), chi tiết (`refund`, khối "Các khoản hoàn") và lịch sử (BR-103.40) hiện theo. Hàm thuần `invoiceRefundState` |
| BR-107.21 | **Nhật ký (BR-63).** Bốn mã: `refund.requested` (người tạo), `refund.approved` (người duyệt; `data.requestedBy` là người tạo), `refund.rejected` (người từ chối; `data.note`), `refund.retried` (người bấm "Thử lại"). Mỗi thao tác một dòng cùng transaction, không ghi khi bị từ chối; đối tượng là `refund`, nhãn "{số hóa đơn} · {khách}" (trả lại buổi: "{gói} · buổi {n}"). Có nhãn và câu "Chi tiết" ở [Nhật ký thao tác](./audit-log.md). Hoàn tự động giữ `deposit.refunded`, `payment.refunded`, `wallet.topup_refunded`, `package.sale_refunded` |
| BR-107.22 | **Sự kiện outbox** `refund.manual_approved`, ghi cùng transaction với việc duyệt (tiền và buổi): `refundId`, `kind` (`money`, `session`), `invoiceId`, `invoiceNumber`, `branchId`, `appointmentId`, `customerId`, `lineId`, `lineNetVnd`, `staffResourceId` của dòng, `approvedAt`, `requestedBy`, `approvedBy`; kind `money` thêm `paymentId`, `method`, `amountVnd`, `wallet` (`realVnd`, `bonusVnd`); kind `session` thêm `usageId`, `customerPackageId`, `sessionNo`, `revenueVnd`. Dành cho thu hồi hoa hồng (BR-42), chưa có người đọc; sổ không đọc sự kiện này (BR-104.2). Khoản chuyển khoản còn ghi `refund.approved` để xếp job `refund-pay` |
| BR-107.23 | **Khóa và đồng thời.** Thứ tự đang có (BR-103.29, BR-105.14, BR-106.30): dòng lịch, dòng hóa đơn, dòng lần thu, các dòng `payments` theo `id` tăng dần, các dòng `customer_packages`, hai dòng ví theo `id` tăng dần; dòng `refunds` khóa sau cùng. Tạo: lịch, hóa đơn, khoản (trả lại buổi: lịch, hóa đơn, gói). Duyệt: đọc yêu cầu không khóa để biết hóa đơn, khóa chuỗi trên (tiền: khoản, rồi hai dòng ví khi khoản là ví; buổi: dòng gói), rồi khóa yêu cầu và kiểm lại `status`. Từ chối, thử lại, `refund-pay`: chỉ dòng `refunds`. Lấy `Clock.now()` sau khóa. Mỗi ca đồng thời kết thúc với đúng một kết cục, không 500, không khóa chéo (`40P01`): hai người cùng duyệt một yêu cầu; duyệt cùng lúc từ chối; hai yêu cầu cùng giành phần còn lại của một khoản; duyệt trả lại buổi cùng lúc hoàn gói; duyệt trả lại buổi cùng lúc hóa đơn khác dùng buổi cuối; hai lần thử lại cùng lúc. `40P01` trả 409 `DESK_RETRY` |

### Đọc, quyền, bảng, cô lập (BR-107.24 đến BR-107.28)

| Mã | Quy tắc |
|---|---|
| BR-107.24 | **Danh sách (MH-34).** Hai góc nhìn của một chi nhánh: `pending` (yêu cầu `requested`, mọi ngày) và `recent` (30 ngày gần đây theo `created_at`, mọi trạng thái), mới nhất trước, 50 dòng một trang, con trỏ `(createdAt, id)`. Gồm khoản hoàn tự động (hoàn cọc, tiền về muộn của hóa đơn, lần nạp ví, lần bán gói), chỉ xem. `pendingCount` là số yêu cầu `requested` của chi nhánh, hiện ở thanh bên. Chi tiết một khoản hoàn và khối "Các khoản hoàn" của hóa đơn đọc ở endpoint riêng; đọc không ghi gì |
| BR-107.25 | **Quyền và phạm vi.** Đọc và tạo: chủ cơ sở, quản lý, lễ tân; duyệt, từ chối, thử lại: chủ cơ sở, quản lý (BR-107.6). Kỹ thuật viên 403 `FORBIDDEN` ở mọi endpoint. Chi nhánh của khoản hoàn là chi nhánh của hóa đơn (của lịch với hoàn cọc, của lần nạp hay lần bán gói với hoàn muộn); quản lý và lễ tân chỉ thấy chi nhánh trong phạm vi, ngoài phạm vi 404. Thành viên đã gỡ 404; gói Sapio hết hạn 402 `SUBSCRIPTION_EXPIRED`; cơ sở bị khóa 403 `TENANT_LOCKED` (BR-82, BR-75) |
| BR-107.26 | **Bảng `refunds`.** `payment_id` cho phép rỗng; thêm `invoice_id`, `invoice_line_id`, `package_usage_id`, `wallet_real_vnd`, `wallet_bonus_vnd`, `rejected_by`, `rejected_at`, `reject_note`, `pay_failed_at`, `retry_count`. `check` phân biệt hai loại của yêu cầu thủ công: tiền có `payment_id`, `invoice_id`, `invoice_line_id` và `amount_vnd > 0`, không có `package_usage_id`; buổi có `package_usage_id`, `invoice_id`, `invoice_line_id` và `amount_vnd = 0`, không có `payment_id`; khoản tự động giữ `payment_id` và `amount_vnd > 0`. `(status = 'rejected') = (rejected_at is not null)`; `reject_note` 1 đến 200 ký tự khi từ chối; `wallet_real_vnd + wallet_bonus_vnd = amount_vnd` khi có hai phần. Chỉ mục duy nhất một phần cho yêu cầu mở của một buổi (`requested`, `done` của `package_usage_id`). `refunds_one_auto_per_payment` giữ nguyên. `app_user` không có `DELETE` |
| BR-107.27 | **Cô lập.** Cột mới nằm trong `refunds` đã có RLS ENABLE và FORCE; khóa ngoại kèm `tenant_id` sang `invoices`, `invoice_lines`, `package_usages`; `isolation-world.ts` có yêu cầu của hai cơ sở; mọi route của nhóm nằm trong bảng ca cô lập (BR-68.11); id của cơ sở khác nhận 404 như id không có |
| BR-107.28 | **Phân loại khoản hoàn.** Khoản hoàn tự động (`trigger` khác `manual`) và thủ công (`manual`) chung bảng. Mọi chỗ đọc khoản hoàn của một khoản cọc chỉ tính khoản của khoản cọc, nên khoản thủ công (chỉ của khoản hóa đơn) không lọt vào: cọc đã trả (BR-103.14), trạng thái cọc (BR-102.19), thư "Hoàn cọc" (BR-102.39). Chỗ đọc `refunds` nối `payments` phải chịu được khoản không có `payment_id`. Khoản tự động không đi qua duyệt: duyệt khoản không ở `requested` là 409 `REFUND_NOT_PENDING` |

## Hoàn nhiều lần khoản trả bằng ví

HĐ-0187 của chị Lê Thu Hà: tạm tính 620.000 ₫ (Nhuộm tóc · Tóc ngắn 500.000 ₫, Dầu xả giữ màu 120.000 ₫), cọc 100.000 ₫, còn phải thu 520.000 ₫ gồm tiền mặt 320.000 ₫ và ví 200.000 ₫ (150.000 ₫ thật, 50.000 ₫ tặng). `A` = 200.000, `R` = 150.000, tỉ lệ thật ba phần, tặng một phần. Ba yêu cầu hoàn khoản ví, duyệt theo thứ tự:

| Lần duyệt | `x` | `C` trước đó | ⌊(C + x) × R / A⌋ | ⌊C × R / A⌋ | Phần thật | Phần tặng |
|---|---|---|---|---|---|---|
| 1 (Nhuộm) | 99.999 | 0 | ⌊74.999,25⌋ = 74.999 | 0 | 74.999 | 25.000 |
| 2 (Nhuộm) | 50.001 | 99.999 | ⌊112.500⌋ = 112.500 | 74.999 | 37.501 | 12.500 |
| 3 (Nhuộm) | 50.000 | 150.000 | ⌊150.000⌋ = 150.000 | 112.500 | 37.500 | 12.500 |

Tổng phần thật 74.999 + 37.501 + 37.500 = 150.000 ₫ và tổng phần tặng 25.000 + 12.500 + 12.500 = 50.000 ₫: đúng khoản gốc. Ví chị Hà sau ba lần: 150.000 ₫ thật và 100.000 ₫ tặng.

Trần của ba lần ví (BR-107.4): khoản ví còn 200.000 ₫, 100.001 ₫, 50.000 ₫; dòng Nhuộm còn 500.000 ₫, 400.001 ₫, 350.000 ₫. Hai yêu cầu tiền mặt còn lại: 120.000 ₫ cho dòng Dầu xả (khoản tiền mặt còn 320.000 ₫, dòng còn 120.000 ₫) và 200.000 ₫ cho dòng Nhuộm (khoản còn 200.000 ₫ sau lần trước, dòng còn 350.000 ₫ sau ba lần ví). Cả năm yêu cầu duyệt xong thì hóa đơn hoàn hết 520.000 ₫ và thành "Đã hoàn"; dòng Nhuộm còn 100.000 ₫ là phần cọc, không hoàn được.

## Ví dụ chạy tay

Năm yêu cầu của HĐ-0187 ở trên, Hùng duyệt ngày 09/11/2026, ghi bút toán `invoice_refunded` (nợ +, có −). Số dư bắt đầu là số sau T4 của [Sổ cái](./ledger.md#ví-dụ-chạy-tay): `cash` 1.420.000, ví thật 0, ví tặng 50.000, `customer_deposit` 0, `revenue` 1.470.000.

| # | Yêu cầu | Bút toán | Số dư tự nhiên sau | `state` của hóa đơn |
|---|---|---|---|---|
| H1 | Tiền mặt 120.000 ₫, dòng Dầu xả | `revenue` +120.000; `cash` −120.000 | `cash` 1.300.000; `revenue` 1.350.000 | `partially_refunded` |
| H2 | Ví 99.999 ₫, dòng Nhuộm | `revenue` +99.999; `customer_wallet_real` −74.999; `customer_wallet_bonus` −25.000 | ví thật 74.999; ví tặng 75.000; `revenue` 1.250.001 | `partially_refunded` |
| H3 | Ví 50.001 ₫, dòng Nhuộm | `revenue` +50.001; `customer_wallet_real` −37.501; `customer_wallet_bonus` −12.500 | ví thật 112.500; ví tặng 87.500; `revenue` 1.200.000 | `partially_refunded` |
| H4 | Ví 50.000 ₫, dòng Nhuộm | `revenue` +50.000; `customer_wallet_real` −37.500; `customer_wallet_bonus` −12.500 | ví thật 150.000; ví tặng 100.000; `revenue` 1.150.000 | `partially_refunded` (refundedVnd 320.000 trên 520.000) |
| H5 | Tiền mặt 200.000 ₫, dòng Nhuộm | `revenue` +200.000; `cash` −200.000 | `cash` 1.100.000; `revenue` 950.000 | `refunded` |

Sau H5: `cash` 1.100.000 (bằng tiền nạp 1.000.000 cộng cọc 100.000), ví thật 150.000 và ví tặng 100.000 (như trước khi trả HĐ-0187), `customer_deposit` 0, `revenue` 950.000 (850.000 của HĐ-0121 cộng 100.000 phần cọc của dòng Nhuộm). Tổng theo tài khoản: `cash` +1.100.000, `promotion` +100.000, ví thật −1.000.000 + 850.000 + 150.000 − 150.000 = −150.000, ví tặng −100.000 + 50.000 − 50.000 = −100.000, `customer_deposit` 0, `revenue` −950.000; cộng lại 1.100.000 + 100.000 − 150.000 − 100.000 + 0 − 950.000 = 0.

Chuyển khoản: HĐ-0192 của anh Khánh, Cắt tóc 300.000 ₫ trả chuyển khoản (mã `8PM3X`). Hoàn 100.000 ₫:

| # | Bước | Bút toán | Số dư tự nhiên sau |
|---|---|---|---|
| K1 | Duyệt: `approved` | `revenue` +100.000; `refund_payable` −100.000 | `refund_payable` 100.000; `revenue` giảm 100.000 |
| K2 | Job `refund-pay`: `done`, mã hoàn "RF-8PM3X" | `refund_payable` +100.000; `cash` −100.000 | `refund_payable` 0; `cash` giảm 100.000 |

Trả lại buổi: chị Hà dùng buổi 2 của "Gói 10 lần gội sấy" ở hóa đơn HĐ-0191 (chuỗi P3 của [Sổ cái](./ledger.md#ví-dụ-chạy-tay)); sau P3 `deferred_revenue` của gói 560.000 ₫ và `revenue` 260.000 ₫. Trả lại buổi 2, duyệt:

| # | Bút toán (đảo nguyên vẹn của `package_session_used` buổi 2) | Số dư tự nhiên sau |
|---|---|---|
| P5 | `deferred_revenue` của gói −70.000; `revenue` +70.000 | `deferred_revenue` 630.000; `revenue` 190.000; gói đã dùng 1 buổi, còn 9 |

Hoàn gói ngay sau P5 với phí hủy 50.000 ₫ và giá lẻ 80.000 ₫: đã dùng 1, số hoàn 700.000 − 1 × 80.000 − 50.000 = 570.000 ₫, phần còn lại 630.000 ₫, giữ 60.000 ₫. Buổi dùng tiếp của gói lấy số thứ tự 2 (buổi 1 còn, buổi 2 đã trả), doanh thu 70.000 ₫. Gói 3 lần giá 1.000.000 ₫ đã dùng buổi 1, 2, 3 (333.333, 333.333, 333.334); trả lại buổi 2 rồi dùng lại thì buổi mới mang số 2 và doanh thu 333.333 ₫; trả lại buổi 3 rồi dùng lại thì buổi mới mang số 3 và nhận phần lẻ 333.334 ₫; tổng các buổi chưa trả luôn là 1.000.000 ₫.

## Luồng

Vòng đời một yêu cầu:

```mermaid
flowchart TD
  C[Tạo yêu cầu ở MH-31] --> R[requested]
  R -->|từ chối, có ghi chú| X[rejected: nhả trần]
  R -->|duyệt, tiền mặt hay thẻ| D[done ngay, ghi invoice_refunded]
  R -->|duyệt, ví| D
  R -->|duyệt, trả lại buổi| D
  R -->|duyệt, chuyển khoản| A[approved, ghi invoice_refunded vào refund_payable]
  A -->|job refund-pay thành công| D2[done, ghi refund_paid]
  A -->|lỗi 5 lần| S[Chưa hoàn được]
  S -->|Thử lại| A
```

Duyệt một yêu cầu tiền:

```mermaid
sequenceDiagram
  participant M as Quản lý (MH-34)
  participant A as API
  participant DB as PostgreSQL
  participant O as Outbox
  M->>A: POST refunds/{id}/approve
  A->>DB: BEGIN, khóa lịch, hóa đơn, khoản, ví (nếu có), rồi dòng refunds
  A->>DB: kiểm requested, kiểm lại trần
  A->>DB: done (tiền mặt, thẻ, ví) hay approved (chuyển khoản)
  A->>DB: bút toán invoice_refunded, nhật ký refund.approved, COMMIT
  A->>O: refund.manual_approved (và refund.approved khi chuyển khoản)
  A-->>M: 200 refund
  O-->>O: refund-pay gọi provider.refund, đặt done, ghi refund_paid
```

## Tiêu chí chấp nhận

Mỗi dòng là ít nhất một test; tên test bắt đầu bằng mã quy tắc (`it('BR-107.4: ...')`). Cột "Bước" là bước làm ra dòng đó ([kế hoạch](../../../sessions/plans/refunds.md)). Số thứ tự tiếp từ AC-917. Đồng hồ giả dùng `Clock`.

**Dữ liệu:** `toc-may` (gói Chuyên nghiệp, có `packages_wallet`) và `la-sen` như ở [Nhân sự](./staff.md#tiêu-chí-chấp-nhận); `Clock` là Thứ Hai 09/11/2026 09:00 giờ Việt Nam; chi nhánh Quận 3. Người dùng: Chính (chủ cơ sở), Hùng (quản lý Quận 3), Thu (lễ tân Quận 3), Vân (lễ tân Quận 7), Tâm (kỹ thuật viên). HĐ-0187 của chị Lê Thu Hà thu ngày 07/11 như ở [Hóa đơn và thu tiền](./invoices.md#tiêu-chí-chấp-nhận): tạm tính 620.000 ₫, cọc 100.000 ₫ đã trừ, tiền mặt 320.000 ₫ và ví 200.000 ₫ (150.000 ₫ thật, 50.000 ₫ tặng); ví chị Hà sau đó 0 ₫ thật và 50.000 ₫ tặng. HĐ-0192 của anh Khánh: Cắt tóc 300.000 ₫ trả chuyển khoản, mã `8PM3X`. HĐ-0191 của chị Hà: một dòng Gội sấy dùng buổi 2 của "Gói 10 lần gội sấy" (doanh thu buổi 70.000 ₫, tổng 0 ₫). `idempotencyKey` hợp lệ khi không nói khác. Cơ sở `cb` có gói Cơ bản, không có `packages_wallet`.

### Hàm thuần và bảng (R1)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-917 | Hàm thuần `refundCapOf`, `walletRefundSplit`, `invoiceRefundState` ở `packages/shared`; ví dụ HĐ-0187 | `refundCapOf` với (khoản 320.000, đã giữ 0, dòng 120.000, đã giữ 0), (khoản 200.000, giữ 99.999, dòng 500.000, giữ 99.999), khoản hết, dòng `netVnd` 0; `walletRefundSplit` với (A 200.000, R 150.000) và chuỗi 99.999, 50.001, 50.000, cũng chuỗi 1, 199.999, cũng một lần 200.000; `invoiceRefundState` với (0, 520.000), (320.000, 520.000), (520.000, 520.000), (0, 0); test thuộc tính (fast-check) | Trần 120.000; 100.001; 0; 0. Tách ví: 74.999 thật và 25.000 tặng, rồi 37.501 và 12.500, rồi 37.500 và 12.500; chuỗi 1, 199.999: phần thật 0 rồi 150.000 (⌊0,75⌋ = 0; cộng dồn 150.000), tổng thật 150.000 và tặng 50.000; một lần: 150.000 thật và 50.000 tặng. `invoiceRefundState`: `paid`, `partially_refunded`, `refunded`, `paid`. Với mọi đầu vào hợp lệ: phần thật cộng phần tặng bằng `x`, cả hai không âm, tổng mọi phần thật khi hoàn hết bằng `R` và tổng phần tặng bằng `A − R` bất kể cách chia `x`, phần thật không vượt `R`, mọi số nguyên không số thực; hàm không đọc `Clock`, không import Nest hay Drizzle | BR-107.4, BR-107.10, BR-107.20 | R1 |
| AC-918 | Bảng `refunds` sau migration; hai cơ sở; `app_user` và `datn_owner` | Kiểm cột, ràng buộc; chèn thẳng: yêu cầu tiền không có `payment_id`; yêu cầu tiền với `amount_vnd` 0; yêu cầu buổi có `payment_id`; yêu cầu buổi với `amount_vnd` 5; khoản tự động không có `payment_id`; `rejected` không có `rejected_at`; `reject_note` 0 và 201 ký tự khi từ chối; hai phần ví không cộng bằng số tiền; hai yêu cầu `requested` cho cùng một buổi; một yêu cầu `rejected` rồi một `requested` cho cùng buổi; ghi dòng của cơ sở B từ phiên A; `DELETE` bằng `app_user` | Mỗi lỗi bị `check` hay chỉ mục chặn (`23514`, `23505`); yêu cầu buổi thứ hai khi đã có `requested` hay `done`: `23505`, sau `rejected`: được; ghi sang cơ sở B: `42501`; `DELETE` bằng `app_user`: `42501`; khoản tự động đã có (`refunds_one_auto_per_payment`) và khóa idempotency cũ (`refund\|{payment_id}\|{trigger}`) giữ nguyên; khóa ngoại kèm `tenant_id` sang `invoices`, `invoice_lines`, `package_usages`; RLS ENABLE và FORCE | BR-107.26 | R1 |

### Yêu cầu (R1)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-919 | HĐ-0187 `paid`; Thu (lễ tân Quận 3) | `POST` yêu cầu: tiền mặt 120.000 ₫ cho dòng Dầu xả, lý do "Khách trả lại chai chưa mở"; rồi `GET` chi tiết hóa đơn | 201; yêu cầu `requested`, `kind` `money`, `method` `cash`, `amountVnd` 120.000, `requestedBy` Thu; không dòng sổ, `cash` và `revenue` không đổi, không sự kiện outbox, hóa đơn vẫn `paid`, `version` không đổi; đúng một nhật ký `refund.requested` người là Thu; chi tiết hóa đơn có yêu cầu trong `refund` (`pendingCount` 1, `refundedVnd` 0) | BR-107.1, BR-107.2 | R1 |
| AC-920 | HĐ-0187; khoản tiền mặt 320.000 ₫, khoản ví 200.000 ₫, dòng Dầu xả 120.000 ₫, dòng Nhuộm 500.000 ₫ | `POST` số tiền 0, 1, 1,5, thiếu; lý do rỗng, toàn dấu cách, 200 và 201 ký tự; tiền mặt 120.001 ₫ cho Dầu xả; tiền mặt 320.001 ₫ cho Nhuộm; ví 200.000 ₫ cho Nhuộm; tiền mặt 200.000 ₫ cho Nhuộm rồi ví 300.000 ₫ cho Nhuộm; tiền mặt 120.000 ₫ hai lần cho Dầu xả; yêu cầu `requested` rồi bị từ chối rồi tạo lại đủ số | 0: `OUT_OF_RANGE`, 1,5: `INVALID_VALUE`, thiếu: `REQUIRED`; lý do rỗng và dấu cách: `REQUIRED`, 201 ký tự: `TOO_LONG`, 200 nhận; 120.001 ₫: 409 `REFUND_EXCEEDS_LIMIT` kèm `maxVnd` 120.000; 320.001 ₫: `maxVnd` 320.000; ví 200.000 ₫ cho Nhuộm được; ví 300.000 ₫: `maxVnd` 200.000; hai lần Dầu xả: lần hai `maxVnd` 0; yêu cầu bị từ chối nhả trần, tạo lại đủ số được; mỗi ca lỗi không ghi gì | BR-107.2, BR-107.4 | R1 |
| AC-921 | HĐ-0187 `paid`; một hóa đơn `paid` có một lần thu đã hủy (khoản chuyển khoản `cancelled`); hóa đơn nháp; hóa đơn chờ tiền về; hóa đơn chỉ trả bằng cọc (tổng sau giảm bằng cọc); hóa đơn của `la-sen`; khoản cọc 100.000 ₫ của HĐ-0187 | `POST`: khoản cọc; khoản `cancelled` của lần thu đã hủy; khoản của hóa đơn khác; khoản của `la-sen`; dòng của hóa đơn khác; hóa đơn nháp; hóa đơn chờ tiền về; hóa đơn chỉ trả bằng cọc | Khoản cọc: 409 `REFUND_PAYMENT_NOT_REFUNDABLE` `reason` `deposit`; khoản `cancelled`: cùng mã, `reason` `not_collected`; khoản hay dòng của hóa đơn khác hay của `la-sen`: 404 `NOT_FOUND`; hóa đơn nháp và chờ tiền về: 409 `REFUND_INVOICE_NOT_PAID` kèm `invoiceState`; hóa đơn chỉ trả bằng cọc: `refundableVnd` 0, `options.canRequest` `false`, chọn khoản cọc bị `REFUND_PAYMENT_NOT_REFUNDABLE`; mọi ca không ghi gì | BR-107.1, BR-107.3 | R1 |
| AC-922 | Yêu cầu tiền mặt 120.000 ₫ vừa tạo | `POST` lại cùng khóa cùng nội dung ở `requested`, sau duyệt, sau từ chối; cùng khóa khác số tiền, khác lý do, khác dòng, cho hóa đơn khác; khóa 7, 8, 100, 101 ký tự; 10 lần song song cùng khóa | 200 cùng yêu cầu (`id`, trạng thái hiện tại), không ghi thêm, ở mọi trạng thái; khác nội dung hay hóa đơn khác: 409 `IDEMPOTENCY_KEY_REUSED`, không dữ liệu của yêu cầu kia; 7 và 101 ký tự: `TOO_SHORT`, `TOO_LONG`; song song: một 201, chín 200, một dòng, một nhật ký, không 500 | BR-107.5 | R1 |

### Duyệt, từ chối (R1)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-923 | Yêu cầu tiền mặt 120.000 ₫ của Thu ở `requested`; yêu cầu thẻ 50.000 ₫ ở HĐ thanh toán thẻ; Hùng | `POST` duyệt từng yêu cầu | 200; `status` `done`, `approvedBy` Hùng, `approvedAt` và `doneAt` bằng `Clock`, không `providerRef`; một giao dịch `invoice_refunded` cùng `tx` với việc duyệt: `revenue` +120.000, `cash` −120.000 (thẻ: +50.000, −50.000), `occurred_at` là giờ duyệt; một nhật ký `refund.approved` người là Hùng, `requestedBy` Thu; một sự kiện `refund.manual_approved`; không `refund.approved`, không job; `state` của hóa đơn `partially_refunded`; không thư | BR-107.8, BR-107.9, BR-107.14 | R1 |
| AC-924 | HĐ-0187; ba yêu cầu ví 99.999, 50.001, 50.000 ₫ cho dòng Nhuộm; Hùng; ví chị Hà 0 thật, 50.000 tặng | Duyệt lần lượt; rồi đảo thứ tự duyệt ở hóa đơn khác cùng số; rồi duyệt hai yêu cầu cùng lúc | Lần 1: phần thật 74.999, tặng 25.000; lần 2: 37.501 và 12.500; lần 3: 37.500 và 12.500 (`wallet` của yêu cầu); ví sau ba lần 150.000 thật và 100.000 tặng; ba giao dịch `invoice_refunded` (`revenue` +x, `customer_wallet_real` −thật, `customer_wallet_bonus` −tặng; không dòng `cash`); mỗi yêu cầu `done` ngay; tổng thật và tặng đúng khoản gốc; đảo thứ tự duyệt thì phần chia đi theo thứ tự duyệt, tổng vẫn đúng; hai yêu cầu cùng lúc: cả hai thành công, ví không âm, không 500, không `40P01`; gói Cơ bản (`cb`): hoàn về ví vẫn được | BR-107.10, BR-107.14, BR-107.1 | R1 |
| AC-925 | HĐ-0192 trả chuyển khoản 300.000 ₫ (mã `8PM3X`); yêu cầu chuyển khoản 100.000 ₫; Hùng; `provider.refund` điều khiển được | Duyệt; chạy job `refund-pay`; `provider.refund` lỗi 4 lần rồi thành công; lỗi cả 5 lần; chạy job lần hai; hoàn tiếp 200.000 ₫ | Duyệt: `approved` (không `done`), `invoice_refunded`: `revenue` +100.000, `refund_payable` −100.000 cùng `tx`, `refund.approved` và `refund.manual_approved` trong outbox; job: `provider.refund` một lần với mã `8PM3X`, 100.000 ₫ và khóa là id yêu cầu, rồi `done`, `providerRef` "RF-8PM3X", `refund_paid` (`refund_payable` +100.000, `cash` −100.000), `refund.done`; lỗi 4 lần rồi được: `done`; lỗi cả 5 lần: ở `approved`, `pay_failed_at` có giá trị (R2), không `done`; job lần hai: không gọi `provider.refund`, không giao dịch mới; hoàn tiếp 200.000 ₫ được, hóa đơn `refunded`; không thư | BR-107.11, BR-107.14 | R1 |
| AC-926 | Yêu cầu `requested` của Thu; Hùng, Chính | `POST` từ chối: `note` rỗng, toàn dấu cách, 200 và 201 ký tự; rồi từ chối đủ; từ chối lại; duyệt yêu cầu đã từ chối; từ chối yêu cầu đã duyệt | `note` rỗng: `REQUIRED`, 201 ký tự: `TOO_LONG`, 200 nhận; từ chối: 200 `rejected`, `rejectedBy`, `rejectedAt`, `rejectNote`; không giao dịch sổ, không đổi `cash`, ví, `revenue`; nhật ký `refund.rejected` (`note`); phần trần nhả ra (tạo lại đủ số được); từ chối lại, duyệt sau từ chối, từ chối sau duyệt: 409 `REFUND_NOT_PENDING` kèm `refundStatus`; thân không có `note` ở lỗi thì không ghi gì | BR-107.7 | R1 |
| AC-927 | Chính, Hùng (quản lý Quận 3), Thu (lễ tân Quận 3), Vân (lễ tân Quận 7), Tâm (kỹ thuật viên), thành viên đã gỡ; gói hết hạn; cơ sở bị khóa; `cb` | Gọi mọi endpoint: tạo, duyệt, từ chối, đọc, với HĐ-0187 ở Quận 3 | Tạo: Chính, Hùng, Thu được; Vân: 404 `NOT_FOUND`; Tâm: 403 `FORBIDDEN`; duyệt và từ chối: Chính và Hùng được, Thu và Vân: 403, Tâm 403; đọc: Chính, Hùng, Thu 200, Vân 404 với hóa đơn Quận 3, Tâm 403, thành viên đã gỡ 404; hết hạn: 402 `SUBSCRIPTION_EXPIRED`; khóa: 403 `TENANT_LOCKED`; `cb`: tạo và duyệt hoàn tiền mặt, ví, chuyển khoản đều được (không `PLAN_FEATURE_REQUIRED`); ngày của hóa đơn không giới hạn: yêu cầu cho hóa đơn thu từ 400 ngày trước được | BR-107.1, BR-107.6, BR-107.25 | R1 |
| AC-928 | Hùng (quản lý) | Hùng tạo yêu cầu rồi tự duyệt; Hùng tạo yêu cầu, Chính duyệt | Tự duyệt: 200; hai dòng nhật ký: `refund.requested` người là Hùng, `refund.approved` người là Hùng với `data.requestedBy` là Hùng; Chính duyệt: `refund.approved` người là Chính, `requestedBy` Hùng; mỗi thao tác một dòng cùng transaction | BR-107.6, BR-107.21 | R1 |
| AC-929 | Yêu cầu `requested`; hai bản sao ở hai kết nối; yêu cầu thêm chèn thẳng làm khoản hết chỗ | Hai người cùng duyệt, ép hai thứ tự bằng điểm dừng sau khi cả hai đã khóa chuỗi; lặp 20 lần; duyệt khi đã có khoản hoàn `done` khác làm trần thấp hơn | Mỗi lần đúng một bên 200 (một `invoice_refunded`), bên kia 409 `REFUND_NOT_PENDING` kèm `refundStatus` `done` hay `approved`, không ghi gì; trần kiểm lại dưới khóa: 409 `REFUND_EXCEEDS_LIMIT` kèm `maxVnd`, yêu cầu ở `requested`; không 500, không `40P01` | BR-107.8 | R1 |

### Hóa đơn, danh sách, nhật ký, sổ (R1)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-930 | HĐ-0187 với H1 đến H5 duyệt lần lượt; hóa đơn chưa hoàn; hóa đơn khác | `GET` chi tiết, danh sách (`status=partially_refunded`, `status=refunded`, `status=paid`), chi tiết lịch lễ tân; thử sửa hóa đơn | `state`: sau H1 `partially_refunded`, sau H4 `partially_refunded` (320.000 trên 520.000), sau H5 `refunded`; `status` vẫn `paid`; `refund` có `refundedVnd`, `refundableVnd` 520.000, `pendingCount`; bộ lọc `status` trả đúng hóa đơn (`paid` không gồm hóa đơn đã hoàn); lịch `invoice.state` theo; sửa dòng, giảm giá, thu: 409 `INVOICE_LOCKED` kèm `reason` `paid`; chi tiết có `history` với `refund_requested`, `refund_approved`, `refund_done` (chuyển khoản), `refund_rejected` theo giờ; trả lại buổi không đổi `state`; hóa đơn khác không đổi | BR-107.20 | R1 |
| AC-931 | Chi nhánh Quận 3: yêu cầu `requested` của Thu, yêu cầu `done`, yêu cầu `rejected`, một khoản hoàn cọc tự động, một khoản chuyển khoản kẹt; Quận 7 có yêu cầu riêng; 120 yêu cầu | `GET` danh sách `view=pending` và `view=recent` bởi Chính, Hùng, Thu, Vân; `GET` số chờ duyệt; `GET` chi tiết một yêu cầu, một khoản hoàn cọc; đi hết các trang; con trỏ sai; `view` lạ | `pending`: chỉ yêu cầu `requested`, mọi ngày; `recent`: mọi trạng thái trong 30 ngày, cả khoản tự động (`origin` `auto`, `can` đều `false` trừ `retry` của khoản kẹt); `pendingCount` bằng số yêu cầu `requested` của chi nhánh; Vân chỉ thấy Quận 7, Quận 3 của Vân: 404; chi tiết có `payment`, `line`, `preview` (phần thật và tặng dự kiến cho khoản ví); trang 50, 50, 20 không trùng không sót, `nextCursor` `null` ở cuối; con trỏ sai: 400 `VALIDATION_FAILED`; `view` lạ: 400 `INVALID_VALUE`; đọc không ghi gì | BR-107.24, BR-107.25 | R1 |
| AC-932 | `AUDIT_ACTIONS`; `auditActionLabel`, `auditDetail`; chủ cơ sở đọc nhật ký | Tạo, duyệt, từ chối yêu cầu tiền; thao tác bị từ chối | Ba mã `refund.requested`, `refund.approved`, `refund.rejected` có nhãn và câu "Chi tiết" đúng ví dụ ở [Nhật ký thao tác](./audit-log.md); hai dòng `refund.requested`, `refund.approved` đã rời mục "Để sau"; mỗi thao tác một dòng cùng transaction (Thu, Hùng, Chính); thao tác bị từ chối không dòng; AC-458 vẫn xanh; bộ lọc `action` nhận ba mã | BR-107.21 | R1 |
| AC-933 | HĐ-0187 và HĐ-0192 như "Ví dụ chạy tay"; sổ sau T4 | Dựng H1 đến H5 và K1, K2 bằng đường thật; đọc tổng bút toán và số dư tự nhiên sau mỗi bước | Đúng từng số ở bảng: sau H5 `cash` 1.100.000, ví thật 150.000, ví tặng 100.000, `customer_deposit` 0, `revenue` 950.000, tổng mọi bút toán 0; K1: `refund_payable` 100.000, K2: 0; mỗi giao dịch có khóa `invoice_refunded\|{refund_id}` (K2: `refund_paid\|{refund_id}`), `ref_type` `refund`, không `reverses_entry_id`; dòng bằng 0 bỏ đi; hàm dựng `invoiceRefundedEntries` ném lỗi khi thật cộng tặng khác số hoàn | BR-107.14 | R1 |
| AC-934 | Khoản hoàn thủ công đã `done` (tiền mặt, ví, chuyển khoản); khoản hoàn cọc tự động có email | Chạy handler `refund.done` của thư; `GET` trạng thái cọc; tính cọc đã trả của lịch có khoản hoàn thủ công trên hóa đơn của nó | Không thư nào cho khoản thủ công, không lỗi; thư "Hoàn cọc" của khoản tự động vẫn gửi đúng một lần (AC-747); trạng thái cọc và `depositPaidVnd` (BR-103.14) không đổi vì khoản thủ công; chỗ đọc `refunds` nối `payments` chịu được khoản không có `payment_id` | BR-107.13, BR-107.28 | R1 |
| AC-935 | Yêu cầu tiền mặt, ví, chuyển khoản | Duyệt từng yêu cầu; đọc outbox | Mỗi lần một `refund.manual_approved` với `refundId`, `kind` `money`, `invoiceId`, `invoiceNumber`, `branchId`, `appointmentId`, `customerId`, `lineId`, `lineNetVnd`, `staffResourceId` của dòng, `approvedAt`, `requestedBy`, `approvedBy`, `paymentId`, `method`, `amountVnd`; khoản ví có `wallet` (`realVnd`, `bonusVnd`); chuyển khoản có thêm `refund.approved`; sổ không đọc sự kiện (handler không import `LedgerService`) | BR-107.22 | R1 |
| AC-936 | Mã nguồn `apps/api/src`; test quét mã | Tìm mọi chỗ tạo hay đặt `approved`, `done` cho `refunds` | Mỗi chỗ nằm trong hàm gọi `LedgerService.post` (hay hàm dựng của nó) bằng cùng `tx`; `invoice_refunded` chỉ ghi từ bước duyệt; handler `refund.manual_approved` không ghi sổ; thêm một đường đặt `done` không ghi sổ làm test đỏ (có ca mã giả) | BR-107.14, BR-104.2 | R1 |
| AC-937 | Hai cơ sở có yêu cầu hoàn tiền; mọi tên của B mang `MARK_B`; test quét mã | Bộ ca cô lập (AC-417, AC-427); id yêu cầu, hóa đơn, khoản của B bằng phiên của A | `refunds` có RLS ENABLE và FORCE, có dòng của cả hai cơ sở trong `isolation-world.ts`; ghi sai cơ sở: `42501`; id của B ở mọi endpoint: 404; thân của A không chứa `MARK_B`; mọi route của nhóm nằm trong `ROUTES`; `app_user` không có `DELETE` | BR-107.27 | R1, R2 |

### Trả lại buổi gói (R2)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-938 | Bảng `package_usages` sau migration | Kiểm cột; `UPDATE` `reversed_at` và `reversed_by_refund_id` lần một bằng `app_user`; lần hai; đổi `revenue_vnd`, `session_no`; đổi một cột; đặt lại về rỗng; `UPDATE` bằng `datn_owner`; hai buổi chưa trả cùng số thứ tự; một buổi đã trả và một buổi chưa trả cùng số; `DELETE` | Lần một được (cả hai cột cùng lúc); lần hai, đổi cột khác, đổi một cột, đặt lại: bị trigger chặn; `app_user` chỉ có `UPDATE (reversed_at, reversed_by_refund_id)`; hai buổi chưa trả cùng số: `23505`; buổi đã trả và buổi chưa trả cùng số: được; `DELETE` bằng `app_user`: `42501`; RLS ENABLE và FORCE | BR-107.18 | R2 |
| AC-939 | HĐ-0191 (buổi 2 của gói chị Hà); HĐ-0190 (buổi 1); dòng Dầu xả bán lẻ; Thu, Hùng | `POST` kind `session` cho dòng Gội sấy của HĐ-0191 với lý do; cho dòng bán lẻ; cho dòng dịch vụ không dùng buổi; lần hai khi còn `requested`; sau khi duyệt; gói đã hoàn; gói hết hạn; gói hết buổi | 201 `requested`, `kind` `session`, `amountVnd` 0, không khoản, không dòng sổ, buổi chưa đổi; dòng bán lẻ và dịch vụ thường: 409 `REFUND_SESSION_UNAVAILABLE` `reason` `not_a_session_line`; lần hai: `request_open`; sau khi đã trả: `already_returned`; gói đã hoàn: `package_refunded`; gói hết hạn: 201 với `package.expired` `true`; gói hết buổi: 201; mọi ca lỗi không ghi gì; nhật ký `refund.requested` (`kind` `session`, `packageName`, `sessionNo`) | BR-107.16, BR-107.17 | R2 |
| AC-940 | Yêu cầu trả lại buổi 2 của HĐ-0191 ở `requested`; gói đã dùng 2 buổi; sổ sau P3 | Hùng duyệt | 200 `done`; `package_usages` buổi 2 có `reversed_at` (giờ duyệt) và `reversed_by_refund_id`; một giao dịch `package_session_reversed` cùng `tx`: `deferred_revenue` của gói −70.000, `revenue` +70.000, mỗi bút toán có `reverses_entry_id` trỏ bút toán của `package_session_used` và số tiền đối; `deferred_revenue` 630.000, `revenue` 190.000 (P5); gói `sessionsUsed` 1, `sessionsLeft` 9, `deferredVnd` 630.000; gói đã hết buổi thì sau khi trả `state` `used_up` thành `active`; `refund.manual_approved` `kind` `session` có `usageId`, `sessionNo`, `revenueVnd`; nhật ký `refund.approved`; không `payments`, không khoản hoàn tiền; `state` của hóa đơn không đổi; không thư | BR-107.15, BR-107.16, BR-107.19 | R2 |
| AC-941 | Gói 3 buổi 1.000.000 ₫ đã dùng buổi 1, 2, 3 ở ba hóa đơn; gói 10 buổi 700.000 ₫ đã dùng buổi 1 và 2 | Trả lại buổi 2 rồi dùng buổi ở hóa đơn mới; trả lại buổi 3 rồi dùng lại; trả lại rồi dùng lại hai lần liên tiếp; dùng hai dòng cùng lúc ở một hóa đơn sau khi trả; kiểm tổng; hóa đơn khác dùng buổi cuối song song với trả | Buổi mới sau khi trả buổi 2 mang số 2, doanh thu 333.333 ₫; sau khi trả buổi 3: số 3, doanh thu 333.334 ₫; hai dòng cùng lúc lấy hai số nhỏ nhất còn trống theo `position`; tổng doanh thu các buổi chưa trả bằng 1.000.000 ₫ khi dùng hết; gói 10 buổi sau P5: buổi mới mang số 2, doanh thu 70.000 ₫; không vi phạm chỉ mục một phần; `deferred_revenue` không âm (`LG004` không bắn) | BR-107.18 | R2 |
| AC-942 | Gói đã dùng 3 buổi; yêu cầu trả lại buổi `requested`; Hùng | Hoàn gói rồi duyệt yêu cầu; trả lại buổi rồi hoàn gói; hoàn gói lần hai | Duyệt sau khi gói đã hoàn: 409 `REFUND_SESSION_UNAVAILABLE` `reason` `package_refunded`, yêu cầu ở `requested`, không ghi gì; trả một buổi (còn 2 đã dùng) rồi hoàn gói: `usedSessions` 2, số hoàn 700.000 − 2 × 80.000 − 50.000 = 490.000 ₫, giữ 70.000 ₫ (phần còn lại 560.000 ₫); hoàn gói đã dùng 3 buổi: 410.000 ₫ và giữ 80.000 ₫; sau khi gói đã hoàn, tạo yêu cầu trả buổi: `package_refunded` | BR-107.17, BR-107.19 | R2 |
| AC-943 | Khoản chuyển khoản `approved` mà `provider.refund` lỗi cả 5 lần (manual); một khoản hoàn cọc tự động cũng kẹt; khoản `requested`; khoản `done`; Hùng, Thu | `POST` thử lại: khoản kẹt; khoản hoàn cọc kẹt; khoản không kẹt; bởi Thu; hai lần cùng lúc; `provider` hết lỗi | Khoản kẹt: `stuck` `true` ở danh sách; thử lại 200, `pay_failed_at` rỗng, `retry_count` 1, một `refund.retried`, job tên `{refundId}-r1` chạy, provider thành công thì `done`, `refund_paid`, `stuck` `false`; khoản hoàn cọc tự động kẹt cũng thử lại được và `done`; khoản `requested`, `done`, hay chưa kẹt: 409 `REFUND_NOT_STUCK` kèm `refundStatus`; Thu: 403; hai lần cùng lúc: một 200, một 409, một job; `provider.refund` được gọi một lần với khóa là id yêu cầu khi job chạy lại | BR-107.12, BR-107.21 | R2 |
| AC-944 | "Gói 10 lần gội sấy" của chị Hà đã dùng 2 buổi, phí 50.000 ₫, giá lẻ 80.000 ₫; Hùng; màn đọc `refundPreview` 490.000 ₫ | `POST` hoàn gói với `expectedAmountVnd` 490.000; thiếu; 490.001; 0; không nguyên; sau khi một yêu cầu trả lại buổi được duyệt giữa lúc đọc và gửi; gửi lại cùng khóa khi `expectedAmountVnd` cũ | Đúng số: 201 như AC-893; thiếu: `REQUIRED`, không nguyên: `INVALID_VALUE`, âm: `OUT_OF_RANGE`; khác số API tính: 409 `PACKAGE_REFUND_CHANGED` kèm `currentAmountVnd` 490.000 và `currentForfeitedVnd` 70.000, không ghi gì, gói vẫn `active`; sau trả lại buổi: số 570.000 ₫ giữ 60.000 ₫, gửi 490.000 nhận 409 kèm số mới; gửi lại cùng khóa sau khi hoàn xong: 200 cùng thân (xét trước `PACKAGE_REFUND_CHANGED`); thứ tự kiểm: khóa trùng, `PACKAGE_NOT_REFUNDABLE`, `PACKAGE_HAS_HELD_SESSIONS`, `PACKAGE_REFUND_CHANGED`, ghi | BR-106.28 | R2 |
| AC-945 | Các ca đồng thời ở BR-107.23: (a) hai người cùng duyệt một yêu cầu; (b) duyệt cùng lúc từ chối; (c) hai yêu cầu tiền mặt 200.000 ₫ cùng giành khoản còn 200.000 ₫; (d) duyệt trả lại buổi cùng lúc hoàn gói; (e) duyệt trả lại buổi cùng lúc hóa đơn khác dùng buổi cuối; (f) hai lần thử lại; (g) duyệt ví cùng lúc hóa đơn khác tiêu ví của chị Hà | Mỗi ca hai thứ tự ép bằng điểm dừng sau khi cả hai đã khóa chuỗi của mình; lặp 20 lần | Mỗi ca đúng một kết cục, không 500, không `40P01`, không ví âm, không `LG004`: (a) một 200, một 409 `REFUND_NOT_PENDING`; (b) duyệt trước thì từ chối 409 `REFUND_NOT_PENDING`, từ chối trước thì duyệt 409; (c) một 201, một 409 `REFUND_EXCEEDS_LIMIT`; (d) hoàn trước thì duyệt 409 `REFUND_SESSION_UNAVAILABLE` (`package_refunded`), duyệt trước thì hoàn tính trên buổi còn lại; (e) cả hai thành công hay hóa đơn khác thấy buổi sau khi trả; (f) một 200, một 409 `REFUND_NOT_STUCK`; (g) cả hai thành công, ví đúng số | BR-107.23 | R2 |
| AC-946 | Mã nguồn `apps/api/src`; test quét mã | Tìm mọi chỗ ghi `refunds` (tạo, duyệt, từ chối, thử lại, đánh dấu kẹt), `package_usages.reversed_at` và đọc trần | Duyệt khóa chuỗi theo BR-107.23 rồi mới khóa `refunds`; không đường nào khóa `refunds` rồi mới khóa lịch, hóa đơn, khoản, gói hay ví; `Clock.now()` lấy sau khóa; đường từ chối, thử lại, `refund-pay` và `onFailed` chỉ khóa `refunds`; ca mã giả bắt được quên khóa và khóa sai thứ tự | BR-107.23 | R2 |
| AC-947 | PostgreSQL thật, `Clock` giả, hạt giống ghi lại | `ledger-e4.int-spec.ts` bản 300 thao tác (bản 5.000 không chạy lại ở bước này) | Thêm thao tác tạo, duyệt, từ chối yêu cầu hoàn tiền (tiền mặt, thẻ, ví, chuyển khoản, có `provider` lỗi rồi thử lại), trả lại buổi, dùng lại buổi sau khi trả, hoàn gói sau khi trả; sau **mỗi** thao tác đúng mười điều (điều 3 đến 7, 9 và 10 đổi ở [Sổ cái](./ledger.md#quy-tắc)); số lần sai 0; thao tác không hợp lệ (vượt trần, khoản cọc, gói đã hoàn) bị từ chối và không đổi gì | BR-104.19, BR-107.14, BR-107.15 | R2 |
| AC-948 | `cb` (gói Cơ bản) có gói của khách và hóa đơn đã dùng buổi; gói hạ từ Chuyên nghiệp | Tạo, duyệt yêu cầu trả lại buổi; hoàn tiền về ví; thu hóa đơn mới có dòng dùng buổi | Trả lại buổi và hoàn về ví được (không `PLAN_FEATURE_REQUIRED`); dùng buổi ở hóa đơn mới vẫn 403 `PLAN_FEATURE_REQUIRED` (BR-106.4); sổ cái ghi đủ | BR-107.1, BR-107.16 | R2 |

### Màn hình (R3)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-949 | MH-31 chi tiết HĐ-0187 `/app/toc-may/invoices/{id}`, Thu; hóa đơn chỉ trả bằng cọc; hóa đơn `draft` | Bấm "Yêu cầu hoàn tiền"; chọn khoản; chọn dòng; sửa số tiền; "Gửi yêu cầu"; bấm hai lần liền | Đúng chữ ở [Hoàn tiền (MH-34, MH-31)](../screens/refunds.md#nút-và-hộp-yêu-cầu-hoàn-tiền): hộp "Yêu cầu hoàn tiền · HĐ-0187"; khoản chọn một (tiền mặt 320.000 ₫, ví 200.000 ₫ kèm "Trả lại vào ví theo tỉ lệ tiền thật và tiền tặng của khoản"; cọc khóa kèm "Cọc đã trừ vào dịch vụ đã làm; hoàn qua khoản khác"); "Cho dòng" chỉ dòng còn phần; "Số tiền" mặc định bằng trần, chú "Tối đa {tiền}"; "Lý do" đếm "{n}/200"; chú "Yêu cầu chờ quản lý duyệt. Tiền chưa ra khỏi quầy cho tới lúc đó."; hai lần bấm gửi cùng `idempotencyKey`, một yêu cầu; toast "Đã gửi yêu cầu hoàn {tiền}."; hóa đơn chỉ trả bằng cọc: nút khóa kèm chú; hóa đơn nháp: không có nút; không câu nào hiện mã BR | BR-107.1 đến BR-107.5 | R3 |
| AC-950 | MH-31 chi tiết HĐ-0191 (dòng dùng buổi gói) và HĐ-0187 đã có yêu cầu | Bấm "Trả lại buổi" ở dòng; gửi; xem khối "Các khoản hoàn"; gói hết hạn; gói đã hoàn | Hộp "Trả lại buổi · Gói 10 lần gội sấy" nêu "Buổi 2/10, doanh thu 70.000 ₫ của buổi sẽ bị đảo" và lý do; gói hết hạn: câu nhắc gia hạn; gói đã hoàn: nút khóa kèm "Gói đã hoàn."; khối "Các khoản hoàn" (giờ, hoàn về, số tiền, dòng, trạng thái, lý do, người) có yêu cầu tiền và yêu cầu buổi ("Trả lại buổi 2/10 · Gói 10 lần gội sấy"); dòng đã trả ghi "Đã trả lại" | BR-107.16, BR-107.17, BR-107.20 | R3 |
| AC-951 | MH-31 danh sách và chi tiết với hóa đơn `partially_refunded` và `refunded` | Lọc "Trạng thái"; mở chi tiết; in | Bộ lọc có "Đã hoàn một phần" và "Đã hoàn"; badge ở danh sách và chi tiết; khối "Tổng" thêm "Đã hoàn" (−{tiền}); lịch sử có dòng yêu cầu, duyệt, từ chối, hoàn xong; bản in có dòng "Đã hoàn" và không có khối "Các khoản hoàn"; "Mở hóa đơn" ở bảng chi tiết lịch hiện ở cả ba trạng thái đã thu | BR-107.20 | R3 |
| AC-952 | MH-34 `/app/toc-may/refunds`: Chính, Hùng, Thu, Tâm; có yêu cầu `requested`, `done`, `rejected`, khoản tự động, khoản kẹt | Mở; chip "Chờ duyệt" và "30 ngày gần đây"; chọn hàng; điện thoại | Đúng cột và chữ ở [Hoàn tiền (MH-34, MH-31)](../screens/refunds.md#mh-34-hoàn-tiền): Lúc tạo, Khách và hóa đơn, Số tiền, Hoàn về, Lý do, Người tạo, Trạng thái; badge "Chờ duyệt", "Đang hoàn", "Chưa hoàn được", "Đã hoàn", "Từ chối"; khoản tự động ghi "Tự động", chỉ xem; thanh bên "Hoàn tiền" có số chờ duyệt; Thu xem được, không có nút duyệt; Tâm: trang 403 chung; trạng thái rỗng; điện thoại là thẻ | BR-107.24, BR-107.25 | R3 |
| AC-953 | MH-34 bảng bên của yêu cầu `requested`, Hùng; yêu cầu chuyển khoản kẹt; lỗi | Duyệt; từ chối không ghi chú; từ chối có ghi chú; duyệt yêu cầu đã duyệt (hai cửa sổ); trần đã đổi; "Thử lại" | Bảng bên "Hoàn {tiền} cho {khách}?": hóa đơn, đã thu, đã hoàn trước đó, hoàn về, lý do, khối "Duyệt thì" (không nói về hoa hồng, không mã BR); ô ghi chú từ chối bắt buộc; duyệt thành công: toast "Đã hoàn {tiền} cho {khách}." và hàng đổi trạng thái; ví ghi phần thật và tặng; chuyển khoản: "Đang hoàn"; `REFUND_NOT_PENDING`: "Yêu cầu này vừa được xử lý. Đã tải lại." kèm trạng thái mới; `REFUND_EXCEEDS_LIMIT`: số tối đa mới; khoản kẹt: "Chưa hoàn được" và nút "Thử lại"; mọi lỗi không tự gửi lại | BR-107.6 đến BR-107.12 | R3 |
| AC-954 | MH-34, MH-31 (hộp, khối, chi tiết) ở 1440×900 và 390×844, sáng và tối | Playwright với axe; chụp | Không vi phạm mức nghiêm trọng; một `h1`; kết quả duyệt và từ chối đọc qua `role="status"`; nút có tên đọc được ("Yêu cầu hoàn tiền của HĐ-0187", "Trả lại buổi của Gội sấy"); hộp là `dialog` modal; chữ đạt tương phản 4,5 : 1; ảnh đã so với bản vẽ `HoanTien`, `HoanTienTao`, `HoaDonChiTiet` và các chỗ khác bản vẽ ghi ở [Bản vẽ và đặc tả](../screens/refunds.md#bản-vẽ-và-đặc-tả) | BR-107.24 | R3 |
| AC-955 | Cơ sở tạo mới bằng đăng ký, dữ liệu riêng, simulator bật; hai cửa sổ | e2e `refunds.spec.ts`: lễ tân tạo yêu cầu tiền mặt; quản lý duyệt; yêu cầu về ví nhiều lần; hoàn chuyển khoản rồi "Chưa hoàn được" và "Thử lại"; trả lại buổi gói; từ chối; hai cửa sổ cùng duyệt một yêu cầu | Mỗi bước đúng số (hóa đơn "Đã hoàn một phần", "Đã hoàn", ví đúng thật và tặng, gói còn buổi); từ chối nhả phần đã giữ; hai cửa sổ: một duyệt được, một hiện "Yêu cầu này vừa được xử lý"; nhật ký của chủ có `refund.requested`, `refund.approved`, `refund.rejected`; lễ tân không thấy nút duyệt | BR-107.6, BR-107.10, BR-107.16, BR-107.23 | R3 |
| AC-956 | Khối "Gói của khách" ở MH-30, Hùng; gói đã dùng 2 buổi; một yêu cầu trả lại buổi được duyệt ở cửa sổ khác | Mở "Hoàn gói"; "Tiếp tục"; gửi | Hộp gửi `expectedAmountVnd` là số đang hiện; 409 `PACKAGE_REFUND_CHANGED`: "Số hoàn vừa đổi thành {tiền}. Kiểm lại rồi hoàn.", đọc lại gói, hộp hiện số mới, sinh khóa mới, không tự hoàn lại; số đúng: toast "Đã ghi hoàn {tiền} của {gói}." | BR-106.28 | R3 |
| AC-957 | MH-29, MH-30 của gói liệu trình | (a) Dòng vừa bị từ chối vì gói hết buổi; (b) gửi lại lần bán chuyển khoản mà tiền đã về; (c) khóa chữ của gói | (a) dòng ghi buổi n/tổng theo số thật (không "buổi 3/2") hoặc bỏ chữ phụ; (b) "Hiện mã QR" gửi lại cùng khóa nhận 200 lần bán `succeeded`: toast "Tiền đã về." như khi hủy, không mở hộp QR; (c) khóa `metaNoRetail` của `vi.json` và `en.json` được xóa vì không nơi nào dùng, kiểm bằng test quét khóa chữ | BR-106.15, BR-106.11 | R3 |
| AC-958 | MH-51, Hùng (quản lý), Thu (lễ tân), Tâm | Mở `/app/toc-may/settings/packages` | Người không phải chủ cơ sở thấy trang 403 chung của khung quản trị, không có câu riêng của màn; tài khoản không thuộc cơ sở thấy 404 | BR-106.1 | R3 |

## Liên quan

- Màn hình: [Hoàn tiền (MH-34, MH-31)](../screens/refunds.md), [Hóa đơn (MH-29, MH-31)](../screens/invoices.md), [Gói liệu trình](../screens/packages.md), [Danh sách màn hình](../screens/index.md)
- API: [Hoàn tiền](../api/refunds.md), [Hóa đơn](../api/invoices.md), [Gói liệu trình](../api/packages.md)
- Bảng: `refunds`, `package_usages`, `payments`, `ledger_*` trong [ERD](../architecture/erd.md#81-hóa-đơn-và-thanh-toán)
- Quy tắc gốc: BR-20, BR-25, BR-26, BR-27, BR-28, BR-42, BR-45, BR-46, BR-63, BR-87 trong [Quy tắc nghiệp vụ](./business-rules.md); sổ cái: [Sổ cái](./ledger.md); hóa đơn: [Hóa đơn và thu tiền](./invoices.md); cọc: [Đặt cọc và hoàn cọc](./deposit.md); ví: [Ví của khách](./wallet.md); gói: [Gói liệu trình](./packages.md); nhật ký: [Nhật ký thao tác](./audit-log.md); quyết định: [D-14](../decisions/d14-confirm-and-free-slot-patterns.md), [T-25](../decisions/t25-ledger-in-transaction.md)
