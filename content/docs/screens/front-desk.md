---
title: Lịch lễ tân (MH-24, MH-26, MH-27, MH-28)
description: Đặc tả bốn màn hình của lịch lễ tân (lịch theo nhân viên và tài nguyên, tạo lịch hẹn, kéo thả đổi giờ và đổi người, chi tiết lịch hẹn), gồm trạng thái, chữ của từng mã lỗi, điện thoại, bàn phím và trình đọc màn hình.
---

| | MH-24 Lịch | MH-26 Tạo lịch hẹn | MH-27 Kéo thả đổi giờ, đổi người | MH-28 Chi tiết lịch hẹn |
|---|---|---|---|---|
| Route | `/app/[tenant]/calendar?view=staff\|resources&date=&branch=` | Ngăn trượt trên MH-24; điện thoại: `/app/[tenant]/appointments/new?date=&time=&staff=&branch=` | Trong MH-24 | `/app/[tenant]/appointments/[id]` |
| Người dùng | Lễ tân, quản lý, chủ cơ sở | Lễ tân, quản lý, chủ cơ sở | Lễ tân, quản lý, chủ cơ sở (máy tính, tablet) | Lễ tân, quản lý, chủ cơ sở |
| Mock | `/mock/app/toc-may/calendar` | `/mock/app/toc-may/calendar?create=1` | `/mock/app/toc-may/calendar` | `/mock/app/toc-may/appointments/[id]` |
| Bản vẽ | `design/screens/LeTanChiTiet.dc.html`, `LeTanTablet.dc.html`, `LeTanDienThoai.dc.html`, `LeTanTaiNguyen.dc.html` | `LichTaoMoi.dc.html` | `LichKeoTha.dc.html`, `LichDoiNguoi.dc.html` | `LichChiTietDienThoai.dc.html`; nội dung như bảng chi tiết của `LeTanChiTiet` |
| Mức | Vẽ | Vẽ | Vẽ | Nhẹ |
| Trạng thái | **Đã chốt** | **Đã chốt** | **Đã chốt** | **Đã chốt** |

Nghiệp vụ: [Lịch lễ tân](../features/front-desk.md). API: [Lịch lễ tân](../api/front-desk.md). Khung chung (thanh bên, breadcrumb, thanh tab dưới) theo [Danh sách màn hình](./index.md) (MH-07). Trạng thái chung (đang tải, lỗi tải) theo [Chi nhánh và tài nguyên](./branch-settings.md#trạng-thái-chung). Trang khách trả lời câu hỏi đổi người là MH-64, ở [Nghỉ phép](./leave.md#mh-64-khách-trả-lời-đề-nghị).

Mục "Lịch" nằm ở thanh bên của lễ tân, quản lý và chủ cơ sở. Kỹ thuật viên mở thẳng MH-24 hay MH-28 thì thấy trang 403 trong khung (họ dùng MH-35); tài khoản không thuộc cơ sở, kể cả người đã gỡ, thấy 404; quản lý và lễ tân mở chi nhánh hay lịch ngoài phạm vi thấy 404 (MH-10, BR-79, BR-100.1). Gói hết hạn chuyển về Gói Sapio, cơ sở bị khóa chuyển về trang khóa.

## Mock và web

| Phần | Ở mock | Ở web |
|---|---|---|
| Dữ liệu | Dữ liệu giả, hôm nay là 07/11/2026 | API #1 đến #12 và Socket.IO; ngày của `Clock` theo giờ chi nhánh |
| Chọn vai trò xem bằng `?role=` | Có | Không có: vai trò theo tài khoản |
| Khối kéo được | Lịch `confirmed` do một người làm | Lịch `confirmed` và `awaiting_deposit`, kể cả nhiều mục: kéo từng khối (BR-100.28) |
| Kéo sang cột khác | Đổi người cho mọi mục của lịch | Chỉ mục được kéo đổi người; giờ đổi thì cả lịch dời theo (BR-100.28) |
| Hộp "Đổi {khách} sang {Tên}?" | Có ô tick "Gửi email báo"; tắt thì không có dấu | Không có ô tick: khách có email thì luôn gửi thư (BR-66, BR-100.41); không có email thì hộp nói gọi khách |
| Dấu "Chưa xác nhận đổi người" | Cờ trên mục lịch | Câu hỏi đổi người có hạn trả lời, có thể quá hạn, có thể ghi nhận qua điện thoại (BR-100.38 đến BR-100.44) |
| Dấu "Khách muốn đổi giờ", "Ghi nhận khách đồng ý" | Không có | Có (BR-100.42, BR-100.44) |
| Hủy lịch | Hỏi "Ai hủy" khi lịch có cọc, không đòi lý do | Luôn là cơ sở hủy, lý do bắt buộc (BR-100.50) |
| Không đến | Bấm được sau M phút kể từ giờ hẹn (BR-09) | Bấm được từ giờ hẹn (BR-100.49) |
| Check-in | Sửa trạng thái trong bộ nhớ | Gọi API #9; "Hoàn tác" gọi #10 |
| Tạo lịch | Một dịch vụ, không chọn kênh, không có email | 1 đến 4 dịch vụ, kênh "Tại quầy" hoặc "Điện thoại", email tùy chọn cho hồ sơ mới (BR-100.14 đến BR-100.22) |
| Dịch vụ và người của hộp tạo lịch | Dữ liệu giả | API #15: mọi dịch vụ đang dùng, kể cả dịch vụ không nhận đặt online (BR-100.68) |
| Realtime | Không có | Làm mới theo sự kiện, dải báo khi mất kết nối (BR-100.63) |
| Dùng thử | Danh sách việc cần chuẩn bị thay lịch | Như mock (BR-100.2) |

## Bản vẽ và đặc tả

Chỗ nào khác nhau thì theo đặc tả:

| Phần | Bản vẽ | Đặc tả (theo) | Vì sao |
|---|---|---|---|
| Bảng chi tiết: nút | "Hoàn thành và thu tiền", "Thêm dịch vụ"; dòng "Hoa hồng Mai" | Có "Hoàn thành và thu tiền" (theo `can.complete`), thêm "Thu tiền" và "Mở hóa đơn"; không có "Thêm dịch vụ" và dòng hoa hồng | Thêm dịch vụ và hoa hồng ở "Để sau"; thu tiền ở [Hóa đơn](./invoices.md) |
| Bảng chi tiết: khách | "khách lần thứ 6", "thợ quen Mai" | Tên, số điện thoại, nhãn "Khách lẻ" khi không có hồ sơ | Chưa có thống kê lịch sử khách ở bước này |
| Bảng chi tiết: tiền | "Đã cọc", "Còn phải thu" | Tổng tiền; "Đã cọc {tiền}" chỉ khi cọc đã trả, "Chờ cọc {tiền}" khi lịch `awaiting_deposit`; lịch đã hoàn thành có thêm dòng "Hóa đơn {số}" kèm trạng thái | "Còn phải thu" thuộc hóa đơn, xem ở MH-29 và MH-31 |
| Điện thoại: bố cục | Nút "Danh sách \| Lịch", thẻ "Tiếp theo của Mai" kèm "Check-in" | Lưới một nhân viên, tab nhân viên và thẻ "Tiếp theo của {Tên}" (khách chưa đến gần nhất của người đang xem, hôm nay, kiểu Nhân viên); thẻ là một nút mở MH-28, không có "Check-in" và không có nút "Danh sách \| Lịch" | "Check-in" làm ở MH-28; danh sách đầy đủ thuộc "Hôm nay" (MH-25) |
| Kiểu Tài nguyên | Dòng "Lúc 10:20 còn trống: Ghế 2, Giường gội 1" | Không có dòng này; chip lọc theo loại tài nguyên có | Dòng đó cần giờ chọn; không có trong phạm vi |
| Tạo lịch: dịch vụ | Một dịch vụ | 1 đến 4 dịch vụ làm nối tiếp (BR-18, BR-100.17) | Chuỗi dịch vụ |
| Tạo lịch: dòng "Cọc: Không cần" | Có | Không có dòng cọc | Lịch ở quầy không đặt cọc (BR-100.22) |
| Tạo lịch: kênh, email | Không có | Hai nút "Tại quầy", "Điện thoại"; ô email cho hồ sơ mới | BR-100.14, BR-100.22 |
| Đổi người: dòng "Ghế" | "Ghế 1, giữ nguyên vì còn trống" | "Tài nguyên: giữ nguyên nếu còn trống, không thì hệ thống chọn tài nguyên khác cùng loại" | Máy chủ chọn tài nguyên lúc ghi; không báo trước (BR-100.30) |
| Đổi người: email | Một khối chữ về email | Khối chữ, khi khách không có email thì thay bằng câu gọi điện | BR-100.41 |
| Tạo lịch: khách tìm thấy | "lần thứ 6 · thợ quen Mai" | Số điện thoại và "có email" | Chưa có thống kê lịch sử khách ở bước này |
| Kéo thả: nhãn đi theo con trỏ | Giờ cả lịch, người, ghế và một dòng nhỏ về khách "Bất kỳ ai" | "{HH:mm} · {Tên}", thêm "Không thả được" khi ô không hợp lệ | Ghế do máy chủ chọn lúc ghi (BR-100.30); mục "đích danh" có hộp hỏi riêng |

## MH-24 Lịch

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Tiêu đề, dòng dưới | `h1`, chữ | "Lịch"; "{Thứ dd/mm/yyyy} · {Chi nhánh}" |
| 2 | Chọn ngày | Nút "Hôm nay", mũi tên trước và sau, ô ngày | Lưu `?date=`; mặc định hôm nay theo giờ chi nhánh |
| 3 | Kiểu xem | `sp-segmented` "Nhân viên" và "Tài nguyên" | Lưu `?view=`; mặc định "Nhân viên"; đổi kiểu giữ ngày (BR-100.6) |
| 4 | Chi nhánh | Bộ chọn ở đầu trang | Chỉ khi có từ hai chi nhánh trong phạm vi (mọi vai thấy, vì #1 trả `branches`); lưu `?branch=` |
| 5 | Tạo lịch hẹn | Nút chính | Mở MH-26 với giờ làm tròn lên ô kế tiếp (hôm nay) hoặc giờ mở cửa (ngày khác) |
| 6 | Chip loại tài nguyên | Chip bật tắt | Chỉ ở kiểu Tài nguyên: "Tất cả" và mỗi loại ("Ghế cắt", "Giường gội"); chỉ lọc cột, không gọi API |
| 7 | Lưới | Lịch nhiều cột | Mỗi cột có tên, chức danh hoặc loại tài nguyên, "{n} lịch"; hàng theo ô 15 phút (`stepMinutes`) |
| 8 | Khối | Nút trên lưới | Theo bảng "Khối" |
| 9 | Khoảng mờ | Nền mờ trên cột | Theo bảng "Khoảng mờ" |
| 10 | Đường "bây giờ" | Vạch ngang | Chỉ khi xem hôm nay; theo `now` của API |
| 11 | Chú giải | Chữ | Đang giữ chỗ, Đã xác nhận, Đã check-in, Hoàn thành, Không đến; ở kiểu Nhân viên thêm "Vạch chéo: người rảnh, ghế vẫn bận. Xem ghế ở tab Tài nguyên." |
| 12 | Dải mất kết nối | `Banner` | Khi socket mất (BR-100.63) |
| 13 | Bảng chi tiết | Cột phải hoặc ngăn trượt | Theo mục "Bảng chi tiết"; bấm một khối thì mở |

### Khối

Mỗi khối là một mục lịch hẹn trên một cột (BR-100.6, BR-100.7).

| Phần | Nội dung |
|---|---|
| Tiêu đề | "{Khách} · {Dịch vụ (tên ngắn)}"; khách lẻ: "Khách lẻ"; `held`: "Đang giữ chỗ · đặt online" |
| Dòng phụ | Kiểu Nhân viên: "{HH:mm}–{HH:mm} · {Ghế, giường…}". Kiểu Tài nguyên: "{HH:mm}–{HH:mm} · {Tên nhân viên}". `held`: thêm "còn {mm:ss}" đếm ngược theo `holdExpiresAt` và `now` |
| Các đoạn | Chuẩn bị và Dọn dẹp nền nhạt; Làm nền đặc; Chờ: vạch chéo ở kiểu Nhân viên, liền khối ở kiểu Tài nguyên |
| Trạng thái | Kiểu riêng cho `held`, `awaiting_deposit`, `confirmed`, `checked_in`, `in_service`, `completed`, `no_show` (Sapio); `no_show` thêm chữ "Không đến"; `checked_in` thêm "Đã check-in"; không phân biệt chỉ bằng màu |
| Đích danh | Khối `chosen` có nhãn "chọn {Tên}" |
| Dấu | Huy hiệu "Chưa xác nhận" hoặc "Muốn đổi giờ"; trình đọc màn hình đọc đầy đủ "Chưa xác nhận đổi người" hay "Khách muốn đổi giờ" |
| Chồng giờ | Khối nằm trọn trong đoạn Chờ của khối khác (cùng người) xếp thành hai làn trong cột |

Tên cho trình đọc màn hình: "{Khách}, {Dịch vụ}, {HH:mm} đến {HH:mm}, {Người}, {Ghế}, {trạng thái}{, dấu}".

### Khoảng mờ

| `reason` | Chữ (hiện khi rê chuột, tiêu điểm, và trình đọc màn hình) |
|---|---|
| `off_shift` | "Ngoài ca" |
| `closed` | "Ngoài giờ mở cửa"; ngày chi nhánh đóng cửa: "Chi nhánh đóng cửa" |
| `leave` | "Nghỉ phép" khi `approved`; "Nghỉ phép, chờ duyệt" khi `pending` |
| `paused` | "Tạm ngưng bảo trì" |

Khối đã có vẫn vẽ trên khoảng mờ. Ô mờ không bấm để tạo lịch (BR-100.10).

### Bảng chi tiết

Dùng chung cho MH-24 (cột phải từ 1280px, ngăn trượt dưới 1280px) và MH-28 (cả trang). Đóng bằng nút "Đóng" hoặc phím Esc; tiêu điểm trở về khối đã bấm.

| # | Mục | Ghi chú |
|---|---|---|
| 1 | Đầu | "{HH:mm}–{HH:mm} · {Người}" (nhiều người: "{Người 1}, {Người 2}"); badge trạng thái ("Đã xác nhận", "Đã check-in lúc {HH:mm}", "Đang giữ chỗ", "Hoàn thành", "Không đến", "Đã hủy") và ngày "{Thứ dd/mm}" |
| 2 | Khách | Tên; số điện thoại là liên kết `tel:`; "Khách lẻ" không có số. Lịch `held` chưa xác nhận: "Khách đang đặt online" |
| 3 | Dịch vụ | Mỗi mục: "{Dịch vụ} · {Biến thể}", giá, nhãn "Bất kỳ ai" hoặc "Chọn đích danh {Tên}"; các đoạn "{HH:mm}–{HH:mm} {Người}, {Ghế} · {Chuẩn bị \| Làm \| Chờ \| Dọn dẹp}" |
| 4 | Tiền | "Tổng {tiền}"; "Đã cọc {tiền}" khi `depositPaidVnd` lớn hơn 0; "Chờ cọc {tiền}" (`depositVnd`) khi lịch `awaiting_deposit`; "Hóa đơn {số} · {Chưa thu \| Chờ tiền về \| Đã thu}" khi `invoice` có giá trị, là liên kết tới chi tiết hóa đơn (MH-31) |
| 5 | Kênh | "Đặt qua {Trang đặt lịch \| Tại quầy \| Điện thoại \| Trợ lý đặt lịch}" |
| 6 | Ghi chú nội bộ | Chữ của `note`; không có thì ẩn mục. Nhãn "Ghi chú nội bộ" (BR-62) |
| 7 | Câu hỏi đổi người | Khối nổi khi có `question`, theo bảng bên dưới |
| 8 | Nút | Theo `can` (BR-100.13), bảng bên dưới |

Khối "Câu hỏi đổi người":

| `state` | Chữ | Nút |
|---|---|---|
| `waiting`, có email | "Chưa xác nhận đổi người. Đã đổi {Người cũ} sang {Người mới}. Đã gửi email hỏi ý {dd/mm HH:mm}; chờ trả lời đến {dd/mm HH:mm}." | "Ghi nhận khách đồng ý" |
| `waiting` hoặc `overdue`, không gửi email vì khách không có email | "Chưa xác nhận đổi người. Đã đổi {Người cũ} sang {Người mới}. Khách chưa có email: gọi khách rồi ghi nhận." | "Gọi khách" (`tel:`), "Ghi nhận khách đồng ý" |
| `overdue` | "Quá hạn, gọi khách. Đã đổi {Người cũ} sang {Người mới}; lịch không tự hủy." (chữ đỏ) | "Gọi khách", "Ghi nhận khách đồng ý" |
| `reschedule_requested` | "Khách muốn đổi giờ. Đã đổi {Người cũ} sang {Người mới}; khách chọn "Chọn lại giờ". Gọi khách để chọn giờ khác." | "Gọi khách", "Đổi giờ, đổi người", "Ghi nhận khách đồng ý" |

Nút của bảng chi tiết:

| Nút | Hiện khi | Hành vi |
|---|---|---|
| "Check-in" (chính) | `can.checkIn` | Chạy ngay, toast "Đã check-in {khách} lúc {HH:mm}." kèm "Hoàn tác" 5 giây (BR-100.47) |
| "Hoàn thành và thu tiền" (chính) | `can.complete` | Mở hộp "Hoàn thành lịch"; xác nhận gọi [Hóa đơn #1](../api/invoices.md#1-hoàn-thành-lịch) rồi tới MH-29 (BR-103.1) |
| "Thu tiền" (chính) | Lịch `completed`, hóa đơn chưa thu hay chờ tiền về | Tới MH-29 ([Hóa đơn](./invoices.md#mh-29-thu-tiền)) |
| "Mở hóa đơn" | Hóa đơn `paid` | Tới chi tiết hóa đơn (MH-31) |
| "Bỏ check-in" | `can.undoCheckIn` | Chạy ngay (BR-100.48) |
| "Đổi giờ, đổi người" | `can.move` | Mở hộp ở MH-27 |
| "Ghi nhận khách đồng ý" | `can.recordConsent` | Mở hộp "Ghi nhận", ô ghi chú bắt buộc |
| "Không đến" | Lịch `confirmed` | Khóa kèm chữ "Chưa đến giờ hẹn." khi chưa tới giờ; mở hộp xác nhận (BR-100.49) |
| "Hủy lịch" (danger) | `can.cancel` | Mở hộp "Hủy lịch" |

Hộp thoại:

| Hộp | Nội dung | Nút |
|---|---|---|
| Hoàn thành lịch | "Hoàn thành lịch {HH:mm} của {khách}?" "Hóa đơn nháp được tạo ngay. Lịch không quay lại trạng thái trước được." | "Hoàn thành và thu tiền" (chính), "Đóng" |
| Không đến | "Đánh dấu {khách} không đến?" "Lịch {HH:mm} với {Người}. Không hoàn tác được." | "Đánh dấu không đến" (danger), "Đóng" |
| Hủy lịch | "Hủy lịch {HH:mm} của {khách}?" "Cơ sở hủy nên hoàn 100% cọc đã trả: {tiền}." (cọc đã trả lớn hơn 0) hoặc "Lịch này chưa có cọc đã trả." Ô "Lý do hủy" bắt buộc, tối đa 200 ký tự, lỗi "Nhập lý do hủy.", chữ phụ "Chỉ nhân viên thấy lý do." Khách có email: "Khách sẽ nhận email báo hủy." | "Hủy lịch" (danger), "Đóng" |
| Ghi nhận khách đồng ý | "Ghi nhận {khách} đồng ý?" Ô "Ghi chú" bắt buộc, tối đa 200 ký tự, gợi ý "Ví dụ: khách đồng ý qua điện thoại lúc 10:15", lỗi "Nhập ghi chú để ghi lại cuộc gọi." | "Ghi nhận", "Đóng" |

### Trạng thái của MH-24

| Trạng thái | Hiển thị |
|---|---|
| Có dữ liệu | Lưới như trên |
| Đang tải lần đầu | Lưới giữ chỗ, tiêu đề cột và ba khối xám; nút "Tạo lịch hẹn" chưa bấm được |
| Đang tải lại khi đổi ngày hay kiểu | Khối cũ mờ đi cho tới khi có khối mới |
| Ngày không có lịch | Lưới vẫn có cột và khoảng mờ; dòng `role="status"` dưới tiêu đề: "Chưa có lịch hẹn nào trong ngày. Bấm vào ô trống để tạo lịch." |
| Chi nhánh chưa có ai nhận khách (kiểu Nhân viên, không cột) | "Chi nhánh chưa có nhân viên nhận khách." kèm liên kết "Bật nhận khách ở Nhân sự" |
| Chi nhánh đóng cửa ngày này | Dải báo "Chi nhánh đóng cửa ngày này."; mọi cột mờ cả ngày |
| Chi nhánh đã ngừng dùng (409 `BRANCH_ARCHIVED`) | "Chi nhánh này đã ngừng dùng." kèm liên kết "Chọn chi nhánh khác" |
| Đang dùng thử | Danh sách việc cần chuẩn bị ("Thêm dịch vụ và giá", "Thêm tài nguyên", "Thêm nhân viên nhận đặt online", "Xếp ca tuần đầu", "Tải logo, chọn màu trang đặt lịch") và dòng "Lịch hẹn mở khi kích hoạt gói."; "Tạo lịch hẹn" khóa (BR-100.2) |
| Lỗi tải (5xx, mất mạng) | Dải báo ở đầu trang: "Chưa tải được dữ liệu, thử lại sau." kèm "Thử lại"; 5xx có `requestId` thì thêm "Mã lỗi: {requestId}" (BR-79) |
| Lỗi 429 | Dải báo "Thao tác quá nhanh, thử lại sau giây lát." |
| Mất kết nối realtime | Dải báo "Mất kết nối. Lịch có thể chưa mới nhất; bạn vẫn thao tác được." Nối lại thì dải mất và ngày đang xem được tải lại (BR-79, BR-100.63) |

### Điện thoại và iPad

- **Điện thoại** (dưới 640px): lưới một cột của nhân viên đang chọn (kiểu Tài nguyên: của một tài nguyên); tab "{Tên} · {n}" đổi cột, cuộn ngang được bằng bàn phím; thanh tab dưới của khung ứng dụng. Bấm một khối mở MH-28; bấm ô trống mở trang `/app/[tenant]/appointments/new?date=&time=&staff=&branch=` (MH-26). Không có kéo thả. Trên lưới, hôm nay ở kiểu Nhân viên có thẻ "Tiếp theo của {Tên}": giờ, khách và dịch vụ của khách chưa đến gần nhất; bấm thẻ mở MH-28.
- **iPad** (640px đến 1279px): lưới nhiều cột; bảng chi tiết là ngăn trượt đè lên lịch, đóng bằng nút hoặc Esc; kéo thả bằng nhấn giữ.
- **Máy tính** (từ 1280px): bảng chi tiết cố định bên phải; kéo thả bằng chuột.

## MH-26 Tạo lịch hẹn

Ngăn trượt rộng 480 (trên điện thoại là trang riêng một cột). Nút chính "Tạo lịch hẹn" ở chân, cao 48 trên điện thoại. Khối "Lịch mới · {HH:mm}–{HH:mm}" viền nét đứt hiện trên lưới theo biểu mẫu; khi không xếp được thì viền đỏ.

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Khách | Ô tìm kiếm và danh sách chọn một | "Tìm theo số điện thoại hoặc tên. Số được chuẩn hóa trước khi tìm." Mỗi kết quả: tên, số điện thoại, "có email" khi có. Gọi API #3 sau 250 ms |
| 2 | Khách mới | Biểu mẫu | Hiện khi bấm "Khách mới với số {số}": "Tên" (bắt buộc), "Số điện thoại" (điền sẵn), "Email" (không bắt buộc) |
| 3 | Khách vãng lai | Nút chọn | "Khách vãng lai. Không cần số điện thoại, ghi là "Khách lẻ"." |
| 4 | Dịch vụ | Nhóm các mục, 1 đến 4 | Mỗi mục: "Dịch vụ", "Biến thể" ("Tóc ngắn · 45 phút"), "Thợ" ("Bất kỳ ai", rồi nhân viên có kỹ năng; điền sẵn từ cột bấm), ô tick "Khách yêu cầu đích danh {Tên}" (chỉ khi chọn người) kèm chữ "Đổi người sau này sẽ phải hỏi ý khách (BR-31). Giá theo cấp của {Tên}."; khi có từ hai mục: "Gỡ" và hai nút "Đưa dịch vụ {n} lên", "Đưa dịch vụ {n} xuống" (thứ tự là thứ tự làm). Danh sách dịch vụ, biến thể và người lấy từ API #15, đọc một lần khi mở hộp |
| 5 | Thêm dịch vụ | Nút phụ | "Thêm dịch vụ" (khóa ở mục thứ 4); chữ "Làm lần lượt theo thứ tự trên." |
| 6 | Giờ bắt đầu | Ngày, ô giờ | Ngày "{Thứ dd/mm}" của lịch đang xem; ô giờ nhận `14:05`, `1405`, `14h05`; chữ "Gõ được giờ lẻ như 14:05." |
| 7 | Kênh | `sp-segmented` | "Tại quầy" (mặc định), "Điện thoại" |
| 8 | Kết quả kiểm | `role="status"` | Gọi API #4 sau 300 ms, hủy request cũ bằng `signal`. Được: "Trống: {Người}, {Ghế}. Xong lúc {HH:mm}." (nhiều mục: người và ghế của từng mục, ngăn bằng dấu chấm phẩy). Không được: theo bảng "Lý do không xếp được". Trong lúc chờ kết quả: "Đang kiểm tra…" |
| 9 | Tiền | Danh sách | Mỗi mục "{Dịch vụ} · {Biến thể}  {giá}", "Tổng  {tiền}"; "Trạng thái: Đã xác nhận ngay" |
| 10 | Ghi chú nội bộ | `textarea` | Không bắt buộc, bộ đếm `{n}/500`; chữ phụ "Chỉ nhân viên thấy; khách không thấy." |
| 11 | Hủy, Tạo lịch hẹn | Nút | "Hủy" đóng ngăn; khi đã nhập dở thì hỏi trước: hộp "Bỏ lịch đang nhập?" với "Bỏ" và "Tiếp tục nhập". "Tạo lịch hẹn" gọi API #5 |

Lý do không xếp được (kết quả #4):

| `reason` | Chữ |
|---|---|
| `NOT_FREE` | "Không xếp được {HH:mm}: {Người, hoặc không ai} không trống hoặc ngoài giờ làm. Thử giờ khác hoặc chọn người khác." (nêu tên dịch vụ ở mục `position`) |
| `UNSKILLED` | "{Người} không làm được {dịch vụ}." |
| `DATE_PAST` | "Không tạo được lịch cho ngày đã qua." |

Kiểm trên máy và lỗi (sau lần bấm "Tạo lịch hẹn" đầu tiên, rồi kiểm lại khi sửa):

| Trường | Lỗi | Chữ |
|---|---|---|
| Khách | Chưa chọn | "Chọn khách hoặc bấm Khách vãng lai." |
| Tên (khách mới) | Rỗng | "Nhập tên khách." |
| Số điện thoại | Sai dạng | "Số điện thoại chưa đúng. Ví dụ: 0912 345 678." |
| Email | Sai dạng | "Email chưa đúng." |
| Dịch vụ | Chưa chọn | "Chọn dịch vụ." |
| Giờ | Không đọc được | "Nhập giờ theo dạng 14:05." |
| Ghi chú | Quá 500 ký tự | "Ghi chú tối đa 500 ký tự." |
| API 409 `DESK_NOT_FREE`, `DESK_UNSKILLED`, `DESK_DATE_PAST` | | Dải báo ở đầu biểu mẫu theo bảng "Chữ của các mã lỗi" |
| API 409 `DESK_CUSTOMER_EXISTS` | | Dưới ô số hoặc email: "Đã có khách với số này." hoặc "…email này." kèm nút "Chọn {Tên}" gọi lại API #3 và chọn hồ sơ đó |
| API 403 `BOOKING_NOT_OPEN` | | Dải báo "Cơ sở đang dùng thử, chưa tạo được lịch hẹn." |
| API 400 | | Về đúng ô theo `errors[].field` |
| API 5xx, 429 | | Dải báo như MH-24 |

Tạo xong: ngăn đóng, khối mới có tiêu điểm trên lưới, toast "Đã tạo lịch {HH:mm} cho {khách}." thêm " Đã gửi email xác nhận." khi `mail` là `queued`. Trên điện thoại (trang riêng) thì mở MH-28 của lịch vừa tạo. Đang gửi thì nút "Tạo lịch hẹn" khóa và có vòng xoay, nên bấm hai lần chỉ gửi một lần.

## MH-27 Kéo thả đổi giờ, đổi người

Chỉ ở kiểu Nhân viên, từ 640px, với khối có `can.move`. Điện thoại dùng nút "Đổi giờ, đổi người" ở MH-28.

| # | Bước | Hành vi |
|---|---|---|
| 1 | Nhấc khối | Chuột: kéo quá 4 px. Ngón tay: nhấn giữ 380 ms; kéo sớm hơn là cuộn trang. Con trỏ `grab`; khối nguồn mờ, khối nổi theo con trỏ ghi "{HH:mm} · {Tên}" |
| 2 | Lấy khoảng thả | Gọi API #6 một lần (BR-100.31); trong lúc chờ, khối vẫn kéo được và chưa tô ô |
| 3 | Đang kéo | Ô nằm ngoài khoảng hợp lệ của cột tô `danger-soft`; ô hợp lệ giữ nền. Giờ lấy theo hàng ô 15 phút; kéo ít hơn một ô thì giữ giờ lẻ (14:05) và chỉ đổi cột |
| 4 | Thả | Thả vào ô hợp lệ: theo bảng "Kết quả của lần thả". Thả vào ô không hợp lệ: không gọi API, khối về chỗ cũ, toast "Không thả được: {Tên} không nhận được lịch này lúc {HH:mm}." |
| 5 | Hủy | Phím Esc, hoặc thả ngoài lưới: khối về chỗ cũ, không gọi API |

Kéo dọc dời cả lịch, các mục giữ khoảng cách; kéo sang cột khác chỉ đổi người của khối đang kéo (BR-100.28). Kéo chéo là một thao tác (BR-100.37).

### Kết quả của lần thả

| Tình huống | Hiển thị |
|---|---|
| Mục "Bất kỳ ai", hoặc chỉ đổi giờ | Gọi #7 ngay. Thành công: toast "Đã dời {Khách} sang {HH:mm}, {Tên}." kèm "Hoàn tác" 5 giây; khi `mail = time_notice` thêm " Khách sẽ nhận email báo giờ mới sau 1 phút." |
| Hoàn tác | Gọi #7 với `previous`. Thành công: toast "Đã hoàn tác." Lỗi: toast "Không hoàn tác được: chỗ cũ đã có người." (`DESK_NOT_FREE`) hoặc "Lịch này vừa được thay đổi. Đã tải lại." (`DESK_STALE`) |
| Mục `chosen` đổi sang người khác | Hộp "Đổi người đích danh" (bên dưới); đồng ý thì gọi #7 kèm `askCustomer` |
| Đổi người đích danh thành công, `mail = queued` | Toast "Đã đổi {Khách} sang {Tên}. Đã gửi email báo khách. Lịch mang dấu "Chưa xác nhận đổi người"." Không có "Hoàn tác" |
| `mail = no_email` | Toast "Đã đổi {Khách} sang {Tên}. Khách chưa có email: gọi khách rồi ghi nhận." |
| `mail = too_late` | Toast "Đã đổi {Khách} sang {Tên}. Còn quá ít thời gian để gửi email: gọi khách rồi ghi nhận." |
| Đổi về đúng người trước câu hỏi mở (BR-100.36) | Gọi #7 không `askCustomer`; toast "Đã đổi {Khách} về {Tên}." |
| Lỗi 409 | Theo bảng "Chữ của các mã lỗi"; lịch tải lại |

### Hộp "Đổi người đích danh"

`ConfirmDialog` (D-14 mức 1).

| Phần | Nội dung |
|---|---|
| Tiêu đề | "Đổi {khách} sang {Tên}?" |
| Dòng đầu | "{Khách} chọn đích danh {Người cũ} khi đặt. Đổi người thì cần báo khách (BR-32)." |
| Các dòng | "Giờ" `{HH:mm}–{HH:mm} → {HH:mm}–{HH:mm}`; "Nhân viên" `{Người cũ} → {Người mới}`; "Tài nguyên" "Giữ nguyên nếu còn trống, không thì hệ thống chọn tài nguyên khác cùng loại"; "Giá" "Giữ {tiền} (BR-12)" |
| Báo khách | Khách có email: "Gửi email báo {khách}. Email có nút "Đồng ý" và "Chọn lại giờ". Chưa trả lời thì lịch vẫn đổi; lễ tân thấy dấu "Chưa xác nhận đổi người"." Khách không có email: "Khách chưa có email. Lịch vẫn đổi; gọi khách rồi bấm "Ghi nhận khách đồng ý"." |
| Nút | "Giữ như cũ" (mặc định, trả khối về chỗ cũ không gọi API), "Đổi sang {Tên}" |

### Hộp "Đổi giờ, đổi người"

Cách làm tương đương không cần kéo (WCAG 2.5.7), mở từ bảng chi tiết và MH-28, dùng được trên mọi thiết bị.

| # | Mục | Ghi chú |
|---|---|---|
| 1 | Mục | Chọn một mục khi lịch có nhiều mục: "{Dịch vụ} · {Người}" |
| 2 | Người | Danh sách nhân viên của chi nhánh; người không có giờ nào trong ngày (từ API #6) ghi "Không trống ngày này" và không chọn được |
| 3 | Giờ bắt đầu | Ô giờ như MH-26, gõ được giờ lẻ; chữ gợi ý "Trống: {HH:mm}–{HH:mm}, …" theo khoảng hợp lệ của người đã chọn, từ giờ bắt đầu đầu tiên đến giờ bắt đầu cuối cùng của khoảng (phút trước `to` của #6). Chữ gợi ý ở lại khi ô báo lỗi |
| 4 | Nút | "Đổi" gọi #7 (có hộp đích danh khi cần, cùng "Hoàn tác" như kéo), "Đóng" |

Giờ ngoài khoảng hợp lệ: lỗi dưới ô "Giờ này không trống. Chọn trong các giờ gợi ý."

### Bàn phím và trình đọc màn hình

- Mỗi khối là một `button` có thể tới bằng Tab; Enter hoặc Space mở bảng chi tiết. Khối có `aria-describedby` đọc "Để đổi giờ hoặc đổi người bằng bàn phím, mở chi tiết rồi chọn Đổi giờ, đổi người."
- Không có kéo bằng bàn phím; "Đổi giờ, đổi người" là cách thay thế, làm hết các việc kéo thả làm được.
- Kéo bằng chuột hay ngón tay có vùng `role="status"` (lịch sự, `aria-live="polite"`): đọc "Đang kéo {khách}"; khi qua ô khác "Thả vào {Tên} lúc {HH:mm}: được." hoặc "…: không thả được."; sau khi thả đọc kết quả của toast. Esc hủy và đọc "Đã hủy kéo."
- Toast có "Hoàn tác" nằm trong `role="status"`, nút "Hoàn tác" tới được bằng Tab trong 5 giây; tiêu điểm giữ ở khối, không bị đẩy đi.
- Hộp thoại bẫy tiêu điểm, đóng bằng Esc và trả tiêu điểm về nút đã mở. Sau khi thả xong, tiêu điểm ở khối tại chỗ mới.

### Chữ của các mã lỗi

| Mã | Hiển thị |
|---|---|
| 409 `DESK_STALE` | Toast "Lịch này vừa được thay đổi. Đã tải lại."; tải lại lịch và bảng chi tiết |
| 409 `DESK_BAD_STATUS` | Toast "Lịch đang ở trạng thái khác nên chưa làm được. Đã tải lại."; tải lại |
| 409 `DESK_NOT_FREE` | "Giờ này không còn trống. Chọn giờ khác."; tải lại lịch (kéo thả: khối về chỗ cũ) |
| 409 `DESK_UNSKILLED` | "{Người} không làm được dịch vụ này." |
| 409 `DESK_DATE_PAST` | "Không tạo được lịch cho ngày đã qua." |
| 409 `DESK_NOT_TODAY` | "Chỉ check-in được lịch của hôm nay." |
| 409 `DESK_TOO_EARLY` | "Chưa đến giờ hẹn." |
| 409 `DESK_QUESTION_NOT_OPEN` | Dải báo trong hộp "Ghi nhận khách đồng ý": "Lịch này không có đề nghị nào đang chờ khách. Đã tải lại."; tải lại |
| 409 `DESK_CUSTOMER_EXISTS` | Như bảng lỗi của MH-26 |
| 409 `DESK_RETRY` | Toast "Có thao tác khác đang xử lý cùng lúc. Thử lại sau giây lát."; không tải lại |
| 403 `BOOKING_NOT_OPEN` | "Cơ sở đang dùng thử, chưa tạo được lịch hẹn." |
| 404 ở một lịch | Toast "Không tìm thấy lịch hẹn này. Đã tải lại lịch."; tải lại ngày |
| 404 ở trang MH-28 | Trang "Không tìm thấy lịch hẹn này. Về lịch" |
| Đang tải, 5xx, 429 | Như MH-24 |

## MH-28 Chi tiết lịch hẹn

Trang một cột, dùng cho điện thoại và cho đường dẫn trực tiếp. Nội dung là bảng chi tiết của MH-24 (mục "Bảng chi tiết").

| # | Mục | Ghi chú |
|---|---|---|
| 1 | Đường dẫn | Breadcrumb "Lịch › {Khách}, {dd/mm}"; nút "‹ Lịch" quay về `calendar?date=` của lịch này |
| 2 | Nội dung | Các mục 1 đến 7 của bảng chi tiết |
| 3 | Nút | Mục 8 của bảng chi tiết, xếp dọc, rộng hết khung, cao 48; "Check-in" hoặc nút chính của tình huống đứng đầu |

Trang làm mới khi nhận sự kiện `appointment.changed` có `appointmentId` của lịch này. Trạng thái: đang tải (khung giữ chỗ ba dòng xám), 404, lỗi tải như MH-24, lịch đã hủy hay không đến (chỉ đọc, badge tương ứng, không có nút).

### Trợ năng

Tên cho trình đọc màn hình của khối ghi đủ khách, dịch vụ, giờ, người, tài nguyên, trạng thái và dấu. Khoảng mờ, đường "bây giờ" và huy hiệu dấu đều có chữ. Mọi trạng thái hiện bằng chữ, không chỉ màu. Ngăn trượt, hộp thoại bẫy tiêu điểm, đóng bằng Esc. Vòng xoay và dải báo có `role="status"` hoặc `role="alert"`. Chữ trên nền sáng và tối đạt tương phản 4,5 : 1 (Playwright với axe, AC-641).

## Liên quan

- Nghiệp vụ: [Lịch lễ tân](../features/front-desk.md); API: [Lịch lễ tân](../api/front-desk.md)
- Màn hình liên quan: [Nghỉ phép](./leave.md) (MH-64, trang khách trả lời câu hỏi đổi người), [Xếp ca](./shifts.md) (ca và ô "Nghỉ phép" làm mờ cột), [Dịch vụ](./services.md) (đoạn Chuẩn bị, Làm, Chờ, Dọn dẹp vẽ trên khối)
