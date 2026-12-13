---
title: Xếp ca (MH-38)
description: Đặc tả lưới ca tuần theo chi nhánh, bảng bên sửa một ô, lặp theo tuần, chép tuần trước, hàng "Mở cửa" cảnh báo giờ không ai trực.
---

| | MH-38 Xếp ca |
|---|---|
| Route | `/app/[tenant]/shifts?branch=&week=` |
| Người dùng | Chủ cơ sở (mọi chi nhánh); quản lý (chi nhánh trong phạm vi) |
| Mock | `/mock/app/toc-may/shifts?role=manager` |
| Bản vẽ | `design/screens/XepCa.dc.html` |
| Mức | Vẽ |

Nghiệp vụ: [Xếp ca](../features/shifts.md). API: [Xếp ca](../api/shifts.md). Khung chung (thanh bên, breadcrumb) theo [Danh sách màn hình](./index.md). Lỗi chung của các nút ghi (402, 403, 404, 429, mạng, 5xx) theo [Chi nhánh và tài nguyên](./branch-settings.md#lỗi-chung-của-các-nút-ghi).

Chủ cơ sở và quản lý thấy mục "Xếp ca" ở nhóm Nhân sự của thanh bên. Lễ tân và kỹ thuật viên mở thẳng thì thấy trang 403 trong khung; tài khoản không thuộc cơ sở, kể cả người đã gỡ, thấy 404 (MH-10, BR-79, BR-96.1). Gói hết hạn chuyển về Gói Sapio, cơ sở bị khóa chuyển về trang khóa (BR-96.2).

## Mock và web

| Phần | Ở mock | Ở web |
|---|---|---|
| Chọn vai trò xem bằng `?role=` | Có | Không có: vai trò theo tài khoản |
| Ô "Nghỉ phép" kèm nhãn "Chờ duyệt", "Đã duyệt", ô "Nghỉ 10:00–12:00", giờ nghỉ đã duyệt trừ khỏi giờ không ai trực | Có, đọc đơn nghỉ mẫu | Có, đọc `leave` của các ô ở API #1 ([Nghỉ phép](../features/leave.md), BR-99.39); đơn chờ duyệt có nhãn "Chờ duyệt" và không đổi giờ không ai trực |
| Dải "{n} lịch cần xếp lại" kèm nút "Xử lý", cảnh báo "{n} lịch ... sẽ không còn người làm", nút "Lưu và xếp lại {n} lịch" | Có, đếm từ lịch hẹn mẫu | **Áp dụng khi có lịch hẹn**; `affectedAppointments` là 0 |
| Bộ chọn chi nhánh | Hiện khi cơ sở có từ hai chi nhánh (thêm ở Cài đặt › Chi nhánh) | Theo phạm vi người dùng |
| Hôm nay | 07/11/2026 | Ngày của `Clock` theo giờ chi nhánh |
| Lưu | Lưu trong bộ nhớ trang; tải lại về dữ liệu mẫu | API #2 |
| Ngày đóng cửa của các tuần sau, cho "Áp cho mọi {Thứ}" | Tính từ giờ mở cửa mẫu | Đọc từng tuần sau bằng API #1: API không trả giờ thường lệ và ngày đặc biệt, và quản lý không đọc được API chi nhánh (BR-93.1) |
| Ngày sau ngày cuối sửa được (chỉ ở tuần cuối xem được) | Là nút | Là chữ, không bấm được (BR-96.10) |

## MH-38 Xếp ca

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Tiêu đề | `h1` | "Xếp ca" |
| 2 | Tuần | Nút "Tuần trước", nhãn "Tuần {dd/mm}–{dd/mm}", nút "Tuần sau" | Lưu ở `?week=` (ngày Thứ Hai). Nút "Tuần trước" khóa ở tuần cách hôm nay 52 tuần; "Tuần sau" khóa ở tuần có ngày cuối sửa được (BR-96.9). `week` không phải Thứ Hai thì lấy Thứ Hai của tuần đó; không đọc được hoặc ngoài khoảng thì về tuần của hôm nay |
| 3 | Chi nhánh | Ô chọn | Chỉ khi người dùng có từ hai chi nhánh đang dùng trong phạm vi (BR-96.3). Lưu ở `?branch=`; đổi chi nhánh giữ tuần. Thiếu `branch` thì chi nhánh đầu tiên trong phạm vi |
| 4 | Chép tuần trước | Nút phụ, biểu tượng sao chép | Tạo bản nháp (BR-96.14). Khóa khi tuần đang xem không có ngày sửa được |
| 5 | Lưu ca tuần | Nút chính | Chỉ bấm được khi có bản nháp |
| 6 | Dòng dẫn | Chữ | "{tên chi nhánh}. Bấm một ô để sửa; một ngày có thể có nhiều khung. Ca có thể bắt đầu trước giờ mở cửa để chuẩn bị (BR-54)." |
| 7 | Dải bản nháp | `Notice` loại note | Chỉ khi có bản nháp: "Bản nháp chép từ tuần {dd/mm}–{dd/mm}, chưa lưu. Bấm "Lưu ca tuần" để áp dụng." kèm nút "Bỏ bản nháp" |
| 8 | Dải "Cần xếp lại" | `Notice` loại warning | Chỉ ở mock, khi có lịch chờ xếp lại: "{n} lịch cần xếp lại sau khi bớt ca." kèm nút "Xử lý" |
| 9 | Lưới ca | Bảng theo tuần | Bên dưới |
| 10 | Bảng bên | `SidePanel` | Mở khi bấm một ô sửa được. Bên dưới |

### Lưới ca

Mỗi hàng một nhân viên đang nhận khách của chi nhánh, theo thứ tự cột trên lịch (BR-96.4); mỗi cột một ngày, T2 đến CN kèm ngày `dd/mm`. Đầu hàng: tên hiển thị, chức danh, "{h} giờ/tuần" (tổng giờ tuần, số thập phân dùng dấu phẩy: `49,5`). Cuối lưới là hàng "Mở cửa".

| Ô | Hiển thị |
|---|---|
| Ngày sửa được, có khung | Một nút cho mỗi khung, "08:45–17:00"; bấm mở bảng bên |
| Ngày sửa được, đã xếp ca, người này không có khung | Nút "Nghỉ" |
| Ngày sửa được, chưa xếp ca | Nút "Giờ mở cửa", màu nhạt: người này làm theo giờ mở cửa (BR-96.8). Bấm mở bảng bên |
| Ngày đã qua | Chữ, không phải nút: các khung, hoặc "Nghỉ" khi ngày đã xếp ca, hoặc "Giờ mở cửa" khi chưa xếp ca. Đọc bằng trình đọc màn hình kèm "đã qua" |
| Ngày đóng cửa | Chữ "Đóng cửa", không bấm được (BR-96.10, BR-96.11) |
| Ngày sau ngày cuối sửa được | Chữ, không phải nút, như ngày đã qua. Đọc bằng trình đọc màn hình kèm "chưa mở sửa" |

Hàng "Mở cửa": các khung giờ mở cửa của từng ngày (`09:00–20:00`, hai khung thì "09:00–12:00, 14:00–20:00"), hoặc "Đóng cửa". Ngày đã xếp ca, từ hôm nay trở đi, mà có khoảng giờ mở cửa không ai trực thì dưới giờ mở cửa có dòng đỏ "{từ}–{đến} không ai trực" cho mỗi khoảng (BR-35, BR-96.17). Ngày chưa xếp ca, ngày đóng cửa và ngày đã qua không có dòng này.

Rỗng:

| Khi | Hiển thị |
|---|---|
| Chi nhánh chưa có ai nhận khách | Thay lưới: "Chưa có nhân viên nào nhận khách ở chi nhánh này." kèm link "Mở Nhân sự" tới MH-47 |

### Bảng bên

Tiêu đề "{tên hiển thị} · {Thứ} {dd/mm}" kèm nút đóng.

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Khung | Hai ô nhập "Từ", "Đến" và nút "Xóa khung này" cho mỗi khung | Ô nhận `10:00`, `10h`, `10.30`, `1030` và hiện lại dạng `HH:mm`; ô "Đến" nhận `24:00`. Ô chưa có khung nào: dòng "Nghỉ cả ngày. Thêm khung để xếp ca." |
| 2 | Thêm khung trong ngày | Nút ghost | Thêm khung 09:00–12:00; ẩn khi đủ 3 khung (BR-96.6) |
| 3 | Lỗi khung | Chữ đỏ | Theo [Kiểm trên máy](#kiểm-trên-máy) |
| 4 | Dải ngày chưa xếp ca | `Notice` loại warning | Khi ô thuộc ngày chưa xếp ca: khung bắt đầu bằng một khung từ giờ mở cửa đầu đến giờ đóng cửa cuối của ngày, và dải "{Thứ} {dd/mm} chưa xếp ca nên mọi người làm theo giờ mở cửa. Lưu ca cho {tên} thì những người khác nghỉ ngày này cho tới khi bạn xếp ca cho họ." (BR-96.8) |
| 5 | Dải lịch bị ảnh hưởng | `Notice` loại warning | Chỉ ở mock, như bản vẽ: "{n} lịch của {tên} sau {giờ} sẽ không còn người làm:" kèm từng lịch, và dòng "Lưu ca này thì {n} lịch trên chuyển sang danh sách "Cần xếp lại", xử lý như nghỉ phép (BR-35)." |
| 6 | Lặp theo tuần | Ô tick "Áp cho mọi {Thứ}" và ô số "trong {n} tuần" | Không có khi đang có bản nháp. Ô số khóa khi chưa tick; mặc định 4, nhận 1 đến 12 (BR-96.13). Dòng tóm tắt khi tick: "Áp cho {k} ngày: {dd/mm}, {dd/mm}." và, nếu có, "Bỏ qua {dd/mm} (đóng cửa)." hoặc "Bỏ qua {dd/mm} (quá 12 tuần)." |
| 7 | Hủy, Lưu | Hai nút | "Lưu"; có lịch bị ảnh hưởng: "Lưu và xếp lại {n} lịch"; đang có bản nháp: "Cập nhật bản nháp" (chỉ đổi bản nháp, chưa gọi API) |

### Kiểm trên máy

Lỗi hiện dưới ô khi khung đã được chạm (rời ô "Từ" hoặc "Đến" của khung); lỗi "Hai khung chồng nhau" hiện ngay, vì ô gây ra nó có thể là ô khác. "Lưu" khóa khi còn lỗi, nên không có chuyện bấm "Lưu" mà lỗi chưa hiện.

| Ô | Lỗi |
|---|---|
| Từ hoặc Đến trống, hoặc không phải giờ | "Nhập giờ dạng 10:00." |
| Phút không chia hết cho 5 | "Phút theo bước 5. Ví dụ: 10:05." |
| Đến không sau Từ | "Giờ kết thúc phải sau giờ bắt đầu." |
| Hai khung chồng nhau | "Các khung giờ trong ngày không được chồng nhau." |
| Số tuần ngoài 1 đến 12 | "Nhập số tuần từ 1 đến 12." |

Hai khung dính liền không phải lỗi: khi lưu hai khung thành một và bảng bên cho thấy kết quả gộp.

### Xử lý

| Khi | Xử lý |
|---|---|
| Mở trang | API #1 với `branch`, `week` trên URL; dùng `today` và `lastEditableDate` của phản hồi để khóa nút tuần. Mock đọc dữ liệu mẫu |
| Địa chỉ có `week` hoặc `branch` sai | `week` không phải Thứ Hai: đọc tuần của Thứ Hai đó và sửa địa chỉ. `week` không phải ngày, hoặc API trả 400 ở `week` hay `branchId`: bỏ tham số đó. 404: thay lưới bằng "Không tìm thấy chi nhánh này." kèm link "Về Xếp ca". 409 `BRANCH_ARCHIVED`: bỏ `branch`, hộp thông báo "Chi nhánh này đã ngừng dùng." |
| Tick "Áp cho mọi {Thứ}" | Đọc các tuần sau của dãy bằng API #1 (lần đầu; lần sau lấy từ bộ nhớ) để biết ngày nào đóng cửa. Trong lúc đọc, dòng tóm tắt là "Đang xem các ngày đóng cửa…" và "Lưu" khóa; đọc không được thì "Chưa xem được các ngày đóng cửa, thử lại sau." và "Lưu" khóa |
| Bấm ô sửa được | Mở bảng bên với các khung hiện có; không có thay đổi nào ghi cho tới khi bấm "Lưu" |
| Bấm "Lưu" ở bảng bên, chưa có bản nháp | Với "Áp cho mọi {Thứ}" thì gồm cả các ngày áp (BR-96.13). API #2 một lần. 200: đóng bảng bên, hộp thông báo "Đã lưu ca." (thêm " {n} lịch vào danh sách "Cần xếp lại"." khi `affectedAppointments` lớn hơn 0); lưới đọc lại từ phản hồi của #1 |
| Bấm "Lưu" ở bảng bên, đang có bản nháp | Cập nhật ô trong bản nháp và thêm ngày đó vào các ngày của bản nháp, đóng bảng bên; chưa gọi API |
| Bấm "Chép tuần trước" | Đọc tuần trước bằng API #1. Có ít nhất một ngày đã xếp ca thì dựng bản nháp cho các ngày đó (BR-96.14), hộp thông báo "Đã chép ca tuần trước. Bấm "Lưu ca tuần" để áp dụng." Không có ngày nào đã xếp ca: hộp thông báo "Tuần {dd/mm}–{dd/mm} chưa xếp ca nên chưa có gì để chép." và không có bản nháp |
| Bấm "Lưu ca tuần" | API #2 với mọi ô của các ngày trong bản nháp (mọi hàng, mỗi ngày đã chép). 200: bản nháp mất, hộp thông báo "Đã lưu ca tuần {dd/mm}–{dd/mm}." |
| Bấm "Bỏ bản nháp" | Lưới về dữ liệu đã lưu |
| Đổi tuần hoặc chi nhánh khi có bản nháp | Hộp "Bỏ bản nháp chưa lưu?" với nút "Bỏ bản nháp" (nguy hiểm) và "Quay lại". Cũng áp cho bộ chọn chi nhánh của thanh bên, vì nó đổi `?branch=` của trang này |
| Rời trang khi có bản nháp | Hộp "Rời trang này?" với nút "Rời trang" (nguy hiểm) và "Ở lại"; đóng hoặc tải lại thẻ thì trình duyệt hỏi |
| Bản nháp không còn khớp tuần hoặc chi nhánh đang xem (Quay lại, Tiến của trình duyệt) | Bản nháp bị bỏ |
| API trả lỗi | Theo bảng ở [API #2](../api/shifts.md#2-lưu-ca). Khi bản nháp đang lưu gặp 409 của một ngày, ngày đó bị bỏ khỏi bản nháp, các ngày khác còn và "Lưu ca tuần" bấm lại được |

### Điện thoại

Lưới thành danh sách theo ngày: mỗi ngày một khối có tiêu đề "{Thứ} {dd/mm}" kèm giờ mở cửa và, nếu có, các dòng đỏ "{từ}–{đến} không ai trực" như hàng "Mở cửa" của lưới; mỗi nhân viên một dòng với tên và các khung ("Nghỉ", "Giờ mở cửa", "Đóng cửa" như ô của lưới). Bấm dòng sửa được thì mở bảng bên dạng bảng trượt từ dưới lên. Bộ chọn chi nhánh và nút tuần nằm trên danh sách; "Chép tuần trước" và "Lưu ca tuần" nằm cạnh nhau dưới tiêu đề.
