---
title: "T-23. API của trang khách: `/v1/sites/{slug}`, giữ chỗ gắn với trình duyệt bằng cookie"
---

Chốt ngày 06/12/2026 khi viết đặc tả [Tìm giờ và giữ chỗ](../features/booking.md).

## Route riêng cho trang khách

- **Quyết định:** API mà trang khách gọi khi chưa có phiên khách nằm dưới `/v1/sites/{slug}/...`. Một guard riêng, `SiteGuard`, đổi slug sang cơ sở rồi đặt `app.tenant_id` cho RLS. Guard không đòi phiên.
- **Vì sao không dùng `/v1/tenants/{slug}`:** guard của nhóm đó (`TenantGuard`) đòi phiên nhân sự và membership ở mọi bước. Nếu thêm ngoại lệ "route này không cần phiên" thì một decorator quên gắn là mở dữ liệu nội bộ ra ngoài. Hai tiền tố khác nhau làm ranh giới nằm ở đường dẫn: route `/v1/sites/...` chỉ trả dữ liệu công khai (BR-15, BR-62).
- **Thứ tự của `SiteGuard`:**
  1. `slug` là slug hiện tại của một cơ sở: không thì 404 `NOT_FOUND`.
  2. Cơ sở không bị khóa (BR-75): không thì 403 `TENANT_LOCKED`, không kèm lý do.
  3. Gói còn hạn (BR-82), chỉ với route có `@SiteBooking()`, tức tìm giờ, danh sách người làm, tạo giữ chỗ, gửi mã và xác nhận: không thì 402 `SUBSCRIPTION_EXPIRED`. Route xem và trả giữ chỗ, danh mục và đọc hồ sơ vẫn dùng được, để khách trả lại giờ đang giữ và xem lịch của mình.
  4. Không đang dùng thử (BR-81), chỉ với route `@SiteBooking()` có phương thức `POST` (tạo giữ chỗ, gửi mã, xác nhận): không thì 403 `BOOKING_NOT_OPEN`. Tìm giờ và danh mục vẫn trả dữ liệu, để chủ cơ sở xem thử trang khách.
- **Hệ quả:** slug cũ (đã đổi) trả 404 ở API, kèm `currentSlug` khi còn trong 90 ngày (BR-65, BR-98.9). Web đọc `currentSlug` để chuyển hướng sang slug mới.

## Giữ chỗ gắn với trình duyệt

- **Quyết định:** tạo giữ chỗ thì máy chủ sinh token 32 byte ngẫu nhiên, đặt vào cookie `__Host-sapio_hold` (`HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, không có `Domain`, `Max-Age` bằng thời gian giữ chỗ), và chỉ lưu SHA-256 của token ở `appointments.hold_token_hash`. Xem, trả, gửi mã và xác nhận giữ chỗ đều tìm lịch hẹn theo cookie này; xác nhận xong thì cookie bị xóa ([T-24](./t24-customer-otp-and-session.md)).
- **Vì sao:** khách chưa có tài khoản lúc chọn giờ. Một id lịch hẹn trong URL thì ai có id cũng hủy được giờ của người khác; token trong cookie `HttpOnly` thì script trên trang không đọc được, và cookie không có `Domain` chỉ thuộc tên miền của đúng cơ sở đó, như cookie phiên khách ([T-16](./t16-tenant-subdomains.md)).
- **Mỗi trình duyệt một giữ chỗ:** tạo giữ chỗ mới khi cookie còn trỏ tới một giữ chỗ còn hạn thì giữ chỗ cũ được trả lại trong cùng transaction (BR-97.11). Khách đổi ý chọn giờ khác không giữ hai giờ cùng lúc, giống cách trợ lý đặt lịch giữ tối đa một chỗ mỗi khung chat (BR-92).
- **Hệ quả:** hai tab của cùng trình duyệt dùng chung một giữ chỗ; giữ giờ ở tab sau thì tab trước mất giờ của nó. Chấp nhận, vì một người đặt một lịch mỗi lần.

## Chống giữ hết giờ

- **Quyết định:** mỗi IP tạo tối đa 20 giữ chỗ trong 10 phút ở mỗi cơ sở, đếm bằng Redis; vượt thì 429 `RATE_LIMITED` kèm `Retry-After`.
- **Vì sao:** cookie chỉ ngăn một trình duyệt giữ nhiều giờ. Kẻ phá có thể xóa cookie rồi giữ tiếp. Giới hạn theo IP chặn việc một máy giữ kín cả ngày của một tiệm; 20 lần trong 10 phút vẫn dư cho một khách đổi ý nhiều lần.
- **Hệ quả:** nhiều khách sau cùng một NAT (quán cà phê, mạng công ty) dùng chung hạn mức. Với một tiệm làm đẹp, 20 lần giữ chỗ trong 10 phút từ cùng một mạng là hiếm.
