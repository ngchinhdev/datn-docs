---
title: Nhật ký thao tác (MH-57)
description: Đặc tả màn hình Nhật ký thao tác của chủ cơ sở, gồm bảng giờ, người, thao tác, đối tượng, chi tiết, bộ lọc, xem thêm, xuất CSV, trạng thái rỗng, đang tải và lỗi.
---

| | MH-57 Nhật ký thao tác |
|---|---|
| Route | `/app/[tenant]/audit-log?actor=&action=&from=&to=` |
| Người dùng | Chủ cơ sở |
| Mock | `/mock/app/toc-may/audit-log` |
| Bản vẽ | `design/screens/NhatKy.dc.html` |
| Mức | DS |
| Trạng thái | **Đã chốt** |

Nghiệp vụ: [Nhật ký thao tác](../features/audit-log.md). API: [Nhật ký thao tác](../api/audit-log.md). Khung chung (thanh bên, breadcrumb) và mẫu trang danh sách theo [Danh sách màn hình](./index.md) (MH-07, MH-08). Trạng thái chung (đang tải, lỗi tải) theo [Chi nhánh và tài nguyên](./branch-settings.md#trạng-thái-chung).

Màn hình nằm trong khung Cài đặt của chủ cơ sở, mục cuối "Nhật ký thao tác". Quản lý, lễ tân, kỹ thuật viên mở thẳng thì thấy trang 403 trong khung; tài khoản không thuộc cơ sở, kể cả người đã gỡ, thấy 404 (MH-10, BR-79, BR-63.12). Gói hết hạn chuyển về Gói Sapio, cơ sở bị khóa chuyển về trang khóa.

## Mock và web

| Phần | Ở mock | Ở web |
|---|---|---|
| Ô Người | Tên người trong dữ liệu mẫu (lọc theo tên) | Tài khoản có dòng trong 12 tháng (lọc theo id); "đã gỡ" kèm tên |
| Thao tác | Mọi thao tác nhạy cảm của giai đoạn sau (thu tiền, hoàn tiền, chính sách, hoa hồng...) | Sáu mã đã ghi (BR-63.1); mã khác xuất hiện khi tính năng của nó làm xong |
| "Xem thêm" | 5 dòng mỗi lần, vì dữ liệu mẫu ít dòng | 50 dòng mỗi lần |
| Xuất CSV | Báo "Xuất CSV: chưa có trong mock." | Tải file theo bộ lọc (BR-63.16) |
| Dữ liệu | Lọc trong bộ nhớ trang, hôm nay là 07/11/2026 | API #1 đến #3, ngày của `Clock` theo giờ chi nhánh |
| Chọn vai trò xem bằng `?role=` | Có | Không có: vai trò theo tài khoản |

## Bản vẽ và đặc tả

Chỗ nào khác nhau thì theo đặc tả:

| Phần | Bản vẽ | Đặc tả (theo) | Vì sao |
|---|---|---|---|
| Ô tìm "Tìm theo đối tượng" | Có | Không có | API không có tham số tìm theo chữ (BR-63.13) |
| Tên người ở cột Người | Liên kết | Chữ, không liên kết | API trả id tài khoản, còn MH-48 mở theo id thành viên |
| Chip khoảng ngày | Một nút bật tắt "7 ngày" | Chip có menu: 7 ngày, 30 ngày, 12 tháng, Chọn ngày | Bộ lọc `from`, `to` cần chọn được khoảng khác |
| Chip Thao tác | Chọn một | Chọn nhiều mã (hộp kiểm) | `action` nhận nhiều mã |
| Khung bảng | Cao cố định 520, cuộn trong khung | Cao theo nội dung, trang cuộn | "Xem thêm" nối dòng vào cuối bảng |
| Dòng mẫu | Thu tiền, hoàn tiền, giảm giá, duyệt nghỉ, chính sách | Chỉ thao tác đã ghi | Các thao tác kia thuộc tính năng chưa làm |
| Chân bảng | "Chỉ thêm, không sửa, không xóa; giữ 12 tháng (BR-63)" | Giữ nguyên | |

## MH-57 Nhật ký thao tác

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Đường dẫn | Breadcrumb | Cài đặt › Nhật ký thao tác |
| 2 | Tiêu đề, dòng dưới | `h1`, chữ | "Nhật ký thao tác"; "Thao tác về tiền, quyền, chính sách và dữ liệu khách" |
| 3 | Xuất CSV | Nút phụ (`ghost`), biểu tượng tải xuống | Tải file CSV theo bộ lọc đang chọn, tên file do API đặt (`nhat-ky-{slug}-{từ}-{đến}.csv`). Khóa khi danh sách đang rỗng, đang tải hoặc đang xuất; vòng xoay trong lúc chờ |
| 4 | Người | Chip có menu | Nhãn "Người" kèm giá trị: "Tất cả", tên một người, hoặc "Hệ thống". Menu: "Tất cả", từng người (tên; dòng dưới là vai trò chụp ở dòng mới nhất, thêm "· đã gỡ" khi `removed`), "Hệ thống" chỉ khi `hasSystem`. Lưu ở `?actor=` (id hoặc `system`). Khi `?actor=` đã có mà danh sách người chưa về, chip ghi "…" |
| 5 | Thao tác | Chip có menu nhiều lựa chọn | Hộp kiểm theo nhãn của mọi mã trong `AUDIT_ACTIONS`. Giá trị: "Tất cả" khi không chọn; tên mã khi chọn một; "{n} thao tác" khi chọn nhiều. Lưu ở `?action=` lặp lại |
| 6 | Khoảng ngày | Chip có menu | "7 ngày" (mặc định), "30 ngày", "12 tháng", "Chọn ngày". "Chọn ngày" mở hộp nhỏ có hai ô ngày "Từ ngày", "Đến ngày" và nút "Áp dụng"; giá trị chip là "{dd/mm} – {dd/mm}"; ngày lớn nhất chọn được là hôm nay. Lưu ở `?from=&to=`; không có hai tham số thì là 7 ngày. "30 ngày" và "12 tháng" chỉ lưu `from` (ngày đầu của khoảng; không có `to` là đến hôm nay), "7 ngày" không lưu gì. `from`, `to` khác ba khoảng đó thì chip ghi hai ngày |
| 7 | Bảng nhật ký | `DataTable` | Cột bên dưới. Mới nhất trước |
| 8 | Xem thêm | Nút phụ, cuối bảng | Chỉ khi `nextCursor` khác `null`. Nối 50 dòng tiếp theo vào bảng, giữ vị trí cuộn; vòng xoay trong lúc chờ |
| 9 | Chân bảng | Chữ | "Chỉ thêm, không sửa, không xóa; giữ 12 tháng (BR-63)" |

Ô ở mục 7:

| Cột | Nội dung |
|---|---|
| Giờ | Giờ theo múi giờ của chi nhánh đầu tiên (`range.timeZone`), số căn thẳng (`sp-num`): `dd/MM HH:mm`, thêm năm (`dd/MM/yyyy HH:mm`) khi khác năm của hôm nay (cùng múi giờ) |
| Người | Ảnh chữ cái đầu (`sp-avatar--sm`) và tên chụp lại; dòng phụ là vai trò chụp lại ("Chủ cơ sở", "Quản lý", "Lễ tân", "Kỹ thuật viên"). Hệ thống: chữ cái "S", tên "Hệ thống", dòng phụ "Tự động" |
| Thao tác | `auditActionLabel(action)` |
| Đối tượng | Nhãn chụp lại của đối tượng. Dịch vụ là liên kết tới MH-45 (`/app/{slug}/settings/services/{id}`), thành viên tới MH-48 (`/app/{slug}/settings/staff/{id}`); lời mời và đối tượng không có id là chữ |
| Chi tiết | `auditDetail(action, data)`; xuống dòng khi dài, không cắt |

Bảng có tiêu đề ẩn cho trình đọc màn hình ("Nhật ký thao tác") và vùng cuộn ngang được bằng bàn phím khi hẹp (như bản vẽ).

### Trạng thái

| Trạng thái | Hiển thị |
|---|---|
| Có dữ liệu | Bảng như trên |
| Đang tải lần đầu | Khung bảng giữ nguyên chỗ, ba dòng xám; ba chip và "Xuất CSV" chưa bấm được |
| Đang tải lại khi đổi bộ lọc | Các dòng cũ mờ đi cho tới khi có dòng mới; không nháy trống |
| Rỗng, chưa có thao tác nào | Khi chip khoảng ngày ghi "12 tháng", không lọc Người và Thao tác mà vẫn không có dòng: "Chưa có thao tác nào được ghi." |
| Rỗng do bộ lọc | Mọi trường hợp rỗng khác: "Không có dòng nào khớp. Thử bỏ bớt bộ lọc." kèm nút "Bỏ lọc". "Bỏ lọc" đặt Người, Thao tác về "Tất cả" và khoảng ngày về "12 tháng" |
| Lỗi tải (5xx, mất mạng) | Dải báo ở đầu trang: "Chưa tải được dữ liệu, thử lại sau." kèm nút "Thử lại"; 5xx có `requestId` thì thêm "Mã lỗi: {requestId}" (BR-79) |
| Lỗi "Xem thêm" | Các dòng đã có giữ nguyên; dải báo như trên, "Thử lại" gọi lại trang đó |
| Lỗi 429 | Dải báo "Thao tác quá nhanh, thử lại sau giây lát." |
| Xuất CSV quá 10.000 dòng (409 `AUDIT_EXPORT_TOO_LARGE`) | Hộp thông báo, tiêu đề "Chưa xuất được", nội dung "Có hơn 10.000 dòng. Thu hẹp khoảng ngày hoặc bộ lọc rồi xuất lại." kèm nút "Đóng"; không tải file |
| Xuất CSV lỗi khác | Dải báo như lỗi tải |

Đổi bộ lọc trở về trang đầu: bỏ con trỏ, gọi lại API với bộ lọc mới.

### Điện thoại

Bảng thành danh sách thẻ (`cards`): mỗi dòng một thẻ, tiêu đề "{Thao tác} · {Đối tượng}", dòng phụ "{Giờ} · {Người} ({vai trò}) · {Chi tiết}"; thẻ có liên kết đối tượng thì có mũi tên bên phải và mở đối tượng đó. Ba chip xuống dòng khi hết chỗ, như thanh công cụ của mọi màn danh sách (MH-08). "Xem thêm" và chân bảng nằm dưới thẻ cuối. Không cuộn ngang cả trang.

### Trợ năng

Chip là nút có `aria-expanded`; hộp "Chọn ngày" bẫy tiêu điểm và đóng bằng phím Esc, trả tiêu điểm về chip. Vòng xoay và dải báo có `role="status"` hoặc `role="alert"`. Chữ trên nền sáng và tối đạt tương phản 4,5 : 1 (Playwright với axe, AC-470).

## Liên quan

- Nghiệp vụ: [Nhật ký thao tác](../features/audit-log.md); API: [Nhật ký thao tác](../api/audit-log.md)
- Đối tượng liên kết: [Dịch vụ](./services.md) (MH-45), [Nhân sự](./staff.md) (MH-48)
