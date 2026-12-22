---
title: Danh mục công khai, xác nhận lịch và hồ sơ khách
description: Trang khách xem cơ sở, dịch vụ, người làm; gửi mã 6 số về email để xác nhận giữ chỗ thành lịch hẹn; hồ sơ khách nhận diện theo email; phiên khách theo từng cơ sở; hai email mã và xác nhận.
---

## Phạm vi

| Có trong tính năng này | Ở tính năng khác |
|---|---|
| Danh mục công khai: cơ sở, chi nhánh, dịch vụ, người làm của một biến thể và một ngày (MH-11, bước Dịch vụ và Thợ của MH-12) | Tìm giờ, giữ chỗ, trả giữ chỗ: [Tìm giờ và giữ chỗ](./booking.md) |
| Gửi mã 6 số về email, xác nhận giữ chỗ thành lịch hẹn, đặt nhóm có tên người đi cùng (BR-16, BR-19) | Trả cọc, trạng thái `awaiting_deposit` (BR-29, MH-15): [Đặt cọc và hoàn cọc](./deposit.md) |
| Hồ sơ khách tìm hoặc tạo theo email ([D-17](../decisions/d17-customer-identity-by-email.md)), bản chụp liên hệ trên lịch hẹn, mốc đồng ý (BR-64) | Màn hồ sơ của khách và đổi email (MH-21), danh sách khách của lễ tân (MH-32, MH-33) |
| Phiên khách sau khi xác nhận, đọc hồ sơ để điền sẵn ([T-24](../decisions/t24-customer-otp-and-session.md)) | Đăng nhập khách không kèm đặt lịch (MH-16), Lịch của tôi, đổi và hủy lịch (MH-17, MH-18): [Khách tự đổi, hủy và không đến](./customer-changes.md) |
| Hai email: mã xác nhận và đã đặt lịch (MH-23) | Email nhắc 24 giờ và 2 giờ (MH-23): thông báo, giai đoạn 5. Email đổi giờ và hủy: [Khách tự đổi, hủy và không đến](./customer-changes.md); email hoàn cọc: [Đặt cọc và hoàn cọc](./deposit.md) |
| Cơ sở đang dùng thử không nhận đặt lịch online (BR-81) | Giao diện các màn: [Trang đặt lịch](../screens/booking.md) |

## Để sau

| Việc | Vì sao để sau | Làm cùng |
|---|---|---|
| Danh sách người làm của cả cơ sở cho MH-11 (hồ sơ công khai, giờ trống hôm nay) | Endpoint #7 cần một biến thể và một ngày; MH-11 trên web chưa có mục nhân viên | Khi có endpoint danh sách nhân viên không kèm biến thể |
| Mô tả cơ sở, ảnh bìa, ảnh đại diện nhân viên | Chưa có cột và chỗ lưu tệp | Thương hiệu (MH-50) |
| Gộp hai hồ sơ của cùng một người: hồ sơ quầy (có số, chưa có email) với hồ sơ online, hoặc hai email khác nhau | Email là danh tính và số điện thoại không dùng để ghép ([D-17](../decisions/d17-customer-identity-by-email.md)) | Hồ sơ khách (MH-33) |
| Nút "Xem lịch hẹn" trong email đã đặt lịch | Thư thật chưa có nút; MH-18 có ở [Khách tự đổi, hủy và không đến](./customer-changes.md) | Thông báo, giai đoạn 5 |

## Khái niệm

| Tên | Trong code | Nghĩa |
|---|---|---|
| Danh mục công khai | `catalog` | Dữ liệu công khai của cơ sở mà trang khách đọc không cần phiên: #5 đến #7 ở [API Đặt lịch](../api/booking.md) |
| Tình trạng nhận đặt | `bookingStatus` | `open` (gói đang dùng), `trial` (dùng thử, BR-81), `closed` (gói hết hạn, BR-82) |
| Mã xác nhận | `otp` | 6 chữ số gửi tới một email của một cơ sở; bảng `otp_requests` |
| Kênh gửi mã | `OtpChannel` | Interface gửi mã; bản đầu chỉ có email ([D-13](../decisions/d13-customer-otp-by-email.md)) |
| Hồ sơ khách | `customers` | Một người ở một cơ sở, nhận diện theo email ([D-17](../decisions/d17-customer-identity-by-email.md)) |
| Bản chụp liên hệ | `contact_name`, `contact_phone_e164` | Tên và số điện thoại khách khai lúc xác nhận, lưu trên lịch hẹn và không đổi theo hồ sơ |
| Phiên khách | `customer_sessions` | Một trình duyệt đã xác nhận email ở một cơ sở; cookie `__Host-sapio_customer` ([T-24](../decisions/t24-customer-otp-and-session.md)) |
| Người đi cùng | `appointment_items.guest_name` | Tên một người trong đặt nhóm; người đặt có `guest_name` rỗng (BR-19) |
| Chế độ của lịch hẹn | `appointments.mode` | `chain`, `group` hoặc `staggered`, ghi lúc giữ chỗ; xác nhận dựa vào đó để biết có người đi cùng hay không |

## Quy tắc

### Danh mục công khai (BR-98.1 đến BR-98.9)

| Mã | Quy tắc |
|---|---|
| BR-98.1 | #5 trả cơ sở (tên, slug, chữ viết tắt, màu nhấn, logo), các chi nhánh đang dùng và năm chính sách: `minLeadMinutes`, `maxDaysAhead`, `holdMinutes` (BR-06, BR-07) và `changeCutoffMinutes`, `maxReschedules` (BR-08, [BR-101.47](./customer-changes.md#chính-sách-của-cơ-sở-br-10143-đến-br-10148)). Mỗi chi nhánh có tên, địa chỉ, số điện thoại, múi giờ, bước lưới, giờ mở cửa thường lệ và các ngày đặc biệt từ hôm nay đến hôm nay cộng `max_days_ahead` ngày (BR-02). Không trả số nhân viên, số tài nguyên, gói, ngày hết hạn, lý do khóa hay ghi chú nội bộ (BR-62). Màu nhấn là `#1a6650` và logo là rỗng cho tới khi có bảng `tenant_profiles` ([MH-50](../screens/index.md)) |
| BR-98.2 | `bookingStatus` của #5: `open` khi gói đang dùng, `trial` khi đang dùng thử (BR-81), `closed` khi gói hết hạn (BR-82). Cơ sở bị khóa không có thân này: 403 `TENANT_LOCKED` (BR-97.1). Dùng thử và hết hạn vẫn trả đủ thân, vì web quyết định hiển thị (BR-98.39) |
| BR-98.3 | #6 trả dịch vụ của một chi nhánh, chia theo nhóm theo thứ tự cơ sở đặt, dịch vụ không nhóm ở cuối dưới tên "Khác" (BR-94.5, BR-94.7), dịch vụ theo thứ tự trong nhóm (BR-94.11). Chỉ có dịch vụ đang dùng và nhận đặt online, biến thể chưa xóa (BR-97.2), và chỉ khi chi nhánh có ít nhất một nhân viên đủ điều kiện: đang nhận khách (BR-95.10), nhận đặt online (BR-95.22) và có kỹ năng làm dịch vụ (BR-03). Thiếu người đủ điều kiện thì giá "Bất kỳ ai" không xác định (BR-97.14), nên dịch vụ không hiện. Nhóm không còn dịch vụ nào thì không hiện |
| BR-98.4 | Mỗi biến thể có `priceVnd` là giá cho "Bất kỳ ai" và `priceMaxVnd` là giá cao nhất trong số giá theo cấp của những người đủ điều kiện (BR-97.14, BR-56), nên không bao giờ thấp hơn `priceVnd`; hai số bằng nhau khi không có phụ thu. `durationMinutes` là phần khách thấy (BR-51), `waitMinutes` là tổng các đoạn Chờ nằm trong phần đó. `depositVnd` là cọc của biến thể (số nhỏ hơn trong cọc của dịch vụ và `priceVnd`), `null` khi dịch vụ không cọc (BR-102.4) |
| BR-98.5 | #7 trả "Bất kỳ ai" (`anyone`) và danh sách người làm cho một biến thể và một ngày: nhân viên đang nhận khách ở chi nhánh, nhận đặt online và có kỹ năng làm dịch vụ của biến thể (BR-14). Danh sách theo thứ tự cột trên lịch. Không có ai đủ điều kiện thì `staff` rỗng và `anyone.fullyBooked` là `true` |
| BR-98.6 | Mỗi người trong #7 chỉ có hồ sơ công khai: `id`, `displayName`, `title`, `specialty` (BR-15). Họ tên đầy đủ, mã nhân viên, số điện thoại, email, cấp, `fullName`, `employeeCode` không có ở bất kỳ endpoint nào của `/v1/sites/{slug}` |
| BR-98.7 | `earliest` là giờ trống sớm nhất của người đó trong ngày, tính như tìm giờ cho một mục `variantId` và `staffId` (BR-97.4 đến 97.6, BR-97.7); `anyone.earliest` tính cho "Bất kỳ ai". Không có giờ nào thì `earliest` là `null` và `fullyBooked` là `true` ("Hết giờ ngày này", BR-14): người đó vẫn nằm trong danh sách. Ngày ngoài khoảng đặt được (BR-97.3) thì mọi `fullyBooked` là `true` |
| BR-98.8 | `priceVnd` của một người là giá theo cấp của người đó (BR-97.14); `anyone.priceVnd` là giá cấp thấp nhất trong số người đủ điều kiện, bằng `priceVnd` của biến thể ở #6; không có ai đủ điều kiện thì là giá cấp 1 (như BR-95.28) |
| BR-98.9 | Slug cũ của cơ sở (đã đổi, BR-72) còn trong 90 ngày kể từ `changed_at` (đúng 90 ngày là đã hết) thì 404 `NOT_FOUND` ở mọi route `/v1/sites/{slug}` kèm `currentSlug`, là slug hiện tại của cơ sở đó (BR-65); web dựa vào đó để chuyển hướng. Quá 90 ngày thì 404 không kèm `currentSlug` |

### Gửi mã (BR-98.10 đến BR-98.16)

| Mã | Quy tắc |
|---|---|
| BR-98.10 | Gửi mã (#8) cần một giữ chỗ của trình duyệt: cookie `__Host-sapio_hold` trỏ tới lịch hẹn `held` còn hạn. Không có cookie, cookie lạ, lịch hẹn đã trả, đã xác nhận hoặc đã hủy: 404 `HOLD_NOT_FOUND`. Lịch hẹn `held` đã quá `hold_expires_at`, hoặc đã `expired`: 409 `HOLD_EXPIRED`. Gửi mã không đổi `hold_expires_at` (như BR-29) |
| BR-98.11 | Mã gồm **6 chữ số** sinh bằng `crypto`. DB chỉ lưu `code_hash`, là HMAC-SHA-256 với khóa của máy chủ trên `tenant_id`, email và mã (như BR-74.1). Hết hạn sau `otp_ttl_minutes` (10) kể từ lúc gửi. Mã gắn với cặp (cơ sở, email), không gắn với giữ chỗ: `appointment_id` chỉ ghi giữ chỗ lúc xin mã. Email lưu chữ thường, bỏ khoảng trắng hai đầu |
| BR-98.12 | Mỗi lần gửi mã mới thì mọi mã cũ của cùng (cơ sở, email) hết hiệu lực; nhập mã cũ báo `OTP_EXPIRED` và không tính là lần sai (như BR-74.3). Nhập sai `otp_max_attempts` (5) lần thì mã bị hủy và phải xin mã mới: bốn lần sai đầu trả 400 `OTP_INVALID` kèm `attemptsLeft` (4, 3, 2, 1); lần sai thứ năm và mọi lần nhập sau đó, kể cả đúng mã, trả 410 `OTP_ATTEMPTS_EXCEEDED` |
| BR-98.13 | Gửi lại dùng được sau **60 giây** kể từ mã gần nhất của cùng (cơ sở, email), kể cả mã đã dùng hay bị hủy. Sớm hơn thì từ chối, không gửi gì: 429 `OTP_RESEND_TOO_SOON`, `Retry-After` là số giây còn chờ, làm tròn lên. `resendAfter` ở thân của #8 là lúc được gửi lại |
| BR-98.14 | Tối đa **5 mã mỗi giờ** cho một email ở một cơ sở. Quá thì từ chối tới khi mã cũ nhất trong giờ đó đủ 1 giờ: 429 `RATE_LIMITED`, `Retry-After` là số giây còn chờ. Bước này chạy sau BR-98.13 |
| BR-98.15 | Theo IP trong mỗi cơ sở (như BR-97.18): xem danh mục (#5 đến #7) 120 lần mỗi phút, đếm chung; gửi mã 10 lần mỗi 10 phút; xác nhận 20 lần mỗi 10 phút; đọc hồ sơ 60 lần mỗi phút. Vượt: 429 `RATE_LIMITED` kèm `Retry-After` |
| BR-98.16 | Mã đi qua `OtpChannel` ([D-13](../decisions/d13-customer-otp-by-email.md)), bản đầu gửi email theo mẫu MH-23 qua hàng đợi mail, lỗi thì gửi tối đa 5 lần (lần đầu và 4 lần thử lại, BR-66). Người gửi hiển thị tên cơ sở, cả ở email này và email xác nhận (BR-98.24); địa chỉ gửi là của hệ thống. Job của email mã không được giữ lại khi hết lần thử, để mã không nằm lại trong hàng đợi. #8 trả 202 khi mã đã ghi và thư đã vào hàng đợi. Thân và status giống nhau dù email đã có hồ sơ hay chưa, nên không lộ email nào đã từng đặt lịch ở cơ sở |

### Xác nhận lịch (BR-98.17 đến BR-98.25)

| Mã | Quy tắc |
|---|---|
| BR-98.17 | Thứ tự: giữ giờ, nhập thông tin, gửi mã, xác nhận (#9) kèm mã. `code` là 6 chữ số và bắt buộc, trừ khi trình duyệt có phiên khách (BR-98.33) của cơ sở này mà email của hồ sơ bằng `email` của body (so sánh chữ thường): khi đó không cần mã, không kiểm mã nếu có gửi kèm. Phiên của hồ sơ có email khác thì vẫn cần mã, và hồ sơ được chọn theo `email` của body |
| BR-98.18 | #9 nhận: `name` 1 đến 100 ký tự; `phone` là số điện thoại Việt Nam, chuẩn hóa theo BR-61 trước khi lưu; `email`; `dataConsent` phải là `true` (BR-64); `marketingConsent` mặc định `false` (BR-64); `guests`; `code`. Trường lạ: 400 `VALIDATION_FAILED` |
| BR-98.19 | Đặt nhóm (BR-19): lịch hẹn có `mode` là `group` hoặc `staggered` thì `guests` có đúng `n − 1` tên (mỗi tên 1 đến 60 ký tự), theo thứ tự các mục 2 đến `n`, và ghi vào `appointment_items.guest_name`; mục 1 (người đặt) giữ `guest_name` rỗng. Lịch hẹn `chain` thì `guests` rỗng. Sai số lượng: 400 `VALIDATION_FAILED` ở `guests`. Một mã, một email xác nhận cho cả nhóm |
| BR-98.20 | Kiểm theo thứ tự: body (400); giữ chỗ như BR-98.10 (404 `HOLD_NOT_FOUND`, 409 `HOLD_EXPIRED`); `guests` theo `mode` (400); phiên hoặc mã (BR-98.17, BR-98.21). Giữ chỗ hết hạn thì mã không bị tính lần sai và không bị dùng |
| BR-98.21 | Kiểm mã: lấy mã mới nhất của (cơ sở, email) rồi so `code_hash`. Mã chỉ dùng cho luồng đã xin nó: #9 chỉ nhận mã có `appointment_id` (mã xin ở #8, của giữ chỗ nào của trình duyệt cũng được, như BR-98.11); mã không có `appointment_id` là mã đăng nhập ([BR-101.4](./customer-changes.md#đăng-nhập-khách-br-1011-đến-br-1018)), nhập ở #9 thì xử lý như mã sai: 400 `OTP_INVALID`, tính lần sai, mã không bị dùng. Không có mã, mã đã hết hạn (`otp_ttl_minutes`), đã dùng hoặc đã bị thay bằng mã mới hơn: 410 `OTP_EXPIRED`, không đổi `attempts`. Mã đã bị hủy vì sai đủ lần: 410 `OTP_ATTEMPTS_EXCEEDED`. Sai: tăng `attempts` rồi trả 400 `OTP_INVALID` hoặc 410 `OTP_ATTEMPTS_EXCEEDED` (BR-98.12). Số lần sai được ghi và giữ lại dù các bước sau của #9 thất bại |
| BR-98.22 | Xác nhận chạy trong **một transaction** qua `withTenant()`: (1) tìm hoặc tạo hồ sơ khách (BR-98.26 đến 98.32); (2) `appointments` thành `confirmed`, hay `awaiting_deposit` khi lịch có cọc (BR-102.12), `customer_id` gắn vào, `contact_name` và `contact_phone_e164` ghi theo body, `hold_token_hash` thành rỗng và `hold_expires_at` thành rỗng (lịch `awaiting_deposit` giữ nguyên `hold_expires_at`, BR-102.12); chốt `refund_rules` cùng X và N (BR-101.15, BR-102.32); đếm lịch `no_show` và nâng cọc nếu bắt buộc (BR-102.7 đến BR-102.9); lịch có cọc tạo thêm khoản `payments` (BR-102.13); (3) `appointment_items.guest_name` theo BR-98.19; (4) `resource_bookings` thành `active`, `expires_at` rỗng (lịch `awaiting_deposit` giữ `hold`); (5) `otp_requests.consumed_at` ghi (bỏ qua khi xác nhận bằng phiên); (6) tạo phiên khách (BR-98.33) và thu hồi phiên cũ trong cookie; (7) lịch `confirmed` ghi sự kiện email xác nhận vào outbox ([T-09](../decisions/t09-queue-outbox-realtime.md)); lịch `awaiting_deposit` chưa có thư này, nó gửi khi tiền về (BR-102.16). Lỗi ở bước nào thì không đổi gì. Xác nhận không tính lại giờ trống: đơn nghỉ gửi sau lúc giữ chỗ không làm xác nhận thất bại, và lịch đó thành lịch bị ảnh hưởng ([BR-99.13](./leave.md#giờ-trống-br-9913-đến-br-9916)) |
| BR-98.23 | Xác nhận xong thì cookie giữ chỗ bị xóa (`Max-Age=0`) và `hold_token_hash` rỗng, nên gọi #9 hay #8 lần nữa trả 404 `HOLD_NOT_FOUND`. Giờ vẫn bị giữ vì các đặt chỗ đã `active` (BR-01), hoặc còn `hold` tới `hold_expires_at` với lịch `awaiting_deposit` (BR-102.12) |
| BR-98.24 | Email xác nhận (MH-23) gửi qua hàng đợi mail tới `email` của body: giờ, từng mục kèm người đi cùng (nếu có) và người làm, giá, tệp `.ics` đính kèm. Một email cho cả lịch hẹn, kể cả đặt nhóm (BR-19). Chỉ gửi khi lịch đã `confirmed`: lịch có cọc gửi khi tiền về, kèm "Đã cọc" và "Còn trả ở tiệm" (BR-102.16). Email mã (BR-98.16) và email xác nhận là hai mẫu duy nhất của tính năng này |
| BR-98.25 | #8 và #9 là route `@SiteBooking()`: gói hết hạn thì 402 `SUBSCRIPTION_EXPIRED`; cơ sở đang dùng thử thì 403 `BOOKING_NOT_OPEN` (BR-97.1). Giữ chỗ nào đang có vẫn hết hạn theo giờ của nó |

### Hồ sơ khách (BR-98.26 đến BR-98.32)

| Mã | Quy tắc |
|---|---|
| BR-98.26 | Email là danh tính của khách ở một cơ sở ([D-17](../decisions/d17-customer-identity-by-email.md)). Email lưu chữ thường, duy nhất theo `(tenant_id, email)`. Cùng email ở hai cơ sở là hai hồ sơ độc lập (BR-60) |
| BR-98.27 | Tìm hồ sơ cho `email` của body: (1) hồ sơ có email đó; (2) không có thì tạo hồ sơ mới. Không bao giờ chọn hồ sơ theo số điện thoại: hồ sơ lễ tân tạo chỉ có số (BR-30) không được gắn email ([D-17](../decisions/d17-customer-identity-by-email.md)) |
| BR-98.28 | Hồ sơ có sẵn chỉ được điền chỗ còn trống, không ghi đè: `name` giữ nguyên; `phone_e164` chỉ điền khi rỗng và số chưa thuộc hồ sơ khác (BR-98.29) |
| BR-98.29 | Số điện thoại đã thuộc một hồ sơ khác của cơ sở thì không lưu vào hồ sơ được chọn hay hồ sơ mới: hồ sơ mới có `phone_e164` rỗng. Lịch hẹn vẫn lưu số đó ở `contact_phone_e164` (BR-98.30) |
| BR-98.30 | Lịch hẹn luôn lưu bản chụp `contact_name` và `contact_phone_e164` đúng như khách khai lúc xác nhận, không phụ thuộc hồ sơ. Sửa hồ sơ sau đó không đổi bản chụp |
| BR-98.31 | `email_verified_at` ghi lúc xác nhận khi còn rỗng (mã đã chứng minh email; với phiên thì email đã được chứng minh từ lần trước). `data_consent_at` ghi lúc xác nhận khi còn rỗng. `marketing_consent_at` chỉ ghi khi `marketingConsent` là `true` và còn rỗng; `false` không xóa mốc đã có (BR-64) |
| BR-98.32 | Hai xác nhận cùng lúc cho một email mới: vi phạm khóa duy nhất `(tenant_id, email)` không thành lỗi 500; transaction chọn lại hồ sơ vừa được tạo (BR-98.27 bước 1). Mã chỉ dùng được một lần (BR-98.21), nên với cùng một email chỉ một xác nhận qua được; xác nhận kia nhận 410 `OTP_EXPIRED` và không đổi gì. Số điện thoại trùng không gây đụng: số bị bỏ khỏi hồ sơ và để rỗng (BR-98.29), kể cả khi hai hồ sơ mới cùng số được tạo cùng lúc |

### Phiên khách (BR-98.33 đến BR-98.38)

| Mã | Quy tắc |
|---|---|
| BR-98.33 | Xác nhận thành công thì tạo `customer_sessions` cho hồ sơ vừa chọn và đặt cookie `__Host-sapio_customer`: `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, không có `Domain`, `Max-Age` 30 ngày. Token là 32 byte ngẫu nhiên; DB chỉ lưu SHA-256 (`token_hash`) |
| BR-98.34 | `expires_at` là lúc tạo cộng 30 ngày, không gia hạn khi dùng. Phiên đã hết hạn hoặc `revoked_at` có giá trị là không có phiên. Tạo phiên mới thì phiên đang có trong cookie (nếu có) được thu hồi |
| BR-98.35 | Phiên gắn với một cơ sở (BR-17): cookie thuộc tên miền con của cơ sở ([T-16](../decisions/t16-tenant-subdomains.md)) và máy chủ chỉ nhận phiên có `tenant_id` bằng cơ sở của `slug`. Token của cơ sở này gửi tới cơ sở khác là không có phiên |
| BR-98.36 | #10 trả hồ sơ của phiên để điền sẵn: `name`, `phone` (E.164, hoặc `null`), `email`, `marketingConsent` (đã có `marketing_consent_at`), `dataConsentAt`. Không có phiên: 401 `UNAUTHENTICATED` |
| BR-98.37 | #10 không phải route `@SiteBooking()`: gói hết hạn vẫn đọc được (BR-82, khách vẫn xem lịch của mình). Đang dùng thử thì cũng đọc được |
| BR-98.38 | Đặt lịch bằng phiên không tạo `otp_requests`. Xác nhận bằng phiên vẫn kiểm giữ chỗ, body và hồ sơ như xác nhận bằng mã (BR-98.18, BR-98.20, BR-98.22) |

### Web (BR-98.39)

| Mã | Quy tắc |
|---|---|
| BR-98.39 | Cơ sở đang dùng thử (`bookingStatus = trial`, BR-81): trang khách trên tên miền con chỉ hiện trang "chưa nhận đặt lịch online", kèm `noindex`, không hiện danh mục. Chủ cơ sở và nhân sự đăng nhập xem thử cùng giao diện ở khu nội bộ (`/app/{slug}/preview`), vì cookie nhân sự không tới tên miền con ([T-16](../decisions/t16-tenant-subdomains.md)); trang xem thử gọi cùng API, có `noindex` và không tạo được giữ chỗ (BR-97.1). Chi tiết ở [Trang đặt lịch](../screens/booking.md#dùng-thử-br-81) |

## Luồng

```mermaid
sequenceDiagram
  actor K as Khách
  participant W as Web (tên miền của cơ sở)
  participant A as API
  participant DB as PostgreSQL
  participant M as Hàng đợi mail
  K->>W: Chọn dịch vụ, người, giờ
  W->>A: GET #5, #6, #7 và /availability
  W->>A: POST /holds
  A-->>W: 201 + cookie __Host-sapio_hold
  K->>W: Nhập họ tên, số điện thoại, email
  W->>A: POST /holds/current/otp { email }
  A->>DB: ghi otp_requests (code_hash)
  A->>M: email mã 6 số
  A-->>W: 202 { expiresAt, resendAfter }
  K->>W: Nhập mã, bấm Xác nhận đặt lịch
  W->>A: POST /holds/current/confirm
  alt Giữ chỗ hết hạn
    A-->>W: 409 HOLD_EXPIRED
    W-->>K: "Giữ lại giờ này"
  else Mã sai
    A-->>W: 400 OTP_INVALID (attemptsLeft)
  else Đúng
    A->>DB: một transaction: hồ sơ, lịch hẹn confirmed, đặt chỗ active, mã đã dùng, phiên, outbox
    A->>M: email đã đặt lịch (qua outbox)
    A-->>W: 200 + cookie __Host-sapio_customer, xóa cookie giữ chỗ
  end
```

```mermaid
flowchart TD
  E[email của body] --> P{Có hồ sơ với email này?}
  P -- Có --> U[Dùng hồ sơ đó, chỉ điền chỗ trống]
  P -- Không --> N[Tạo hồ sơ mới]
  U --> C[Số điện thoại thuộc hồ sơ khác thì không lưu vào hồ sơ]
  N --> C
```

## Tiêu chí chấp nhận

Mỗi dòng là ít nhất một test. Tên test bắt đầu bằng mã quy tắc, như ở [Đăng ký cơ sở](./signup.md#tiêu-chí-chấp-nhận). Cột "Bước" là bước làm ra dòng đó: Đ1 là API danh mục và sửa dùng thử, Đ2a là bảng, gửi mã, đọc phiên khách và email mã (#8, #10), Đ2b là xác nhận lịch (#9), hồ sơ khách, tạo phiên, outbox và email đã đặt lịch, Đ3a là web tên miền con, trang cơ sở (MH-11), dùng thử và xem thử, Đ3b là web luồng đặt lịch một người, một dịch vụ (MH-12), Đ3c là đặt nhiều dịch vụ và đặt nhóm (MH-13, MH-14), Đ4 là kiểm tự động cả luồng. Số thứ tự tiếp từ AC-350, đến AC-399; AC-345 và AC-346 ở [Tìm giờ và giữ chỗ](./booking.md#dùng-thử). Dữ liệu mẫu là của [Tìm giờ và giữ chỗ](./booking.md#tiêu-chí-chấp-nhận), thêm khách Thư (`thu@example.com`, `0912 345 678`). Đồng hồ giả: 20:00 ngày 06/11/2026 giờ chi nhánh, trừ khi dòng ghi khác; giữ chỗ lấy Cắt ngắn 09:00 ngày 07/11 với Mai. Thư đọc qua Mailpit. Các dòng Đ4 chạy trên dữ liệu mẫu của seed và giờ thật: giờ đầu tiên còn trống, không có giờ cố định; `toc-may` có slug cũ `toc-may-cu` đổi cách đây 30 ngày.

### Danh mục công khai

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-350 | Không phiên, không cookie | `GET /v1/sites/toc-may` | 200: tên "Salon Tóc Mây", một chi nhánh Quận 3 có địa chỉ, số điện thoại, giờ mở cửa thường lệ; `minLeadMinutes` 120, `maxDaysAhead` 30, `holdMinutes` 10; `bookingStatus` là `open` | BR-98.1, 98.2 | Đ1 |
| AC-351 | Chi nhánh Quận 7 đã ngừng dùng; ngày đặc biệt 01/11 (đã qua), 16/11 (trong 30 ngày), 20/12 (xa hơn 30 ngày) | Như trên | Chỉ có Quận 3; chỉ có 16/11 ở `specialDays`; thân không có số nhân viên, tài nguyên, gói, hạn gói, `lockReason` | BR-98.1 | Đ1 |
| AC-352 | Gói đang dùng; gói dùng thử; gói hết hạn theo `Clock` giả; `toc-may` bị khóa | Như trên | `bookingStatus` là `open`, `trial`, `closed` (200 cả ba); 403 `TENANT_LOCKED` không kèm lý do | BR-98.2 | Đ1 |
| AC-353 | Ba nhóm theo thứ tự cơ sở đặt; một dịch vụ không nhóm | `GET /v1/sites/toc-may/branches/{Quận 3}/services` | Nhóm đúng thứ tự, "Khác" cuối cùng với dịch vụ không nhóm; dịch vụ trong nhóm theo thứ tự của nhóm | BR-98.3 | Đ1 |
| AC-354 | Dịch vụ A tắt đặt online; B ngừng dùng; biến thể C đã xóa; dịch vụ E mà mọi nhân viên có kỹ năng đã bỏ nhận đặt online | Như trên | Không có A, B, C, E | BR-98.3 | Đ1 |
| AC-355 | Nhuộm ngắn giá 500.000 ₫, phụ thu Thợ chính 50.000 ₫, người đủ điều kiện là Mai (Thợ chính) và Lan (Thợ); Cắt ngắn không phụ thu, 45 phút; Nhuộm ngắn có đoạn Chờ 45 phút | Như trên; rồi sau khi Lan bỏ nhận đặt online | Nhuộm ngắn: `priceVnd` 500.000, `priceMaxVnd` 550.000, `waitMinutes` 45; sau đó cả hai 550.000. Cắt ngắn: `durationMinutes` 45, hai giá bằng nhau, `waitMinutes` 0 | BR-98.4 | Đ1 |
| AC-356 | Nhuộm ngắn, ngày 07/11, Mai, Lan, Hùng (Hùng không có kỹ năng Nhuộm); Mai (nhận đặt online), Lan (nhận đặt online), một nhân viên không nhận đặt online | `GET /v1/sites/toc-may/branches/{Quận 3}/staff?variantId=&date=2026-11-07` | 200: `anyone` rồi `staff` là Mai, Lan theo thứ tự cột lịch; không có Hùng và người không nhận đặt online | BR-98.5 | Đ1 |
| AC-357 | Hồ sơ Mai có họ tên "Nguyễn Thị Mai", mã nhân viên, số điện thoại | Như trên | Mỗi người chỉ có `id`, `displayName`, `title`, `specialty`, `priceVnd`, `earliest`, `fullyBooked`; chuỗi thân không chứa "Nguyễn Thị Mai", mã nhân viên, số điện thoại | BR-98.6 | Đ1 |
| AC-358 | Cắt ngắn, ngày 08/11 chưa xếp ca, Chủ Nhật mở 09:00–18:00; sau đó Mai có lịch thật 09:00–09:45 | Như trên | `earliest` của Mai, Lan, `anyone` đều "09:00"; sau lịch thật: Mai "09:45", `anyone` "09:00" | BR-98.7 | Đ1 |
| AC-359 | Mai kín lịch bằng lịch thật phủ 08:00–12:00 và 13:30–17:00 ngày 07/11, Lan và Hùng còn giờ; sau đó cả ba kín | Cắt ngắn, ngày 07/11 | Mai: `earliest` là `null`, `fullyBooked` là `true`, vẫn có trong danh sách; `anyone.fullyBooked` là `false`; sau đó `anyone.fullyBooked` là `true`. Ngày 05/11 và ngày 07/12: 200, mọi `fullyBooked` là `true`; `date` thiếu hoặc `2026-13-40`: 400 `VALIDATION_FAILED` | BR-98.7, 97.3 | Đ1 |
| AC-360 | Nhuộm ngắn, Mai (Thợ chính), Lan (Thợ) | `GET` danh sách người | `anyone.priceVnd` 500.000; Mai 550.000; Lan 500.000 | BR-98.8 | Đ1 |
| AC-361 | Slug `khong-co`; chi nhánh của `la-sen`; chi nhánh đã ngừng dùng; `variantId` đã xóa; gói `toc-may` hết hạn theo `Clock` giả; gói dùng thử | `GET` #5, #6, #7 | 404 `NOT_FOUND` cho slug lạ và id sai; gói hết hạn: #5 và #6 200, #7 402 `SUBSCRIPTION_EXPIRED`; dùng thử: cả ba 200 | BR-97.1, 97.2 | Đ1 |
| AC-362 | `toc-may` đổi slug thành `toc-may-q3` cách đây 30 ngày; rồi 91 ngày | `GET /v1/sites/toc-may` | 404 `NOT_FOUND` có `currentSlug` là "toc-may-q3"; rồi 404 không có `currentSlug` | BR-98.9 | Đ1 |

### Gửi mã

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-363 | Đang giữ chỗ; `thu@example.com` đã có hồ sơ ở `toc-may`; `moi@example.com` chưa có | `POST .../holds/current/otp` với `{ "email": " Thu@Example.com " }`; rồi với `moi@example.com` | 202 cả hai, thân cùng dạng `{ expiresAt, resendAfter }` với `expiresAt` +10′ và `resendAfter` +60 giây; mỗi lần đúng một thư tới email viết thường, tiêu đề có mã 6 chữ số | BR-98.10, 98.11, 98.16 | Đ2a |
| AC-364 | Mã vừa gửi | Đọc `otp_requests` | `code_hash` không chứa mã; mã trong thư gồm đúng 6 chữ số; `email` chữ thường; `appointment_id` là lịch hẹn đang giữ; `hold_expires_at` không đổi | BR-98.11, 98.10 | Đ2a |
| AC-365 | Không cookie; cookie lạ; giữ chỗ đã trả; giữ chỗ quá hạn mà cookie còn; giữ chỗ đã `expired` bởi job | Gửi mã | 404 `HOLD_NOT_FOUND` cho ba trường hợp đầu; 409 `HOLD_EXPIRED` cho hai trường hợp sau; không có thư nào | BR-98.10 | Đ2a |
| AC-366 | Đang giữ chỗ | Gửi mã với email `thu@`; thiếu `email`; body có trường `phone` | 400 `VALIDATION_FAILED`, `field` là `email` với `INVALID_EMAIL`; `email` với `REQUIRED`; 400 cho trường lạ | BR-98.10 | Đ2a |
| AC-367 | Gửi mã A rồi mã B cho cùng email | Xác nhận với mã A; rồi mã B | Mã A: 410 `OTP_EXPIRED`, `attempts` của mã B vẫn 0. Mã B: 200 | BR-98.12 | Đ2b |
| AC-368 | `hold_minutes` đặt 30; mã gửi lúc 10:00:00 | Xác nhận lúc 10:09:59; mã khác lúc 10:00:00 xác nhận lúc 10:10:00 | 200; 410 `OTP_EXPIRED` | BR-98.11 | Đ2b |
| AC-369 | Mã chưa dùng | Nhập sai 5 lần; lần 6 nhập đúng mã; gửi mã mới sau 60 giây rồi nhập đúng | Lần 1 đến 4: 400 `OTP_INVALID` với `attemptsLeft` 4, 3, 2, 1. Lần 5 và lần 6: 410 `OTP_ATTEMPTS_EXCEEDED`. Mã mới: 200 | BR-98.12, 98.21 | Đ2b |
| AC-370 | Mã gửi lúc 10:00:00 | Gửi lại lúc 10:00:30; lúc 10:01:00 | 429 `OTP_RESEND_TOO_SOON`, `Retry-After: 30`, không có thư mới; 202 và có thư. Mã đã bị hủy hay đã dùng cũng bắt đợi 60 giây | BR-98.13 | Đ2a |
| AC-371 | 5 mã gửi cho `thu@example.com` ở `toc-may` trong 1 giờ; `thu@example.com` ở `la-sen` chưa có mã | Mã thứ 6 ở `toc-may`; mã ở `la-sen`; mã thứ 6 sau khi mã cũ nhất đủ 1 giờ | 429 `RATE_LIMITED`, `Retry-After` là số giây tới lúc mã cũ nhất đủ 1 giờ; 202; 202 | BR-98.14 | Đ2a |
| AC-372 | Một IP ở `toc-may` | 11 lần gửi mã trong 10 phút; 21 lần xác nhận trong 10 phút; 61 lần đọc hồ sơ và 121 lần đọc danh mục (#5 đến #7) trong 1 phút | Lần vượt: 429 `RATE_LIMITED` kèm `Retry-After`; cùng IP ở `la-sen` không bị chặn | BR-98.15 | Đ1, Đ2a, Đ2b |

### Xác nhận lịch

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-373 | Giữ chỗ Cắt ngắn 09:00 với Mai; mã đúng; chưa có hồ sơ `thu@example.com` | `POST .../holds/current/confirm` với tên "Nguyễn Minh Thư", `0912 345 678`, email, `dataConsent` true | 200 lịch hẹn `confirmed`; DB: `customer_id` có giá trị, `contact_name`, `contact_phone_e164` `+84912345678`, `hold_expires_at` và `hold_token_hash` rỗng; `resource_bookings` đều `active`, `expires_at` rỗng; `otp_requests.consumed_at` có giá trị | BR-98.22 | Đ2b |
| AC-374 | Như AC-373; hạ tầng ghi outbox lỗi | Xác nhận | Lỗi 5xx; lịch hẹn vẫn `held`, đặt chỗ vẫn `hold`, `consumed_at` rỗng, không có hồ sơ và phiên mới; gọi lại sau khi hạ tầng khỏe thì 200 | BR-98.22 | Đ2b |
| AC-375 | Đã xác nhận ở AC-373 | Xác nhận lần hai với cùng cookie; gửi mã | 404 `HOLD_NOT_FOUND` cho cả hai; không thêm lịch hẹn, hồ sơ, thư; tìm giờ Cắt ngắn của Mai không có 09:00 | BR-98.23 | Đ2b |
| AC-376 | Xác nhận thành công, một mục; rồi đặt nhóm hai người | Xem thư trong Mailpit | Đúng một thư "Đã đặt lịch" mỗi lần, tới email của body; có giờ, dịch vụ, người làm, giá và tệp `.ics`; đặt nhóm: một thư liệt kê cả hai người, kèm tên người đi cùng | BR-98.24 | Đ2b |
| AC-377 | Giữ chỗ, mã đúng | Xác nhận với `dataConsent` false; thiếu `dataConsent`; `phone` "123"; `name` rỗng; không `code` và không có phiên; `code` "12ab"; thừa trường | 400 `VALIDATION_FAILED`, `field` lần lượt `dataConsent`, `dataConsent`, `phone`, `name`, `code` (`REQUIRED`), `code` (`INVALID_VALUE`), trường lạ; không đổi gì, mã không bị tính lần sai | BR-98.17, 98.18 | Đ2b |
| AC-378 | Đã xin mã; đồng hồ giả tới sau `hold_expires_at` mà cookie còn; mã còn hạn | Xác nhận | 409 `HOLD_EXPIRED`; `attempts` không đổi, `consumed_at` rỗng. Tạo giữ chỗ mới cùng giờ (giờ còn trống) rồi xác nhận với cùng mã: 200 | BR-98.20, 98.21, 98.11 | Đ2b |
| AC-379 | VD15, Ngâm bùn ở `la-sen`, giữ `staggered` Thảo 08:00, Ngân 09:00; mã đúng | Xác nhận với `guests` là `["Hà"]`; rồi với `guests` rỗng, và với hai tên; rồi lịch `chain` với `guests` có một tên | 200, mục 1 `guest_name` rỗng và mục 2 "Hà"; 400 `VALIDATION_FAILED` ở `guests` cho các ca sai; mỗi lần không đổi gì | BR-98.19 | Đ2b |
| AC-380 | Trình duyệt có phiên của hồ sơ Thư (email `thu@example.com`); đang giữ chỗ | Xác nhận không `code` với email `thu@example.com`; có gửi `code` sai | 200 cả hai; không có dòng `otp_requests` mới, `attempts` không đổi; phiên cũ `revoked_at` có giá trị, phiên mới được tạo | BR-98.17, 98.38, 98.34 | Đ2b |
| AC-381 | Như AC-380; email của body là `khac@example.com` | Xác nhận không `code`; với mã đúng của `khac@example.com` | 400 `VALIDATION_FAILED` ở `code`; 200 với hồ sơ của `khac@example.com` (không phải Thư) | BR-98.17 | Đ2b |

### Hồ sơ khách

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-382 | `toc-may` có hồ sơ "Thư", `thu@example.com`, `+84912345678` | Xác nhận với email ` Thu@Example.com `, tên "Minh Thư", `0987 654 321` | Dùng hồ sơ Thư: tên và số điện thoại giữ nguyên; số hồ sơ không tăng; `email_verified_at` có giá trị; lịch hẹn có `contact_name` "Minh Thư" và `contact_phone_e164` `+84987654321` | BR-98.26 đến 98.28, 98.30 | Đ2b |
| AC-383 | Lễ tân đã tạo hồ sơ "Hải", `+84903123456`, chưa có email | Xác nhận với `hai@example.com`, tên "Lê Văn Hải", số `0903 123 456`; rồi một giữ chỗ khác với cùng email | Lần đầu: hồ sơ Hải không đổi (vẫn không có email); hồ sơ mới có `email`, `email_verified_at`, `phone_e164` rỗng; lịch hẹn có `contact_phone_e164` `+84903123456`; số hồ sơ tăng 1. Lần sau: dùng hồ sơ mới theo email, số hồ sơ không tăng | BR-98.27, 98.29, 98.30 | Đ2b |
| AC-384 | Email và số điện thoại chưa có ở `toc-may` | Xác nhận với `moi@example.com`, "Lê An", `0988 111 222`, `marketingConsent` true | Hồ sơ mới: `name`, `phone_e164` `+84988111222`, `email`, `email_verified_at`, `data_consent_at`, `marketing_consent_at` đều có giá trị | BR-98.27, 98.31 | Đ2b |
| AC-385 | Hồ sơ Hải có email `hai@x.vn`, số `+84903123456`; hồ sơ Thư chưa có số | Xác nhận với `an@example.com`, số `0903 123 456`; rồi email Thư với số `0903 123 456`; rồi email Thư với số tự do | Hồ sơ mới của `an@` (không chọn Hải theo số) có `phone_e164` rỗng, lịch hẹn có `contact_phone_e164` `+84903123456`, Hải không đổi, không lỗi 500; Thư vẫn chưa có số; Thư được điền số tự do | BR-98.28, 98.29, 98.30 | Đ2b |
| AC-386 | Hồ sơ có `data_consent_at` và `marketing_consent_at` | Xác nhận với `marketingConsent` false; hồ sơ khác chưa đồng ý, `marketingConsent` true | Hai mốc của hồ sơ đầu không đổi; hồ sơ sau có `marketing_consent_at` | BR-98.31 | Đ2b |
| AC-387 | Hai trình duyệt, hai giữ chỗ, cùng email mới và cùng mã mới nhất; rồi hai giữ chỗ với hai email mới và cùng một số điện thoại mới | Hai xác nhận song song; rồi hai xác nhận song song | Một 200 và một 410 `OTP_EXPIRED`, đúng một hồ sơ cho email đó, lịch hẹn của bên thắng có `customer_id` của hồ sơ, giữ chỗ của bên thua vẫn `held`, không 500; rồi cả hai 200, hai hồ sơ mới trong đó đúng một hồ sơ có số và hồ sơ kia để rỗng, cả hai lịch hẹn có `contact_phone_e164` | BR-98.32, 98.29, 98.21 | Đ2b |
| AC-388 | `thu@example.com` đã có hồ sơ ở `toc-may` | Xác nhận cùng email ở `la-sen` | Hồ sơ mới ở `la-sen`; hồ sơ ở `toc-may` không đổi; hai cơ sở không thấy dòng của nhau | BR-98.26 | Đ2b |

### Phiên khách

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-389 | Xác nhận thành công | Đọc `Set-Cookie` và `customer_sessions` | Có `__Host-sapio_customer`, `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, `Max-Age=2592000`, không có `Domain`; cookie giữ chỗ `Max-Age=0`; `token_hash` là SHA-256 của token, DB không có token; `expires_at` là +30 ngày | BR-98.33, 98.34 | Đ2b |
| AC-390 | Có phiên của Thư | `GET /v1/sites/toc-may/me`; rồi không cookie, token lạ, phiên đã thu hồi, đồng hồ giả +30 ngày | 200 `{ name, phone, email, marketingConsent, dataConsentAt }`; rồi 401 `UNAUTHENTICATED` cho cả bốn | BR-98.36, 98.34 | Đ2a |
| AC-391 | Token phiên của `toc-may` | `GET /v1/sites/la-sen/me`; xác nhận ở `la-sen` không `code` | 401 `UNAUTHENTICATED`; 400 ở `code` (coi như không có phiên) | BR-98.35 | Đ2a, Đ2b |
| AC-392 | Phiên của Thư; gói `toc-may` hết hạn theo `Clock` giả | `GET /me`; xác nhận; tìm giờ | 200; 402 `SUBSCRIPTION_EXPIRED`; 402 | BR-98.37, 98.25 | Đ2a, Đ2b |

### Giao diện

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-393 | `toc-may` đang dùng thử | Mở `toc-may.localhost:3000/` và `/book` không đăng nhập; chủ cơ sở đã đăng nhập mở `/app/toc-may/preview` | Hai trang đầu: trang "chưa nhận đặt lịch online", `noindex`, không có danh mục; trang xem thử: đủ MH-11, `noindex`, nút "Tiếp tục" ở bước Thợ và giờ khóa, không gọi #2 | BR-98.39, 98.2 | Đ3a |
| AC-394 | `toc-may` đổi slug thành `toc-may-q3` cách đây 30 ngày; slug `khong-co` | Mở `toc-may.localhost:3000/book?step=datetime` | 308 tới `toc-may-q3.localhost:3000/book?step=datetime`; slug lạ: trang "Không tìm thấy cơ sở" | BR-98.9 | Đ3a |
| AC-395 | `toc-may`, Playwright, Mailpit | Mở `/`, chọn Cắt ngắn, "Bất kỳ ai", giờ đầu; nhập thông tin; gửi mã; đọc mã qua API Mailpit; xác nhận | Đến "Đã đặt lịch" ghi trạng thái "Đã xác nhận" (trạng thái `confirmed` của #9); Mailpit có hai thư: mã, và đã đặt lịch kèm tệp `.ics` | BR-98.17, 98.22 | Đ4 |
| AC-396 | `la-sen`, Playwright | Đặt nhóm hai người kèm tên người đi cùng; nhập sai mã một lần rồi đúng; một ca khác để đồng hồ giữ chỗ chạy hết lúc ở bước Xác nhận, bấm "Giữ lại giờ này" | "Mã chưa đúng. Còn 4 lần thử." rồi đặt được, thư đã đặt lịch ghi tên người đi cùng; ca hết giờ: thông báo giữ chỗ hết hạn, giữ lại được và xác nhận được với cùng mã | BR-98.19, 98.21, 98.20 | Đ4 |
| AC-397 | Khách Thư đã đặt một lần ở `toc-may` | Đặt lần hai ở cùng trình duyệt | Bước Thông tin điền sẵn, không có ô mã, xác nhận được; trình duyệt khác cùng email phải nhập mã | BR-98.17, 98.36 | Đ4 |
| AC-398 | `toc-may`, các màn MH-11 và bốn bước MH-12 | axe ở 390×844 và 1440×900 | Không lỗi mức nghiêm trọng hay nghiêm trọng vừa; mỗi bước có đúng một `h1`; lỗi hiện bằng `role="alert"` | BR-98.18 | Đ4 |
| AC-399 | `toc-may` trên điện thoại 390×844 | Bước Thợ và giờ | Chọn thợ qua một dòng "Bất kỳ ai · Đổi" mở bảng trượt từ dưới lên, người "Hết giờ ngày này" làm mờ; giờ chia ba buổi kèm số giờ | BR-98.5, 98.7 | Đ3b |

## Liên quan

- [Tìm giờ và giữ chỗ](./booking.md)
- [API Đặt lịch](../api/booking.md)
- [Trang đặt lịch (MH-11, MH-12)](../screens/booking.md)
- [Mô hình dữ liệu, mục 6 và 7](../architecture/erd.md#6-khách-hàng)
- [D-17](../decisions/d17-customer-identity-by-email.md), [T-24](../decisions/t24-customer-otp-and-session.md), [T-23](../decisions/t23-customer-site-api.md), [T-16](../decisions/t16-tenant-subdomains.md), [D-13](../decisions/d13-customer-otp-by-email.md)
