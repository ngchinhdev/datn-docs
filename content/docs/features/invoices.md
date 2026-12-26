---
title: Hóa đơn và thu tiền
description: Hoàn thành lịch tạo hóa đơn nháp, dòng bán lẻ, giảm giá tay, trừ cọc, thu bằng tiền mặt, thẻ, chuyển khoản QR hoặc kết hợp, danh sách và chi tiết hóa đơn, in.
---

## Phạm vi

| Có trong tính năng này | Ở tính năng khác |
|---|---|
| Hoàn thành lịch ở bảng chi tiết (MH-24, MH-28): `checked_in` hoặc `in_service` thành `completed`, tạo hóa đơn nháp cùng transaction (BR-103.1, BR-103.2) | Check-in, không đến, hủy: [Lịch lễ tân](./front-desk.md). "Bắt đầu" của kỹ thuật viên (MH-35): mục "Để sau" |
| Hóa đơn nháp: dòng dịch vụ lấy từ lịch (BR-12), dòng bán lẻ nhập tay, giảm giá tay một lần, trừ cọc đã trả (BR-22) | Tạo hóa đơn không có lịch (bán lẻ riêng, bán gói, nạp ví): mục "Để sau" |
| Thu tiền (MH-29): tiền mặt, thẻ ghi tay, chuyển khoản QR, kết hợp; idempotent theo `idempotencyKey` (BR-21) | Ví, gói liệu trình, sổ cái, hoa hồng: mục "Để sau" |
| Webhook chuyển khoản dùng chung endpoint và mã chuyển khoản của đặt cọc ([Thanh toán cọc](../api/payments.md#3-webhook-thanh-toán)) | Đặt cọc, hoàn cọc khi hủy: [Đặt cọc và hoàn cọc](./deposit.md) |
| Danh sách hóa đơn (MH-31): lọc theo ngày, phương thức, trạng thái, tìm; chi tiết có các khoản và lịch sử; in bằng trang in của trình duyệt | Hoàn tiền thủ công có lý do và quản lý duyệt (BR-28, MH-34): mục "Để sau" |
| Nhật ký `invoice.discount_applied`, `payment.collected`, `payment.refunded` (BR-63); sự kiện outbox `invoice.paid` cho bước Sổ cái và Hoa hồng | Ghi bút toán, tính hoa hồng: Sổ cái (BT4), Hoa hồng |

## Để sau

| Việc | Vì sao để sau | Làm cùng |
|---|---|---|
| Ví của khách, cọc thừa vào ví (BR-22, BR-25) | Cần sổ cái ví; khi chưa có ví, tổng sau giảm không được thấp hơn cọc đã trả (BR-103.16) | Gói và ví (MH-30), giai đoạn 4 |
| Gói liệu trình: dùng buổi gói, doanh thu theo buổi (BR-26) | Cần gói và sổ cái | Gói và ví (MH-30) |
| Ghi sổ cái, tính hoa hồng, ghi dòng "Hoa hồng ghi vào kỳ" ở lịch sử | `invoice.paid` mang đủ dữ liệu (BR-103.31), chưa có người đọc | Sổ cái (BT4), Hoa hồng (MH-56) |
| Hoàn tiền thủ công từ hóa đơn đã thu, nút "Yêu cầu hoàn tiền" (BR-28) | Cần quy trình yêu cầu, duyệt, thu hồi hoa hồng | Hoàn tiền (MH-34) |
| Bán lẻ không có lịch hẹn | Hóa đơn gắn đúng một lịch; khách mua thêm thì dòng bán lẻ vào hóa đơn của lịch | Bán gói, nạp ví (MH-30) |
| Gửi hóa đơn qua email, xuất CSV danh sách | Cần mẫu thư và định dạng tệp; bước này chỉ xem và in | Thông báo, giai đoạn 5 |
| Cài đặt phương thức nhận tiền ở quầy (MH-52) | Ba phương thức luôn bật | Thanh toán (MH-52) |
| "Bắt đầu" và "Xong" của kỹ thuật viên (MH-35), màn "Hôm nay" (MH-25) | Hoàn thành ở lịch lễ tân là lối duy nhất tạo hóa đơn | MH-35, MH-25 |
| Thư báo khách khi tiền chuyển khoản được hoàn tự động (BR-103.28) | Khách thường còn ở quầy; lễ tân nói trực tiếp | Thông báo, giai đoạn 5 |
| Hủy hóa đơn nháp, xóa hóa đơn | Lịch đã hoàn thành không quay lại (BR-103.1) | |

## Hạn chế

| Hạn chế | Hệ quả |
|---|---|
| Tiền mặt và thẻ trong một lần thu có chuyển khoản chưa ghi sổ cho tới khi chuyển khoản về (BR-103.24) | Hủy lần thu thì tiền mặt khách đã đưa phải trả lại tay; hệ thống không ghi gì cho khoản đó |
| Thẻ chỉ ghi tay, không nối máy quẹt (BR-103.22) | Số tiền do lễ tân nhập; không có mã giao dịch của máy quẹt |
| Tiền chuyển khoản về cho lần thu đã hủy được hoàn đủ tự động nhưng không có thư (BR-103.28) | Lễ tân báo khách; nhật ký ghi "Hệ thống" |
| Mã chuyển khoản không hết hạn (BR-103.25) | Tiền về rất muộn vẫn được ghi vào đúng hóa đơn hoặc hoàn đủ |
| Webhook sai số tiền bị từ chối, không có hàng chờ xử lý (BR-102.26) | Chuyển thiếu hoặc thừa không tự ghi; lần thu ở lại chờ hoặc được hủy |
| Hóa đơn đã thu không sửa được và chưa có đường hoàn tiền (BR-103.30) | Thu nhầm thì chờ Hoàn tiền (MH-34) |
| Một lịch một hóa đơn; lịch nhóm là một hóa đơn (BR-103.5) | Khách trong nhóm trả riêng chưa có |
| Giảm giá một lần cho cả hóa đơn, không theo dòng (BR-103.15) | Giảm riêng một dịch vụ thì nhập số tiền cho cả hóa đơn |
| Bảng "Lịch sử" chỉ giữ lần đặt giảm giá hiện tại (BR-103.40) | Các lần đặt trước đó xem ở nhật ký thao tác của chủ cơ sở |
| `provider.refund` của `MockPaymentProvider` không chuyển tiền thật | Provider thật: mục "Để sau" của [Đặt cọc và hoàn cọc](./deposit.md) |

## Khái niệm

| Tên | Trong code | Nghĩa |
|---|---|---|
| Hóa đơn | `invoices` | Một dòng cho mỗi lịch đã hoàn thành; `draft` rồi `paid` (BR-103.2, BR-103.30) |
| Số hóa đơn | `invoices.number` | `HĐ-0001`, tăng theo từng chi nhánh, cấp lúc tạo nháp (BR-103.4) |
| Dòng dịch vụ | `invoice_lines.kind = 'service'` | Một dòng cho mỗi mục của lịch, giá chốt lúc đặt (BR-103.5); không sửa được |
| Dòng bán lẻ | `invoice_lines.kind = 'retail'` | Hàng bán thêm nhập tay: tên, số lượng, đơn giá, không quản lý kho (BR-103.10) |
| Người bán | `invoice_lines.staff_resource_id` | Người ghi ở dòng bán lẻ, mặc định người làm dịch vụ đầu tiên, có thể để trống (BR-103.11) |
| Tạm tính | `subtotal_vnd` | Tổng `số lượng × đơn giá` của mọi dòng (BR-103.13) |
| Giảm giá | `discount_*` | Một lần trên cả hóa đơn, phần trăm hoặc số tiền, có lý do (BR-103.15) |
| Cọc đã trả | `deposit_vnd` | Cọc `succeeded` chưa hoàn của lịch, trừ vào hóa đơn (BR-103.14) |
| Tổng sau giảm | `total_vnd` | Tạm tính trừ giảm giá; không thấp hơn cọc đã trả (BR-103.16) |
| Còn phải thu | `due_vnd` | Tổng sau giảm trừ cọc đã trả (BR-103.13) |
| Lần thu | `payment_collections` | Tập các khoản có tổng đúng bằng còn phải thu, gửi cùng một `idempotencyKey` (BR-103.19, BR-103.20) |
| Khoản thanh toán | `payments` (`purpose = 'invoice'`) | Một khoản của lần thu: tiền mặt, thẻ hoặc chuyển khoản (BR-103.19) |
| Chờ tiền về | `state = 'awaiting_transfer'` | Hóa đơn có lần thu `pending` vì có chuyển khoản; suy ra, không có cột (BR-103.25) |
| Phiên bản hóa đơn | `invoices.version` | Tăng mỗi lần đổi hóa đơn; thao tác ghi gửi số đã đọc (BR-103.8) |

## Quy tắc

### Hoàn thành lịch và hóa đơn nháp (BR-103.1 đến BR-103.9)

| Mã | Quy tắc |
|---|---|
| BR-103.1 | **Hoàn thành.** Chủ cơ sở ở mọi chi nhánh đang dùng, quản lý và lễ tân ở chi nhánh trong phạm vi vào, bấm "Hoàn thành và thu tiền" ở bảng chi tiết lịch (MH-24, MH-28). Hộp xác nhận hỏi lại (D-14 mức 1). Lịch `checked_in` hoặc `in_service` thành `completed`, `completed_at = Clock.now()`; trạng thái khác: 409 `DESK_BAD_STATUS` kèm `appointmentStatus`. Hoàn thành rồi thì không quay lại: không có thao tác "Bỏ hoàn thành", "Bỏ check-in" của lịch `completed` bị 409 `DESK_BAD_STATUS` (BR-100.48) |
| BR-103.2 | **Một transaction** qua `withTenant()`: khóa dòng lịch (`FOR UPDATE`), kiểm `version` (409 `DESK_STALE`), kiểm trạng thái, đặt `completed`, cấp số hóa đơn (BR-103.4), tạo hóa đơn `draft` và các dòng dịch vụ (BR-103.5), tính tổng (BR-103.13), tăng `version` của lịch, ghi `appointment.changed` (BR-100.59). Không đi qua outbox hay job để tạo hóa đơn: màn thu tiền mở ngay sau khi hoàn thành nên hóa đơn phải có khi 200 trả về. Một lỗi ở bước nào thì không đổi gì |
| BR-103.3 | **Gọi lại.** Lịch đã `completed` và có hóa đơn: 200 trả hóa đơn đó, không tạo thêm, không đổi `version`, không ghi gì; `version` gửi lên không được kiểm. Mỗi lịch có tối đa một hóa đơn (ràng buộc duy nhất `(tenant_id, appointment_id)`). Hai người bấm cùng lúc: một người tạo, người kia nhận lại cùng hóa đơn |
| BR-103.4 | **Số hóa đơn** dạng `HĐ-0001`: `HĐ-` cộng số thứ tự của chi nhánh, tối thiểu 4 chữ số (quá 9999 thì 5 chữ số, không cắt). Số tăng liên tục theo từng chi nhánh, cấp lúc tạo nháp bằng bộ đếm `invoice_counters` cập nhật trong chính transaction của BR-103.2: dòng bộ đếm bị khóa nên tạo song song vẫn cho số khác nhau, và transaction lùi thì số lùi theo (không có số trống). Hai chi nhánh đếm riêng. Chỉ mục duy nhất `(tenant_id, branch_id, number)` |
| BR-103.5 | **Dòng dịch vụ.** Mỗi mục của lịch thành một dòng `service`: `description` là "{dịch vụ} · {biến thể}", `quantity` 1, `unit_price_vnd` là `appointment_items.price_vnd` (giá chốt lúc đặt, BR-12), `staff_resource_id` là người làm của mục. Dòng dịch vụ không sửa, không xóa được (409 `INVOICE_LINE_FIXED`). Lịch nhóm (BR-19) là một hóa đơn, mỗi dòng có `guest_name` (tên người đi cùng; rỗng là người đặt). Đổi giá dịch vụ sau đó không đổi hóa đơn đã tạo |
| BR-103.6 | **Khách và chi nhánh.** `customer_id` là hồ sơ của lịch, rỗng với khách lẻ (BR-100.16); `branch_id` là chi nhánh của lịch. Tên khách ở danh sách là hồ sơ, hoặc `contact_name` của lịch khi không có hồ sơ |
| BR-103.7 | **Cọc lúc tạo nháp.** `deposit_vnd` của hóa đơn là cọc đã trả của lịch tính theo BR-103.14; lịch không cọc hay cọc chưa trả thì 0. Tổng và còn phải thu tính ngay lúc tạo |
| BR-103.8 | **Phiên bản.** `invoices.version` bắt đầu bằng 1 và tăng 1 trong mỗi transaction đổi hóa đơn: thêm, sửa, xóa dòng, đặt hay gỡ giảm giá, tạo lần thu, hủy lần thu, thu xong. Mọi thao tác ghi gửi `version` đã đọc; khác số hiện tại: 409 `INVOICE_STALE` kèm `currentVersion`, không ghi gì; web tải lại hóa đơn. `version` được kiểm trước mọi điều kiện khác của thao tác (trừ gửi lại cùng `idempotencyKey`, BR-103.20) |
| BR-103.9 | **Khóa sửa.** Hóa đơn có lần thu `pending` (chờ chuyển khoản) hoặc đã `paid` không đổi được dòng, giảm giá hay tạo lần thu mới: 409 `INVOICE_LOCKED` kèm `reason` là `awaiting_transfer` hay `paid` (khi `version` gửi lên là số hiện tại). Thu xong thì hóa đơn khóa vĩnh viễn (BR-103.30) |

### Dòng bán lẻ (BR-103.10 đến BR-103.12)

| Mã | Quy tắc |
|---|---|
| BR-103.10 | Dòng bán lẻ nhập tay: tên 1 đến 100 ký tự sau khi cắt khoảng trắng (`REQUIRED`, `TOO_LONG`), số lượng nguyên từ 1 đến 99, đơn giá nguyên từ 1.000 đến 100.000.000 ₫ (`OUT_OF_RANGE`, sai kiểu là `INVALID_VALUE`). Thành tiền là `số lượng × đơn giá`. Một hóa đơn có tối đa 30 dòng bán lẻ (409 `INVOICE_LINE_LIMIT`). Không quản lý kho |
| BR-103.11 | **Người bán.** Không gửi `staffResourceId` thì mặc định là người làm của mục có `position` nhỏ nhất. Gửi một nhân viên thì phải là nhân viên (tài nguyên loại nhân viên) của chi nhánh hóa đơn và chưa ngừng dùng (`INVALID_VALUE` ở `staffResourceId`). Gửi `null` thì không ai có hoa hồng dòng này (BR-40) |
| BR-103.12 | Chỉ dòng bán lẻ sửa và xóa được, khi hóa đơn `draft` và không bị khóa (BR-103.9). Mỗi lần thêm, sửa, xóa tính lại tổng ngay trong transaction (BR-103.13, BR-103.16) và tăng `version` |

### Tính tiền (BR-103.13 đến BR-103.18)

| Mã | Quy tắc |
|---|---|
| BR-103.13 | **Thứ tự tính:** tạm tính → giảm giá → trừ cọc đã trả → còn phải thu. Số nguyên VND (`bigint`). Hàm thuần `invoiceTotals(lines, discount, depositPaidVnd)` ở `packages/shared`, FE và BE dùng chung (quy tắc 8), trả `subtotalVnd`, `discountVnd`, `totalVnd` (sau giảm), `depositPaidVnd`, `dueVnd` và `netVnd` của từng dòng (BR-103.17). `invoices` lưu các số này và ràng buộc DB giữ `total_vnd = subtotal_vnd − discount_vnd` và `due_vnd = total_vnd − deposit_vnd` |
| BR-103.14 | **Cọc đã trả** là tổng `payments.amount_vnd` của khoản cọc `succeeded` của lịch (BR-102.35) trừ tổng `refunds.amount_vnd` `approved` hoặc `done` của các khoản đó. Chỉ khoản đã trả và chưa hoàn được trừ; khoản `pending` không tính. Tính lại trong mỗi transaction ghi hóa đơn |
| BR-103.15 | **Giảm giá tay**, một lần trên cả hóa đơn: kiểu `percent` với số nguyên từ 1 đến 100, hoặc `amount` với số nguyên từ 1 đến tạm tính (`OUT_OF_RANGE`); lý do 1 đến 200 ký tự sau khi cắt khoảng trắng (`REQUIRED`, `TOO_LONG`). Phần trăm: `discountVnd` là phần nguyên của `tạm tính × phần trăm / 100`, làm tròn xuống tới đồng. Chỉ quản lý và chủ cơ sở đặt được (lễ tân: 403 `FORBIDDEN`). Đặt lại thay giảm giá cũ; gửi `null` để gỡ. Mỗi lần đổi giảm giá ghi một dòng nhật ký `invoice.discount_applied` cùng transaction, gồm cả lần gỡ (`after` rỗng); đặt y nguyên không ghi gì và không đổi `version`. Không có khuyến mãi tự động và voucher (BR-22) |
| BR-103.16 | **Giới hạn theo cọc.** Sau mọi thao tác ghi, tổng sau giảm phải không thấp hơn cọc đã trả: vi phạm thì 409 `INVOICE_TOTAL_BELOW_DEPOSIT` kèm `minTotalVnd` (bằng cọc đã trả), không ghi gì. Áp cho cả việc xóa một dòng bán lẻ khi giảm giá là số tiền. Khi có ví thì cọc thừa vào ví (BR-22) và giới hạn này bỏ |
| BR-103.17 | **Phân bổ giảm giá cho dòng** (BR-40): hàm thuần `allocateDiscount` chia `discountVnd` cho các dòng theo tỉ lệ thành tiền, mỗi dòng nhận phần nguyên làm tròn xuống; phần dư (nhỏ hơn số dòng) cộng cho dòng có thành tiền lớn nhất (bằng nhau thì dòng đứng trước). Tổng `netVnd` của các dòng luôn bằng tạm tính trừ giảm giá |
| BR-103.18 | **Còn phải thu bằng 0** (giảm giá hay cọc phủ hết): nút ở MH-29 là "Hoàn tất", gửi lần thu với `payments` rỗng; không tạo khoản thanh toán. Hóa đơn thành `paid`, lần thu `succeeded` với tổng 0, ghi `payment.collected` (không có phương thức) và `invoice.paid` (`payments` rỗng) như BR-103.30. Có khoản nào khi còn phải thu bằng 0: 409 `COLLECTION_TOTAL_MISMATCH` |

### Thu tiền (BR-103.19 đến BR-103.31)

| Mã | Quy tắc |
|---|---|
| BR-103.19 | **Lần thu** là các khoản có tổng đúng bằng còn phải thu của hóa đơn (tính lại ở máy chủ trong transaction); lệch thì 409 `COLLECTION_TOTAL_MISMATCH` kèm `dueVnd`. Phương thức là `cash`, `card` hoặc `transfer`, tối đa mỗi phương thức một khoản (trùng: 400 `INVALID_VALUE`); mỗi khoản nguyên lớn hơn 0 (`OUT_OF_RANGE`). Hóa đơn có tối đa một lần thu `pending` (chỉ mục duy nhất một phần). Tạo một dòng `payment_collections` và một dòng `payments` (`purpose = 'invoice'`, `invoice_id`, `appointment_id`, `collection_id`) cho mỗi khoản; `idempotency_key` của khoản là `invoice\|{collection_id}\|{method}` (BR-21) |
| BR-103.20 | **Idempotent và đồng thời.** Client gửi `idempotencyKey` (chuỗi 8 đến 100 ký tự `A-Z a-z 0-9 _ -`, sinh mới cho mỗi lần mở màn thu tiền hay mỗi lần đổi nội dung lần thu), duy nhất theo cơ sở (`payment_collections`). Gửi lại cùng khóa và cùng khoản: 200 cùng kết quả như lần đầu, không ghi thêm, ở mọi trạng thái của lần thu và của hóa đơn, kể cả sau khi `paid`; cùng khóa khác khoản: 409 `IDEMPOTENCY_KEY_REUSED`. Thứ tự kiểm: khóa trùng, `version` (BR-103.8), khóa sửa (BR-103.9), tổng khoản (BR-103.19). Hai người thu cùng lúc với hai khóa khác nhau: khóa dòng lịch rồi hóa đơn (BR-103.29) đưa họ nối tiếp, chỉ một lần được ghi; người sau nhận 409 `INVOICE_STALE` |
| BR-103.21 | **Tiền mặt:** `tenderedVnd` (tiền khách đưa) là số nguyên không nhỏ hơn khoản tiền mặt (`OUT_OF_RANGE` ở `tenderedVnd`); bỏ trống là đưa đúng số. Lưu `tendered_vnd`; tiền thối là `tendered_vnd − amount_vnd`, hàm thuần `cashChange`, hiện ở màn thu tiền và chi tiết. Phương thức khác không có `tenderedVnd` |
| BR-103.22 | **Thẻ:** ghi tay số tiền; không nối máy quẹt, không có mã giao dịch |
| BR-103.23 | **Không có chuyển khoản:** trong cùng transaction mọi khoản `succeeded` với `paid_at = Clock.now()`, lần thu `succeeded`, hóa đơn `paid` (`paid_at`, `collected_by`), rồi BR-103.30. Trả 200 kèm hóa đơn |
| BR-103.24 | **Có chuyển khoản:** cả lần thu ở `pending`, mọi khoản (kể cả tiền mặt và thẻ) ở `pending` và chưa ghi sổ cho tới khi chuyển khoản về. Khoản chuyển khoản nhận `provider`, `provider_ref` (mã 5 ký tự của `provider.createPayment`, như đặt cọc, BR-102.14) và trả `qrPayload`, `transferContent` ("SP {mã}"), `payeeName`. Hộp QR nói rõ: tiền mặt hay thẻ đã nhận thì giữ, chưa ghi sổ cho tới khi chuyển khoản về |
| BR-103.25 | **Đang chờ.** Hóa đơn bị khóa sửa (BR-103.9) và hiện "Chờ tiền về". Đóng hộp QR không hủy mã. Mã không hết hạn: tiền về lúc nào cũng được ghi (BR-103.27). MH-29 hỏi máy chủ mỗi 3 giây, như MH-15 (BR-102.19), tới khi `paid`. Khi `PAYMENT_SIMULATOR=true`, MH-29 có nút "Giả lập: tiền về" gọi route giả lập của nhân sự, đưa việc `payment-webhook` vào hàng đợi như BR-102.15; tắt thì 404 `NOT_FOUND` |
| BR-103.26 | **Đổi phương thức** hủy lần thu `pending` (hộp hỏi lại, D-14 mức 1): lần thu và mọi khoản thành `cancelled`, hóa đơn mở lại và sửa được, `version` tăng 1; ghi `cancelled_at`, `cancelled_by`. Lần thu không còn `pending` (đã `succeeded` hay `cancelled`): 409 `COLLECTION_NOT_PENDING` kèm `collectionStatus`. Lần thu mới dùng `idempotencyKey` khác. Hủy lần thu không ghi nhật ký thao tác; việc hủy hiện ở "Lịch sử" của hóa đơn |
| BR-103.27 | **Tiền về cho lần thu đang chờ.** Webhook hợp lệ của khoản chuyển khoản `pending`, lần thu `pending`, `amountVnd` bằng số tiền của khoản chuyển khoản (khác: 409 `PAYMENT_AMOUNT_MISMATCH`, không ghi gì): trong một transaction mọi khoản của lần thu thành `succeeded` (`paid_at = Clock.now()`), lần thu `succeeded`, hóa đơn `paid`, rồi BR-103.30. Trả `{ "result": "collected" }`. Webhook lặp trả `duplicate`, không ghi gì (BR-102.25) |
| BR-103.28 | **Tiền về cho lần thu đã hủy** (hay cho khoản chuyển khoản của một lần thu khác khi hóa đơn đã `paid`): ghi nhận khoản chuyển khoản đó `succeeded` (`paid_at`, outbox `payment.succeeded` có `purpose = 'invoice'`) rồi hoàn đủ ngay bằng `RefundService.createAuto` (`trigger = 'late_payment'`, số tiền bằng khoản, cùng nhánh hoàn muộn của BR-102.38, job `refund-pay`); nhật ký `payment.refunded` ghi người là "Hệ thống". Hóa đơn, lần thu và các khoản tiền mặt, thẻ của lần thu đã hủy giữ nguyên, `version` không đổi. Trả `{ "result": "refunded" }`. Không gửi thư |
| BR-103.29 | **Dùng chung webhook.** `POST /v1/payments/webhooks/{provider}` và mã chuyển khoản của đặt cọc (BR-102.21 đến BR-102.24); `withPaymentRef` tra `tenant_id` và `appointment_id` của khoản (khoản của hóa đơn có cả hai). **Thứ tự khóa của mọi đường ghi tiền:** dòng lịch, rồi dòng hóa đơn của lịch (nếu có), rồi dòng lần thu, rồi các dòng `payments` (theo `id` tăng dần). Webhook đặt cọc khóa thêm hóa đơn của lịch nếu có, nên không đổi kỳ vọng của E3 và các ca đặt cọc (AC-735 đến AC-748). Mọi đường ghi hóa đơn (hoàn thành, dòng bán lẻ, giảm giá, thu, hủy lần thu) cũng khóa dòng lịch trước, để không khóa chéo với hủy lịch, job dọn và webhook |
| BR-103.30 | **Thu xong** (BR-103.18, BR-103.23, BR-103.27), cùng transaction: hóa đơn `paid` với `paid_at` và `collected_by`; ghi nhật ký `payment.collected` (người là người tạo lần thu); ghi outbox `invoice.paid` (BR-103.31); nudge sau commit. Hóa đơn `paid` không sửa được: mọi thao tác ghi trừ gửi lại lần thu cùng khóa bị 409 `INVOICE_STALE` hay `INVOICE_LOCKED`. Sửa bằng hoàn tiền (BR-28, "Để sau") |
| BR-103.31 | Sự kiện outbox `invoice.paid` mang đủ dữ liệu cho sổ cái và hoa hồng: `invoiceId`, `number`, `branchId`, `appointmentId`, `customerId`, `paidAt`, `subtotalVnd`, `discountVnd`, `totalVnd`, `depositAppliedVnd`, `dueVnd`, `lines` (mỗi dòng `lineId`, `kind`, `description`, `quantity`, `unitPriceVnd`, `amountVnd`, `netVnd`, `staffResourceId`) và `payments` (mỗi khoản `paymentId`, `method`, `amountVnd`). Bước này không ghi `ledger_*` và không tính hoa hồng |

### Quyền, gói, cô lập, đồng thời (BR-103.32 đến BR-103.35)

| Mã | Quy tắc |
|---|---|
| BR-103.32 | **Quyền.** Mọi endpoint của nhóm (đọc và ghi): chủ cơ sở ở mọi chi nhánh đang dùng; quản lý và lễ tân ở chi nhánh trong phạm vi vào (BR-95.5). Kỹ thuật viên: 403 `FORBIDDEN`. Hóa đơn, lịch, lần thu ngoài phạm vi hay của cơ sở khác: 404 `NOT_FOUND` như id không có (BR-68.5). Riêng đặt giảm giá: quản lý và chủ cơ sở (BR-103.15). Có ở cả hai gói Sapio, không cần `@RequiresFeature` |
| BR-103.33 | **Gói.** Gói hết hạn (BR-82): 402 `SUBSCRIPTION_EXPIRED`; cơ sở bị khóa (BR-75): 403 `TENANT_LOCKED`; dùng thử (BR-81) không có lịch nên không có hóa đơn, danh sách rỗng. Webhook không kiểm gói: tiền đã chuyển phải được ghi nhận (BR-102.30) |
| BR-103.34 | **Cô lập.** `invoices`, `invoice_lines`, `invoice_counters`, `payment_collections` có `tenant_id`, RLS ENABLE và FORCE, khóa ngoại kèm `tenant_id`; `isolation-world.ts` có dòng của hai cơ sở; mọi route của nhóm nằm trong bảng ca cô lập (BR-68.11); `app_user` không có `DELETE` trên `invoices`, `invoice_counters`, `payment_collections`; trên `invoice_lines` chỉ xóa được dòng bán lẻ của hóa đơn nháp (trigger chặn phần còn lại) |
| BR-103.35 | **Đồng thời.** Mỗi ca dưới đây kết thúc với đúng một kết cục, không 500, không khóa chéo (`40P01`), không hai khoản trùng: hai người cùng thu (BR-103.20); thu với sửa hóa đơn (thêm, sửa, xóa dòng, giảm giá); webhook với đổi phương thức; webhook lặp (10 lần tuần tự và song song); hai người cùng hoàn thành một lịch (BR-103.3); nhiều lịch cùng chi nhánh hoàn thành song song (BR-103.4). Ca thua nhận 409 `INVOICE_STALE`, `COLLECTION_NOT_PENDING` hay kết quả `duplicate` |

### Danh sách, chi tiết, in (BR-103.36 đến BR-103.41)

| Mã | Quy tắc |
|---|---|
| BR-103.36 | **Danh sách (MH-31)** của một chi nhánh: lọc theo khoảng ngày địa phương `from` đến `to` (mặc định cả hai là hôm nay theo giờ chi nhánh, tối đa 92 ngày), theo phương thức (`cash`, `card`, `transfer`: hóa đơn có khoản của phương thức đó trong lần thu không `cancelled`), theo trạng thái (BR-103.37), và tìm. Ngày của hóa đơn là `paid_at` khi đã thu, không thì `created_at`. Tìm: dạng số hóa đơn (`HĐ-0187`, `hd187`, `0187`, `187`) khớp số thứ tự; còn lại khớp tên khách không phân biệt hoa thường hay số điện thoại chuẩn hóa (BR-61, BR-100.14). Sắp theo ngày giảm dần rồi `id`; 50 hóa đơn một trang, phân trang theo con trỏ |
| BR-103.37 | **Trạng thái hiển thị** `state`, suy ra khi đọc: `draft` "Chưa thu" (nháp không có lần thu `pending`), `awaiting_transfer` "Chờ tiền về" (có lần thu `pending`), `paid` "Đã thu". Lưu trong DB chỉ `draft` và `paid` |
| BR-103.38 | **Dòng tổng đầu trang** tính trên mọi hóa đơn khớp bộ lọc (không chỉ trang đang xem): số hóa đơn, "đã thu" (tổng `due_vnd` của hóa đơn `paid`), "chờ tiền về" (tổng `due_vnd` của hóa đơn `awaiting_transfer`). Mặc định bộ lọc là hôm nay nên dòng này là số của hôm nay |
| BR-103.39 | **Cột "Tổng thu"** là số đã thu (tổng khoản `succeeded`) với hóa đơn `paid`, và còn phải thu (`due_vnd`) với hóa đơn chưa thu hay chờ tiền về. Cột "Phương thức" liệt kê phương thức của lần thu không `cancelled`, rỗng khi chưa có |
| BR-103.40 | **Chi tiết** có: số, khách, giờ lịch, các dòng (kèm `netVnd`), giảm giá hiện tại (kiểu, mức, số tiền, lý do, người đặt), tổng, các khoản thanh toán của lần thu `succeeded` hay `pending` (phương thức, số tiền, tiền khách đưa và tiền thối của tiền mặt, mã chuyển khoản, giờ), và "Lịch sử" dạng dữ liệu có cấu trúc: hóa đơn nháp được tạo (người hoàn thành), giảm giá hiện tại, lần thu bắt đầu, lần thu bị hủy, thu xong. Không có ghi chú nội bộ của lịch (BR-62) |
| BR-103.41 | **In** dùng trang in của trình duyệt (`window.print()` và CSS `@media print`), không có tệp PDF. Bản in có tên cơ sở và chi nhánh, số hóa đơn, giờ, tên khách, các dòng, giảm giá, cọc, còn phải thu, các khoản thanh toán; không có thanh bên, nút, ghi chú nội bộ, số điện thoại |

## Luồng

Hoàn thành lịch và thu tiền không có chuyển khoản:

```mermaid
sequenceDiagram
  participant L as Lễ tân (MH-28, MH-29)
  participant A as API
  participant DB as PostgreSQL
  participant O as Outbox
  L->>A: POST appointments/{id}/complete (version)
  A->>DB: BEGIN, khóa lịch, completed, số HĐ, hóa đơn nháp, dòng, COMMIT
  A-->>L: 200 appointment, invoice
  L->>A: POST invoices/{id}/collections (idempotencyKey, payments)
  A->>DB: BEGIN, khóa lịch, hóa đơn, kiểm version, tổng khoản
  A->>DB: lần thu, khoản succeeded, hóa đơn paid, nhật ký, outbox invoice.paid, COMMIT
  A-->>L: 200 invoice paid
  O-->>O: invoice.paid (cho Sổ cái, Hoa hồng)
```

Thu có chuyển khoản và tiền về:

```mermaid
flowchart TD
  C[Thu: có khoản chuyển khoản] --> P[Lần thu pending, mọi khoản pending, hóa đơn khóa: Chờ tiền về]
  P --> Q[Hộp QR, MH-29 hỏi mỗi 3 giây]
  Q -->|đổi phương thức| X[Lần thu và khoản cancelled, hóa đơn sửa được]
  Q -->|webhook đúng số tiền| D[Mọi khoản succeeded, hóa đơn paid, invoice.paid]
  X -->|tiền về sau| R[Khoản chuyển khoản succeeded, hoàn đủ late_payment, nhật ký Hệ thống]
  D -->|webhook lặp| U[duplicate, không ghi gì]
```

## Tiêu chí chấp nhận

Mỗi dòng là ít nhất một test; tên test bắt đầu bằng mã quy tắc (`it('BR-103.20: ...')`). Cột "Bước" là bước làm ra dòng đó ([kế hoạch](../../../sessions/plans/invoices.md)). Số thứ tự tiếp từ AC-769. Đồng hồ giả dùng `Clock`.

**Dữ liệu:** `toc-may` và `la-sen` như ở [Nhân sự](./staff.md#tiêu-chí-chấp-nhận) và [Xếp ca](./shifts.md); `Clock` là Thứ Bảy 07/11/2026 10:45 giờ Việt Nam; chi nhánh Quận 3 của `toc-may`. Người dùng: Chính (chủ cơ sở), Hùng (quản lý Quận 3), Thu (lễ tân Quận 3), Vân (lễ tân Quận 7), Tâm (kỹ thuật viên). Lịch mẫu của chị Lê Thu Hà: Nhuộm tóc (Tóc ngắn 500.000 ₫) với Mai, `checked_in`, không cọc; lịch có cọc: cùng dịch vụ, cọc đã trả 100.000 ₫. Lịch nhóm: ba mục (Chị Hà, hai người đi cùng). Hóa đơn mẫu: nháp 620.000 ₫ gồm dòng Nhuộm 500.000 ₫ và "Dầu xả giữ màu 250 ml" 120.000 ₫ bán lẻ. Webhook trong các dòng dưới là thân đúng và chữ ký đúng khi không nói khác.

### Hoàn thành lịch và hóa đơn nháp (H1)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-769 | Lịch `checked_in` của chị Hà (Nhuộm tóc ngắn 500.000 ₫, Mai); lịch `in_service` dựng thẳng | `POST` hoàn thành với `version` hiện tại | 200 `appointment.status = 'completed'`, `completedAt = Clock`, `version` + 1, đúng một `appointment.changed`; `invoice` có `number` "HĐ-0001", `state = 'draft'`, `customer` là chị Hà, một dòng `service` ("Nhuộm tóc · Tóc ngắn", `quantity` 1, 500.000 ₫, người làm Mai), `totals` 500.000 ₫, `dueVnd` 500.000 ₫, `version` 1; hóa đơn và lịch cùng một transaction (lỗi chèn dòng thì lịch vẫn `checked_in`); không có sự kiện outbox `invoice.paid`; lịch `in_service` cho cùng kết quả | BR-103.1, BR-103.2, BR-103.5, BR-103.6 | H1 |
| AC-770 | Lịch ở `held`, `awaiting_deposit`, `confirmed`, `no_show`, `cancelled`; `version` cũ; Tâm (kỹ thuật viên); Vân (lễ tân Quận 7) với lịch Quận 3; cơ sở `la-sen`; gói hết hạn | `POST` hoàn thành | Năm trạng thái: 409 `DESK_BAD_STATUS` kèm `appointmentStatus`, không ghi gì; `version` cũ: 409 `DESK_STALE` kèm `currentVersion`; Tâm: 403 `FORBIDDEN`; Vân và `la-sen`: 404 `NOT_FOUND` như id không có; gói hết hạn: 402 `SUBSCRIPTION_EXPIRED`; lịch `checked_in` rồi "Bỏ check-in" sau khi hoàn thành: 409 `DESK_BAD_STATUS` | BR-103.1, BR-103.32, BR-103.33 | H1 |
| AC-771 | Lịch vừa hoàn thành (AC-769); hai lịch `checked_in` khác | `POST` hoàn thành lần hai với `version` cũ và mới; hai yêu cầu cùng lúc cho một lịch | Lần hai: 200 cùng hóa đơn (`id`, `number`), `version` của lịch và hóa đơn không đổi, không `appointment.changed`, không dòng mới; hai yêu cầu song song: một hóa đơn, cả hai 200 cùng `id`, một `appointment.changed`; ràng buộc duy nhất `(tenant_id, appointment_id)` chặn dòng thứ hai khi chèn thẳng | BR-103.3, BR-103.35 | H1 |
| AC-772 | Chi nhánh Quận 3 chưa có hóa đơn; chi nhánh Quận 7; 20 lịch `checked_in` ở Quận 3 | Hoàn thành ba lịch Quận 3 và một lịch Quận 7; rồi hoàn thành 20 lịch song song (20 kết nối); đặt bộ đếm ở 9999 rồi hoàn thành hai lịch | Quận 3: HĐ-0001, HĐ-0002, HĐ-0003; Quận 7: HĐ-0001; 20 lịch song song cho 20 số khác nhau, liên tục, không số trống; sau 9999: "HĐ-10000", "HĐ-10001"; transaction lùi (lỗi chèn dòng) không để lại số trống; chỉ mục duy nhất `(tenant_id, branch_id, number)` chặn số trùng khi chèn thẳng | BR-103.4, BR-103.35 | H1 |
| AC-773 | Lịch chuỗi Cắt rồi Nhuộm của chị Hà; lịch nhóm ba mục (Chị Hà, "Bé Na", "Chị Mai"); chủ cơ sở đổi giá Nhuộm sang 520.000 ₫ sau khi lịch đã đặt; chị khách lẻ | Hoàn thành từng lịch; đọc hóa đơn | Chuỗi: hai dòng theo `position`; nhóm: một hóa đơn, ba dòng, `guestName` rỗng với người đặt, "Bé Na" và "Chị Mai" với hai người còn lại; dòng giữ giá chốt 500.000 ₫; khách lẻ: `customer` rỗng, tên "Khách lẻ"; chi nhánh của hóa đơn là chi nhánh của lịch | BR-103.5, BR-103.6 | H1 |
| AC-774 | Lịch có cọc đã trả 100.000 ₫; lịch có cọc `pending`; lịch có cọc đã trả 100.000 ₫ và khoản hoàn `approved` 50.000 ₫; lịch không cọc | Hoàn thành từng lịch | `depositPaidVnd` lần lượt 100.000, 0, 50.000, 0; `dueVnd` = tổng trừ cọc (400.000 ₫, 500.000 ₫, 450.000 ₫, 500.000 ₫); cọc `pending` không bị trừ | BR-103.7, BR-103.14 | H1 |
| AC-775 | Bốn bảng mới; hai cơ sở | Kiểm cột và ràng buộc; chèn thẳng vào `invoices` với `total_vnd` sai, `version` 0, `status` lạ, `paid_at` lệch `status`, giảm giá thiếu một trong các cột `discount_*`; ghi sai cơ sở | Mỗi lỗi bị chặn bằng `check`; `app_user` có `SELECT`, `INSERT`, `UPDATE` và không có `DELETE` (trừ dòng bán lẻ của hóa đơn nháp ở `invoice_lines`); trigger chặn sửa dòng của hóa đơn `paid` và xóa dòng dịch vụ; ghi dòng của cơ sở B từ phiên A: `42501`; khóa ngoại kèm `tenant_id`; RLS ENABLE và FORCE | BR-103.13, BR-103.34 | H1 |
| AC-776 | Hàm thuần `invoiceTotals` và `allocateDiscount` ở `packages/shared`; ví dụ tạm tính 620.000 ₫ | Giảm 10%, 33%, 100%; số tiền 1, 620.000, 620.001; cọc 100.000 ₫; tạm tính 100.001 ₫ giảm 33%; test thuộc tính (fast-check) | 10%: 62.000 ₫; 100.001 × 33 / 100 = 33.000 ₫ (làm tròn xuống); 620.001: hàm ném `RangeError` (dịch vụ đổi thành `OUT_OF_RANGE`); `dueVnd` = `totalVnd − cọc`; với mọi đầu vào hợp lệ: `totalVnd` bằng `subtotalVnd − discountVnd`, `dueVnd ≥ 0`, tổng `netVnd` các dòng bằng `totalVnd`, mỗi `netVnd` từ 0 đến thành tiền dòng, không số thực; hàm không đọc `Clock`, không import Nest hay Drizzle | BR-103.13, BR-103.15, BR-103.17 | H1 |
| AC-777 | Lịch ở `checked_in`, `in_service`, `completed` có hóa đơn, `confirmed`, `held`; lịch `completed` có hóa đơn `paid` | `GET` chi tiết lịch ([Lịch lễ tân #2](../api/front-desk.md#2-chi-tiết-lịch-hẹn)); `GET` danh sách | `can.complete` là `true` chỉ ở `checked_in` và `in_service`; `invoice` là `null` ở lịch chưa hoàn thành, và `{ id, number, state }` ở lịch đã hoàn thành (`draft`, `awaiting_transfer`, `paid`); `can.checkIn` và `can.undoCheckIn` giữ nguyên nghĩa | BR-103.1, BR-100.13 | H1 |

### Dòng bán lẻ và giảm giá (H2)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-778 | Hóa đơn nháp của chị Hà (500.000 ₫, `version` 1), Thu (lễ tân) | `POST` dòng bán lẻ với tên rỗng, toàn dấu cách, 100 và 101 ký tự; số lượng 0, 1, 99, 100, 1,5; đơn giá 999, 1.000, 100.000.000, 100.000.001; thiếu trường; rồi dòng thứ 31 | Tên rỗng và dấu cách: `REQUIRED`; 101 ký tự: `TOO_LONG`; số lượng 0 và 100, đơn giá 999 và 100.000.001: `OUT_OF_RANGE`; 1,5: `INVALID_VALUE`; biên hợp lệ nhận; lỗi thì không đổi gì; dòng thứ 31: 409 `INVOICE_LINE_LIMIT`; mỗi dòng nhận làm `version` + 1, `amountVnd` = số lượng × đơn giá, tổng tính lại | BR-103.10, BR-103.12 | H2 |
| AC-779 | Như AC-778; nhân viên Mai (Quận 3), Lan (Quận 7), nhân viên đã ngừng dùng | `POST` dòng bán lẻ không gửi `staffResourceId`; gửi Mai; gửi `null`; gửi Lan; gửi người đã ngừng dùng; gửi id không phải nhân viên | Không gửi: người bán là Mai (người làm của mục `position` nhỏ nhất); gửi Mai: Mai; `null`: rỗng; Lan, người ngừng dùng, id không phải nhân viên: 400 `INVALID_VALUE` ở `staffResourceId`; lịch nhóm: mặc định là người của mục đầu | BR-103.11 | H2 |
| AC-780 | Hóa đơn nháp có dòng dịch vụ và một dòng bán lẻ | `PUT` dòng bán lẻ (đổi tên, số lượng, giá, người bán); `PUT` và `DELETE` dòng dịch vụ; `DELETE` dòng bán lẻ; `version` cũ | Sửa và xóa dòng bán lẻ: 200 hóa đơn mới, `version` + 1, tổng tính lại; dòng dịch vụ: 409 `INVOICE_LINE_FIXED`; `version` cũ: 409 `INVOICE_STALE` kèm `currentVersion`, không ghi gì; dòng của hóa đơn khác hay của cơ sở khác: 404 `NOT_FOUND` | BR-103.5, BR-103.8, BR-103.12 | H2 |
| AC-781 | Hóa đơn nháp tạm tính 620.000 ₫; Hùng (quản lý), Chính (chủ cơ sở), Thu (lễ tân) | `PUT` giảm giá: `percent` 0, 1, 50, 100, 101, 12,5; `amount` 0, 1, 620.000, 620.001; lý do rỗng, 200 và 201 ký tự; Thu đặt giảm giá | Biên hợp lệ nhận (`percent` 1 đến 100 nguyên; `amount` 1 đến tạm tính; lý do 1 đến 200); 0 và 101 và 620.001: `OUT_OF_RANGE`; 12,5: `INVALID_VALUE`; lý do rỗng: `REQUIRED`; 201 ký tự: `TOO_LONG`; Thu: 403 `FORBIDDEN`, không ghi gì; giảm 33% của 100.001 ₫ là 33.000 ₫ (làm tròn xuống) | BR-103.15 | H2 |
| AC-782 | Hóa đơn có giảm giá 10% | `PUT` giảm giá 20%; `PUT` y nguyên; `PUT` với `discount: null`; đọc nhật ký bằng chủ cơ sở | Ba lần đổi ghi ba dòng `invoice.discount_applied` cùng transaction với việc đổi, người là người đặt, `data` có `invoiceNumber`, `before` và `after` (`kind`, `value`, `amountVnd`, `reason`; `after` rỗng khi gỡ); lần y nguyên không ghi dòng nào và không đổi `version`; câu "Chi tiết" đúng ví dụ ở [Nhật ký thao tác](./audit-log.md); lỗi thì không có dòng nhật ký | BR-103.15, BR-63.8 | H2 |
| AC-783 | Hóa đơn tạm tính 620.000 ₫, cọc đã trả 100.000 ₫ (tổng sau giảm không được dưới 100.000 ₫) | `PUT` giảm 100%; `PUT` giảm 520.000 ₫ và 520.001 ₫; đặt giảm 500.000 ₫ rồi xóa dòng bán lẻ 120.000 ₫; hóa đơn không cọc giảm 100% | 100% và 520.001 ₫: 409 `INVOICE_TOTAL_BELOW_DEPOSIT` kèm `minTotalVnd` 100.000, không ghi gì; 520.000 ₫: nhận, `totalVnd` 100.000, `dueVnd` 0; xóa dòng làm tổng dưới cọc: 409 cùng mã, dòng còn nguyên; không cọc giảm 100%: nhận, `dueVnd` 0 | BR-103.16 | H2 |
| AC-784 | Hóa đơn 620.000 ₫ gồm dòng Nhuộm 500.000 ₫ và một dòng bán lẻ 120.000 ₫; hóa đơn ba dòng 100.000 ₫ | `PUT` giảm giá 100.000 ₫ rồi đọc `lines[].netVnd`; hóa đơn ba dòng giảm 100 ₫ | Giảm theo tỉ lệ thành tiền, mỗi dòng làm tròn xuống: 80.645 ₫ và 19.354 ₫, phần dư 1 ₫ cho dòng lớn nhất; `netVnd` là 419.354 ₫ và 100.646 ₫, tổng 520.000 ₫; ba dòng bằng nhau giảm 100 ₫: 34, 33, 33 ₫ (phần dư cho dòng đứng trước); `netVnd` nằm trong `invoice.paid` (AC-792) | BR-103.17 | H2 |
| AC-785 | Hóa đơn không cọc, giảm 100%, `dueVnd` 0; hóa đơn có cọc 100.000 ₫ phủ hết (giảm 520.000 ₫) | `POST` lần thu với `payments` rỗng; `POST` với một khoản tiền mặt; chỉ khoản có số tiền 0 | `payments` rỗng: 200, hóa đơn `paid`, một lần thu `succeeded` tổng 0, không dòng `payments`, một `payment.collected` không có phương thức, `invoice.paid` có `payments` rỗng; có khoản khi còn phải thu 0: 409 `COLLECTION_TOTAL_MISMATCH` kèm `dueVnd` 0; hóa đơn còn phải thu lớn hơn 0 mà gửi rỗng: 409 cùng mã | BR-103.18 | H2 |

### Thu tiền mặt và thẻ (H2)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-786 | Hóa đơn nháp 620.000 ₫ không cọc | `POST` lần thu một khoản tiền mặt 620.000 ₫, `tenderedVnd` 700.000 ₫ | 200; hóa đơn `paid`, `paid_at = Clock`, `collected_by` là người thu; một lần thu `succeeded`; một `payments` `succeeded` (`purpose = 'invoice'`, `method = 'cash'`, `tendered_vnd` 700.000, tiền thối 80.000 ở thân trả về, `idempotency_key` `invoice\|{collection}\|cash`); một `payment.collected` và một `invoice.paid` cùng transaction; không có `appointment.changed` | BR-103.19, BR-103.21, BR-103.23, BR-103.30 | H2 |
| AC-787 | Hóa đơn nháp 520.000 ₫ còn phải thu (cọc 100.000 ₫) | `POST` lần thu: tiền mặt 320.000 ₫ (khách đưa 500.000 ₫) và thẻ 200.000 ₫; rồi các biến thể: tổng 519.999 và 520.001; hai khoản tiền mặt; khoản 0; `tenderedVnd` 319.999; `tenderedVnd` bỏ trống; phương thức `wallet` và `gateway` | Ca đầu: hai khoản `succeeded`, tiền thối 180.000 ₫; tổng lệch: 409 `COLLECTION_TOTAL_MISMATCH` kèm `dueVnd` 520.000; hai khoản cùng phương thức: 400 `INVALID_VALUE`; khoản 0: `OUT_OF_RANGE`; `tenderedVnd` nhỏ hơn khoản: 400 `OUT_OF_RANGE` ở `payments.0.tenderedVnd`; bỏ trống là đưa đúng số, tiền thối 0; `wallet`, `gateway`: `INVALID_VALUE`; lỗi thì không ghi gì | BR-103.19, BR-103.21, BR-103.22 | H2 |
| AC-788 | Như AC-786 | Gửi lại cùng `idempotencyKey` và cùng khoản: tuần tự hai lần, 10 lần song song, và sau khi hóa đơn đã `paid`; gửi cùng khóa với khoản khác | Mọi lần 200 cùng một thân (cùng `collection.id`); đúng một lần thu, một bộ `payments`, một `payment.collected`, một `invoice.paid`, `version` hóa đơn tăng đúng 1; khác khoản: 409 `IDEMPOTENCY_KEY_REUSED`, không ghi gì | BR-103.20 | H2 |
| AC-789 | Hai lễ tân (Thu, Hùng) mở cùng hóa đơn nháp, cùng `version` | Hai `POST` lần thu với hai khóa khác nhau, ép hai thứ tự bằng điểm dừng trong test | Đúng một lần được ghi; người sau nhận 409 `INVOICE_STALE` kèm `currentVersion`; một bộ `payments`, một `invoice.paid`; người sau tải lại thấy `paid`; không 500 | BR-103.20, BR-103.35 | H2 |
| AC-790 | Hóa đơn nháp; lễ tân sửa hóa đơn trong lúc người kia thu | `POST` lần thu song song với thêm dòng bán lẻ, với đặt giảm giá, với xóa dòng bán lẻ, với sửa dòng; ép hai thứ tự bằng điểm dừng | Mỗi ca có đúng một người thắng: thu trước thì sửa nhận `INVOICE_STALE` (hay `INVOICE_LOCKED` kèm `paid` khi gửi `version` mới), hóa đơn giữ nguyên; sửa trước thì thu với `version` cũ nhận `INVOICE_STALE`; không bao giờ có lần thu mà tổng khoản khác `due_vnd` lúc ghi | BR-103.8, BR-103.9, BR-103.35 | H2 |
| AC-791 | Hóa đơn đã `paid` (AC-786) | Thêm dòng bán lẻ, sửa, xóa, giảm giá, thu lần nữa với khóa mới, mỗi lần với `version` hiện tại và `version` cũ; đọc dữ liệu | `version` hiện tại: 409 `INVOICE_LOCKED` kèm `reason = 'paid'`; `version` cũ: 409 `INVOICE_STALE`; không đường nào sửa được; hóa đơn, dòng và khoản nguyên vẹn | BR-103.9, BR-103.30 | H2 |
| AC-792 | Hóa đơn thu xong bằng tiền mặt 320.000 ₫ và thẻ 200.000 ₫ có giảm giá và cọc | Đọc nhật ký và hàng đợi outbox | `payment.collected`: `data` có `invoiceNumber`, `dueVnd`, `payments` (`method`, `amountVnd`); đối tượng "HĐ-… · khách"; người là người thu. `invoice.paid` có đúng các trường của BR-103.31 (`lines[].netVnd`, `depositAppliedVnd`, `payments`) và ghi cùng transaction với `paid`; không có dòng `ledger_*`; câu "Chi tiết" đúng ví dụ | BR-103.30, BR-103.31 | H2 |

### Chuyển khoản QR và webhook (H5a)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-793 | Hóa đơn nháp 520.000 ₫ còn phải thu | `POST` lần thu: tiền mặt 100.000 ₫ và chuyển khoản 420.000 ₫ | 200 `collection.status = 'pending'`, mọi khoản `pending`; khoản chuyển khoản có `providerRef` 5 ký tự trong bảng 31 ký tự, `qrPayload`, `transferContent` "SP {mã}", `payeeName` "SAPIO PAY · TOC MAY", không có trường hết hạn; hóa đơn `state = 'awaiting_transfer'`, `version` + 1; chưa có `paid_at`, `payment.collected`, `invoice.paid`; tiền mặt chưa vào sự kiện nào | BR-103.24, BR-103.25 | H5a |
| AC-794 | Hóa đơn `awaiting_transfer` | Thêm, sửa, xóa dòng, giảm giá, thu lần nữa (khóa mới); gửi lại cùng khóa của lần thu đang chờ; `GET` chi tiết nhiều lần | Ghi với `version` hiện tại: 409 `INVOICE_LOCKED` kèm `reason = 'awaiting_transfer'`; gửi lại cùng khóa: 200 cùng thân (`pending`, cùng mã); đọc không đổi gì, `version` giữ nguyên; thân chi tiết có `collection` đang chờ kèm thông tin QR để mở lại hộp | BR-103.20, BR-103.25 | H5a |
| AC-795 | Lần thu `pending` (tiền mặt 100.000 ₫, chuyển khoản 420.000 ₫), `Clock` 10:50 | `POST` webhook đúng với `amountVnd` 420.000 | 200 `{ "result": "collected" }`; cả hai khoản `succeeded` với `paid_at` 10:50, lần thu `succeeded`, hóa đơn `paid`, `version` + 1; một `payment.collected` (người là người tạo lần thu) và một `invoice.paid` có cả hai khoản; `GET` chi tiết trả `paid`; webhook tới sau 3 ngày vẫn ghi nhận (mã không hết hạn) | BR-103.25, BR-103.27, BR-103.30 | H5a |
| AC-796 | Như AC-795 | Cùng một webhook 10 lần tuần tự; rồi 10 lần song song (Postgres thật, 10 kết nối) trên một hóa đơn mới | Một `collected`, chín `duplicate`; đúng một bộ `payments` `succeeded`, một `invoice.paid`, một `payment.collected`, `version` hóa đơn tăng đúng 1; không 500, không khóa chết | BR-103.27, BR-103.29 | H5a |
| AC-797 | Lần thu `pending`; chuyển khoản 420.000 ₫ | Webhook `amountVnd` 520.000 (tổng cả lần thu), 419.999, 420.001; chữ ký sai; `providerRef` không có | 409 `PAYMENT_AMOUNT_MISMATCH` cho ba số; 401 `WEBHOOK_SIGNATURE_INVALID`; 404 `PAYMENT_NOT_FOUND`; không ghi gì, lần thu vẫn `pending` | BR-103.27, BR-102.22 | H5a |
| AC-798 | Lần thu `pending` có tiền mặt và chuyển khoản | `POST` hủy lần thu với `version` hiện tại; rồi `POST` lần thu mới với khóa khác; rồi hủy lần thu đã `cancelled`; hủy lần thu đã `succeeded`; `version` cũ | Hủy: 200, lần thu và hai khoản `cancelled`, `cancelled_by`, hóa đơn `draft`, sửa được, `version` + 1; lần thu mới được tạo; hủy lần đã `cancelled` hay `succeeded`: 409 `COLLECTION_NOT_PENDING` kèm `collectionStatus`; `version` cũ: 409 `INVOICE_STALE`; không có dòng nhật ký thao tác; chi tiết có hai mục "Lịch sử" (bắt đầu, hủy) | BR-103.26, BR-103.8 | H5a |
| AC-799 | Lần thu đã `cancelled` (AC-798) với khoản chuyển khoản 420.000 ₫ | Webhook đúng | 200 `{ "result": "refunded" }`; khoản chuyển khoản `succeeded` với `paid_at`; khoản tiền mặt vẫn `cancelled`; hóa đơn vẫn `draft`, `version` không đổi; một `refunds` `approved` 420.000 ₫ (`trigger = 'late_payment'`) rồi `done` sau job `refund-pay`; `provider.refund` gọi một lần; outbox `payment.succeeded` (`purpose = 'invoice'`), `refund.approved`, `refund.done`; một dòng `payment.refunded` người là "Hệ thống"; không thư | BR-103.28 | H5a |
| AC-800 | Lần thu 1 đã hủy; lần thu 2 bằng tiền mặt đã `paid` | Webhook của lần thu 1 | `refunded` như AC-799; hóa đơn vẫn `paid`, dữ liệu của lần thu 2 không đổi; webhook lặp: `duplicate`, một khoản hoàn | BR-103.28 | H5a |
| AC-801 | Lần thu `pending` | Webhook cùng lúc với hủy lần thu, ép hai thứ tự bằng điểm dừng | Hủy trước: webhook ra `refunded`; webhook trước: hủy nhận 409 `COLLECTION_NOT_PENDING` (`succeeded`), hóa đơn `paid`; mỗi ca đúng một kết cục, không 500, không `40P01`, không hai khoản hoàn; thứ tự khóa lịch, hóa đơn, lần thu, khoản | BR-103.29, BR-103.35 | H5a |
| AC-802 | Khoản cọc `pending` và khoản của hóa đơn trên cùng một lịch (dựng thẳng); cơ sở `toc-may` ở các tình trạng gói hết hạn, dùng thử, bị khóa; test quét mã | Webhook của khoản cọc; webhook của khoản hóa đơn; đọc mã của module thanh toán | Webhook cọc cho cùng kết quả như AC-736 đến AC-748 (E3 giữ nguyên); khoản hóa đơn ghi nhận ở cả ba tình trạng, không 402, không 403; mã chuyển khoản duy nhất toàn bảng cho cả hai mục đích; mọi truy vấn qua `withPaymentRef` hay `withTenant`, không đường tắt bỏ qua RLS; thứ tự khóa kiểm bằng test quét mã | BR-103.29, BR-102.30 | H5a |
| AC-803 | `PAYMENT_SIMULATOR` tắt rồi bật; lần thu `pending`; lần thu `cancelled`; lần thu `succeeded` | `POST` giả lập của nhân sự với `repeat` 1, 10, 11, 0, thiếu thân; Tâm gọi | Tắt: 404 `NOT_FOUND` như route không tồn tại; bật: 202 `{ "queued": n }`, mỗi việc `payment-webhook` gửi webhook ký đúng; lần thu `cancelled` giả lập được (để thử tiền về muộn); khoản đã `succeeded`: 409 `PAYMENT_ALREADY_PAID`; 11 và 0: `OUT_OF_RANGE`; Tâm: 403; `GET` chi tiết có `simulator` đúng với biến môi trường | BR-103.25, BR-102.15 | H5a |

### Quyền, gói, cô lập (H1, H2, H4, H5a)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-804 | Chính (chủ), Hùng (quản lý Quận 3), Thu (lễ tân Quận 3), Vân (lễ tân Quận 7), Tâm (kỹ thuật viên), thành viên đã gỡ; hóa đơn ở Quận 3 và Quận 7 | Gọi mọi endpoint của nhóm (đọc và ghi) với từng người | Chính: cả hai chi nhánh; Hùng và Thu: chỉ Quận 3, hóa đơn Quận 7 trả 404 `NOT_FOUND` như id không có; Vân ngược lại; Tâm: 403 `FORBIDDEN` ở mọi endpoint; thành viên đã gỡ: 404; đặt giảm giá chỉ Hùng và Chính; hai gói Sapio đều dùng được, không `PLAN_FEATURE_REQUIRED` | BR-103.32 | H1, H2, H4, H5a |
| AC-805 | Gói hết hạn; cơ sở bị khóa; dùng thử | Gọi các endpoint; webhook của khoản hóa đơn khi hết hạn | Hết hạn: 402 `SUBSCRIPTION_EXPIRED`; khóa: 403 `TENANT_LOCKED`; dùng thử: danh sách rỗng, không có hóa đơn; webhook vẫn ghi nhận khi hết hạn hay khóa | BR-103.33 | H1, H4, H5a |
| AC-806 | Hóa đơn, dòng, lần thu, khoản của hai cơ sở; test quét mã | Chạy bộ ca cô lập (AC-417) và kiểm điều kiện (AC-427) | Mọi route của nhóm nằm trong `ROUTES`, webhook vẫn trong `EXEMPT`; `invoices`, `invoice_lines`, `invoice_counters`, `payment_collections` trong `isolation-world.ts` với `MARK_B`; ghi sai cơ sở: `42501`; id của cơ sở B ở mọi endpoint: 404; thêm route mà không có ca thì AC-417 đỏ | BR-103.34 | H1, H2, H4, H5a |

### Danh sách, chi tiết, in (H4)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-807 | Bốn hóa đơn Quận 3 hôm nay (một `paid` lúc 10:48, một `awaiting_transfer`, hai `draft`), một hóa đơn `paid` hôm qua, một hóa đơn ở Quận 7 | `GET` danh sách không tham số; `from` và `to` hôm qua; `from` sau `to`; khoảng 93 ngày | Mặc định chỉ bốn hóa đơn hôm nay (theo giờ chi nhánh, ranh giới 00:00); hóa đơn `paid` tính theo `paid_at`, nháp theo `created_at`; hôm qua: một hóa đơn; `from` sau `to` và 93 ngày: 400 `OUT_OF_RANGE`; sắp theo ngày giảm dần; `range` trả khoảng đã dùng; không có hóa đơn Quận 7 | BR-103.36 | H4 |
| AC-808 | Như AC-807 (đã thu 520.000 ₫ và 80.000 ₫; chờ tiền về 150.000 ₫) | Đọc `summary`; đổi bộ lọc sang một phương thức | `summary` gồm số hóa đơn, `collectedVnd` (tổng `due_vnd` của hóa đơn `paid`) và `awaitingTransferVnd`, tính trên mọi hóa đơn khớp bộ lọc kể cả khi có hơn 50 hóa đơn; lọc theo phương thức thì số đổi theo | BR-103.38 | H4 |
| AC-809 | Hóa đơn đủ trạng thái và phương thức (tiền mặt, thẻ, chuyển khoản, kết hợp, lần thu đã hủy) | Lọc `status` `draft`, `awaiting_transfer`, `paid`; `method` `cash`, `card`, `transfer`; kết hợp; giá trị lạ | `state` đúng ba giá trị; hóa đơn nháp không khớp phương thức nào; lần thu `cancelled` không tính vào phương thức; kết hợp lọc là "và"; giá trị lạ: 400 `INVALID_VALUE`; cột "Tổng thu" là số đã thu với `paid` và `dueVnd` với hai trạng thái còn lại | BR-103.36, BR-103.37, BR-103.39 | H4 |
| AC-810 | Khách "Nguyễn Bảo An" (0903 221 456), "Lê Thu Hà", khách lẻ; hơn 120 hóa đơn | Tìm `HĐ-0187`, `hd187`, `0187`, `187`; `bao an`; `0903221456` và `+84903221456`; `zzz`; đi hết các trang | Bốn dạng số cho cùng hóa đơn; tên không phân biệt hoa thường; hai dạng số điện thoại cho cùng khách; `zzz` trả danh sách rỗng; 50 hóa đơn mỗi trang, `nextCursor` đục, `null` ở trang cuối, không trùng không sót; con trỏ sai: 400 `VALIDATION_FAILED` | BR-103.36 | H4 |
| AC-811 | Hóa đơn `paid` có giảm giá 10%, cọc, tiền mặt (khách đưa 500.000 ₫) và thẻ; hóa đơn có lần thu bị hủy; lịch chưa có hóa đơn | `GET` chi tiết ([Hóa đơn #3](../api/invoices.md#3-chi-tiết-hóa-đơn)); `GET` theo lịch (#4) | Có `lines` kèm `netVnd`, `discount` (kiểu, mức, số tiền, lý do, người đặt), `totals`, `payments` (tiền khách đưa, tiền thối, mã chuyển khoản, giờ), `history` có cấu trúc theo giờ (nháp được tạo, giảm giá, lần thu bắt đầu, bị hủy, thu xong); không có ghi chú nội bộ; #4 của lịch chưa hoàn thành: 404 `NOT_FOUND` | BR-103.40 | H4 |

### Màn hình (H3, H4, H5b, H6a, H6b)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-812 | MH-29 ở `/app/toc-may/checkout/{appointmentId}`, Thu (lễ tân), Hùng (quản lý); hóa đơn nháp 620.000 ₫ có cọc 100.000 ₫ | Thêm dòng bán lẻ (giá trị sai, giá trị đúng); đặt giảm giá bằng Hùng; thu tiền mặt (khách đưa 500.000 ₫) và thẻ; bấm "Thu" hai lần liền; hóa đơn đổi từ máy khác | Đúng chữ ở [Hóa đơn (MH-29, MH-31)](../screens/invoices.md#mh-29-thu-tiền): lỗi dưới ô theo `OUT_OF_RANGE`, `TOO_LONG`; Thu thấy ô giảm giá khóa kèm câu "Cần quản lý"; tiền thối hiện ngay; nút "Thu {tiền}" khóa khi tổng khoản lệch, hiện thiếu hay thừa bao nhiêu; hai lần bấm gửi cùng `idempotencyKey`, một lần ghi; `INVOICE_STALE` tải lại hóa đơn và hiện toast; thu xong chuyển sang chi tiết hóa đơn; không câu nào hiện mã BR | BR-103.10, BR-103.15, BR-103.19 đến BR-103.22 | H3 |
| AC-813 | MH-29 ở các hóa đơn: còn phải thu 0 (giảm giá phủ hết); đã `paid`; lịch chưa hoàn thành; Tâm (kỹ thuật viên); lỗi 5xx | Mở trang; bấm nút chính | Còn phải thu 0: nút "Hoàn tất", không có khối phương thức; đã `paid`: chuyển tới chi tiết hóa đơn; lịch chưa hoàn thành: câu "Lịch này chưa hoàn thành" kèm nút về lịch; Tâm: trang "Thu tiền do lễ tân, quản lý và chủ cơ sở làm"; 5xx: giữ trạng thái, hiện `requestId` | BR-103.18, BR-103.32 | H3 |
| AC-814 | MH-29 ở 1440×900 và 390×844, sáng và tối | Playwright với axe; chụp | Không vi phạm mức nghiêm trọng; một `h1`; trạng thái "Đủ {tiền}" qua vùng `role="status"`; nút xóa khoản có tên đọc được; chữ đạt tương phản 4,5 : 1; ảnh đã so với bản vẽ `ThuTien` | BR-103.19 | H3 |
| AC-815 | Hộp QR của MH-29 với lần thu có tiền mặt và chuyển khoản; simulator bật | Bấm "Hiện mã QR"; đóng hộp rồi mở lại; "Đổi phương thức"; "Giả lập: tiền về"; chờ 3 giây | Hộp có "Chuyển khoản {tiền}", QR từ `qrPayload`, "Nội dung" "SP {mã}", "Người nhận", không có hạn; câu "Tiền mặt {tiền} đã nhận thì giữ lại, chưa ghi sổ cho tới khi chuyển khoản về." chỉ khi lần thu có khoản khác chuyển khoản; đóng hộp không hủy mã, mở lại ra đúng mã; "Đổi phương thức" hỏi lại rồi hủy lần thu; trang hỏi mỗi 3 giây và chuyển sang chi tiết hóa đơn khi `paid`; trang hỏi lại một lần khi thẻ hiện lại; `INVOICE_LOCKED` hiện câu "Hóa đơn đang chờ tiền về" | BR-103.24 đến BR-103.26 | H5b |
| AC-816 | MH-31 ở `/app/toc-may/invoices`, Hùng; dữ liệu như AC-807 | Mở trang; lọc, tìm; điện thoại 390 | Đúng chữ ở [Hóa đơn (MH-29, MH-31)](../screens/invoices.md#mh-31-hóa-đơn): dòng tổng "Hôm nay: 4 hóa đơn, đã thu …, chờ tiền về …", chip ngày, phương thức, trạng thái, ô tìm; cột Số, Giờ, Khách, Tổng thu, Phương thức, Trạng thái; thẻ trên điện thoại; trạng thái rỗng, lỗi, đang tải; không nút "Xuất CSV"; axe không vi phạm mức nghiêm trọng; ảnh so với bản vẽ `HoaDonDanhSach` | BR-103.36 đến BR-103.39 | H4 |
| AC-817 | MH-31 chi tiết `/invoices/{id}` của hóa đơn `paid` và `awaiting_transfer` | Mở; bấm "In" | Dòng, khoản, tổng, lịch sử đúng chữ của màn; hóa đơn chờ tiền về có nút "Mở mã QR"; nút "In" gọi `window.print()`; bản in theo `@media print` không có thanh bên, nút, số điện thoại, ghi chú; không nút "Yêu cầu hoàn tiền"; axe; ảnh so với bản vẽ `HoaDonChiTiet` | BR-103.40, BR-103.41 | H4 |
| AC-818 | MH-24 và MH-28 ở lịch `checked_in`, `completed` chưa thu, `completed` đã thu; mở hai cửa sổ | Bấm "Hoàn thành và thu tiền"; xác nhận; mở lại lịch; cửa sổ kia xem lịch đó | Nút chỉ khi `can.complete`; hộp hỏi "Hoàn thành lịch {HH:mm} của {khách}?" nêu hóa đơn nháp được tạo và không hoàn tác được; xác nhận chuyển tới MH-29; lịch `completed`: nút "Thu tiền" (chưa thu) hay "Mở hóa đơn" (đã thu); `DESK_STALE` tải lại bảng; cửa sổ kia đổi trạng thái theo `appointment.changed` không cần tải lại; axe | BR-103.1, BR-103.3 | H6a |
| AC-819 | Cơ sở tạo mới bằng đăng ký, dữ liệu riêng, simulator bật; hai cửa sổ trình duyệt | e2e `invoices.spec.ts`: check-in, hoàn thành, thêm bán lẻ, giảm giá bằng quản lý, thu tiền mặt; lịch khác thu kết hợp tiền mặt và QR rồi giả lập; lịch khác hủy lần thu rồi giả lập; hai cửa sổ cùng bấm Thu; danh sách | Hóa đơn đúng số `HĐ-0001`, `HĐ-0002`, `HĐ-0003`; thu tiền mặt chuyển sang chi tiết "Đã thu"; QR: "Chờ tiền về" rồi "Đã thu" không tải lại; hủy lần thu rồi giả lập: hóa đơn vẫn chưa thu, nhật ký của chủ có `payment.refunded` người "Hệ thống"; hai cửa sổ: một thu được, cửa sổ kia hiện "Hóa đơn vừa được thay đổi" và tải lại thấy đã thu; MH-31 có đủ ba trạng thái và dòng tổng đúng; `repeat` 10 vẫn một lần ghi | BR-103.1, BR-103.20, BR-103.25, BR-103.28 | H6b |

## Liên quan

- Màn hình: [Hóa đơn (MH-29, MH-31)](../screens/invoices.md), [Lịch lễ tân](../screens/front-desk.md) (MH-24, MH-28), [Danh sách màn hình](../screens/index.md)
- API: [Hóa đơn](../api/invoices.md), [Thanh toán cọc](../api/payments.md#3-webhook-thanh-toán) (webhook dùng chung), [Lịch lễ tân](../api/front-desk.md)
- Bảng: `invoices`, `invoice_lines`, `invoice_counters`, `payment_collections`, `payments`, `refunds` trong [ERD](../architecture/erd.md#81-hóa-đơn-và-thanh-toán)
- Quy tắc gốc: BR-12, BR-20 đến BR-22, BR-26, BR-28, BR-40, BR-45, BR-46, BR-63 trong [Quy tắc nghiệp vụ](./business-rules.md); đặt cọc: [Đặt cọc và hoàn cọc](./deposit.md); nhật ký: [Nhật ký thao tác](./audit-log.md); quyết định: [D-09](../decisions/d09-mock-payment-provider.md), [D-14](../decisions/d14-confirm-and-free-slot-patterns.md), [T-10](../decisions/t10-payment-provider.md)
