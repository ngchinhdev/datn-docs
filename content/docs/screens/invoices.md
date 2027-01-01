---
title: Hóa đơn (MH-29, MH-31)
description: Đặc tả màn thu tiền và màn hóa đơn - dòng hóa đơn, dòng bán lẻ, giảm giá tay, trừ cọc, tiền mặt, thẻ, chuyển khoản QR, hộp hỏi lại, danh sách có lọc, chi tiết và in.
---

| | MH-29 Thu tiền | MH-31 Hóa đơn |
|---|---|---|
| Route | `/app/[tenant]/checkout/[appointmentId]` | `/app/[tenant]/invoices`, `/app/[tenant]/invoices/[id]` |
| Người dùng | Lễ tân, quản lý, chủ cơ sở (kỹ thuật viên: 403) | Lễ tân, quản lý, chủ cơ sở |
| Mock | `/mock/toc-may/app/checkout/{lịch}` | `/mock/toc-may/app/invoices`, `/mock/toc-may/app/invoices/{id}` |
| Bản vẽ | `design/screens/ThuTien.dc.html` (tiền mặt, thẻ, giảm giá, trừ cọc), `ThuTienQR.dc.html` (chuyển khoản QR) | `design/screens/HoaDonDanhSach.dc.html`, `HoaDonChiTiet.dc.html` |
| Mức | Vẽ | Danh sách và chi tiết |
| Trạng thái | **Đã chốt** | **Đã chốt** |

Nghiệp vụ: [Hóa đơn và thu tiền](../features/invoices.md). API: [Hóa đơn](../api/invoices.md). Nút "Hoàn thành và thu tiền" nằm ở bảng chi tiết lịch của MH-24 và MH-28 ([Lịch lễ tân](./front-desk.md#bảng-chi-tiết)). Khung chung theo [Danh sách màn hình](./index.md).

Cả hai màn nằm trong khung quản trị (thanh bên, chọn cơ sở và chi nhánh). Mục "Hóa đơn" của thanh bên hiện cho lễ tân, quản lý, chủ cơ sở; kỹ thuật viên không có mục này. Cả hai gói Sapio dùng được.

## Mock và web

| Phần | Ở mock | Ở web |
|---|---|---|
| Dữ liệu | Bộ nhớ, `MOCK_NOW` | [Hóa đơn #2 đến #4](../api/invoices.md#2-danh-sách-hóa-đơn); MH-29 mở theo id của lịch (#4) |
| Hóa đơn nháp | Tạo khi mở màn thu tiền lần đầu của lịch đã hoàn thành | Tạo trong transaction của "Hoàn thành" (#1), trước khi MH-29 mở |
| Hoàn thành lịch | Hộp hỏi lại rồi đổi trạng thái lịch tại chỗ | Hộp hỏi lại rồi #1; `DESK_STALE` tải lại bảng chi tiết |
| Số hóa đơn | Đếm chung cho cơ sở | Đếm riêng từng chi nhánh (BR-103.4) |
| Ghi dòng, giảm giá, thu | Đổi tại chỗ | #5 đến #9; mỗi lần gửi `version`, `INVOICE_STALE` tải lại |
| Nút "Giả lập: tiền về" | Luôn có | Chỉ khi `simulator = true` ở #3; gọi #11 |
| Tiền về sau khi đã hủy lần thu | Không có | Khoản được ghi và hoàn đủ ở máy chủ (BR-103.28); màn không có gì để hiện, chỉ nhật ký của chủ cơ sở |
| Ví (phương thức Ví, cọc thừa vào ví) | Có | Có, theo [Ví của khách](./wallet.md#mh-29-phương-thức-ví); gói Cơ bản thấy ổ khóa |
| Dùng buổi gói ở MH-29, dòng buổi gói ở MH-31 | Có | Có, theo [Gói liệu trình](./packages.md#mh-29-dùng-buổi-gói); gói Cơ bản thấy ổ khóa |
| Hoàn tiền (MH-34), nút "Yêu cầu hoàn tiền", "Trả lại buổi", khối "Các khoản hoàn" | Có | Có, theo [Hoàn tiền](./refunds.md) |
| Chờ tiền về | Trạng thái trong bộ nhớ | MH-29 hỏi #3 mỗi 3 giây, tạm dừng khi thẻ trình duyệt ẩn và hỏi ngay một lần khi hiện lại |
| Nội dung chuyển khoản | Mã dạng `TF0188` suy từ số hóa đơn | `SP {mã 5 ký tự}` của `transfer.transferContent` |
| Đường dẫn đầu trang, nút "In tạm tính", ô giảm giá áp dụng ngay khi gõ | Như bản vẽ (bảng "Bản vẽ và đặc tả") | Theo đặc tả |
| Bộ lọc ngày ở MH-31 | Chip "Hôm nay" tắt mặc định, không có menu khoảng ngày | Menu khoảng ngày, mặc định "Hôm nay", hay "Mọi ngày" khi lọc "Chưa thu" hay "Chờ tiền về" mà chưa chọn ngày |
| Trạng thái hoàn ở MH-31 ("Đã hoàn một phần", "Đã hoàn") | Có | Có, từ bộ lọc `status` ([Hoàn tiền](./refunds.md#danh-sách-và-bộ-lọc)) |
| "Xuất CSV" | Có | Không có |
| Nút "Bán gói, nạp ví" ở đầu danh sách MH-31 | Nút "Bán gói, nạp ví" | Nút "Bán gói, nạp ví" tới MH-30 ([Gói liệu trình](./packages.md#mh-31-buổi-gói-ở-hóa-đơn), [Ví của khách](./wallet.md#mock-và-web)) |

## Bản vẽ và đặc tả

Chỗ nào khác nhau thì theo đặc tả:

| Phần | Bản vẽ | Đặc tả (theo) | Vì sao |
|---|---|---|---|
| Đường dẫn đầu trang MH-29 | "Hôm nay / {khách}" | "Lịch / {khách}", "Lịch" về MH-24 | "Hôm nay" (MH-25) để sau |
| Nút "In tạm tính" ở MH-29 | Có | Không có | Bản in chỉ ở chi tiết hóa đơn (BR-103.41) |
| Nút "Dùng buổi gói" ở dòng dịch vụ | Có | Có, mở danh sách gói của khách; có trạng thái khóa kèm lý do | Theo [Gói liệu trình](./packages.md#bản-vẽ-và-đặc-tả) |
| Dòng "Ví của khách", phương thức "Ví" | Số tiền ví cố định | Theo [Ví của khách](./wallet.md#bản-vẽ-và-đặc-tả) | Số tiền ví sửa được, BR-105.9 |
| Hộp QR: dòng "Hết hạn sau 14:32" | Có | Không có | Mã không hết hạn (BR-103.25) |
| Hộp QR: "Nội dung" | `HD0188` | `SP {mã 5 ký tự}` | Dùng chung mã chuyển khoản và webhook của đặt cọc (BR-103.29) |
| Hộp QR: nói về tiền mặt đã nhận | Không có | Câu "Tiền mặt {tiền} đã nhận thì giữ lại, chưa ghi sổ cho tới khi chuyển khoản về." khi lần thu có khoản khác | BR-103.24 |
| Nút "Đổi phương thức" | Chạy ngay | Hỏi lại bằng hộp xác nhận | Hủy lần thu là thao tác về tiền (D-14 mức 1) |
| Ô giảm giá | Ba ô không có nút | Thêm nút "Áp dụng giảm giá" và "Gỡ giảm giá" | Mỗi lần đổi là một lần ghi có `version` và nhật ký (BR-103.15) |
| Bảng dòng của chi tiết hóa đơn | Có dòng "Trừ cọc online 05/11" | Không có; cọc ở khối "Tổng" | Dòng hóa đơn chỉ gồm dịch vụ và bán lẻ (BR-103.13) |
| Cột "Mã" của bảng thanh toán | Mã cho cả ví, tiền mặt, cổng | Chỉ khoản chuyển khoản có mã (mã chuyển khoản); phương thức khác ghi "—" | Khoản tiền mặt và thẻ không có mã (BR-103.22) |
| Dòng phụ của dòng dịch vụ ở MH-29 | "… · khách để "Bất kỳ ai"" | Chỉ "Lịch {HH:mm}–{HH:mm}" | Hóa đơn không mang lựa chọn "Bất kỳ ai" hay "Chọn đích danh" |
| Tên khách ở bảng danh sách | Liên kết tới hồ sơ | Chữ thường | Chưa có trang hồ sơ khách; cả hàng bấm được |
| Nút "Yêu cầu hoàn tiền" | Luôn bấm được | Có; khóa kèm chú khi không có khoản nào để hoàn hay đã hoàn hết | Theo [Hoàn tiền](./refunds.md#bản-vẽ-và-đặc-tả) (BR-107.3, BR-107.4) |
| Dòng lịch sử "Hoa hồng của Mai ghi vào kỳ 11/2026" | Có | Không có | Hoa hồng để sau |
| Nút "Xuất CSV" ở danh sách | Có | Không có | Để sau |
| Chip ngày ở danh sách | Một chip "Hôm nay" | Chip mở menu khoảng ngày, mặc định "Hôm nay", hay "Mọi ngày" khi lọc "Chưa thu" hay "Chờ tiền về" mà chưa chọn ngày | BR-103.36 |
| Trạng thái ở danh sách | Thêm các trạng thái hoàn | "Chưa thu", "Chờ tiền về", "Đã thu", "Đã hoàn một phần", "Đã hoàn" | BR-103.37, BR-107.20 |

## MH-29 Thu tiền

Hai cột: bên trái các dòng và giảm giá, bên phải khối "Thanh toán" (rộng 380). Dưới 900px một cột, khối "Thanh toán" xuống dưới. Màn có một `h1`.

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Đầu trang | Đường dẫn "Lịch / {khách}", `h1` "Thu tiền · {khách}", dòng phụ | Dòng phụ "{điện thoại} · Lịch {HH:mm}, {Thứ dd/mm} · Đã hoàn thành"; khách lẻ không có số |
| 2 | Khối "Hóa đơn nháp {số}" | Bảng | Cột Dòng, Người làm, SL, Đơn giá, Thành tiền, Thao tác. Dòng dịch vụ: dòng phụ "Lịch {HH:mm}–{HH:mm}" (giờ của cả lịch), lịch nhóm thêm " · {tên khách}"; không có nút sửa, có nút "Dùng buổi gói" ([Gói liệu trình](./packages.md#mh-29-dùng-buổi-gói)); dòng đã chọn buổi gói có thành tiền 0 ₫. Dòng bán lẻ: dòng phụ "Bán lẻ, nhập tay", ô chọn người bán (nhân viên nhận khách của chi nhánh lấy từ #15 của [Lịch lễ tân](../api/front-desk.md), cộng người đang đứng trên dòng và "Không ai"; server nhận mọi nhân viên của chi nhánh, BR-103.11), nút "Sửa {tên dòng}" mở lại biểu mẫu của hàng 3 ở chế độ sửa, nút xóa "Xóa {tên dòng}" |
| 3 | "Thêm dòng bán lẻ" | Nút phụ, mở biểu mẫu tại chỗ | Ô "Tên hàng" (1 đến 100 ký tự), "Số lượng" (1 đến 99), "Đơn giá" (1.000 đến 100.000.000 ₫), "Người bán" (mặc định người làm dịch vụ đầu tiên, có "Không ai"), nút "Thêm" và "Hủy"; lỗi dưới ô |
| 4 | Dòng chú dưới bảng | Chữ nhỏ | "Giá dịch vụ giữ như lúc đặt." |
| 5 | Khối "Giảm giá" | Biểu mẫu | "Kiểu" (Phần trăm, Số tiền), "Mức" (hậu tố % hay ₫), "Lý do" (tối đa 200 ký tự), nút "Áp dụng giảm giá"; khi có giảm giá còn nút "Gỡ giảm giá". Chú thích "Giảm giá cần quyền quản lý và lý do; ghi vào nhật ký. Tính sau khi trừ buổi gói và trước khi trừ cọc." Lễ tân: ô khóa, chú thích "Cần quản lý: giảm giá do quản lý hoặc chủ cơ sở nhập." |
| 6 | Khối "Thanh toán" | `dl` | "Tạm tính", "Dùng buổi gói" (−{tiền}, khi có dòng dùng buổi), "Giảm giá" (khi có), "Đã cọc" (−{tiền trừ vào hóa đơn}, khi cọc đã trả lớn hơn 0), "Cọc thừa vào ví" (+{tiền}, khi có, [Ví của khách](./wallet.md#mh-29-phương-thức-ví)), "Còn phải thu" (đậm) |
| 7 | Dòng khoản | Biểu tượng, tên, ô số tiền, nút bỏ | Mỗi phương thức đã chọn một dòng: "Tiền mặt" (kèm ô "Khách đưa" và "Thối lại {tiền}" khi khách đưa không ít hơn khoản), "Thẻ" (chữ phụ "Chỉ ghi tay, không nối máy quẹt"), "Chuyển khoản" (chữ phụ "QR có xác nhận tự động"), "Ví" ([Ví của khách](./wallet.md#mh-29-phương-thức-ví)). Khoản cuối tự lấy phần còn lại; nhiều khoản thì mỗi khoản có ô số tiền, nút "Bỏ {phương thức}" |
| 8 | Nút thêm phương thức | Nút nhỏ | "Tiền mặt", "Thẻ", "Chuyển khoản", "Ví", chỉ phương thức chưa chọn |
| 9 | Dòng trạng thái | `role="status"` | "Đủ {tiền} từ {n} phương thức." (xanh), "Còn thiếu {tiền}.", "Thừa {tiền}." hay lý do chặn: "Khách đưa chưa đủ tiền mặt.", "Mỗi khoản phải lớn hơn 0.", "Hóa đơn chưa có dòng nào." |
| 10 | Nút chính | Nút lớn, rộng hết khung | "Thu {tiền}"; có chuyển khoản thì "Hiện mã QR"; còn phải thu 0 thì "Hoàn tất" và không có khối phương thức |
| 11 | Chú thích dưới nút | Chữ nhỏ | "Bấm hai lần vẫn chỉ ghi một khoản. Thu xong, hóa đơn khóa; sửa bằng hoàn tiền." |

Bấm "Thu" khóa nút và gửi #9 với một `idempotencyKey` sinh lúc mở màn (hay lúc đổi nội dung lần thu); bấm lần hai khi chưa có kết quả gửi lại cùng khóa. Thu xong (không chuyển khoản) toast "Đã thu {tiền} cho {số}." và chuyển sang chi tiết hóa đơn.

### Chờ tiền về

Có chuyển khoản thì #9 trả lần thu `pending`: hiện hộp "Chuyển khoản {tiền}" (dưới) và khối "Thanh toán" đổi thành dòng "Chuyển khoản {tiền} đang chờ ngân hàng báo ({mã})." kèm nút "Hiện mã QR". Dòng, giảm giá và khoản khóa kèm chữ "Hóa đơn đang chờ tiền về nên không sửa được." Trang hỏi #3 mỗi 3 giây; khi `paid` thì đóng hộp, toast "Tiền về. {số} đã thu {tiền}." và chuyển sang chi tiết.

Hộp "Chuyển khoản {tiền}" (`dialog`, rộng 420):

| # | Mục | Ghi chú |
|---|---|---|
| 1 | Mã QR | 148 vuông, nền trắng, `role="img"`, `aria-label` "Mã QR chuyển {tiền}"; dựng từ `transfer.qrPayload` |
| 2 | Thông tin | "Nội dung" ({`transferContent`}, ví dụ "SP 7K2Q9"), "Người nhận" ({`payeeName`}); không có hạn |
| 3 | Dòng trạng thái | Chấm màu nhấn, "Đang chờ ngân hàng báo. Tiền về thì tự đóng và ghi hóa đơn." |
| 4 | Chú thích | "Đóng hộp này không hủy mã: tiền về sau vẫn được ghi đúng hóa đơn này, một lần." |
| 5 | Chú thích tiền mặt | Chỉ khi lần thu có khoản khác chuyển khoản: "Tiền mặt {tiền} đã nhận thì giữ lại, chưa ghi sổ cho tới khi chuyển khoản về." (có thẻ: "Tiền mặt {tiền} và thẻ {tiền} đã nhận thì …"; chỉ thẻ: "Thẻ {tiền} đã nhận thì …") |
| 6 | Nút | "Đổi phương thức", "Đóng, chờ ở danh sách" (tới MH-31 lọc "Chờ tiền về"), "Giả lập: tiền về" (chỉ khi `simulator`, kèm "Tùy chọn demo" ô "Gửi lặp {n} lần" từ 1 đến 10) |

Phím Esc hay bấm ngoài đóng hộp, không hủy mã. "Đổi phương thức" mở hộp xác nhận:

| Hộp | Nội dung | Nút |
|---|---|---|
| Đổi phương thức | "Đổi phương thức thu?" "Mã chuyển khoản {mã} sẽ bị hủy cùng các khoản chưa ghi sổ. Nếu khách vẫn chuyển, tiền về sẽ được hoàn đủ." | "Hủy lần thu" (danger), "Đóng" |

Sau khi hủy (#10) hóa đơn mở lại, các hàng khoản trống để chọn lại.

### Trạng thái khác

| Tình huống | Hiển thị |
|---|---|
| Đang tải | Khung xám cho bảng dòng và khối "Thanh toán" |
| Hóa đơn đã `paid` (mở lại link) | Chuyển sang chi tiết hóa đơn |
| Lịch chưa hoàn thành (#4 trả 404) | "Lịch này chưa hoàn thành, chưa có hóa đơn." kèm nút "Về lịch" |
| Kỹ thuật viên | "Thu tiền do lễ tân, quản lý và chủ cơ sở làm." |
| Còn phải thu 0 | Nút "Hoàn tất"; chú thích "Không còn khoản nào cần thu." |

### Lỗi

| Mã hoặc tình huống | Hiển thị |
|---|---|
| 409 `INVOICE_STALE` | Tải lại hóa đơn, toast "Hóa đơn vừa được thay đổi. Đã tải lại."; thấy `paid` thì chuyển sang chi tiết |
| 409 `INVOICE_LOCKED` | `awaiting_transfer`: "Hóa đơn đang chờ tiền về." và mở hộp QR; `paid`: chuyển sang chi tiết |
| 409 `INVOICE_TOTAL_BELOW_DEPOSIT` | Dưới ô giảm giá: "Tổng sau giảm không được thấp hơn tiền cọc đã trả ({minTotalVnd})." |
| 409 `INVOICE_DISCOUNT_ABOVE_SUBTOTAL` | Dưới biểu mẫu dòng bán lẻ (sửa) hay toast (xóa): "Mức giảm giá lớn hơn tạm tính. Sửa hoặc gỡ giảm giá trước."; dòng giữ nguyên |
| 409 `COLLECTION_TOTAL_MISMATCH` | "Tổng các khoản chưa đúng. Còn phải thu {dueVnd}." và tải lại hóa đơn |
| 409 `INVOICE_LINE_LIMIT` | "Hóa đơn đã đủ 30 dòng bán lẻ." |
| 409 `PACKAGE_NOT_USABLE`, `PACKAGE_NEEDS_CUSTOMER`, 403 `PLAN_FEATURE_REQUIRED` ở buổi gói | Theo [Gói liệu trình](./packages.md#mh-29-dùng-buổi-gói) |
| 409 `COLLECTION_NOT_PENDING` | Tải lại hóa đơn (tiền đã về hay lần thu đã hủy) |
| 400 `VALIDATION_FAILED` | Lỗi dưới ô theo `errors`, câu của từng mã theo trường ở `packages/shared` |
| 403 `FORBIDDEN` ở giảm giá | Khóa ô, câu "Cần quản lý: giảm giá do quản lý hoặc chủ cơ sở nhập." |
| 404 `NOT_FOUND` | "Không tìm thấy hóa đơn này." kèm nút "Về lịch" |
| 402, 403 `TENANT_LOCKED` | Trang gói hết hạn hay trang tạm ngưng theo khung quản trị |
| 429 `RATE_LIMITED` | Giữ trạng thái, bỏ lần hỏi, hỏi lại sau `Retry-After` |
| 5xx, mất mạng khi hỏi #3 | Dòng nhỏ "Chưa cập nhật được trạng thái. Đang thử lại." kèm `requestId` với 5xx; không bao giờ tự đổi trạng thái vì lỗi mạng. Lỗi khi bấm "Thu": toast kèm `requestId`, nút mở lại, gửi lại dùng cùng khóa |

## MH-24 và MH-28: nút hoàn thành

Bảng chi tiết lịch ([Lịch lễ tân](./front-desk.md#bảng-chi-tiết)) có nút theo `can.complete` và `invoice`:

| Nút | Hiện khi | Hành vi |
|---|---|---|
| "Hoàn thành và thu tiền" (chính) | `can.complete` | Mở hộp xác nhận; xác nhận gọi #1 rồi chuyển tới MH-29 |
| "Thu tiền" | Lịch `completed`, `invoice.state` là `draft` hay `awaiting_transfer` | Tới MH-29 |
| "Mở hóa đơn" | `invoice.state` là `paid`, `partially_refunded` hay `refunded` | Tới chi tiết hóa đơn ở MH-31 |

| Hộp | Nội dung | Nút |
|---|---|---|
| Hoàn thành lịch | "Hoàn thành lịch {HH:mm} của {khách}?" "Hóa đơn nháp được tạo ngay. Lịch không quay lại trạng thái trước được." | "Hoàn thành và thu tiền" (chính), "Đóng" |

`DESK_STALE` tải lại bảng chi tiết như các thao tác khác của lịch.

## MH-31 Hóa đơn

### Danh sách

`h1` "Hóa đơn", nút "Nạp ví" ở đầu trang tới MH-30 ([Ví của khách](./wallet.md#mh-30-nạp-ví)), dòng phụ là dòng tổng (BR-103.38): "{Hôm nay | Mọi ngày | dd/mm | dd/mm–dd/mm}: {n} hóa đơn, đã thu {tiền}, chờ tiền về {tiền}"; phần "chờ tiền về" ẩn khi bằng 0.

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Ô tìm | `sp-search` | Nhãn "Tìm hóa đơn", gợi ý "Số hóa đơn, tên hoặc số điện thoại"; gõ xong 300 ms thì hỏi |
| 2 | Chip ngày | Chip mở menu | "Hôm nay" (mặc định), "Hôm qua", "7 ngày", "30 ngày", "Chọn ngày…" (hai ô ngày, tối đa 92 ngày). Chọn "Hôm nay" ghi `from`, `to` của hôm nay vào địa chỉ. Chip hiện "Mọi ngày" khi địa chỉ không có `from`, `to` và trạng thái là "Chưa thu" hay "Chờ tiền về"; chọn trạng thái khác thì chip về "Hôm nay" |
| 3 | Chip "Phương thức" | Chip mở menu | "Tất cả", "Tiền mặt", "Thẻ", "Chuyển khoản", "Ví" |
| 4 | Chip "Trạng thái" | Chip mở menu | "Tất cả", "Chưa thu", "Chờ tiền về", "Đã thu", "Đã hoàn một phần", "Đã hoàn" |
| 5 | Bảng | `DataTable` | Cột Số (liên kết `sp-num`), Giờ (HH:mm; ngày khác hôm nay thì "dd/mm HH:mm"), Khách (tên; dòng phụ là `lineNames`, thêm ", +{n}" khi `moreLines`), Tổng thu (số), Phương thức ("Tiền mặt, Thẻ"; "—" khi chưa có), Trạng thái (badge) |
| 6 | Badge | `sp-badge` | "Chưa thu" (`hold`), "Chờ tiền về" (`pending`), "Đã thu" (`completed`), "Đã hoàn một phần" (`confirmed`), "Đã hoàn" (`checked-in`) |
| 7 | Chân bảng | `sp-table-foot` | "Hiển thị {n} hóa đơn"; có `nextCursor` thì nút "Xem thêm" |

Bộ lọc nằm trên địa chỉ (`?q=&from=&to=&method=&status=`), tải lại và chia sẻ link giữ nguyên. Trạng thái rỗng: "Không có hóa đơn nào trong khoảng này. Hóa đơn tạo khi lịch hoàn thành." Lọc không có kết quả: "Không có hóa đơn nào khớp. Thử bỏ bớt bộ lọc hoặc đổi từ khóa." kèm nút "Bỏ lọc". Điện thoại: mỗi hóa đơn là một thẻ ("{số} · {khách}", "{giờ} · {tiền} · {phương thức}", badge).

### Chi tiết

`h1` "{số} · {khách}"; dòng phụ "{dd/mm/yyyy HH:mm} · {Người thu} thu · Lịch {HH:mm} {dịch vụ đầu}" (hóa đơn chưa thu: "{dd/mm/yyyy HH:mm} · Lịch {HH:mm} {dịch vụ đầu}"). Nút ở đầu trang: "In" (phụ); hóa đơn `draft`: "Thu tiền" (chính) tới MH-29; `awaiting_transfer`: "Mở mã QR" (tới MH-29 với hộp QR mở).

| # | Khối | Nội dung |
|---|---|---|
| 1 | "Dòng hóa đơn" | Bảng Dòng, Người làm, SL, Đơn giá, Thành tiền; lịch nhóm có tên khách ở dòng phụ; dòng dùng buổi gói có thành tiền 0 ₫ và chữ phụ "Buổi gói: {tên gói} · buổi {n}/{tổng}" ([Gói liệu trình](./packages.md#mh-31-buổi-gói-ở-hóa-đơn)) |
| 2 | "Thanh toán" | Bảng Giờ, Phương thức, Số tiền, Mã. Phương thức "Tiền mặt (khách đưa {tiền}, thối {tiền})", "Thẻ", "Chuyển khoản", "Ví" (chữ phụ "{x} thật, {y} tặng", [Ví của khách](./wallet.md#mh-29-phương-thức-ví)); Mã là mã chuyển khoản, "—" ở phương thức khác. Chú thích "Mỗi khoản chuyển khoản có mã riêng; cổng báo hai lần vẫn chỉ ghi một khoản." Hóa đơn chưa thu: "Chưa có khoản nào." |
| 3 | "Tổng" (cột phải) | Badge trạng thái; `dl`: "Tạm tính", "Dùng buổi gói" (−{tiền}, khi có), "Giảm giá" (kèm "({10%}) {lý do}"), "Đã cọc" (−{tiền}), "Cọc thừa vào ví" (+{tiền}, khi lớn hơn 0), "Thu tại quầy" (hóa đơn `paid`) hay "Còn phải thu" (chưa thu) |
| 4 | "Lịch sử" (cột phải) | Danh sách theo giờ: "{HH:mm} Lịch hoàn thành, hóa đơn nháp được tạo", "{HH:mm} {Tên} giảm giá {10%} ({tiền}): {lý do}", "{HH:mm} {Tên} bắt đầu thu {tiền}, chờ chuyển khoản", "{HH:mm} {Tên} đổi phương thức, hủy mã chuyển khoản", "{HH:mm} {Tên} thu {tiền}" |

Hóa đơn đã thu có thêm nút "Yêu cầu hoàn tiền" ở đầu trang, nút "Trả lại buổi" ở dòng dùng buổi gói, khối "Các khoản hoàn" sau "Thanh toán", dòng "Đã hoàn" ở "Tổng" và các dòng hoàn ở "Lịch sử": [Hoàn tiền](./refunds.md#hoàn-tiền-ở-mh-31-hóa-đơn).

Hóa đơn ngoài phạm vi hay không có: "Không tìm thấy hóa đơn này." kèm nút "Về danh sách".

### In

Nút "In" gọi `window.print()`. Bản in (`@media print`): tên cơ sở và chi nhánh, "Hóa đơn {số}", ngày giờ, tên khách, bảng dòng, Tạm tính, Giảm giá, Đã cọc, Còn phải thu hay Đã thu, bảng thanh toán. Không có thanh bên, nút, số điện thoại, ghi chú nội bộ, "Lịch sử". Nền trắng, chữ đen, một cột, vừa khổ A5 và A4 (BR-103.41).

## Điện thoại và trợ năng

Điện thoại 390: MH-29 một cột, nút rộng hết khung và cao 48, hộp QR rộng hết khung trừ lề, QR 208; MH-31 dạng thẻ, chi tiết xếp "Tổng" và "Lịch sử" dưới các bảng. Bảng có `region` cuộn được với `tabindex="0"` và tên đọc được. Dòng trạng thái "Đủ {tiền}" và kết quả thu, đổi trạng thái đọc qua vùng `role="status"`. Mỗi nút xóa, bỏ có tên đọc được ("Xóa Dầu xả giữ màu", "Bỏ Tiền mặt"). Hộp QR và các hộp xác nhận là `dialog` modal, tiêu điểm vào tiêu đề và trả về nút mở. Chữ đạt tương phản 4,5 : 1 ở nền sáng và tối (AC-814, AC-816). Trạng thái không dùng màu làm tín hiệu duy nhất: badge có chữ. Không câu hiển thị nào có mã quy tắc.

## Liên quan

- Nghiệp vụ: [Hóa đơn và thu tiền](../features/invoices.md); API: [Hóa đơn](../api/invoices.md)
- Hoàn tiền: [Hoàn tiền (MH-34, MH-31)](./refunds.md)
- Gói liệu trình: [Gói liệu trình (MH-51, MH-30, MH-29, MH-31)](./packages.md)
- Màn khác: [Lịch lễ tân](./front-desk.md) (MH-24, MH-28), [Trả tiền cọc](./deposit.md) (MH-15, cùng mã chuyển khoản)
- Quyết định: [D-14](../decisions/d14-confirm-and-free-slot-patterns.md), [D-09](../decisions/d09-mock-payment-provider.md)
- Bản vẽ: `design/screens/ThuTien.dc.html`, `ThuTienQR.dc.html`, `HoaDonDanhSach.dc.html`, `HoaDonChiTiet.dc.html`
