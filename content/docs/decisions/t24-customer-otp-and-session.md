---
title: T-24. Mã xác nhận và phiên của khách gộp một luồng
---

Chốt ngày 06/12/2026 khi viết đặc tả [Xác nhận lịch](../features/booking-confirm.md). Cụ thể hóa phần "Khách hàng" của [T-08](./t08-staff-session-cookie.md).

## Mã xác nhận

- **Quyết định:**
  - Mã 6 chữ số sinh bằng `crypto`, gửi tới email qua `OtpChannel` ([D-13](./d13-customer-otp-by-email.md)) và hàng đợi mail ([T-09](./t09-queue-outbox-realtime.md), [T-11](./t11-email-and-ai.md)).
  - DB chỉ lưu HMAC-SHA-256 với khóa của máy chủ trên `tenant_id`, email và mã (`otp_requests.code_hash`).
  - Mã hết hạn sau `otp_ttl_minutes` (10); sai `otp_max_attempts` (5) lần thì bị hủy; gửi lại sau 60 giây; tối đa 5 mã mỗi giờ cho một email ở một cơ sở; thêm giới hạn theo IP (BR-98.11 đến BR-98.15).
- **Vì sao HMAC chứ không SHA-256:** 6 chữ số chỉ có một triệu giá trị, nên bản băm không muối dò ngược được ngay. Cùng cách với mã đăng ký (BR-74.1); khóa nằm ở máy chủ, không nằm trong DB.
- **Mã gắn với (cơ sở, email), không gắn với giữ chỗ:** `appointment_id` chỉ ghi giữ chỗ lúc xin mã. Giữ chỗ hết hạn lúc khách đang nhập mã thì "Giữ lại giờ này" tạo giữ chỗ mới và mã cũ còn dùng được, khách không phải chờ 60 giây để xin lại. Mã chỉ dùng cho luồng đã xin nó: `appointment_id` có giá trị là mã đặt lịch, rỗng là mã đăng nhập, và mỗi luồng coi mã của luồng kia là mã sai ([BR-98.21](../features/booking-confirm.md#xác-nhận-lịch-br-9817-đến-br-9825), [BR-101.4](../features/customer-changes.md#đăng-nhập-khách-br-1011-đến-br-1018)).
- **Không cộng thêm thời gian giữ chỗ** khi gửi mã, như BR-29.
- **Không lộ email nào đã có hồ sơ:** #8 trả cùng thân và cùng status cho mọi email.

## Phiên khách

- **Quyết định:**
  - Xác nhận xong thì tạo `customer_sessions` và đặt cookie `__Host-sapio_customer`: `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, không có `Domain`, `Max-Age` 30 ngày.
  - Token 32 byte ngẫu nhiên; DB chỉ lưu SHA-256. Hạn là lúc tạo cộng 30 ngày, không gia hạn khi dùng.
  - Tạo phiên mới thì thu hồi phiên đang có trong cookie. Cookie giữ chỗ bị xóa cùng lúc.
- **Vì sao gộp với mã xác nhận:** mã đã chứng minh email, nên không cần bước đăng nhập riêng. Khách quay lại đặt bằng đúng email của phiên thì không cần mã (BR-98.17), và thông tin được điền sẵn (#10).
- **Gắn một cơ sở (BR-17):** cookie không có `Domain` nên chỉ thuộc tên miền con của cơ sở ([T-16](./t16-tenant-subdomains.md)); máy chủ cũng kiểm `tenant_id` của phiên bằng cơ sở của `slug`, nên token của cơ sở này gửi tới cơ sở khác là không có phiên.
- **Vì sao hạn cố định:** thu hồi được bằng `revoked_at`; khách không đăng nhập lại thường xuyên nên phiên không tự kéo dài, và một phiên bị lộ có hạn chót biết trước.
- **Hệ quả:** đăng nhập khách không kèm đặt lịch (MH-16), Lịch của tôi và đăng xuất dùng lại cùng bảng và cùng cookie.
