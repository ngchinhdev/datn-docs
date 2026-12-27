---
title: Khách tự đổi, hủy và không đến
description: Khách đăng nhập bằng mã email, xem lịch của mình, tự đổi giờ hoặc hủy trong hạn chính sách; chọn lại giờ sau câu hỏi đổi người của lễ tân; chủ cơ sở sửa hạn X, số lần N và số phút M; job tự đánh dấu không đến.
---

## Phạm vi

| Có trong tính năng này | Ở tính năng khác |
|---|---|
| Đăng nhập khách bằng email và mã 6 số, đăng xuất (MH-16) | Mã và phiên khách khi xác nhận lịch: [Xác nhận lịch](./booking-confirm.md) (BR-98.10 đến BR-98.38) |
| Lịch của tôi, chi tiết lịch, đặt lại (MH-17, MH-18) | Gói và ví, thông tin cá nhân (MH-20, MH-21): mục "Để sau" |
| Khách tự đổi giờ cả lịch và tự hủy cả lịch, trong hạn X và tối đa N lần (BR-08) | Đổi dịch vụ, bỏ một mục hay một người trong nhóm, đổi giờ lịch nhóm: qua cơ sở |
| "Chọn lại giờ" sau câu hỏi đổi người của lịch lễ tân (MH-64, MH-18) | Lễ tân đổi người và hỏi ý khách: [Lịch lễ tân](./front-desk.md) (BR-100.34 đến BR-100.46) |
| Chính sách X, N, M của chủ cơ sở (MH-49), cùng các trường đã có của BR-06, BR-07 | K, cọc bắt buộc và mức hoàn cọc cũng nằm ở MH-49 và #9, #10; quy tắc ở [Đặt cọc và hoàn cọc](./deposit.md) (BR-10, BR-23, BR-102.6, BR-102.31) |
| Job tự đánh dấu "không đến" sau M phút (BR-09) | Đánh dấu bằng tay: [Lịch lễ tân](./front-desk.md) (BR-100.49) |
| Thư "Đã đổi giờ" và thư hủy khi khách tự làm | Thư nhắc 24 giờ và 2 giờ: mục "Để sau" |

## Để sau

| Việc | Vì sao để sau | Làm cùng |
|---|---|---|
| Khách đổi dịch vụ, bỏ một mục, bỏ một người trong nhóm (BR-08) | BR-08 giao việc này cho cơ sở | |
| Khách đổi giờ lịch đặt nhóm (BR-19) | Giờ trống của nhóm gồm nhiều người; làm qua cơ sở | |
| MH-20 (gói và ví), MH-21 (thông tin cá nhân, đổi email) | Cần gói liệu trình, ví, đổi email có mã (BR-64) | Giai đoạn 4, hồ sơ khách |
| Thư nhắc 24 giờ và 2 giờ (BR-66), tắt nhắc theo cơ sở | Cần job nhắc theo lịch | Thông báo, giai đoạn 5 |
| Nút "Xem lịch hẹn" trong thư "Đã đặt lịch" | Thư thật chưa có nút này; MH-18 có sau tính năng này | Thông báo |
| Mở lại lịch đã bị đánh dấu "không đến" | Khách đến muộn hơn M phút phải tạo lịch mới (mục "Hạn chế") | |
| Tìm tên khách lẻ, hồ sơ lễ tân tạo không email đăng nhập được | Hồ sơ chưa có email không có danh tính (D-17) | Hồ sơ khách (MH-33) |

## Hạn chế

| Hạn chế | Hệ quả |
|---|---|
| Lịch đặt nhóm (`group`, `staggered`) chỉ hủy được cả nhóm; đổi giờ qua cơ sở (BR-101.19) | Nút "Đổi giờ" ẩn, kèm số điện thoại chi nhánh |
| Khách đổi giờ trong cùng chi nhánh, cùng dịch vụ, biến thể và giá (BR-101.22); lịch đích danh giữ đúng người (sau "Chọn lại giờ": người khách đã chọn ban đầu, BR-101.39) | Người đó không rảnh giờ nào thì giờ đó không hiện; sau "Chọn lại giờ" mà người ban đầu không rảnh thì khách gọi chi nhánh |
| Job đánh dấu "không đến" không hoàn tác được | Khách đến sau M phút kể từ giờ hẹn không check-in được; lễ tân tạo lịch mới |
| Job không làm gì về cọc: cọc đã trả giữ nguyên, bắt buộc cọc đếm lại lúc xác nhận lịch (BR-102.8, BR-102.34) | Không có cờ để job cập nhật |
| Job chạy mỗi phút | Lịch có thể ở `confirmed` thêm tới một phút sau mốc M |
| `awaiting_deposit` không bị job đánh dấu | Lịch chờ cọc hết giữ chỗ thì `expired` (BR-07) |
| Số lần đổi N chỉ đếm lần tự đổi thành công; lần đổi do câu hỏi của lễ tân (BR-101.39) và việc cơ sở dời giờ không đếm | Khách có thể có `reschedule_count` thấp hơn số lần lịch đã dời giờ |
| Phiên khách 30 ngày, không gia hạn khi dùng (BR-98.34) | Hết hạn thì đăng nhập lại bằng mã |
| Mã mới nhất của email là mã có hiệu lực, dùng chung giữa đăng nhập và đặt lịch (BR-98.12, BR-101.3) | Xin mã đăng nhập khi đang giữ chỗ ở tab khác thì mã đặt lịch mất hiệu lực, phải gửi lại; và ngược lại |
| Hồ sơ do lễ tân tạo chỉ có số điện thoại không đăng nhập được (BR-101.5) | Khách như vậy đặt lịch online một lần bằng email để có hồ sơ có email |

## Khái niệm

| Tên | Trong code | Nghĩa |
|---|---|---|
| Lịch của tôi | `me/appointments` | Các lịch có `customer_id` là hồ sơ của phiên khách (BR-101.9) |
| Hạn tự đổi (X) | `change_cutoff_minutes` | Số phút tối thiểu trước giờ hẹn mà khách còn tự đổi giờ hay hủy; mặc định 1.440 (24 giờ) |
| Số lần tự đổi tối đa (N) | `max_reschedules` | Số lần khách được đổi giờ một lịch; mặc định 2 |
| Không đến sau (M) | `no_show_after_minutes` | Số phút sau giờ hẹn mà lịch chưa check-in thì job đánh dấu `no_show`; mặc định 15 |
| Điều khoản chốt | `appointments.change_cutoff_minutes`, `appointments.max_reschedules` | X và N lúc lịch được xác nhận, giữ nguyên khi chủ cơ sở sửa chính sách (BR-101.15) |
| Hạn đổi | `changeDeadline` | `starts_at` trừ X của lịch |
| Lần đổi miễn hạn | `exempt` | Lần đổi giờ khi lịch có câu hỏi đổi người còn hạn trả lời: không áp X, không tính N, xếp lại với người khách đã chọn ban đầu (BR-101.39) |
| Đã chọn lại giờ | `appointment_questions.status = 'rescheduled'` | Câu hỏi đổi người đóng vì khách tự chọn giờ mới (BR-101.40) |
| Job không đến | `no-show-sweep` | Job mỗi phút đánh dấu `no_show` (BR-101.49) |

## Quy tắc

### Đăng nhập khách (BR-101.1 đến BR-101.8)

| Mã | Quy tắc |
|---|---|
| BR-101.1 | MH-16 dùng lại mã và phiên của luồng đặt lịch: bảng `otp_requests`, `OtpChannel`, bảng `customer_sessions` và cookie `__Host-sapio_customer` (BR-98.11 đến BR-98.14, BR-98.33 đến BR-98.35); không có mật khẩu, không có cơ chế thứ hai. Route nằm dưới `/v1/sites/{slug}`, không có `@SiteBooking()`: gói hết hạn và dùng thử vẫn đăng nhập được (BR-82); cơ sở bị khóa: 403 `TENANT_LOCKED` |
| BR-101.2 | **Gửi mã (#1):** email lưu chữ thường, bỏ khoảng trắng hai đầu. Mọi email hợp lệ nhận 202 với cùng thân `{ expiresAt, resendAfter }`. Email có hồ sơ (`customers.email`, BR-98.26) thì ghi `otp_requests` (không có `appointment_id`) và gửi thư mã (mẫu MH-23). Email chưa có hồ sơ vẫn ghi `otp_requests` đúng như vậy nhưng **không gửi thư**: mốc 60 giây, số mã mỗi giờ và số lần nhập sai của hai loại email giống nhau, và mã không gửi đi không ai biết nên không nhập qua được. Trang nói: "Nếu {email} có lịch ở {cơ sở}, mã 6 số đã được gửi tới đó" |
| BR-101.3 | **Giới hạn:** gửi lại sau 60 giây (429 `OTP_RESEND_TOO_SOON`, BR-98.13); tối đa 5 mã mỗi giờ cho một email ở một cơ sở, đếm chung với mã của luồng đặt lịch (429 `RATE_LIMITED`, BR-98.14); theo IP trong mỗi cơ sở: gửi mã 10 lần mỗi 10 phút, đăng nhập 20 lần mỗi 10 phút. Mã hết hạn sau `otp_ttl_minutes` (10), sai `otp_max_attempts` (5) lần thì hủy (BR-98.12) |
| BR-101.4 | **Đăng nhập (#2):** nhận `{ email, code }`. Chỉ nhận mã của luồng đăng nhập: mã mới nhất của email phải có `appointment_id` rỗng. Mã mới nhất là mã của luồng đặt lịch (có `appointment_id`) thì xử lý như mã sai, kể cả khi đúng chữ số. Kiểm mã như BR-98.21: 400 `OTP_INVALID` kèm `attemptsLeft` (có tính lần sai), 410 `OTP_EXPIRED`, 410 `OTP_ATTEMPTS_EXCEEDED`. Email không còn hồ sơ lúc kiểm mã (bị xóa từ lúc gửi mã) cũng xử lý như mã sai, kể cả khi mã đúng: 400 `OTP_INVALID` có tính lần sai, mã chưa dùng. Hồ sơ còn lúc kiểm mã nhưng mất trước transaction đăng nhập: 410 `OTP_EXPIRED`, mã chưa dùng, không có phiên. Mã đúng và có hồ sơ: một transaction dùng mã, ghi `email_verified_at` khi còn rỗng, tạo phiên 30 ngày, thu hồi phiên đang có trong cookie (BR-98.34), đặt cookie (BR-98.33). Email chưa có hồ sơ không bao giờ nhận mã đăng nhập (BR-101.2) |
| BR-101.5 | Hồ sơ chọn theo email, không theo số điện thoại (D-17). Hồ sơ lễ tân tạo chỉ có số điện thoại không có email nên không đăng nhập được. Đăng nhập không tạo lịch hẹn hay hồ sơ mới |
| BR-101.6 | **Đăng xuất (#3):** thu hồi phiên trong cookie (`revoked_at`), xóa cookie (`Max-Age=0`). Không có phiên vẫn 204, để gọi lặp được |
| BR-101.7 | `/login` nhận `?next=` là đường dẫn nội bộ bắt đầu bằng `/me`, không có `//` hay `:`; không hợp lệ thì dùng `/me`. Khách đã có phiên mở `/login` thì chuyển tới `next`. Mở `/me` hay `/me/appointments/{id}` khi chưa có phiên thì chuyển tới `/login?next=` kèm đường dẫn đó |
| BR-101.8 | Thân, status và header của #1 không đổi theo việc email có hồ sơ hay không. Thư vào hàng đợi mail sau khi đã trả lời, nên thời gian trả lời không phụ thuộc vào việc đó |

### Lịch của tôi và chi tiết (BR-101.9 đến BR-101.14)

| Mã | Quy tắc |
|---|---|
| BR-101.9 | Khách chỉ thấy và sửa lịch có `customer_id` là hồ sơ của phiên, trong cơ sở của `slug`. Lịch của khách khác cùng cơ sở, lịch của cơ sở khác, lịch `held`, `expired`, lịch của khách lẻ: 404 `NOT_FOUND`, cùng thân với id không có (BR-68.5). Người đi cùng trong đặt nhóm không có tài khoản; người đặt thấy lịch của cả nhóm |
| BR-101.10 | **Sắp tới:** `confirmed`, `awaiting_deposit`, `checked_in`, `in_service`, theo `starts_at` tăng. **Đã qua:** `completed`, `no_show`, `cancelled`, theo `starts_at` giảm. Mỗi nhóm 20 lịch mỗi trang |
| BR-101.11 | Mỗi dòng ghi: giờ theo múi giờ chi nhánh, trạng thái bằng chữ, từng mục (dịch vụ, biến thể, người làm), tổng tiền, tiền cọc khi có; tên chi nhánh khi cơ sở có từ hai chi nhánh. Người làm ghi "{Tên}, bạn chọn" (`chosen`) hay "{Tên}, xếp tự động" (`any`), là tên hiển thị (BR-15). Lịch có câu hỏi đổi người còn hạn có dấu "Cần bạn trả lời" |
| BR-101.12 | **Đặt lại:** lịch `completed` có nút "Đặt lại", mở MH-12 với cùng biến thể (`/book?branch={chi nhánh của lịch}&step=service&variant=…`, lặp theo thứ tự các mục không có `guest_name`). Biến thể đã ngừng hoặc đã ẩn thì bỏ; không còn biến thể nào thì MH-12 mở trống. Không mang người làm, giờ hay giá cũ |
| BR-101.13 | **Chi tiết (#5)** có: giờ, chi nhánh (tên, địa chỉ, số điện thoại, múi giờ), các mục (dịch vụ, biến thể, người làm, `staffChoice`, giá chốt theo BR-12, tên người đi cùng), tổng tiền, tiền cọc khi có, trạng thái, `version`, số lần đã đổi và còn lại, hạn đổi, `can` (BR-101.14), câu hỏi đổi người đang mở. Không có: ghi chú nội bộ (`note`, BR-62), `cancel_reason`, `contact_phone_e164` của lịch, hồ sơ nội bộ của nhân viên (BR-15), `hold_token_hash` |
| BR-101.14 | `can.reschedule` và `can.cancel` do máy chủ tính (BR-101.16 đến BR-101.19, BR-101.39); khi `false` thì `rescheduleBlock` hay `cancelBlock` nêu lý do: `STATUS`, `GROUP`, `TOO_LATE`, `LIMIT_REACHED`. Đây là gợi ý cho nút; mỗi thao tác kiểm lại |

### Quyền tự đổi và hủy (BR-101.15 đến BR-101.21)

| Mã | Quy tắc |
|---|---|
| BR-101.15 | **Điều khoản chốt (BR-38):** lúc khách xác nhận lịch (BR-98.22: lịch rời `held`, thành `confirmed` hay `awaiting_deposit`) hay lễ tân tạo lịch, `appointments.change_cutoff_minutes` và `appointments.max_reschedules` nhận giá trị hiện tại của `booking_policies`. Chủ cơ sở sửa chính sách sau đó không đổi lịch đã có. Lịch có từ trước migration nhận giá trị của cơ sở lúc chạy migration (mặc định 1.440 và 2) |
| BR-101.16 | **Hạn X:** khách tự đổi giờ hay hủy khi `Clock.now() <= starts_at − change_cutoff_minutes`. Muộn hơn: 409 `CHANGE_TOO_LATE` kèm `deadline`. Lịch đã quá giờ hẹn cũng là quá hạn |
| BR-101.17 | **Số lần N:** đổi giờ khi `reschedule_count < max_reschedules`; đủ rồi: 409 `CHANGE_LIMIT_REACHED` kèm `max`. Hủy không bị N chặn. `max_reschedules = 0` là không cho tự đổi giờ, vẫn cho hủy |
| BR-101.18 | Chỉ lịch `confirmed` và `awaiting_deposit` đổi, hủy được. `held` không phải lịch của khách; `checked_in`, `in_service`, `completed`, `no_show`, `cancelled`, `expired`: 409 `CHANGE_BAD_STATUS` kèm `appointmentStatus` |
| BR-101.19 | **Lịch nhóm (BR-19):** `mode` là `group` hay `staggered` thì người đặt hủy được cả nhóm (BR-101.31); đổi giờ: 409 `CHANGE_GROUP`, qua cơ sở. Lịch `chain` (1 đến 4 dịch vụ cho một người) đổi giờ được cả chuỗi |
| BR-101.20 | Xem lịch, hủy: gói hết hạn vẫn làm được (BR-82). Đổi giờ và lấy giờ trống (#6, #7) là việc nhận khách: gói hết hạn 402 `SUBSCRIPTION_EXPIRED`, dùng thử 403 `BOOKING_NOT_OPEN` (BR-81); cơ sở bị khóa: 403 `TENANT_LOCKED` cho mọi route |
| BR-101.21 | Thứ tự kiểm khi đổi giờ (#7): phiên, lịch của khách (404), `version` (409 `CHANGE_STALE`), trạng thái (`CHANGE_BAD_STATUS`), nhóm (`CHANGE_GROUP`), hạn X (`CHANGE_TOO_LATE`), số lần N (`CHANGE_LIMIT_REACHED`), giờ mới (BR-101.25). Khi hủy (#8): phiên, lịch của khách, `version`, trạng thái, hạn X |

### Đổi giờ (BR-101.22 đến BR-101.30)

| Mã | Quy tắc |
|---|---|
| BR-101.22 | **Đổi cả lịch, giữ nguyên:** dịch vụ, biến thể, giá (BR-12), `staff_choice`, chi nhánh. Mục `chosen` giữ đúng người đó. Mục `any` được xếp lại người theo BR-57 và BR-18 như trang đặt lịch. Mục đầu bắt đầu đúng giờ khách chọn, các mục sau nối tiếp theo BR-18. Ngoại lệ: lần đổi miễn hạn sau câu hỏi đổi người xếp lại mục của câu hỏi với người khách đã chọn ban đầu (BR-101.39) |
| BR-101.23 | **Giờ trống để chọn (#6):** tính cùng thuật toán (`findChainSlots`) và lưới g phút của chi nhánh (BR-58) như #1 của trang đặt lịch, cho các mục của lịch và bỏ các đặt chỗ của chính lịch này. Kênh là `online`, nên áp BR-06 theo chính sách hiện hành: chưa tới X giờ đặt trước hoặc quá Y ngày thì rỗng. Giờ bắt đầu hiện tại của lịch không có trong danh sách. Lịch không đổi giờ được (BR-101.18, BR-101.19): 409 như #7 |
| BR-101.24 | **Lưu (#7):** một transaction qua `withTenant()` và module `AppointmentChanges` (BR-99.38), không qua giữ chỗ: khóa dòng lịch (`FOR UPDATE`), kiểm các bước của BR-101.21, kiểm lại giờ bằng `checkChainStart` kênh `online` trên ngày của giờ mới đã bỏ đặt chỗ của chính lịch, đặt chỗ cũ `released` và mới `active`, `starts_at`, `ends_at`, `reschedule_count + 1`, tăng `version`, ghi `appointment.changed` mang cả ngày cũ và ngày mới (BR-100.58). Khóa tài nguyên theo `id`; `40P01` trả 409 `CHANGE_RETRY` |
| BR-101.25 | **Lỗi của giờ mới:** giờ bằng giờ hiện tại hay không phải thời điểm hợp lệ: 400 `INVALID_VALUE` ở `startsAt`; ngoài BR-06: 409 `CHANGE_OUT_OF_WINDOW`; giờ không còn trống, lệch lưới, ngoài giờ mở cửa hay ca, hoặc exclusion constraint báo trùng (BR-01): 409 `CHANGE_NOT_FREE`. Lỗi thì không ghi gì, không đổi `version` và `reschedule_count` |
| BR-101.26 | Mỗi lần đổi thành công tăng `reschedule_count` thêm 1, trừ lần đổi miễn hạn (BR-101.39). Lịch `awaiting_deposit` đổi giờ giữ trạng thái và đặt chỗ `hold` cùng hạn của nó |
| BR-101.27 | **Thư "Đã đổi giờ":** ghi sự kiện outbox `customer.time_changed` trong cùng transaction, không có `available_at` trễ (khách tự đổi nên không có "Hoàn tác"). Lúc xử lý đọc lại lịch: gửi khi còn `confirmed` hoặc `awaiting_deposit` và `starts_at <> notified_starts_at`; dùng mẫu của BR-100.65 với lời mở nói khách vừa đổi giờ (giờ cũ là `notified_starts_at`, hoặc giờ trước lần đổi khi khách chưa được báo giờ nào; giờ mới, người làm, giá giữ nguyên, số điện thoại chi nhánh), gửi xong đặt `notified_starts_at = starts_at` (BR-100.66). Tên việc theo lịch hẹn và `version`; lỗi gửi thì thử lại theo BR-66 |
| BR-101.28 | Khách đổi giờ lịch đang nằm trong kế hoạch nghỉ phép: lịch rời danh sách bị ảnh hưởng ở lần đọc kế và cách xử lý của nó bị bỏ lúc duyệt (BR-99.18, BR-99.33). Giờ mới tránh khoảng nghỉ chờ duyệt và đã duyệt như mọi giờ trống (BR-99.13) |
| BR-101.29 | Lịch được đổi giờ đang có câu hỏi mở về đổi người: xem BR-101.39 và BR-101.40. Không có câu hỏi mở: không thay đổi gì khác |
| BR-101.30 | Khách đổi nhiều lần liên tiếp: mỗi lần là một thao tác riêng với `version` mới, tối đa N lần. Hai yêu cầu cùng `version`: một 200, một 409 `CHANGE_STALE` |

### Hủy (BR-101.31 đến BR-101.35)

| Mã | Quy tắc |
|---|---|
| BR-101.31 | **Hủy cả lịch (#8):** có hộp hỏi lại; lý do tùy chọn, tối đa 200 ký tự. Một transaction, qua module `AppointmentChanges` (BR-99.23): `cancelled`, `cancelled_by = 'customer'`, `cancel_reason` (rỗng được), `cancelled_at = Clock.now()`, đặt chỗ `released`, đóng câu hỏi mở (BR-100.45), tăng `version`, ghi `appointment.changed` và `appointment.cancelled`. Lịch nhóm hủy cả nhóm |
| BR-101.32 | Hạn X áp cho hủy (BR-101.16); N không áp (BR-101.17). `reschedule_count` không đổi |
| BR-101.33 | **Cọc:** lịch có cọc đã trả thì hộp hủy nêu mức hoàn theo `refund_rules` đã chốt trên lịch (mặc định: còn từ 24 giờ hoàn 100%, từ 4 giờ 50%, dưới 4 giờ 0%, tính từ `Clock.now()` tới giờ hẹn, BR-23) và số tiền hoàn. Hủy tạo khoản hoàn tự động theo [BR-102.33 đến BR-102.37](./deposit.md#hoàn-cọc-br-10231-đến-br-10241); lịch `awaiting_deposit` chưa trả không có gì để hoàn. Sự kiện `appointment.cancelled` mang `by = 'customer'`, `depositPaidVnd`, `refundPercent`, `refundVnd` |
| BR-101.34 | **Thư hủy:** gửi ngay cho email của hồ sơ, một thư cho mỗi lịch, dùng mẫu "Bạn đã hủy lịch" (khác thư khi cơ sở hủy ở BR-100.67): nêu lịch đã hủy theo yêu cầu của khách, mời đặt lại, số điện thoại chi nhánh; lịch có hoàn cọc lớn hơn 0 thì nêu số tiền hoàn (thư "Hoàn cọc" riêng gửi khi hoàn xong, BR-102.39). Không có `cancel_reason`. Tên việc theo sự kiện, nên xử lý lại không gửi hai lần |
| BR-101.35 | Giờ của lịch đã hủy mở lại cho tìm giờ và giữ chỗ ngay trong transaction. Hủy hai lần hay hủy lúc lễ tân vừa đổi lịch: 409 `CHANGE_STALE` hoặc `CHANGE_BAD_STATUS` |

### Hết hạn tự đổi (BR-101.36)

| Mã | Quy tắc |
|---|---|
| BR-101.36 | Khi `rescheduleBlock` hay `cancelBlock` khác `null`, MH-18 ẩn nút tương ứng và hiện câu giải thích kèm số điện thoại chi nhánh (`tel:`): quá hạn X ("Còn dưới {X} giờ tới giờ hẹn…"), đủ N lần ("Đã đổi giờ {N} lần…"; N bằng 0: "Tiệm không cho tự đổi giờ trên trang…"), lịch nhóm ("Lịch đặt nhóm đổi giờ qua tiệm"), lịch không còn đổi được. Máy chủ vẫn kiểm lại và trả mã lỗi riêng cho từng trường hợp (BR-101.16 đến BR-101.19) |

### Chọn lại giờ sau câu hỏi đổi người (BR-101.37 đến BR-101.42)

| Mã | Quy tắc |
|---|---|
| BR-101.37 | Ở MH-64 (nguồn `desk`), nút "Chọn lại giờ" gọi #14 `reschedule` như BR-100.42 (lịch mang dấu "Khách muốn đổi giờ") rồi hiện nút "Chọn giờ mới" tới MH-18 ở chế độ đổi giờ (`/me/appointments/{id}?reschedule=1`). Nút "Chọn giờ mới" chỉ hiện khi #13 trả `canReschedule = true` (BR-101.42) |
| BR-101.38 | Chưa đăng nhập thì MH-18 chuyển tới MH-16 rồi quay lại (BR-101.7). Email đăng nhập phải là email của hồ sơ của lịch: lịch của khách khác nhận 404 như mọi lịch không phải của mình (BR-101.9), và MH-18 hiện "Không tìm thấy lịch hẹn này" kèm "Đăng nhập bằng email khác", không nói lịch có tồn tại hay không |
| BR-101.39 | **Lần đổi miễn hạn:** khi lịch có câu hỏi đổi người đang mở (`asked` hoặc `reschedule_requested`) và `Clock.now() <= answer_by`, lần đổi giờ không áp hạn X, không bị chặn khi đã đủ N lần và không tăng `reschedule_count`. Vẫn áp: trạng thái (BR-101.18), nhóm (BR-101.19), giờ mới theo BR-06 (BR-101.23) và giờ phải trống. Điều này không cần cờ từ client: máy chủ tự nhận ra câu hỏi mở. Hạn trả lời (BR-100.39) không muộn hơn 2 giờ trước giờ hẹn, nên lúc này giờ hẹn chưa tới. **Người làm:** "Chọn lại giờ" nghĩa là khách không đồng ý đổi người (BR-32), nên giờ trống (#6) và việc lưu (#7) tính với `from_staff_resource_id` của câu hỏi cho mục `item_id` của câu hỏi; mục đó vẫn là `chosen`, và sau khi đổi không còn đặt chỗ nào của người lễ tân đã đổi sang. Các mục khác theo BR-101.22. Người ban đầu không còn kỹ năng, không còn nhận khách hay không rảnh giờ nào trong khoảng BR-06: `slots` rỗng, và #7 trả 409 `CHANGE_NOT_FREE`; MH-18 hiện câu kèm số điện thoại chi nhánh |
| BR-101.40 | **Đổi xong:** trong cùng transaction câu hỏi mở thành `rescheduled` (`answered_at = Clock.now()`, `answered_via = 'web'`); dấu "Chưa xác nhận đổi người" hay "Khách muốn đổi giờ" mất; #13 của link trong thư trả `state = answered`, `answer = 'rescheduled'`. Trang MH-64 hiện "Bạn đã chọn lại giờ" |
| BR-101.41 | **Hết hạn trả lời** (`now > answer_by`): lần đổi theo luật thường (X, N) và giữ người hiện tại của mục (người lễ tân đã đổi sang, BR-101.22). Đổi xong thì câu hỏi `closed` (BR-100.45), không phải `rescheduled` |
| BR-101.42 | #13 của nguồn `desk` trả `appointmentId` và `canReschedule`: `true` khi câu hỏi còn mở và chưa quá `answer_by`, lịch `confirmed` hay `awaiting_deposit`, và `mode = 'chain'`. Không thì `false` và MH-64 chỉ hiện số điện thoại chi nhánh |

### Chính sách của cơ sở (BR-101.43 đến BR-101.48)

| Mã | Quy tắc |
|---|---|
| BR-101.43 | Chủ cơ sở đọc và sửa ở MH-49 (#9, #10), thuộc `booking_policies`: đặt trước ít nhất (`min_lead_minutes`, BR-06), đặt xa nhất (`max_days_ahead`, BR-06), hạn tự đổi X (`change_cutoff_minutes`, mặc định 1.440), số lần tự đổi N (`max_reschedules`, mặc định 2), không đến sau M (`no_show_after_minutes`, mặc định 15), bắt buộc cọc sau K lần không đến (`deposit_after_no_shows`, mặc định 2, BR-102.6), cọc bắt buộc (`forced_deposit_vnd`, mặc định 100.000) và mức hoàn cọc (`refund_rules`, ba bậc, BR-102.31). Giữ chỗ (`hold_minutes`, BR-07) chỉ hiện, không sửa. Mọi cơ sở có một dòng `booking_policies`; cơ sở mới đăng ký nhận giá trị mặc định |
| BR-101.44 | Giá trị hợp lệ: `minLeadMinutes` và `changeCutoffMinutes` là bội của 60, từ 60 đến 10.080 (`changeCutoffMinutes` cho phép 0); `maxDaysAhead` từ 1 đến 365; `maxReschedules` từ 0 đến 10; `noShowAfterMinutes` từ 5 đến 240; `depositAfterNoShows` từ 0 đến 10; `forcedDepositVnd` từ 1.000 đến 100.000.000, bội của 1.000; `refundRules` đúng ba bậc hợp lệ như BR-102.31. Sai: 400 `VALIDATION_FAILED` ở trường đó (`OUT_OF_RANGE`, `INVALID_VALUE`). Trường lạ (kể cả `holdMinutes`) cũng 400 |
| BR-101.45 | Lưu ghi nhật ký `policy.updated` (BR-63) trong cùng transaction, một dòng cho mỗi lần lưu có trường đổi, `data` là các trường đổi dạng trước → sau; lưu y nguyên thì không ghi dòng nào. Chỉ chủ cơ sở xem nhật ký (BR-63.11) |
| BR-101.46 | **Áp từ lúc lưu (BR-38):** `minLeadMinutes` và `maxDaysAhead` áp cho lần tìm giờ và giữ chỗ kế tiếp (BR-97.3); X và N áp cho lịch được xác nhận sau đó (BR-101.15); M áp cho lần chạy kế của job (BR-101.50); K và cọc bắt buộc áp cho lần xác nhận kế (BR-102.7, BR-102.9); `refund_rules` áp cho lịch xác nhận sau đó (BR-102.32) |
| BR-101.47 | MH-11 hiện câu chính sách đổi, hủy từ #5 của trang đặt lịch: "Tự đổi hoặc hủy trước {X} giờ so với giờ hẹn, tối đa {N} lần đổi." (`changeCutoffMinutes`, `maxReschedules` của chính sách hiện hành). Mức hoàn cọc không có |
| BR-101.48 | Chỉ chủ cơ sở (`@Roles('owner')`); quản lý, lễ tân, kỹ thuật viên: 403 `FORBIDDEN`. Cơ sở dùng thử cấu hình được (BR-81); gói hết hạn chỉ còn trang Gói Sapio (BR-82) |

### Job tự đánh dấu không đến (BR-101.49 đến BR-101.55)

| Mã | Quy tắc |
|---|---|
| BR-101.49 | Job `no-show-sweep` chạy mỗi phút bằng BullMQ (T-09), một job lặp duy nhất dù chạy nhiều bản API, cùng cách với job dọn giữ chỗ (BR-97.17). Có biến môi trường bật tắt để test và demo |
| BR-101.50 | Lịch bị đánh dấu khi: `status = 'confirmed'` và `starts_at + M phút <= Clock.now()`, với M là `no_show_after_minutes` hiện hành của cơ sở (không có dòng chính sách thì 15). `awaiting_deposit` không bị đánh dấu: vòng đời của nó chỉ đi tới `confirmed`, `expired` hay `cancelled` (ERD mục 11). Lịch `checked_in` trở đi không bị đánh dấu |
| BR-101.51 | Việc làm giống "Không đến" bằng tay (BR-100.49): `confirmed → no_show`, mọi `resource_bookings` thành `released`, đóng câu hỏi mở (BR-100.45). Đi qua `recordAppointmentChanged` trong transaction (`version + 1`, một sự kiện `appointment.changed`) và nudge outbox sau commit (BR-100.59, BR-100.60) |
| BR-101.52 | Job không gửi thư, không ghi nhật ký thao tác (BR-63 không liệt kê), không hoàn cọc: không đến thì giữ cọc đã trả (BR-102.34), và không có cờ bắt buộc cọc để cập nhật (BR-102.8) |
| BR-101.53 | Job liệt kê các cơ sở (`tenants` không có RLS), rồi mỗi cơ sở chạy trong `withTenant()` của cơ sở đó; không có đường tắt bỏ qua RLS. Một cơ sở lỗi thì ghi log và để lần chạy sau, không dừng cơ sở khác. Job không phân biệt gói hết hạn hay đang dùng thử: trạng thái lịch vẫn đúng với thực tế |
| BR-101.54 | **Chạy lại không đổi lịch hai lần:** mỗi lịch bị khóa dòng (`FOR UPDATE SKIP LOCKED`) và điều kiện `status = 'confirmed'` kiểm lại sau khi khóa. Job chạy hai lần liền hay hai bản API chạy cùng lúc đều cho mỗi lịch một lần chuyển, `version` tăng đúng 1, một sự kiện |
| BR-101.55 | Đua với thao tác khác trên cùng lịch: lễ tân check-in trước thì job bỏ qua; job trước thì lễ tân nhận 409 `DESK_BAD_STATUS`. Khách đổi giờ lịch trước lúc job khóa thì điều kiện giờ tính lại theo `starts_at` mới |

### Realtime, cô lập, đồng thời (BR-101.56 đến BR-101.60)

| Mã | Quy tắc |
|---|---|
| BR-101.56 | Mọi đường ghi mới (khách đổi giờ, khách hủy, lần đổi giờ đóng câu hỏi, job không đến) gọi `recordAppointmentChanged` trong transaction và nudge sau commit: `version` tăng đúng 1, đúng một sự kiện `appointment.changed`, socket của chi nhánh nhận (BR-100.60). Test quét mã của BR-100.60 bắt cả các file mới |
| BR-101.57 | **Cô lập giữa cơ sở:** cookie phiên của cơ sở A gửi tới cơ sở B là không có phiên (401, BR-98.35); id lịch của B với phiên của A: 404. Hai lớp: ứng dụng lấy cơ sở từ `slug` và phiên, truy vấn có `tenant_id`; RLS chặn lần cuối (BR-68) |
| BR-101.58 | **Cô lập giữa khách cùng cơ sở:** RLS chỉ chia theo cơ sở, nên điều kiện `customer_id` của phiên nằm ở truy vấn của ứng dụng, trong repository, không ở controller. Khách X đọc, đổi, hủy lịch của khách Y: 404, không ghi gì, `version` của lịch Y không đổi |
| BR-101.59 | **Đồng thời:** khách đổi giờ cùng lúc lễ tân kéo cùng lịch, hay hai yêu cầu của khách: cùng khóa dòng lịch rồi kiểm `version`; đúng một thành công, bên kia nhận 409 (`CHANGE_STALE` hoặc `DESK_STALE`, hoặc `CHANGE_NOT_FREE`, `DESK_NOT_FREE` khi giờ bị lấy). Không có 500, không có hai đặt chỗ `active` trùng nhau |
| BR-101.60 | Mọi route của khách mới (#1 đến #8) là route công khai có `slug` và có mặt trong bảng ca cô lập của BR-68.11: #2 đến #8 có ca, #1 (body chỉ có email, không có id hay cookie để thử) nằm trong danh sách miễn kèm lý do, và mã của cơ sở khác gõ ở #2 là ca AC-420; schema Zod không có `tenantId` |

## Luồng

Khách tự đổi giờ:

```mermaid
sequenceDiagram
  participant K as Khách (MH-18)
  participant A as Application service
  participant DB as PostgreSQL
  participant O as Outbox, MailQueue
  K->>A: GET me/appointments/{id}
  A-->>K: lịch, can, hạn đổi, số lần còn lại
  K->>A: GET me/appointments/{id}/slots?date=
  A-->>K: giờ trống (cùng thuật toán và lưới như trang đặt lịch, kênh online)
  K->>A: POST reschedule (version, startsAt)
  A->>DB: BEGIN, khóa lịch (FOR UPDATE), kiểm version, trạng thái, hạn, N
  A->>DB: checkChainStart (kênh online) trên ngày đã bỏ đặt chỗ của lịch
  alt giờ không còn trống
    A->>DB: ROLLBACK
    A-->>K: 409 CHANGE_NOT_FREE
  else
    A->>DB: đổi mục, đặt chỗ, reschedule_count + 1, version + 1
    A->>DB: đóng câu hỏi mở nếu có, outbox (appointment.changed, customer.time_changed)
    A->>DB: COMMIT
    A-->>K: 200 lịch mới
    O-->>K: thư "Đã đổi giờ" ngay; socket tới lịch lễ tân
  end
```

"Chọn lại giờ" từ thư của lễ tân:

```mermaid
sequenceDiagram
  participant K as Khách
  participant R as MH-64 (link trong thư)
  participant L as MH-16
  participant D as MH-18 (đổi giờ)
  participant A as API
  K->>R: bấm "Chọn lại giờ"
  R->>A: POST replies/{token} (reschedule)
  A-->>R: 200, lịch mang dấu "Khách muốn đổi giờ"
  R->>K: nút "Chọn giờ mới" (khi canReschedule)
  K->>D: /me/appointments/{id}?reschedule=1
  alt chưa đăng nhập
    D->>L: /login?next=…
    L->>A: gửi mã, đăng nhập bằng email của lịch
    L->>D: quay lại
  end
  D->>A: GET slots, POST reschedule
  A-->>D: 200, câu hỏi thành rescheduled, dấu mất
```

Job không đến:

```mermaid
flowchart TD
  T[Mỗi phút] --> L[Liệt kê các cơ sở]
  L --> W["withTenant(cơ sở)"]
  W --> Q["Lịch confirmed có starts_at + M phút ≤ bây giờ, khóa SKIP LOCKED"]
  Q --> U["no_show, đặt chỗ released, đóng câu hỏi mở, version + 1, appointment.changed"]
  U --> N[Nudge outbox sau commit]
```

## Tiêu chí chấp nhận

Mỗi dòng là ít nhất một test; tên test bắt đầu bằng mã quy tắc (`it('BR-101.16: ...')`). Cột "Bước" là bước làm ra dòng đó ([kế hoạch](../../../sessions/plans/customer-changes.md)): P1 là API chính sách, job không đến, đăng nhập khách; P2 là API lịch của tôi, đổi giờ, hủy, "Chọn lại giờ"; P3 là web. Số thứ tự tiếp từ AC-652. Đồng hồ giả dùng `Clock`.

**Dữ liệu:** `toc-may` và `la-sen` như ở [Nhân sự](./staff.md#tiêu-chí-chấp-nhận) và [Xếp ca](./shifts.md), `Clock` là Thứ Bảy 07/11/2026 08:00 giờ Việt Nam, chính sách mặc định (X 24 giờ, N 2, M 15 phút). Khách và lịch mẫu của khách ở [Thử trong Scalar](../api/customer-changes.md#thử-trong-scalar): Chị Quyên (`quyen@example.com`) có `lich-q1` (Thứ Hai 16/11 14:00, Lan "Bất kỳ ai"), `lich-q2` (Thứ Tư 11/11 10:00, Mai đích danh, đã đổi 2 lần), `lich-q3` (Chủ Nhật 08/11 09:30, đặt khi hạn X là 48 giờ nên hôm nay đã quá hạn), `lich-q6` (đặt nhóm Thứ Năm 12/11 14:00), `lich-q7` (chuỗi Cắt rồi Gội sấy, Mai đích danh, Thứ Sáu 13/11 13:00), `lich-q4` (đã hoàn thành) và lịch Nhuộm ngắn có cọc của mẫu nghỉ phép (Thứ Ba 10/11 14:00, Lan đích danh, cọc 100.000 ₫); Chị Thư (`thu@example.com`) có `lich-t1`; `la-sen` có khách và lịch có chuỗi `MARK_B`.

### Đăng nhập khách (P1)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-652 | `quyen@example.com` có hồ sơ ở `toc-may`; `chua-co@example.com` chưa có | `POST` gửi mã đăng nhập cho từng email (` Quyen@Example.com ` có khoảng trắng và chữ hoa) | 202 cả hai, cùng dạng thân `{ expiresAt, resendAfter }` (+10′ và +60 giây), cùng header; mỗi email có một dòng `otp_requests` không có `appointment_id`; chỉ Quyên có thư (tiêu đề có mã 6 chữ số, người gửi là tên cơ sở); email chưa có hồ sơ không có thư | BR-101.1, BR-101.2, BR-101.8 | P1 |
| AC-653 | Như AC-652 | Với từng email: nhập sai mã 4 lần rồi lần 5; gửi lại sau 30 giây và 60 giây; gửi mã thứ 6 trong một giờ; nhập mã cũ sau khi gửi mã mới | Hai email cho kết quả giống hệt: `OTP_INVALID` kèm `attemptsLeft` 4, 3, 2, 1 rồi 410 `OTP_ATTEMPTS_EXCEEDED`; 429 `OTP_RESEND_TOO_SOON` kèm `Retry-After: 30` rồi 202; 429 `RATE_LIMITED`; 410 `OTP_EXPIRED` không đếm lần sai | BR-101.2, BR-101.3 | P1 |
| AC-654 | Quyên đã xin 3 mã ở luồng đặt lịch trong giờ này; một IP | Gửi mã đăng nhập hai lần; 11 lần gửi trong 10 phút; 21 lần đăng nhập trong 10 phút; cùng IP ở `la-sen` | Hai mã đăng nhập cộng vào 5 mã mỗi giờ của email (mã thứ 6 là 429); lần thứ 11 và lần thứ 21: 429 `RATE_LIMITED` kèm `Retry-After`; `la-sen` không bị chặn | BR-101.3 | P1 |
| AC-655 | Mã đúng của Quyên; trình duyệt đã có phiên cũ | `POST` đăng nhập | 200 với hồ sơ; `Set-Cookie` `__Host-sapio_customer` có `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, `Max-Age=2592000`, không có `Domain`; phiên mới trong `customer_sessions` (`token_hash` là SHA-256, `expires_at` +30 ngày), phiên cũ `revoked_at` có giá trị; `otp_requests.consumed_at` có giá trị; `email_verified_at` của Quyên có giá trị; `GET /me` của luồng đặt lịch trả 200; dùng lại mã: 410 `OTP_EXPIRED` | BR-101.4 | P1 |
| AC-656 | Quyên đang giữ chỗ và đã xin mã đặt lịch (#8); mã đăng nhập của Quyên; `chua-co@example.com` đang giữ chỗ và nhận mã đặt lịch; hồ sơ lễ tân tạo chỉ có số `0901000003`; hồ sơ của Quyên bị xóa giữa lúc gửi mã đăng nhập và lúc đăng nhập; một hồ sơ bị xóa sau lúc kiểm mã, trước transaction đăng nhập | Đăng nhập bằng mã đặt lịch (đúng chữ số); xác nhận lịch (#9) bằng chính mã đó; dùng mã đăng nhập ở #9; đăng nhập bằng mã của `chua-co@example.com`; đăng nhập bằng số; đăng nhập khi hồ sơ đã xóa; đăng nhập khi hồ sơ bị xóa sau lúc kiểm mã | Mã đặt lịch ở đăng nhập: 400 `OTP_INVALID` kèm `attemptsLeft` 4 (tính một lần sai), không phiên; xác nhận lịch bằng đúng mã đó vẫn 200; mã đăng nhập ở #9: 400 `OTP_INVALID`, lịch vẫn `held`, mã vẫn đăng nhập được; mã của `chua-co@example.com` ở đăng nhập: `OTP_INVALID`, không hồ sơ, không phiên; số điện thoại: 400 `VALIDATION_FAILED` ở `email`; hồ sơ đã xóa: `OTP_INVALID` có tính lần sai, mã chưa dùng; xóa sau lúc kiểm mã: 410 `OTP_EXPIRED`, mã chưa dùng, không phiên, không tính lần sai | BR-101.4, BR-101.5, BR-98.21 | P1 |
| AC-657 | Cơ sở `toc-may` ở các tình trạng: gói hết hạn, đang dùng thử, bị khóa; phiên của `toc-may` | Gửi mã và đăng nhập; gửi cookie của `toc-may` tới `la-sen` | Hết hạn và dùng thử: 202, đăng nhập 200; khóa: 403 `TENANT_LOCKED` không kèm lý do; cookie của `toc-may` tới `la-sen`: 401 `UNAUTHENTICATED` ở mọi route `me`; mã gửi ở `toc-may` đăng nhập ở `la-sen`: 410 `OTP_EXPIRED` | BR-101.1 | P1 |
| AC-658 | Phiên của Quyên | `POST` đăng xuất; lần hai; không cookie | Lần đầu 204, `revoked_at` có giá trị, cookie `Max-Age=0`; `GET /me/appointments` rồi 401; lần hai và không cookie: 204 | BR-101.6 | P1 |
| AC-659 | Phiên khách ở `/login` trên web | Mở `/login?next=/me/appointments/{id}`, `?next=https://x.vn`, `?next=//x.vn`, `?next=/book`; mở `/me` khi chưa đăng nhập | Có phiên: chuyển tới `/me/appointments/{id}`; `next` ngoài `/me` hay có `//`, `:`: về `/me`; chưa đăng nhập mở `/me`: chuyển tới `/login?next=/me` | BR-101.7 | P3 |

### Lịch của tôi và chi tiết (P2)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-660 | Quyên có lịch ở đủ trạng thái (`confirmed`, `awaiting_deposit`, `checked_in`, `completed`, `no_show`, `cancelled`, `held`, `expired`); 21 lịch đã qua | `GET` lịch của tôi, `group=upcoming` và `group=past` | Sắp tới theo `startsAt` tăng gồm `confirmed`, `awaiting_deposit`, `checked_in`; đã qua theo `startsAt` giảm gồm `completed`, `no_show`, `cancelled`; không có `held`, `expired`; 20 lịch mỗi trang, trang 2 có lịch thứ 21 | BR-101.10 | P2 |
| AC-661 | `lich-q1` (Lan, `any`), `lich-q2` (Mai, `chosen`), `lich-q6` (nhóm) | `GET` danh sách và chi tiết | Mỗi dòng có giờ, trạng thái, mục, người ("Lan, xếp tự động", "Mai, bạn chọn"), tổng tiền; chi nhánh chỉ khi cơ sở có từ hai chi nhánh; chi tiết có `version`, `reschedulesLeft`, `changeDeadline` (16/11 14:00 trừ 24 giờ), `can`; thân không chứa `note`, `cancel_reason`, `contact_phone_e164`, họ tên đầy đủ, mã nhân viên, số điện thoại nhân viên, `hold_token_hash` | BR-101.11, BR-101.13 | P2 |
| AC-662 | `lich-q4` đã hoàn thành (Cắt ngắn, Mai); `lich-q6` nhóm có người đi cùng Hà; biến thể đã ngừng dùng | Đọc `rebook` của danh sách | `lich-q4`: một biến thể; `lich-q6` chỉ biến thể của người đặt; biến thể đã ngừng không có trong `rebook`; chỉ lịch `completed` có `rebook` | BR-101.12 | P2 |
| AC-663 | Quyên, Thư cùng ở `toc-may` | Quyên `GET` danh sách; `GET` chi tiết, `GET` giờ trống, `POST` đổi giờ, `POST` hủy với id `lich-t1` của Thư; Thư làm tương tự với `lich-q1` | Danh sách chỉ có lịch của Quyên; mọi lời gọi với id của người kia: 404 `NOT_FOUND` cùng thân với id không có; `version`, `status`, `reschedule_count` của lịch bị thử không đổi, không có sự kiện outbox | BR-101.9, BR-101.58 | P2 |
| AC-664 | Cơ sở A (`toc-may`) và B (`la-sen`); khách, tên người làm, tên dịch vụ của B mang `MARK_B` | Catalog (AC-400, AC-409); `GET` danh sách, chi tiết của A bằng phiên A; id lịch của B bằng phiên A; cookie phiên A gửi tới `slug` B; ghi dòng cho A với `tenant_id` của B | Thân của A không có `MARK_B`; id của B: 404 như id không có; cookie A ở B: 401; ghi sai cơ sở bị `42501`; mọi route #2 đến #8 nằm trong `ROUTES` của bảng ca cô lập (AC-417), không nằm trong `EXEMPT`; #1 nằm trong `EXEMPT` kèm lý do, mã của B gõ ở #2 là ca AC-420; schema Zod không có `tenantId` (AC-418); bộ kiểm điều kiện của AC-427 chạy cho truy vấn mới | BR-101.57, BR-101.60, BR-68.11 | P2 |

### Hạn, số lần, trạng thái (P2)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-665 | `lich-q1` lúc 16/11 14:00, X 24 giờ; `Clock` đặt đúng 15/11 14:00:00; rồi 15/11 14:00:01 | `POST` đổi giờ; `POST` hủy | Lúc 14:00:00: cả hai thành công (đúng hạn vẫn được); lúc 14:00:01: 409 `CHANGE_TOO_LATE` kèm `deadline`, không ghi gì; `lich-q3` (08/11 09:30, X chốt 48 giờ, `Clock` 07/11 08:00): cả hai 409 `CHANGE_TOO_LATE`; chi tiết của lịch quá hạn có `can.reschedule` và `can.cancel` là `false`, `rescheduleBlock` và `cancelBlock` là `TOO_LATE` | BR-101.16 | P2 |
| AC-666 | `lich-q2` đã đổi 2 lần (N = 2); lịch khác đã đổi 1 lần; chính sách có lịch với `max_reschedules = 0` | `POST` đổi giờ; `POST` hủy | `lich-q2`: 409 `CHANGE_LIMIT_REACHED` kèm `max = 2`, `rescheduleBlock = LIMIT_REACHED`; hủy `lich-q2` 200; lịch đã đổi 1 lần: đổi được lần thứ 2 (`reschedule_count` 2) rồi lần thứ 3 bị chặn; lịch có N = 0: đổi 409, hủy 200 | BR-101.17, BR-101.32 | P2 |
| AC-667 | Lịch `held`, `checked_in`, `in_service`, `completed`, `no_show`, `cancelled`, `expired` của Quyên; lịch `awaiting_deposit` | `POST` đổi giờ; `POST` hủy | Bảy trạng thái đầu: 409 `CHANGE_BAD_STATUS` kèm `appointmentStatus` (`held` và `expired` là 404 vì không phải lịch của khách, BR-101.9); `awaiting_deposit` đổi và hủy được, đổi giờ giữ đặt chỗ `hold` cùng hạn | BR-101.18, BR-101.26 | P2 |
| AC-668 | `lich-q6` (đặt nhóm, Quyên và Hà), `lich-q7` (chuỗi 2 dịch vụ); một lịch `staggered` | `POST` hủy `lich-q6`; `POST` đổi giờ `lich-q6` và lịch `staggered`; đổi giờ `lich-q7` | Hủy `lich-q6` hủy cả nhóm (mọi mục, đặt chỗ `released`); đổi giờ nhóm: 409 `CHANGE_GROUP`, `rescheduleBlock = GROUP`; `lich-q7` đổi cả chuỗi được | BR-101.19 | P2 |
| AC-669 | Chủ cơ sở sửa X từ 24 giờ xuống 12 giờ và N từ 2 lên 3 sau khi `lich-q1` được đặt; Quyên đặt lịch mới và lễ tân tạo một lịch có email | Đọc cột chốt; thử đổi `lich-q1` cách giờ hẹn 20 giờ; thử đổi lịch mới cách 20 giờ | `lich-q1` giữ 1.440 và 2: cách 20 giờ thì `CHANGE_TOO_LATE`; hai lịch mới có 720 và 3 (cả lịch lễ tân tạo) và đổi được; lịch có sẵn trước migration có giá trị của cơ sở lúc đó; lịch `held` chưa có giá trị | BR-101.15, BR-101.46 | P1, P2 |
| AC-670 | Lịch vừa sai `version`, vừa sai trạng thái, vừa quá hạn, vừa đủ N | `POST` đổi giờ với từng tổ hợp | Trả đúng mã đầu tiên theo thứ tự: 404, `CHANGE_STALE`, `CHANGE_BAD_STATUS`, `CHANGE_GROUP`, `CHANGE_TOO_LATE`, `CHANGE_LIMIT_REACHED`, rồi lỗi của giờ mới; hủy theo thứ tự ngắn của BR-101.21 | BR-101.21 | P2 |
| AC-671 | `toc-may` hết hạn gói; đang dùng thử; bị khóa | `GET` danh sách, `GET` chi tiết, `POST` hủy; `GET` giờ trống, `POST` đổi giờ | Hết hạn: xem và hủy 200; giờ trống và đổi giờ 402 `SUBSCRIPTION_EXPIRED`; dùng thử: `POST` đổi 403 `BOOKING_NOT_OPEN`; khóa: mọi route 403 `TENANT_LOCKED` | BR-101.20 | P2 |

### Đổi giờ (P2)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-672 | `lich-q1` (Cắt ngắn, Lan `any`), chi nhánh bước lưới 15 phút; rồi bước lưới 30 phút | `GET` giờ trống ngày 16/11 và 11/11; `GET` ngày 08/11 và ngày thứ 31 | Danh sách bằng `GET /availability` (BR-97) cho cùng dịch vụ khi các đặt chỗ của chính `lich-q1` được bỏ ra, trừ giờ bắt đầu hiện tại (16/11 14:00); lưới 30 phút chỉ có giờ tròn 30; ngày 08/11 (chưa tới X giờ đặt trước) và ngày ngoài Y ngày: `slots` rỗng; lịch nhóm: 409 `CHANGE_GROUP` | BR-101.23 | P2 |
| AC-673 | `lich-q1` | `POST` đổi sang 11/11 15:00, `version` đúng | 200; lịch ngày 11/11 15:00–15:45; `reschedule_count` 1; `version` tăng 1; giá và `staff_choice` y nguyên; đặt chỗ cũ `released`, mới `active`; không có hai đặt chỗ `active` trùng; sự kiện `appointment.changed` có `dates` là `["2026-11-16","2026-11-11"]`; socket của lễ tân nhận một sự kiện | BR-101.22, BR-101.24, BR-101.56 | P2 |
| AC-674 | `lich-q7` (Cắt ngắn rồi Gội sấy, cùng Mai `chosen`) | `POST` đổi sang 13/11 14:00 | 200; mục 1 lúc 14:00, mục 2 nối tiếp theo BR-18; cả hai vẫn Mai; giá từng mục giữ nguyên; `reschedule_count` 1 | BR-101.22 | P2 |
| AC-675 | `lich-q1` (Lan `any`); Lan bận 11/11 15:00, Hùng rảnh; chỉ thợ cấp cao rảnh lúc khác | `POST` đổi sang 11/11 15:00 | 200; mục xếp cho Hùng theo BR-57; giá vẫn là giá cấp thấp nhất như lúc đặt (BR-56); `staff_choice` vẫn `any` | BR-101.22 | P2 |
| AC-676 | `lich-q1` | `POST` đổi sang giờ đã có lịch khác; sang giờ hiện tại; sang 11/11 15:07 (lệch lưới); sang giờ ngoài giờ mở cửa; sang 08/11 09:00 (chưa tới X giờ đặt trước); sang ngày thứ 31; `version` cũ | 409 `CHANGE_NOT_FREE`; 400 `INVALID_VALUE` ở `startsAt`; `CHANGE_NOT_FREE`; `CHANGE_NOT_FREE`; 409 `CHANGE_OUT_OF_WINDOW`; `CHANGE_OUT_OF_WINDOW`; 409 `CHANGE_STALE` kèm `currentVersion`; mỗi lần không ghi gì, `version` và `reschedule_count` giữ nguyên, không outbox | BR-101.25 | P2 |
| AC-677 | `lich-q1` và một khách khác muốn cùng giờ | Hai `POST` đổi vào cùng người, cùng giờ cùng lúc (Postgres thật); hai thao tác khóa tài nguyên ngược thứ tự ép bằng điểm dừng | Một 200, một 409 `CHANGE_NOT_FREE`, không 500; khóa chéo: một 409 `CHANGE_RETRY` không ghi gì, làm lại được | BR-101.24, BR-101.59 | P2 |
| AC-678 | `lich-q7` (Mai `chosen`); lễ tân Linh | Khách `POST` đổi giờ cùng lúc Linh `POST` dời giờ cùng lịch, cùng `version` đã đọc (integration, ép bằng điểm dừng) | Đúng một thành công; bên kia nhận 409 (`CHANGE_STALE` cho khách, `DESK_STALE` cho lễ tân); lịch ở đúng một giờ, đặt chỗ `active` không trùng; `reschedule_count` tăng nhiều nhất 1 (chỉ khi khách thắng); ngược lại (Linh thắng) `reschedule_count` giữ 0; hai yêu cầu của chính khách cùng `version`: một 200, một `CHANGE_STALE` | BR-101.30, BR-101.59 | P2 |
| AC-679 | `lich-q1`; bộ gửi thư lỗi một lần | `POST` đổi sang 11/11 15:00; chạy `OutboxRelay` ngay; xử lý lại | Một thư tới `quyen@example.com` ngay trong lần xử lý (không chờ 60 giây): giờ cũ 14:00 ngày 16/11, giờ mới 15:00 ngày 11/11, Lan, giá giữ nguyên, số điện thoại chi nhánh; `notified_starts_at` bằng `starts_at`; xử lý lại không gửi thêm; lỗi gửi thì thử lại tối đa 5 lần (BR-66); đổi lỗi (409) không có thư; không có sự kiện `desk.time_changed` | BR-101.27 | P2 |
| AC-680 | `lich-q1` nằm trong đơn nghỉ của Lan đang chờ duyệt (có cách xử lý) | Quyên đổi giờ sang giờ Lan còn trống; sang giờ chạm khoảng nghỉ chờ duyệt của Lan | Lịch rời danh sách bị ảnh hưởng ở lần đọc kế, duyệt đơn bỏ cách xử lý của nó; giờ chạm khoảng nghỉ: 409 `CHANGE_NOT_FREE` | BR-101.28 | P2 |

### Hủy (P2)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-681 | `lich-q1`; `Clock` 15/11 13:00 | `POST` hủy với `reason` "Bận việc đột xuất"; `reason` 201 ký tự; không `reason` | 200 `cancelled`, `cancelled_by = customer`, `cancel_reason`, `cancelled_at = Clock`, mọi đặt chỗ `released`, `reschedule_count` giữ nguyên, `version` + 1; giờ 14:00 ngày 16/11 mở lại cho `GET /availability`; 201 ký tự: 400 `TOO_LONG` ở `reason`; không `reason`: 200, `cancel_reason` rỗng | BR-101.31, BR-101.35 | P2 |
| AC-682 | Cơ sở đặt X 4 giờ; hai lịch có cọc đã trả 100.000 ₫ (khoản `payments` `succeeded`), một lịch còn 30 giờ và một lịch còn 10 giờ tới giờ hẹn; `lich-q1` không cọc; một lịch `awaiting_deposit` chưa trả cọc 100.000 ₫ | Đọc chi tiết; `POST` hủy; đọc outbox | `cancelPreview` là `{ depositPaidVnd: 100000, refundPercent: 100, refundVnd: 100000 }` khi còn 30 giờ, 50% (50.000 ₫) khi còn 10 giờ, `null` ở `lich-q1` và ở lịch chưa trả cọc; sau khi hủy, sự kiện `appointment.cancelled` có `by = customer`, `depositPaidVnd`, `refundPercent`, `refundVnd`; `deposit_vnd` giữ nguyên; bút toán `refund_approved` và, khi có phần không hoàn, `deposit_forfeited` ghi cùng transaction với việc hủy (AC-827); khoản hoàn tạo theo [AC-753](./deposit.md#tiêu-chí-chấp-nhận) | BR-101.33 | P2 |
| AC-683 | `lich-q1` có email; lịch của khách không email (nếu có); bộ gửi thư lỗi | `POST` hủy; xử lý outbox hai lần | Một thư "Bạn đã hủy lịch" ngay tới `quyen@example.com`, nêu giờ, dịch vụ, mời đặt lại, số điện thoại chi nhánh; thân thư không chứa lý do khách nhập ("Bận 7f3a"); không có chữ "tiệm đã hủy"; xử lý lại không gửi hai lần; lỗi gửi thì hủy vẫn 200 và thư thử lại (BR-66) | BR-101.34 | P2 |
| AC-684 | `lich-q1`; hai yêu cầu hủy cùng lúc; lễ tân hủy cùng lúc khách hủy | `POST` hủy | Một 200; bên kia 409 (`CHANGE_STALE` hay `CHANGE_BAD_STATUS`; lễ tân `DESK_STALE` hay `DESK_BAD_STATUS`); không 500; một sự kiện `appointment.cancelled`; `cancelled_by` đúng người thắng | BR-101.35, BR-101.59 | P2 |
| AC-685 | `lich-q7` có câu hỏi đổi người đang mở; `lich-q1` nằm trong đơn nghỉ chờ duyệt | Khách hủy từng lịch | Câu hỏi thành `closed`, dấu mất; `lich-q1` rời danh sách bị ảnh hưởng, cách xử lý bị bỏ lúc duyệt | BR-101.31, BR-99.33 | P2 |

### Chọn lại giờ (P2, P3)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-686 | `lich-q7` (Mai `chosen`, 13/11 13:00) lễ tân đổi sang Lan kèm `askCustomer` lúc 07/11 08:00 (hạn trả lời 08/11 08:00); lịch nhóm có câu hỏi | `GET` link của thư (#13); `POST` `reschedule` (#14); `GET` lại | `source = desk`, `appointmentId`, `canReschedule = true`; sau #14 lịch mang `wants_other_time`, `canReschedule = true`; lịch nhóm: `canReschedule = false`; câu hỏi quá hạn, đã `agreed`, lịch `cancelled`: `canReschedule = false`; `source = leave`: không có `appointmentId` | BR-101.37, BR-101.42 | P2 |
| AC-687 | `lich-q7`: lễ tân đã đổi mục 1 (Cắt ngắn) từ Mai sang Lan, mục 2 vẫn Mai; câu hỏi có `from` là Mai; lịch đã đổi 2 lần (N đủ); `Clock` 08/11 07:00 (còn hơn 5 ngày tới 13/11 13:00, hạn trả lời chưa tới); thêm ca lịch còn 5 giờ | `GET` giờ trống ngày 13/11; Quyên `POST` đổi giờ sang 13/11 11:00 | Giờ trống tính cho Mai ở mục 1 (không có giờ chỉ Lan rảnh) và theo BR-101.22 ở mục 2; 200 dù đã đủ N (và dù chưa tới X giờ ở ca lịch còn 5 giờ); `reschedule_count` giữ nguyên; giờ vẫn theo BR-06: ngoài khoảng đặt được `CHANGE_OUT_OF_WINDOW`; giờ Mai bận `CHANGE_NOT_FREE` kể cả khi Lan rảnh | BR-101.39 | P2 |
| AC-688 | Như AC-687 sau khi đổi xong | Đọc chi tiết lịch (#5 của khách, #2 của lễ tân), đặt chỗ, câu hỏi; `GET` link; `POST` `agree` vào link | Mục 1 là Mai, `staff_choice = chosen`; không còn đặt chỗ `active` nào của Lan, đặt chỗ của Lan `released`; mục 2 vẫn Mai; câu hỏi `rescheduled`, `answered_via = 'web'`, `answered_at = Clock`; `marks` rỗng; `GET` link: `state = answered`, `answer = rescheduled`; `POST agree`: 409 `REPLY_NOT_OPEN` kèm `state`; một sự kiện `appointment.changed` cho cả đổi giờ và đóng câu hỏi (một transaction, `version` tăng 1) | BR-101.29, BR-101.39, BR-101.40 | P2 |
| AC-689 | Như AC-686; câu hỏi đã qua `answer_by` (`Clock` 08/11 08:00:01); lịch còn 3 ngày | Quyên đổi giờ khi N còn lượt; khi N đủ; khi còn dưới X giờ; đọc giờ trống | Giờ trống tính cho Lan (người hiện tại); còn lượt và trong hạn X: 200, `reschedule_count` + 1, câu hỏi `closed`, mục 1 vẫn là Lan; N đủ: 409 `CHANGE_LIMIT_REACHED`; dưới X giờ: 409 `CHANGE_TOO_LATE`; `canReschedule = false` ở #13 | BR-101.41, BR-101.22 | P2 |
| AC-690 | Phiên của Thư (không phải khách của `lich-q7`); phiên của Quyên | `GET` MH-18 `?reschedule=1` của `lich-q7` bằng phiên Thư; `POST` đổi giờ | 404 như id không có; MH-18 hiện "Không tìm thấy lịch hẹn này" và nút "Đăng nhập bằng email khác"; không có dấu hiệu lịch tồn tại; phiên Quyên đổi được | BR-101.38, BR-101.58 | P2, P3 |
| AC-714 | Như AC-687; Mai bận kín các ngày trong khoảng BR-06 (hoặc đã bỏ kỹ năng, hoặc đã ngừng nhận khách), Lan rảnh | `GET` giờ trống; `POST` đổi giờ | `slots` rỗng ở mọi ngày; `POST`: 409 `CHANGE_NOT_FREE`; lịch giữ nguyên (vẫn Lan, câu hỏi còn mở, `reschedule_count` giữ nguyên) | BR-101.39 | P2 |
| AC-715 | Như AC-714, MH-18 `?reschedule=1` ở 390×844 | Mở chế độ đổi giờ, chọn từng ngày trong dải | Dưới dải ngày có câu "Mai không còn giờ trống trong thời gian đặt được. Bạn gọi {tên chi nhánh}: {số điện thoại}." kèm nút gọi (`tel:`); lưới giờ không hiện; ghi chú "Lần đổi này không tính vào số lần đổi" vẫn hiện | BR-101.39 | P3 |

### Chính sách (P1, P3)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-691 | Cơ sở mới đăng ký; cơ sở có sẵn trước migration | `GET` chính sách | Có đủ dòng `booking_policies`: `minLeadMinutes` 120, `maxDaysAhead` 30, `holdMinutes` 10, `changeCutoffMinutes` 1.440, `maxReschedules` 2, `noShowAfterMinutes` 15, `depositAfterNoShows` 2, `forcedDepositVnd` 100.000, `refundRules` ba bậc 24 giờ 100%, 4 giờ 50%, 0 giờ 0% | BR-101.43 | P1 |
| AC-692 | Chủ cơ sở | `PUT` với `changeCutoffMinutes` 720 và 0; 30; 10.081; `maxReschedules` -1 và 11; `noShowAfterMinutes` 4 và 241; `minLeadMinutes` 90; `maxDaysAhead` 0 và 366; thêm `holdMinutes`; thiếu một trường | 720 và 0 nhận; 30 và 90 (không phải bội của 60): 400 `INVALID_VALUE` ở trường đó; 10.081, -1, 11, 4, 241, 0, 366: 400 `OUT_OF_RANGE` ở trường đó; `holdMinutes`: 400 `INVALID_VALUE`; thiếu trường: 400 `REQUIRED`; lỗi thì không đổi gì | BR-101.44 | P1 |
| AC-693 | Chủ cơ sở sửa X 1.440 → 720 và M 15 → 30 | `PUT`; đọc nhật ký; `PUT` y nguyên; `PUT` lỗi | Một dòng `policy.updated` cùng transaction, `data` chỉ có `changeCutoffMinutes` và `noShowAfterMinutes` dạng trước → sau, `request_id`; `PUT` y nguyên và `PUT` lỗi: không dòng nào; câu "Chi tiết": `Tự đổi, hủy trước: 24 giờ → 12 giờ; Không đến sau: 15 phút → 30 phút` | BR-101.45 | P1 |
| AC-694 | Chủ cơ sở, quản lý, lễ tân, kỹ thuật viên, tài khoản ngoài cơ sở; cơ sở hết gói; bị khóa; dùng thử | `GET`, `PUT` chính sách | Chủ cơ sở: 200; ba vai còn lại 403 `FORBIDDEN`; ngoài cơ sở 404; hết gói 402; khóa 403 `TENANT_LOCKED`; dùng thử 200; mọi `PUT` kiểm `Origin` | BR-101.48 | P1 |
| AC-695 | Chủ cơ sở sửa `minLeadMinutes` 120 → 180 | Tìm giờ trước và sau lúc lưu; xác nhận lịch rồi đọc cột chốt | Lần tìm giờ sau lưu bỏ giờ chưa tới 3 giờ; `minLeadMinutes` đổi không đổi lịch đã có | BR-101.46 | P1 |
| AC-696 | `toc-may` có X 24 giờ, N 2 | `GET /v1/sites/toc-may` (#5 của trang đặt lịch) | Thân có `changeCutoffMinutes` 1.440 và `maxReschedules` 2; không có mức hoàn cọc hay `holdMinutes` ngoài ba chính sách cũ | BR-101.47 | P1 |

### Job không đến (P1)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-697 | Lịch `confirmed` bắt đầu 09:00; M 15 phút | Chạy job lúc 09:14:59, 09:15:00 | 09:14:59: không đổi; 09:15:00: `no_show`, mọi đặt chỗ `released`, `version` tăng 1, đúng một dòng outbox `appointment.changed`, giờ 09:00 mở lại cho tìm giờ; không có thư; không dòng `audit_logs`; `customers.requires_deposit` giữ nguyên | BR-101.50, BR-101.51, BR-101.52 | P1 |
| AC-698 | Lịch ở các trạng thái: `held`, `awaiting_deposit`, `checked_in`, `in_service`, `completed`, `cancelled`, `expired` đều quá giờ hẹn M phút | Chạy job | Không lịch nào đổi, `version` giữ nguyên | BR-101.50 | P1 |
| AC-699 | `toc-may` M 15 và `la-sen` M 60, cùng lịch 09:00 ở hai cơ sở; cơ sở không có dòng chính sách | Chạy job lúc 09:30 | `toc-may` `no_show`; `la-sen` chưa; cơ sở không có dòng dùng 15; `PUT` đổi M của `la-sen` xuống 30 thì lần chạy kế đánh dấu | BR-101.46, BR-101.50 | P1 |
| AC-700 | Hai cơ sở có lịch đến hạn; bộ đọc của một cơ sở ném lỗi | Chạy job | Cơ sở lỗi: log, lịch giữ nguyên; cơ sở kia vẫn đánh dấu; mọi truy vấn của job nằm trong `withTenant()` (test quét mã: file chạy job không có đường tắt bỏ qua RLS) | BR-101.53, BR-68 | P1 |
| AC-701 | Một lịch đến hạn; hai lần chạy job liền; hai tiến trình job chạy cùng lúc (Postgres thật) | Chạy | Lịch `no_show` đúng một lần; `version` tăng đúng 1; một dòng outbox; lần hai trả 0 lịch; bộ lập lịch khởi động hai lần (hai bản API) vẫn để lại một job lặp mỗi 60 giây, và tắt `NO_SHOW_SWEEP` thì không có job | BR-101.49, BR-101.54 | P1 |
| AC-702 | Lịch đến hạn; lễ tân check-in cùng lúc job (khóa dòng, ép bằng điểm dừng); lễ tân check-in trước khi job chạy; khách đổi giờ sang 15:00 trước lúc job khóa | Chạy job và thao tác | Check-in trước: lịch `checked_in`, job bỏ qua; job trước: check-in nhận 409 `DESK_BAD_STATUS`; khách đã đổi giờ: lịch không bị đánh dấu | BR-101.55 | P1, P2 |
| AC-703 | Lịch `no_show` có câu hỏi đổi người mở; hai socket (Linh, chủ cơ sở) đã subscribe chi nhánh | Chạy job | Câu hỏi `closed`; hai socket nhận đúng một sự kiện `appointment.changed` trong 2 giây; socket cơ sở khác không nhận | BR-101.51, BR-101.56 | P1 |
| AC-704 | Mọi đường ghi mới: đổi giờ, hủy, đổi giờ đóng câu hỏi, job | Chạy từng đường với hai socket | Mỗi đường: `version` tăng đúng 1, một dòng outbox, sự kiện sau commit với `dates` đúng; lỗi 409 không phát; thêm file ghi `appointments` mà không gọi `recordAppointmentChanged` thì test quét mã đỏ | BR-101.56 | P1, P2 |

### Màn hình (P3)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-705 | MH-16 trên `toc-may.localhost:3000/login` | Nhập email, gửi mã, nhập mã đúng; mã sai; email lạ; gửi lại; mã hết hạn | Đúng chữ ở [Khách đăng nhập và lịch](../screens/customer-changes.md#mh-16-đăng-nhập-khách): email lạ vẫn sang bước nhập mã với cùng câu; đếm ngược gửi lại theo `resendAfter`; mỗi mã lỗi có chữ riêng; đăng nhập xong vào `/me` hay `next` | BR-101.2, BR-101.4, BR-101.7 | P3 |
| AC-706 | Quyên có lịch ở nhiều trạng thái | Mở `/me`; bấm "Đặt lại" của `lich-q4`; bấm một lịch | Hai nhóm "Sắp tới" và "Đã qua" đúng thứ tự; dấu "Cần bạn trả lời" ở lịch có câu hỏi; "Đặt lại" mở `/book?step=service&variant=…` với đúng biến thể đã chọn; bấm lịch mở MH-18; trống: "Chưa có lịch nào" kèm "Đặt lịch" | BR-101.10, BR-101.11, BR-101.12 | P3 |
| AC-707 | `lich-q1` còn hạn; `lich-q3` quá hạn; `lich-q2` đủ N; `lich-q6` nhóm; `lich-q7` có câu hỏi mở | Mở MH-18 từng lịch | Còn hạn: "Đổi giờ · còn {n} lần" và "Hủy lịch"; quá hạn: không có hai nút, câu "Còn dưới 24 giờ tới giờ hẹn nên không tự đổi giờ hay hủy trên trang được. Cần thay đổi, bạn gọi tiệm." kèm số điện thoại; đủ N: ẩn "Đổi giờ", còn "Hủy lịch", câu "Đã đổi giờ 2 lần. Cần đổi nữa, bạn gọi tiệm."; nhóm: ẩn "Đổi giờ", câu về nhóm; câu hỏi mở: dải nêu "Tiệm đã đổi sang {Người}" và "Chọn lại giờ" | BR-101.14, BR-101.36 | P3 |
| AC-708 | `lich-q1` | Bấm "Đổi giờ", chọn ngày, giờ, "Xác nhận đổi"; thử giờ vừa bị người khác lấy; `version` cũ | Chọn ngày bằng dải 7 ngày như MH-12 (ngày ngoài khoảng mờ); giờ chia ba buổi; xong về chi tiết với giờ mới, toast "Đã đổi giờ" và còn {n} lần; `CHANGE_NOT_FREE` tải lại giờ kèm câu riêng; `CHANGE_STALE` tải lại chi tiết; đang gửi thì nút khóa, bấm hai lần chỉ gửi một | BR-101.22 đến BR-101.25 | P3 |
| AC-709 | `lich-q1`; lịch có cọc | Bấm "Hủy lịch", chọn lý do nhanh, xác nhận; lịch có cọc | Hộp hỏi lại có giờ hủy; lý do tùy chọn tối đa 200 ký tự; lịch có cọc đã trả: câu về mức hoàn theo chính sách và số tiền, "về tài khoản đã chuyển trong 1 đến 3 ngày làm việc" (AC-764); lịch chờ cọc: không có khối tiền; xong lịch sang "Đã qua" với trạng thái "Đã hủy" | BR-101.31, BR-101.33 | P3 |
| AC-710 | Link thư của `lich-q7` ở 390×844, chưa đăng nhập | Mở MH-64, "Chọn lại giờ", "Chọn giờ mới", đăng nhập bằng email của lịch, đổi giờ | "Chọn lại giờ" ghi dấu rồi hiện nút "Chọn giờ mới"; chuyển tới MH-16 rồi về MH-18 chế độ đổi giờ có dòng "Lần đổi này không tính vào số lần đổi"; đổi xong MH-64 mở lại hiện "Bạn đã chọn lại giờ"; đăng nhập bằng email khác: "Không tìm thấy lịch hẹn này" | BR-101.37 đến BR-101.40, BR-101.42 | P3 |
| AC-711 | Chủ cơ sở ở `/app/toc-may/settings/policies` | Sửa X, N, M, đặt trước, đặt xa; lưu; để trống; giá trị sai | Câu ví dụ đổi theo giá trị gõ; thanh "Chưa lưu: …"; lưu gọi #10; lỗi dưới ô; có hộp hỏi khi rời trang còn bản nháp; MH-11 hiện câu chính sách mới sau khi lưu; quản lý mở thẳng: 403 trong khung | BR-101.43 đến BR-101.48 | P3 |
| AC-712 | MH-16, MH-17, MH-18 (chi tiết, đổi giờ, hộp hủy, quá hạn, nhóm), MH-49, MH-64 nguồn `desk` có nút "Chọn giờ mới"; 1440×900 và 390×844; sáng và tối | Playwright với axe | Không vi phạm mức nghiêm trọng; mỗi trang có đúng một `h1`; hộp thoại bẫy tiêu điểm và đóng bằng Esc; lỗi hiện bằng `role="alert"`; chữ đạt tương phản 4,5 : 1 | BR-101.36 | P3 |
| AC-713 | Cơ sở tạo mới bằng đăng ký, dữ liệu riêng; hai trình duyệt: khách và lễ tân cùng xem lịch | e2e: khách đặt lịch, đăng xuất, đăng nhập bằng mã lấy từ Mailpit, đổi giờ, nhận thư, hủy lịch khác; lễ tân đổi người đích danh, khách "Chọn lại giờ" bằng link từ Mailpit | Mọi bước chạy đúng; màn lễ tân đổi khối và dấu không cần tải lại; thư "Đã đổi giờ" và "Bạn đã hủy lịch" có trong Mailpit ngay; lịch hủy biến khỏi lịch lễ tân | BR-101.24, BR-101.31, BR-101.56 | P3 |

## Liên quan

- Màn hình: [Khách đăng nhập, lịch của tôi, chính sách](../screens/customer-changes.md) (MH-16, MH-17, MH-18, MH-49), [Nghỉ phép](../screens/leave.md#mh-64-khách-trả-lời-đề-nghị) (MH-64), [Trang đặt lịch](../screens/booking.md) (MH-11, MH-12), [Danh sách màn hình](../screens/index.md)
- API: [Khách tự đổi, hủy và không đến](../api/customer-changes.md), [Nghỉ phép #13, #14](../api/leave.md#13-xem-đề-nghị-trang-khách), [Đặt lịch #5](../api/booking.md#5-cơ-sở-và-chi-nhánh)
- Bảng: `booking_policies`, `appointments` (`change_cutoff_minutes`, `max_reschedules`, `cancelled_by`), `appointment_questions`, `otp_requests`, `customer_sessions` trong [ERD](../architecture/erd.md#3-cấu-hình-cơ-sở-chi-nhánh-giờ-mở-cửa-chính-sách)
- Quy tắc gốc: BR-06 đến BR-09, BR-16, BR-17, BR-19, BR-23, BR-38 trong [Quy tắc nghiệp vụ](./business-rules.md); thao tác đổi lịch dùng chung: [Nghỉ phép, BR-99.38](./leave.md#module-thao-tác-đổi-lịch-br-9938); câu hỏi đổi người: [Lịch lễ tân](./front-desk.md#hỏi-ý-khách-đã-chọn-đích-danh-br-10038-đến-br-10046)
