---
title: Khách đăng nhập, lịch của tôi, chính sách (MH-16, MH-17, MH-18, MH-49)
description: Đặc tả bốn màn hình của tính năng khách tự đổi, hủy và không đến (đăng nhập khách bằng mã email, lịch của tôi, chi tiết lịch kèm đổi giờ và hủy, chính sách X, N, M của chủ cơ sở), gồm trạng thái, chữ của từng mã lỗi, điện thoại và trợ năng.
---

| | MH-16 Đăng nhập khách | MH-17 Lịch của tôi | MH-18 Chi tiết lịch hẹn của khách | MH-49 Chính sách |
|---|---|---|---|---|
| Route | `[tenant].<domain>/login?next=` | `[tenant].<domain>/me` | `[tenant].<domain>/me/appointments/[id]?reschedule=1` | `/app/[tenant]/settings/policies` |
| Người dùng | Khách, chưa đăng nhập | Khách đã đăng nhập | Khách đã đăng nhập | Chủ cơ sở |
| Mock | `/mock/toc-may/login` | `/mock/toc-may/me` | `/mock/toc-may/me/appointments/[id]` | `/mock/app/toc-may/settings/policies` |
| Bản vẽ | `design/screens/KhachDangNhap.dc.html` | `design/screens/KhachLichCuaToi.dc.html` | `design/screens/KhachChiTietLich.dc.html`, `KhachLichThang.dc.html` | `design/screens/ChinhSach.dc.html` |
| Mức | Nhẹ | Nhẹ | Vẽ | Form |
| Trạng thái | **Đã chốt** | **Đã chốt** | **Đã chốt** | **Đã chốt** |

Nghiệp vụ: [Khách tự đổi, hủy và không đến](../features/customer-changes.md). API: [Khách tự đổi, hủy và không đến](../api/customer-changes.md). Trang đặt lịch (MH-11, MH-12) ở [Trang đặt lịch](./booking.md); trang khách trả lời câu hỏi đổi người (MH-64) ở [Nghỉ phép](./leave.md#mh-64-khách-trả-lời-đề-nghị). Khung chung của khu quản trị (thanh bên, breadcrumb) theo [Danh sách màn hình](./index.md) (MH-07). Trạng thái chung (đang tải, lỗi tải) theo [Chi nhánh và tài nguyên](./branch-settings.md#trạng-thái-chung).

MH-16 đến MH-18 là trang của khách trên tên miền con của cơ sở ([T-16](../decisions/t16-tenant-subdomains.md)): đầu trang có chữ viết tắt, tên và màu nhấn của cơ sở, không có thanh bên, và gắn `noindex`. Cơ sở bị khóa chỉ hiện trang tạm ngưng (MH-10); cơ sở hết gói vẫn cho đăng nhập, xem và hủy lịch (BR-82); cơ sở đang dùng thử không có lịch hẹn nên MH-17 trống. MH-49 nằm ở mục "Chính sách" của nhóm Cài đặt, chỉ chủ cơ sở; vai khác mở thẳng thấy 403 trong khung, tài khoản ngoài cơ sở thấy 404 (MH-10, BR-79).

## Mock và web

| Phần | Ở mock | Ở web |
|---|---|---|
| MH-16: mã | Mã cố định `482193`, không gửi gì | #1 gửi thư thật; mã kiểm bằng #2 (BR-101.2, BR-101.4) |
| MH-16: email chưa có lịch | Đăng nhập được, hiện "Chưa có lịch nào" | Cùng bước nhập mã như email có hồ sơ; không đăng nhập được khi không có mã (BR-101.2) |
| MH-17, MH-18: dữ liệu | Hôm nay là 07/11/2026, dữ liệu giả trong bộ nhớ | API #4 đến #8; ngày của `Clock` theo giờ chi nhánh |
| MH-17: thanh "Lịch hẹn", "Gói và ví", "Thông tin" | Có | Chỉ "Lịch hẹn" và menu tài khoản có "Đăng xuất"; MH-20, MH-21 để sau |
| MH-18: đổi giờ | Chuyển sang `/book?step=datetime&doi=` | Chế độ đổi giờ ngay trong MH-18, giờ từ #6, lưu bằng #7 (BR-101.22 đến BR-101.25) |
| MH-18: "Mã lịch" | Có | Không có (chưa có cột mã lịch) |
| MH-18: điều khoản | `termsOfAppointment` của từng lịch | `changeCutoffMinutes`, `maxReschedules` chốt trên lịch (BR-101.15) |
| MH-18: mức hoàn cọc | Tính ở trình duyệt | `cancelPreview` của #5 theo `refund_rules` đã chốt và cọc đã trả (BR-102.40); hoàn tự động thật sau khi hủy (BR-102.36) |
| MH-18: đề nghị đổi thợ của nghỉ phép | Nút "Đồng ý" và "Chọn lại giờ" ngay trong trang | Câu hỏi của lịch lễ tân: dải thông báo và nút "Chọn lại giờ"; "Đồng ý" ở link trong thư (MH-64); đề nghị của nghỉ phép trả lời ở MH-64 (BR-101.39) |
| MH-11: chính sách | Chữ cố định | Câu đọc `changeCutoffMinutes`, `maxReschedules` từ #5 (BR-101.47) |
| MH-49: dữ liệu | Bộ nhớ trang | API #9, #10 |
| MH-49: các trường | Đủ năm nhóm (đặt lịch, đổi và hủy, không đến, hoàn cọc, kỹ thuật viên) | Bốn nhóm: đặt lịch online, đổi và hủy, không đến (kèm K và cọc bắt buộc), hoàn cọc khi khách hủy (BR-101.43, BR-102.6, BR-102.31); không có nhóm kỹ thuật viên |
| Chọn vai trò xem bằng `?role=` | Có | Không có: vai trò theo tài khoản |

## Bản vẽ và đặc tả

Chỗ nào khác nhau thì theo đặc tả:

| Phần | Bản vẽ | Đặc tả (theo) | Vì sao |
|---|---|---|---|
| MH-16: trạng thái 3 "Chưa có lịch nào" | Email chưa từng đặt vẫn đăng nhập, rồi hiện trạng thái trống kèm "Đặt lịch" | Email chưa có hồ sơ nhận cùng câu trả lời như email có hồ sơ và không đăng nhập được; trạng thái trống chỉ ở MH-17 khi hồ sơ không có lịch nào | Không lộ ai là khách của cơ sở (BR-101.2) |
| MH-16: chữ "Thông tin và bé đã lưu" | Có, ở trạng thái 3 | Không có | Không còn đối tượng được phục vụ (D-16); trạng thái 3 không dùng |
| MH-16: bước nhập mã | "Đã gửi mã 6 số tới thu@example.com." | "Nếu {email} có lịch ở {cơ sở}, mã 6 số đã được gửi tới đó." | Cùng câu cho mọi email (BR-101.2) |
| MH-17: thanh "Lịch hẹn \| Gói và ví \| Thông tin" | Ba mục | Một mục "Lịch hẹn" và menu có "Đăng xuất" | MH-20, MH-21 để sau |
| MH-17: "Cần bạn trả lời · Xem đề nghị đổi thợ" | Dải kèm liên kết "Xem đề nghị đổi thợ" | Chip "Cần bạn trả lời", bấm cả thẻ mở MH-18; không có liên kết "Xem đề nghị" | Khách trả lời bằng link trong thư (MH-64), hoặc chọn lại giờ ở MH-18 |
| MH-17: dòng "đã cọc 100.000 ₫" ở lịch sắp tới | Có | Chỉ khi cọc đã trả (`depositPaidVnd` lớn hơn 0); lịch chờ cọc chỉ có chip "Chờ cọc" | Cọc chưa trả chưa phải cọc (BR-102.35) |
| MH-17: "Đặt lại" | Ở lịch "Hoàn thành" | Như bản vẽ, ẩn khi cơ sở hết gói | Hết gói không nhận đặt lịch (BR-82) |
| MH-18: khối "Tóc Mây đề nghị đổi thợ" | Đề nghị của nghỉ phép, kèm "Đồng ý đổi sang Mai" và "Chọn lại giờ" | Dải "Tiệm đã đổi sang {Người}, bạn chưa trả lời" kèm "Chọn lại giờ"; không có "Đồng ý" | Câu hỏi của lịch lễ tân đã đổi người rồi hỏi; "Đồng ý" làm ở MH-64 (BR-100.42) |
| MH-18: "Mã lịch TM-2611-0384" | Có | Không có | Chưa có cột mã lịch |
| MH-18: "Chỉ đường" | Liên kết sau địa chỉ | Không có | Chưa có tọa độ chi nhánh |
| MH-18: chọn ngày | Lịch tháng với chấm "Còn giờ trống" (`KhachLichThang`) | Dải 7 ngày kèm "Tuần trước", "Tuần sau", như MH-12 | Một cách chọn ngày cho cả đặt lịch và đổi giờ; không có API trả cả tháng |
| MH-18: hộp hủy | "Còn tới giờ hẹn 2 ngày 4 giờ", "Hoàn lại 100.000 ₫ (100%)", nút "Hủy, hoàn 100.000 ₫", "Tiền về tài khoản đã chuyển trong 1 đến 3 ngày" | Như bản vẽ, theo cọc đã trả: câu "Đã cọc {tiền}. Hủy lúc này được hoàn {p}% ({tiền}), về tài khoản đã chuyển trong 1 đến 3 ngày làm việc."; nút "Hủy lịch" (không ghi số tiền) | Hoàn thật là tự động nhưng ngân hàng xử lý 1 đến 3 ngày (BR-102.37, BR-102.39); nút giữ chữ chung cho mọi lịch |
| MH-18: câu quá hạn "Hủy lúc này hoặc không đến thì không hoàn cọc." | Có | Chỉ khi lịch có cọc đã trả; hoàn {p}% thì ghi "Hủy lúc này được hoàn {p}% cọc." | Mức theo `refund_rules` đã chốt (BR-102.33) |
| MH-49: ô "Đánh dấu không đến sau" | "Lễ tân vẫn bấm 'Đã đến' được nếu khách tới muộn hơn"; "từ 14:15 lễ tân thấy nút 'Không đến'" | "Sau mốc này lịch tự chuyển sang Không đến" và ví dụ theo job | Job tự đánh dấu, không hoàn tác (BR-101.49, BR-101.51) |
| MH-49: ô "Bắt buộc cọc sau … lần không đến" và nhóm "Hoàn cọc khi khách hủy" | Có | Có, thêm ô "Cọc bắt buộc … ₫" và hai ô giờ; nhãn dòng cuối "Dưới {giờ} giờ" (không ghi "không đến"); không đến luôn giữ cọc | BR-10, BR-23, BR-102.6, BR-102.31, BR-102.34 |
| MH-49: bố cục nhóm "Hoàn cọc khi khách hủy" | Lưới 3 cột, mỗi bậc một ô phần trăm | Mỗi bậc là một dòng câu có ô giờ và ô phần trăm nằm trong câu (phần 10 đến 12); ở điện thoại câu xuống dòng | Bậc 1 và bậc 2 có giờ sửa được (BR-102.31), lưới 3 cột không có chỗ cho ô giờ |
| MH-49: nhóm "Kỹ thuật viên thấy số điện thoại khách" | Có | Không có | Số điện thoại cho kỹ thuật viên (BR-36) làm cùng MH-35 |
| MH-49: ô "Tự đổi, hủy trước" | Giờ nguyên | Giờ nguyên từ 0 đến 168 | BR-101.44 |
| MH-16: nút "Đăng nhập" ở đầu trang | Có ở cả ba trạng thái | Không có | Liên kết về chính trang đang mở |
| MH-18: lý do hủy | Ô chọn một trong ba lý do | Ô văn bản tối đa 200 ký tự, ba gợi ý bấm điền sẵn | Khách tự viết được; câu nào cũng lưu (BR-101.31) |

## MH-16 Đăng nhập khách

Hai bước trên một trang, lưu ở trạng thái của trang (không có `?step=`): nhập email, rồi nhập mã. Khung giữa trang, rộng tối đa 400.

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Đầu trang | Chữ viết tắt, tên cơ sở, liên kết "Đặt lịch" | Liên kết tới `/book` |
| 2 | Tiêu đề | `h1` | Bước email: "Đăng nhập"; bước mã: "Nhập mã" |
| 3 | Mô tả | Chữ | "Xem và đổi lịch hẹn ở {tên cơ sở}." |
| 4 | Email | Ô văn bản (`type="email"`, `autocomplete="email"`) | Nhãn "Email bạn dùng khi đặt lịch"; có tiêu điểm khi mở trang |
| 5 | Gửi mã | Nút chính, rộng hết khung | Gọi #1. Khóa và có vòng xoay lúc gửi |
| 6 | Chú thích | Chữ nhỏ | "Không cần mật khẩu. Mã 6 số gửi tới email, dùng một lần trong 10 phút." |
| 7 | Câu đã gửi | Chữ | Bước mã: "Nếu {email} có lịch ở {tên cơ sở}, mã 6 số đã được gửi tới đó." |
| 8 | Mã | Sáu ô số (`input-otp`, `inputmode="numeric"`, `autocomplete="one-time-code"`) | Nhãn "Mã xác nhận"; dán được cả sáu số; tiêu điểm khi vào bước |
| 9 | Đăng nhập | Nút chính | Khóa tới khi đủ 6 số; gọi #2 |
| 10 | Lần thử | Chữ nhỏ | "Sai 5 lần thì phải gửi mã mới." |
| 11 | Đổi email | Nút chữ | Về bước email, giữ email đã gõ |
| 12 | Gửi lại | Nút chữ | "Gửi lại sau 0:42" (khóa) rồi "Gửi lại mã"; đếm theo `resendAfter` của #1; gửi lại gọi #1 |
| 13 | Chân | Chữ nhỏ | "Đăng nhập chỉ có hiệu lực ở {tên cơ sở}. Ở cơ sở khác dùng Sapio, bạn đăng nhập riêng." |

Đăng nhập xong chuyển tới `next` hoặc `/me` (BR-101.7). Khách đã có phiên mở `/login` được chuyển ngay.

### Trạng thái và chữ của các mã lỗi

Lỗi hiện dưới ô liên quan, trong `role="alert"`; lỗi chung hiện thành dải báo trên khung.

| Mã hoặc tình huống | Ở đâu | Chữ |
|---|---|---|
| Email để trống hay sai dạng (`REQUIRED`, `INVALID_EMAIL`) | Dưới ô email | "Nhập email đúng dạng, ví dụ ten@gmail.com." |
| 429 `OTP_RESEND_TOO_SOON` | Dải báo | "Chờ {n} giây để gửi lại mã." |
| 429 `RATE_LIMITED` khi gửi mã | Dải báo | "Bạn đã xin mã quá nhiều lần. Thử lại sau {n} phút." (từ `Retry-After`) |
| Mã chưa đủ 6 số | Dưới ô mã | "Nhập đủ 6 số." |
| 400 `OTP_INVALID` | Dưới ô mã | "Mã chưa đúng. Còn {attemptsLeft} lần thử." |
| 410 `OTP_EXPIRED` | Dưới ô mã | "Mã đã hết hạn hoặc đã được thay bằng mã mới. Bấm Gửi lại mã." |
| 410 `OTP_ATTEMPTS_EXCEEDED` | Dưới ô mã | "Bạn đã nhập sai quá số lần. Bấm Gửi lại mã." |
| 429 `RATE_LIMITED` khi đăng nhập | Dải báo | "Thao tác quá nhanh, thử lại sau giây lát." |
| 403 `TENANT_LOCKED` | Trang tạm ngưng | MH-10 |
| 404 slug sai | Trang "Không tìm thấy cơ sở" | MH-10 |
| 5xx, mất mạng | Dải báo | "Chưa gửi được, thử lại sau." kèm "Thử lại"; 5xx thêm "Mã lỗi: {requestId}" (BR-79) |

### Điện thoại và trợ năng

Thiết kế cho điện thoại 390: khung rộng hết màn, nút cao 48. Tiêu điểm nằm ở ô email khi mở trang và ở ô mã khi sang bước mã; `h1` đổi chữ theo bước. Trình đọc màn hình đọc câu lỗi nhờ `role="alert"`. Đếm ngược gửi lại không đọc từng giây, chỉ đọc "Có thể gửi lại mã" khi hết. Chữ đạt tương phản 4,5 : 1 ở nền sáng và tối (AC-712).

## MH-17 Lịch của tôi

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Đầu trang | Chữ viết tắt, tên cơ sở, nút tài khoản | Nút tài khoản (chữ cái đầu của tên) mở menu: tên, email, "Đăng xuất" (#3) |
| 2 | Tiêu đề | `h1` | "Lịch hẹn" |
| 3 | Dải gói hết hạn | Dải báo | Khi `bookingStatus = closed`: "{tên cơ sở} tạm ngưng nhận đặt lịch. Bạn vẫn xem và hủy được lịch của mình." |
| 4 | "Sắp tới" | `h2` kèm danh sách thẻ | Theo `startsAt` tăng (BR-101.10) |
| 5 | "Đã qua" | `h2` kèm danh sách thẻ | Theo `startsAt` giảm |
| 6 | Thẻ lịch | Liên kết tới MH-18 | Dòng giờ "Thứ Ba 10/11 · 14:00–14:45"; chip trạng thái; dịch vụ "Cắt tóc · Tóc ngắn" (nhiều mục nối bằng ", "); người "Lan, xếp tự động" hay "Mai, bạn chọn"; "{tiền}" tổng; "đã cọc {tiền}" khi cọc đã trả (BR-102.35); tên chi nhánh khi cơ sở có từ hai chi nhánh |
| 7 | Chip trạng thái | Nhãn chữ | "Đã xác nhận" (`confirmed`), "Chờ cọc" (`awaiting_deposit`), "Đã check-in" (`checked_in`), "Đang làm" (`in_service`), "Hoàn thành", "Đã hủy", "Không đến"; thêm chip "Cần bạn trả lời" khi `needsAnswer` |
| 8 | Đặt lại | Nút phụ trong thẻ `completed` | Mở `/book?branch={chi nhánh của lịch}&step=service&variant=…` (BR-101.12); ẩn khi cơ sở chưa nhận đặt lịch (hết gói hay dùng thử) |
| 9 | Xem thêm | Nút phụ | Khi còn trang sau (20 lịch mỗi trang), tải trang kế (`page`) |

| Trạng thái | Hiển thị |
|---|---|
| Đang tải | Ba thẻ giữ chỗ xám |
| Không có lịch sắp tới | Dưới "Sắp tới": "Bạn chưa có lịch sắp tới." kèm nút "Đặt lịch" |
| Không có lịch nào | Thay cả hai nhóm: "Chưa có lịch nào" và "Bạn chưa có lịch hẹn ở {tên cơ sở}." kèm nút "Đặt lịch" |

Nút "Đặt lịch" của hai dòng trên chỉ có khi cơ sở nhận đặt lịch (`bookingStatus = open`): cơ sở hết gói hay đang dùng thử không có nút này.
| 401 | Chuyển tới `/login?next=/me` |
| 403 `TENANT_LOCKED` | Trang tạm ngưng (MH-10) |
| 5xx, mất mạng | Dải báo "Chưa tải được dữ liệu, thử lại sau." kèm "Thử lại"; 5xx thêm "Mã lỗi: {requestId}" |
| 429 | Dải báo "Thao tác quá nhanh, thử lại sau giây lát." |

Thẻ là một liên kết, tên đọc được gồm giờ, trạng thái, dịch vụ và người. "Đặt lại" là nút riêng trong thẻ, không nằm trong liên kết; thứ tự Tab đi qua từng thẻ rồi nút của thẻ đó.

## MH-18 Chi tiết lịch hẹn của khách

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Quay lại | Liên kết | "Lịch hẹn" tới `/me` |
| 2 | Tiêu đề | `h1` | "{HH:mm}–{HH:mm}, {Thứ dd/mm}" kèm chip trạng thái như MH-17 |
| 3 | Chi nhánh | Chữ | "{tên chi nhánh} · {địa chỉ}" |
| 4 | Dải câu hỏi | Dải báo | Khi `question` là `waiting` hay `requested`: "Tiệm đã đổi sang {Người mới} cho lịch này." kèm "Bạn trả lời bằng nút trong email tiệm đã gửi, hoặc chọn lại giờ ngay ở đây: lịch sẽ xếp lại với {Người cũ}, người bạn đã chọn. Lần chọn lại này không tính vào số lần đổi." và nút "Chọn lại giờ"; `overdue`: "Đã quá hạn trả lời. Tiệm sẽ gọi cho bạn." |
| 5 | Bảng thông tin | Danh sách `dt`/`dd` | "Dịch vụ" (mỗi mục một dòng "Cắt tóc · Tóc ngắn", đặt nhóm thêm tên người đi cùng), "Thợ" ("Lan, xếp tự động" hay "Mai, bạn chọn", theo từng mục), "Giá" (tổng), "Đã cọc" khi cọc đã trả; lịch chờ cọc ghi "Chờ cọc {tiền}" ở dòng đó |
| 6 | Đổi giờ | Nút phụ | "Đổi giờ · còn {n} lần" khi `can.reschedule` (khi `exempt`: "Chọn lại giờ"); mở chế độ đổi giờ |
| 7 | Hủy lịch | Nút chữ | Khi `can.cancel`; mở hộp hủy |
| 8 | Câu giải thích | Chữ kèm nút gọi | Khi `rescheduleBlock` hay `cancelBlock` khác `null` (bảng dưới) |
| 9 | Gọi chi nhánh | Nút `tel:` | "Gọi {số điện thoại}" cùng câu giải thích |

Câu giải thích (BR-101.36), kèm nút "Gọi {số điện thoại chi nhánh}":

| Điều kiện | Chữ |
|---|---|
| `TOO_LATE` | "Còn dưới {X} giờ tới giờ hẹn nên không tự đổi giờ hay hủy trên trang được. Cần thay đổi, bạn gọi tiệm." ({X} là số giờ từ `changeDeadline` tới `startsAt`; X bằng 0: "Đã quá giờ hẹn nên…") |
| `TOO_LATE` của `cancelBlock` khi `rescheduleBlock` là `null` (đổi giờ sau câu hỏi của tiệm, BR-101.39) | "Còn dưới {X} giờ tới giờ hẹn nên không tự hủy trên trang được. Cần hủy, bạn gọi tiệm." |
| `LIMIT_REACHED` (còn hủy được) | "Đã đổi giờ {N} lần. Cần đổi nữa, bạn gọi tiệm." |
| `LIMIT_REACHED` khi N bằng 0 | "Tiệm không cho tự đổi giờ trên trang. Cần đổi giờ, bạn gọi tiệm." |
| `GROUP` | "Lịch đặt nhóm đổi giờ qua tiệm. Bạn có thể hủy cả lịch hoặc gọi tiệm." |
| `STATUS`, lịch `checked_in` hay `in_service` | "Lịch đang được thực hiện nên không đổi hay hủy trên trang được. Cần giúp, bạn gọi tiệm." |
| `STATUS`, lịch `no_show` | "Lịch này đã được đánh dấu không đến. Cần giúp, bạn gọi tiệm." |
| `STATUS`, lịch `completed` hay `cancelled` | Không có câu; chỉ hiện thông tin (và "Đặt lại" ở MH-17) |

### Chế độ đổi giờ

Mở bằng nút "Đổi giờ" hay `?reschedule=1`. Là một khối thay phần nút, không sang trang khác.

| # | Mục | Ghi chú |
|---|---|---|
| 1 | Tiêu đề `h2` | "Chọn giờ mới" |
| 2 | Giờ hiện tại | "Giờ hiện tại: {HH:mm}, {Thứ dd/mm}" |
| 3 | Ghi chú miễn hạn | Khi `exempt`: "Lần đổi này không tính vào số lần đổi và xếp lại với {Người cũ}, người bạn đã chọn." |
| 4 | Dải ngày | Dải 7 ngày từ hôm nay (đến `maxDaysAhead`) kèm "Tuần trước", "Tuần sau", như bước Thợ và giờ của MH-12; ngày đóng cửa và ngoài khoảng đặt được làm mờ, không chọn được |
| 5 | Giờ | Lưới theo ba buổi (sáng, chiều, tối) kèm số giờ, từ #6 của ngày đã chọn; giờ theo giờ chi nhánh, ghi "Giờ theo giờ Việt Nam" |
| 6 | "Xác nhận đổi" | Nút chính, khóa khi chưa chọn giờ; gọi #7; lúc gửi khóa và có vòng xoay |
| 7 | "Giữ giờ cũ" | Nút phụ, đóng chế độ |

Chế độ và ngày đang chọn nằm ở địa chỉ (`?reschedule=1&date=YYYY-MM-DD`), nên tải lại trang vẫn giữ; giờ đã chọn không giữ. "Tuần trước" tắt ở tuần đầu, "Tuần sau" tắt khi tuần kế vượt `maxDaysAhead`; sang tuần khác thì ngày đầu mở cửa của tuần đó được chọn. Mỗi ngày mở cửa trong tuần đang xem được hỏi #6 ngay, để tên ngày nói "còn giờ" hay "hết giờ".

Khi `exempt` mà người ban đầu không còn giờ trống nào trong thời gian đặt được (mọi ngày của dải và các tuần sau đều rỗng, hay người đó không còn nhận khách): lưới giờ không hiện, thay bằng "{Người cũ} không còn giờ trống trong thời gian đặt được. Bạn gọi {tên chi nhánh}: {số điện thoại}." kèm nút gọi (`tel:`); ghi chú miễn hạn vẫn hiện (BR-101.39).

Ngày không còn giờ: "Hết giờ trống ngày này." kèm "Ngày gần nhất còn trống: {Thứ dd/mm}." (đọc #6 các ngày kế tiếp trong 7 ngày). Thành công: về chi tiết với giờ mới, toast "Đã đổi giờ. Bạn nhận thư xác nhận qua email." và "còn {n} lần".

### Hộp hủy

Bảng trượt từ dưới lên trên điện thoại, hộp giữa màn trên máy tính; tiêu điểm vào hộp, Esc đóng.

| # | Mục | Ghi chú |
|---|---|---|
| 1 | Tiêu đề | "Hủy lịch {HH:mm}, {Thứ dd/mm}?" |
| 2 | Khối tiền | Chỉ khi cọc đã trả (`cancelPreview`): "Đã cọc {tiền}. Hủy lúc này được hoàn {p}% ({tiền}), về tài khoản đã chuyển trong 1 đến 3 ngày làm việc." Hoàn 0%: "Đã cọc {tiền}. Hủy lúc này không được hoàn cọc." Lịch chờ cọc (chưa trả): không có khối này |
| 3 | Lý do | Ô văn bản không bắt buộc, tối đa 200 ký tự, nhãn "Lý do (không bắt buộc)"; ba gợi ý bấm điền sẵn: "Bận việc đột xuất", "Đặt nhầm giờ", "Khác" |
| 4 | "Giữ lịch" | Nút phụ, đóng hộp |
| 5 | "Hủy lịch" | Nút nguy hiểm, gọi #8; lúc gửi khóa |

Thành công: về MH-17 với toast "Đã hủy lịch. Bạn nhận thư xác nhận qua email." Lịch có hoàn cọc lớn hơn 0: "Đã hủy lịch. Hoàn {tiền} về tài khoản đã chuyển; bạn nhận thư xác nhận qua email." `{tiền}` là `cancelPreview.refundVnd` của #5 đã đọc khi mở trang, vì #8 không trả số tiền hoàn.

Khi `can.cancel` là `false` (quá hạn tự hủy) mà `cancelPreview` khác `null`, dưới nút gọi tiệm có một dòng chữ nhỏ màu `--ink-muted`: "Hủy lúc này được hoàn {p}% cọc." hoặc, ở mức 0%, "Hủy lúc này hoặc không đến thì không hoàn cọc."

### Trạng thái và chữ của các mã lỗi

| Mã hoặc tình huống | Hiển thị |
|---|---|
| Đang tải | Khung giữ chỗ, ba dòng xám |
| 401 | Chuyển tới `/login?next=` kèm đường dẫn hiện tại (BR-101.7) |
| 404 `NOT_FOUND` | "Không tìm thấy lịch hẹn này." kèm nút "Về Lịch hẹn" và "Đăng nhập bằng email khác" (BR-101.38) |
| 409 `CHANGE_STALE` | Tải lại chi tiết; toast "Lịch này vừa được thay đổi. Đã tải lại." |
| 409 `CHANGE_BAD_STATUS` | Tải lại; toast "Lịch đang ở trạng thái khác, không làm được thao tác này." |
| 409 `CHANGE_GROUP` | Tải lại; hiện câu của `GROUP` |
| 409 `CHANGE_TOO_LATE` | Tải lại; hiện câu của `TOO_LATE` |
| 409 `CHANGE_LIMIT_REACHED` | Tải lại; hiện câu của `LIMIT_REACHED` |
| 409 `CHANGE_OUT_OF_WINDOW` | Trong chế độ đổi giờ, dưới lưới giờ: "Giờ này ngoài khoảng đặt được. Chọn giờ khác." |
| 409 `CHANGE_NOT_FREE` | Tải lại giờ trống của ngày đang chọn; dưới lưới giờ: "Giờ này vừa có người đặt. Chọn giờ khác." |
| 409 `CHANGE_RETRY` | Toast "Có thao tác khác đang xử lý cùng lúc. Thử lại sau giây lát." |
| 402 `SUBSCRIPTION_EXPIRED` khi lấy giờ hay đổi giờ | Dải báo "{tên cơ sở} tạm ngưng nhận đặt lịch nên chưa đổi giờ được. Bạn gọi tiệm." kèm nút gọi; hủy vẫn làm được |
| 403 `TENANT_LOCKED` | Trang tạm ngưng (MH-10) |
| 429 | Dải báo "Thao tác quá nhanh, thử lại sau giây lát." |
| 5xx, mất mạng | Dải báo "Chưa tải được dữ liệu, thử lại sau." kèm "Thử lại"; 5xx thêm "Mã lỗi: {requestId}" |

Hai nút "Xác nhận đổi" và "Hủy lịch" khóa và có vòng xoay lúc gửi, nên bấm hai lần chỉ gửi một lần.

### Điện thoại và trợ năng

Thiết kế cho điện thoại 390: nút xếp dọc, rộng hết khung, cao 48; nút "Xác nhận đổi" nằm ở thanh dưới dính. Tiêu điểm vào `h1` khi mở trang, vào `h2` "Chọn giờ mới" khi mở chế độ đổi giờ, và về nút "Đổi giờ" khi đóng. Mỗi ngày trong dải có tên đọc được ("Thứ Ba 10/11, còn giờ" hay "…, hết giờ"), mỗi giờ là một nút có `aria-pressed`. Kết quả sau khi bấm nằm trong vùng `role="status"`. Hộp hủy bẫy tiêu điểm. Chữ đạt tương phản 4,5 : 1 ở nền sáng và tối (AC-712).

## MH-49 Chính sách

Một trang trong khu quản trị, nhóm Cài đặt; bốn nhóm: đặt lịch online, đổi và hủy, không đến, hoàn cọc khi khách hủy. Khung rộng tối đa 640, các nhóm là thẻ xếp dọc.

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Tiêu đề | `h1` | "Chính sách"; dòng phụ "Các con số này áp cho mọi chi nhánh" |
| 2 | "Đặt trước ít nhất … giờ" | Ô số nguyên | `minLeadMinutes` chia 60, từ 1 đến 168. Chú thích: "Lễ tân đặt tại quầy không bị giới hạn này." Ví dụ: "bây giờ là 10:20 thì khách đặt được từ {10:20 cộng số giờ, làm tròn lên lưới 15 phút}" |
| 3 | "Đặt xa nhất … ngày" | Ô số nguyên | `maxDaysAhead`, từ 1 đến 365. Chú thích: "Ngày xa hơn mốc này không đặt online được." Ví dụ: "hôm nay 07/11 thì xa nhất là {07/11 cộng số ngày}" |
| 4 | Giữ chỗ | Chữ | "Giữ chỗ {holdMinutes} phút khi khách đang đặt là cố định." Không có ô |
| 5 | "Tự đổi, hủy trước … giờ" | Ô số nguyên | `changeCutoffMinutes` chia 60, từ 0 đến 168. Chú thích: "Muộn hơn thì trang khách hiện số điện thoại của tiệm." Ví dụ: "lịch 14:00 thì khách tự đổi được tới {14:00 trừ số giờ}" (BR-101.16) |
| 6 | "Tự đổi tối đa … lần mỗi lịch" | Ô số nguyên | `maxReschedules`, từ 0 đến 10. Chú thích: "Đổi theo đề nghị của tiệm không tính." Ví dụ: "đổi lần thứ {N + 1} thì khách phải gọi tiệm"; N bằng 0: "khách không tự đổi giờ, chỉ hủy được" |
| 7 | "Đánh dấu không đến sau … phút" | Ô số nguyên | `noShowAfterMinutes`, từ 5 đến 240. Chú thích: "Sau mốc này lịch chưa check-in tự chuyển sang Không đến, lễ tân không check-in được nữa." Ví dụ: "lịch 14:00 thì từ {14:00 cộng số phút} lịch tự chuyển sang Không đến" |
| 8 | "Bắt buộc cọc sau … lần không đến" | Ô số nguyên | `depositAfterNoShows`, từ 0 đến 10; 0 là tắt. Chú thích "Tính trong 6 tháng gần nhất. 0 là không bắt buộc." Ví dụ: "không đến lần thứ {K} thì lần đặt sau phải cọc"; 0: "không bắt buộc cọc" |
| 9 | "Cọc bắt buộc … ₫" | Ô số nguyên, hậu tố ₫ | `forcedDepositVnd`, từ 1.000 đến 100.000.000, bội của 1.000; là mức cọc tối thiểu của khách bị bắt buộc cọc: cọc của lịch là số lớn hơn trong cọc dịch vụ và mức này (BR-102.9). Chú thích "Không vượt tổng giá của lịch." Ví dụ: "lịch 80.000 ₫ thì cọc {min(mức, 80.000)}; dịch vụ cọc nhiều hơn mức này thì giữ cọc của dịch vụ"; ô khóa khi K bằng 0 |
| 10 | "Hủy từ … giờ trước giờ hẹn hoàn … %" | Hai ô số nguyên | Bậc 1 của `refundRules`: giờ từ 1 đến 720, phần trăm từ 0 đến 100; mặc định 24 giờ, 100% |
| 11 | "Từ … giờ đến dưới {giờ bậc 1} giờ hoàn … %" | Hai ô số nguyên | Bậc 2 (nhãn ghi giờ của bậc 1 đang gõ): giờ nhỏ hơn giờ của bậc 1, phần trăm không lớn hơn bậc 1; mặc định 4 giờ, 50% |
| 12 | "Dưới … giờ hoàn … %" | Chữ cho giờ, một ô số nguyên | Bậc 3: giờ lấy từ bậc 2 (không có ô riêng), phần trăm không lớn hơn bậc 2; mặc định 0%. Chú thích "Tiệm hủy thì luôn hoàn 100%. Không đến thì giữ cọc." Ví dụ: "cọc 100.000 ₫, khách hủy khi còn 10 giờ tới giờ hẹn thì được hoàn {số tiền}" theo giá trị gõ (BR-23) |
| 13 | Thanh lưu | Thanh dưới dính | "Chưa lưu: {trường} {trước} → {sau}…. Áp cho lịch đặt từ lúc lưu." kèm "Hủy" và "Lưu thay đổi"; chỉ hiện khi có thay đổi |

Giá trị của `minLeadMinutes` hay `changeCutoffMinutes` trong DB không phải bội của 60 hiện làm tròn lên số giờ; lưu gửi số giờ đã làm tròn, nên mở rồi lưu không đổi gì thì giá trị đó thành bội của 60. Nút bỏ thay đổi ở thanh lưu ghi "Hủy". Ô "Đặt xa nhất" có chú thích "BR-06.".

Ví dụ của ô 5 viết thời điểm theo số ngày lùi: cùng ngày ("tới 10:00"), hôm trước ("tới 14:00 hôm trước") hoặc nhiều ngày ("tới 02:00, 2 ngày trước"). Ví dụ của ô 2 và 3 lấy ngày giờ giả cố định của ví dụ, không theo đồng hồ máy.

| Trạng thái | Hiển thị |
|---|---|
| Đang tải | Các thẻ giữ chỗ xám |
| Ô sai | Lỗi dưới ô, "Nhập số từ {min} đến {max}." ; nút "Lưu thay đổi" khóa |
| Bậc hoàn cọc sai thứ tự | Lỗi dưới nhóm "Hoàn cọc khi khách hủy": "Giờ của bậc đầu phải lớn hơn giờ của bậc giữa." hoặc "Phần trăm không được tăng khi còn ít giờ hơn."; nút "Lưu thay đổi" khóa. Máy chủ trả 400 `VALIDATION_FAILED` ở `refundRules` thì hiện cùng chỗ, khi trên máy không thấy bậc nào sai thì câu "Các bậc hoàn cọc chưa hợp lệ: giờ giảm dần, phần trăm không tăng." |
| Lưu thành công | Toast "Đã lưu chính sách."; thanh lưu biến mất |
| 400 `VALIDATION_FAILED` từ máy chủ | Lỗi đúng ô theo `field` |
| Rời trang khi còn thay đổi | Hộp hỏi "Bỏ thay đổi chưa lưu?" kèm "Ở lại" và "Bỏ thay đổi" |
| 403 | Trang 403 trong khung (MH-10) |
| 402 hết gói, 403 `TENANT_LOCKED` | Chuyển về Gói Sapio, về trang khóa |
| 5xx, mất mạng | Dải báo "Chưa lưu được, thử lại sau." kèm "Thử lại"; 5xx thêm "Mã lỗi: {requestId}" (BR-79) |

Điện thoại: các thẻ một cột, thanh lưu dính ở đáy. Mỗi ô có nhãn, đơn vị và chú thích nối bằng `aria-describedby`; ví dụ cập nhật trong vùng `role="status"` không đọc từng ký tự gõ (đọc khi rời ô). Ô số không dùng mũi tên tăng giảm của trình duyệt mà có nút "−" và "+" cùng tên đọc được.

## Liên quan

- Nghiệp vụ: [Khách tự đổi, hủy và không đến](../features/customer-changes.md); API: [Khách tự đổi, hủy và không đến](../api/customer-changes.md)
- Màn hình liên quan: [Trang đặt lịch](./booking.md) (MH-11 hiện chính sách đổi và hủy, MH-12 nhận `?variant=` từ "Đặt lại"), [Nghỉ phép](./leave.md#mh-64-khách-trả-lời-đề-nghị) (MH-64 nút "Chọn lại giờ"), [Lịch lễ tân](./front-desk.md) (dấu "Khách muốn đổi giờ"), [Nhật ký thao tác](./audit-log.md) (MH-57, `policy.updated`)
