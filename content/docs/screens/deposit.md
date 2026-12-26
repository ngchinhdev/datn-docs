---
title: Trả tiền cọc (MH-15)
description: Đặc tả màn trả cọc của khách - QR, số tiền, nội dung chuyển khoản, đếm ngược giữ chỗ, hỏi máy chủ mỗi 3 giây, kết quả đã xác nhận, tiền về muộn vẫn xác nhận, đã hoàn kèm giờ gợi ý, nút giả lập chuyển khoản.
---

| | MH-15 Trả tiền cọc |
|---|---|
| Route | `[tenant].<domain>/book/pay?appointment=[id]` |
| Người dùng | Khách đã xác nhận mã email (có phiên khách) |
| Mock | `/mock/toc-may/book/pay` |
| Bản vẽ | `design/screens/KhachTraCoc.dc.html` (ba trạng thái: mã QR và đếm ngược, đã nhận cọc, tiền về sau khi chỗ đã mất) |
| Mức | Vẽ |
| Trạng thái | **Đã chốt** |

Nghiệp vụ: [Đặt cọc và hoàn cọc](../features/deposit.md). API: [Thanh toán cọc](../api/payments.md). Luồng đặt lịch ở [Trang đặt lịch](./booking.md); sau khi bấm "Xác nhận đặt lịch" ở bước Xác nhận, lịch có cọc chuyển tới đây (BR-102.12). Khung chung theo [Danh sách màn hình](./index.md).

MH-15 là trang của khách trên tên miền con của cơ sở ([T-16](../decisions/t16-tenant-subdomains.md)): đầu trang có chữ viết tắt, tên và màu nhấn của cơ sở, không có thanh bên, gắn `noindex`. Cơ sở bị khóa chỉ hiện trang tạm ngưng (MH-10). Cơ sở hết gói vẫn đọc được trang (BR-102.30): tiền đã chuyển phải được ghi nhận.

## Mock và web

| Phần | Ở mock | Ở web |
|---|---|---|
| Dữ liệu | Bản nháp đặt lịch trong bộ nhớ, `MOCK_NOW` | #1 mỗi 3 giây (BR-102.19); `serverNow` cho đếm ngược |
| QR | Hình tĩnh | `qrPayload` của #1 dựng thành QR ở trình duyệt |
| Nút "Giả lập chuyển khoản" | Luôn có | Chỉ khi `simulator = true` ở #1 (BR-102.15); gọi #2 |
| Hết giữ chỗ khi đang chờ | Về bước Thợ và giờ kèm hộp "Giữ chỗ đã hết hạn" | Ở lại MH-15, hiện trạng thái "Giữ chỗ đã hết hạn" và vẫn chờ tiền về trong 30 phút, rồi nút "Kiểm tra lại" (BR-102.17, BR-102.28) |
| Nút "Quay lại" | Về bước Xác nhận | Về trang cơ sở (MH-11): lịch đã xác nhận mã, không có bước Xác nhận để quay lại |
| Tiền về muộn vẫn còn chỗ | Một trạng thái "Đã đặt lịch" kèm câu giải thích | Trạng thái `confirmed_late`, cùng chữ |
| Tiền về muộn hết chỗ | Có, giờ gần nhất lấy từ `nearestSlots` | `refunded` kèm `suggestions` và `refund` của #1 |
| "Xem lịch hẹn của bạn" | `/mock/{slug}/me` | `/me/appointments/{id}` (MH-18) |
| "Thêm vào lịch điện thoại" | Tệp `.ics` dựng ở trình duyệt | Như mock, từ `appointment` của #1 |
| Email xác nhận | `contact.email` của bản nháp | `contactEmail` của #1 |

## Bản vẽ và đặc tả

Chỗ nào khác nhau thì theo đặc tả:

| Phần | Bản vẽ | Đặc tả (theo) | Vì sao |
|---|---|---|---|
| Nút "Mở ứng dụng ngân hàng" | Có, dưới khối QR | Không có | Không có đường dẫn mở ứng dụng ngân hàng chung cho mọi ngân hàng; khách quét QR hay chép nội dung chuyển khoản |
| Ghi chú "Môi trường thử …" | Có | Chỉ khi `payment.provider = 'mock'` | Provider thật không phải môi trường thử (T-10) |
| Nút "Giả lập chuyển khoản", ô "Gửi lặp" | Không có | Có khi `simulator`, ô "Gửi lặp" trong mục "Tùy chọn demo" | Demo BT3 và tiền về muộn (BR-102.15) |
| Trạng thái "Đã đặt lịch" | Một kiểu | Hai kiểu: đúng hạn, và muộn (thêm một câu về giờ tiền về) | Phân biệt `confirmed` và `confirmed_late` (BR-102.19) |
| Trạng thái "Giờ vừa có người đặt" | Hộp "Đã hoàn", ba giờ, câu "Chọn giờ khác thì đặt lại từ bước Xác nhận, cọc lần nữa." | Thêm trạng thái "Đang hoàn" khi `refund.status = 'approved'`; bấm một giờ mở MH-12 ở bước Dịch vụ với đúng biến thể đã chọn (`?variant=`, BR-101.12), không điền sẵn giờ; `rebook` rỗng hay `null` (như lúc đồng hồ về 0 ở `waiting`, trước khi #1 trả `expired`) thì địa chỉ chỉ có chi nhánh; câu cuối "Chọn một giờ rồi đặt lại. Bạn sẽ đặt cọc lần nữa." | MH-12 chưa nhận giờ trong địa chỉ; hoàn do job nên có lúc chưa xong |
| Trạng thái hết giữ chỗ chưa nhận tiền, lịch đã hủy, lỗi tải | Không có | Có, ở bảng "Trạng thái" | Khách rời trang rồi quay lại, hoặc tiền chưa về, vẫn phải thấy kết quả đúng (BR-102.20) |
| Dòng "Cọc trừ vào tiền dịch vụ khi thanh toán ở tiệm." | Có | Giữ nguyên | Việc trừ cọc vào hóa đơn làm ở [Hóa đơn](./invoices.md) (BR-103.14); dòng này nói trước điều đó |
| Dòng lý do khi cọc bắt buộc | Không có | "Lần đặt này cần đặt cọc theo chính sách của tiệm." thay cho dòng trên khi `reason = 'no_show_policy'` | BR-102.9, BR-102.11 |

## MH-15 Trả tiền cọc

Khung giữa trang, rộng tối đa 560. Màn có một `h1` mỗi trạng thái; khi trạng thái đổi, tiêu điểm về `h1` mới và kết quả được đọc qua vùng `role="status"`.

### Trạng thái "Đang chờ tiền" (`outcome = 'waiting'`)

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Đầu trang | Nút "Quay lại", tên cơ sở, tên chi nhánh, "Bước 4/4", thanh tiến độ 4 đoạn đầy | Nút "Quay lại" về MH-11 |
| 2 | Tiêu đề | `h1` kèm dòng phụ | "Đặt cọc {tiền}"; dòng phụ "Cọc trừ vào tiền dịch vụ khi thanh toán ở tiệm." Khi `reason = 'no_show_policy'`: "Lần đặt này cần đặt cọc theo chính sách của tiệm." |
| 3 | Khối giữ chỗ | Thành phần `HoldBanner` (`.sp-hold`, `role="status"`) | Tiêu đề "Đang giữ chỗ {HH:mm}, {Thứ dd/mm}"; đồng hồ `mm:ss` theo `holdExpiresAt − serverNow`; dòng chú "{Tên} được giữ cho bạn. Trả cọc trước khi hết giờ." (một người; nhiều người: "Chỗ của bạn được giữ. Trả cọc trước khi hết giờ."); thanh thời gian giảm theo phần còn lại của 10 phút |
| 4 | Mã QR | `svg`, nền trắng, `role="img"` | `aria-label` "Mã QR chuyển {tiền}"; dựng từ `payment.qrPayload` |
| 5 | Chú thích QR | Chữ | "Quét bằng ứng dụng ngân hàng bất kỳ." |
| 6 | Ba dòng chép | Nhãn, giá trị, nút "Chép" | "Số tiền" ({tiền}), "Nội dung chuyển khoản" (`transferContent`, ví dụ "SP 7K2Q9"), "Người nhận" (`payeeName`); mỗi nút có tên đọc được ("Chép số tiền", "Chép nội dung chuyển khoản", "Chép người nhận"); bấm thì chép giá trị và hiện toast "Đã chép" |
| 7 | Dòng trạng thái | `role="status"` | Chấm màu nhấn, "Đang chờ tiền về. Trang tự chuyển khi nhận được." |
| 8 | Ghi chú môi trường thử | Chữ nhỏ | Chỉ khi `payment.provider = 'mock'`: "Môi trường thử: tiền không chuyển thật (cổng giả lập, D-09). Tiền về sau khi hết giữ chỗ thì lịch vẫn được xác nhận nếu giờ còn trống; nếu không, cọc được hoàn đủ." |
| 9 | "Giả lập chuyển khoản" | Nút phụ | Chỉ khi `simulator`; gọi #2 với `repeat` của mục 10; lúc gửi khóa và có vòng xoay, bấm hai lần chỉ gửi một lần |
| 10 | "Tùy chọn demo" | `details` | Chỉ khi `simulator`; ô số "Gửi lặp {n} lần" từ 1 đến 10, mặc định 1, dòng chú "Gửi cùng một webhook nhiều lần để thấy chỉ ghi nhận một lần." |

Trang hỏi #1 mỗi 3 giây khi thẻ trình duyệt đang hiện; thẻ ẩn thì tạm dừng và hỏi ngay một lần khi hiện lại. Đồng hồ đếm theo `serverNow` của lần đọc gần nhất cộng thời gian trôi trên máy khách, hiệu chỉnh mỗi lần đọc. Dưới 1 phút đổi sang màu cảnh báo và đọc lên bằng `aria-live="polite"` ở mốc 1 phút (như MH-12). Đếm về 0 thì đổi sang trạng thái "Giữ chỗ đã hết hạn" ngay và hỏi #1 một lần.

### Các trạng thái khác

| `outcome` | Hiển thị |
|---|---|
| `confirmed` | Biểu tượng dấu kiểm; `h1` "Đã đặt lịch"; dòng phụ "Đã nhận cọc {tiền}. Email xác nhận đã gửi tới {email}." Bảng "Thời gian" ("{HH:mm}–{HH:mm}, {Thứ dd/mm}"), "Dịch vụ" (mỗi mục một dòng "{dịch vụ} · {biến thể}"), "Thợ", "Đã cọc", "Còn trả ở tiệm". Hai nút "Thêm vào lịch điện thoại" và "Xem lịch hẹn của bạn". Không có "Bước 4/4" và không có nút "Quay lại" |
| `confirmed_late` | Như `confirmed`, dòng phụ thêm câu đầu: "Tiền cọc về lúc {HH:mm}, sau khi hết giữ chỗ. Giờ {HH:mm} vẫn còn trống nên lịch được xác nhận." |
| `refunded` | Biểu tượng cảnh báo; `h1` "Giờ {HH:mm} vừa có người đặt"; dòng phụ "Tiền cọc về lúc {HH:mm}, sau khi hết giữ chỗ, và giờ này đã có khách khác. Lịch chưa được đặt." Khi `status` là `cancelled` (bạn đã hủy lịch trước khi trả): `h1` "Lịch đã hủy, cọc được hoàn", dòng phụ "Tiền cọc về lúc {HH:mm}, sau khi bạn đã hủy lịch này. Lịch không được đặt lại." Hộp tô nhạt: "**Đã hoàn {tiền}** về tài khoản đã chuyển. Ngân hàng xử lý trong 1 đến 3 ngày làm việc. Mã hoàn: {code}." (`refund.status = 'done'`) hoặc "**Đang hoàn {tiền}** về tài khoản đã chuyển. Mã hoàn: {code}." (`approved`). Mục "Giờ gần nhất còn trống": `h2` và tối đa 3 nút giờ (`suggestions`), bấm mở MH-12 ở bước Dịch vụ với đúng biến thể đã chọn; chú thích "Chọn một giờ rồi đặt lại. Bạn sẽ đặt cọc lần nữa." Không có giờ nào thì thay bằng "Chưa có giờ gần đó còn trống." kèm nút "Chọn giờ khác" |
| `expired` | Biểu tượng đồng hồ; `h1` "Giữ chỗ đã hết hạn"; dòng phụ "Chưa nhận được cọc của bạn. Nếu bạn đã chuyển tiền, trang sẽ tự cập nhật khi tiền về: lịch vẫn được xác nhận nếu giờ còn trống, nếu không cọc được hoàn đủ." Nút "Chọn giờ khác" mở MH-12 ở bước Dịch vụ. Nút "Giả lập chuyển khoản" vẫn có khi `simulator`. Trang hỏi #1 tiếp trong 30 phút tính từ `holdExpiresAt`; sau mốc đó ngừng hỏi, dòng phụ đổi thành "Tiệm sẽ gửi email khi nhận được tiền." kèm nút "Kiểm tra lại" (hỏi #1 một lần mỗi lần bấm; nhận được tiền thì chuyển sang `confirmed_late` hay `refunded` như thường) |
| `cancelled` | `h1` "Lịch đã hủy"; dòng phụ "Lịch này đã được hủy."; nút "Đặt lịch mới" tới `/book`. Chưa nhận cọc nên không có hoàn; tiền về sau đó thì trang chuyển sang `refunded` (BR-102.29). Trang vẫn hỏi #1 trong 30 phút tính từ `holdExpiresAt` như `expired` |
| Đang tải | Khung xám cho tiêu đề, khối QR, ba dòng chép |

`confirmed`, `confirmed_late` và `refunded` với `refund.status = 'done'` là trạng thái cuối: trang ngừng hỏi #1. `waiting` và `refunded` với `refund.status = 'approved'` tiếp tục hỏi; `expired` và `cancelled` tiếp tục hỏi trong 30 phút tính từ `holdExpiresAt` rồi ngừng (mục `expired` ở trên). Mở lại trang sau mốc 30 phút thì trang không hỏi tự động, chỉ hỏi một lần lúc mở rồi hiện nút "Kiểm tra lại" nếu vẫn `expired` hay `cancelled`.

### Lỗi

| Mã hoặc tình huống | Hiển thị |
|---|---|
| 401 `UNAUTHENTICATED` | "Phiên đăng nhập đã hết. Đăng nhập lại để xem lịch của bạn." kèm nút "Đăng nhập" tới `/login?next=/me/appointments/{id}` (BR-101.7: `next` chỉ nhận đường dẫn `/me`) |
| 404 `NOT_FOUND` | "Không tìm thấy lịch hẹn này." kèm nút "Đặt lịch" |
| 403 `TENANT_LOCKED` | Trang tạm ngưng (MH-10) |
| 429 `RATE_LIMITED` | Giữ trạng thái đang hiện, bỏ lần hỏi đó, hỏi lại sau `Retry-After` |
| 5xx, mất mạng khi hỏi #1 | Dòng nhỏ dưới khối "Chưa cập nhật được trạng thái. Đang thử lại." kèm `requestId` với 5xx; trạng thái đang hiện giữ nguyên và tiếp tục hỏi; không bao giờ tự đổi sang `cancelled` hay `expired` vì lỗi mạng |
| #2: 409 `PAYMENT_ALREADY_PAID` | Bỏ qua, hỏi #1 ngay |
| #2: 404 `NOT_FOUND` (simulator tắt) | Ẩn nút "Giả lập chuyển khoản" |
| #2: 429 | Toast "Thao tác quá nhanh, thử lại sau giây lát." |

## Điện thoại và trợ năng

Thiết kế cho điện thoại 390: một cột, nút xếp dọc, rộng hết khung, cao 48; mã QR 208 (vuông, nền trắng, viền bo) nằm giữa khối. Từ 900px khung vẫn một cột rộng 560 ở giữa. Mỗi nút "Chép" có tên đọc được; kết quả chép ("Đã chép") đọc qua vùng `role="status"`. Mã QR có `aria-label` nêu số tiền; thông tin ở mục 6 cho khách không quét được. Đổi trạng thái (đã nhận, đã hoàn, hết hạn) đọc qua vùng `role="status"`. Chữ đạt tương phản 4,5 : 1 ở nền sáng và tối (AC-762). Khối giữ chỗ không dùng màu làm tín hiệu duy nhất: dưới 1 phút có thêm chữ "Sắp hết giờ".

## Cọc ở các màn khác

| Màn | Phần cọc | Trang |
|---|---|---|
| MH-12 | Dòng "Cọc {tiền}" ở giỏ, tóm tắt, thanh dưới, bước Xác nhận; chuyển tới MH-15 sau khi xác nhận | [Trang đặt lịch](./booking.md#cọc-ở-mh-12-br-1024) |
| MH-45 | Ô "Đặt cọc khi đặt online" | [Dịch vụ](./services.md) (mục 9 của MH-45) |
| MH-49 | Nhóm "Không đến" có K và cọc bắt buộc; nhóm "Hoàn cọc khi khách hủy" | [Khách đăng nhập, lịch của tôi, chính sách](./customer-changes.md#mh-49-chính-sách) |
| MH-18 | "Đã cọc", khối tiền trong hộp hủy theo cọc đã trả | [Khách đăng nhập, lịch của tôi, chính sách](./customer-changes.md#hộp-hủy) |
| MH-28, MH-40 | "Đã cọc" và "Chờ cọc", câu hoàn cọc ở hộp hủy | [Lịch lễ tân](./front-desk.md), [Nghỉ phép](./leave.md) |

## Liên quan

- Nghiệp vụ: [Đặt cọc và hoàn cọc](../features/deposit.md); API: [Thanh toán cọc](../api/payments.md)
- Quyết định: [D-09](../decisions/d09-mock-payment-provider.md), [T-10](../decisions/t10-payment-provider.md)
- Bản vẽ: `design/screens/KhachTraCoc.dc.html`
