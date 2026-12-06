---
title: D-17. Khách hàng nhận diện theo email, không ghép hồ sơ theo số điện thoại
---

Chốt ngày 06/12/2026 khi viết đặc tả [Xác nhận lịch](../features/booking-confirm.md).

- **Quyết định:** hồ sơ khách ở một cơ sở nhận diện theo **email**. Lúc xác nhận lịch, hệ thống tìm hồ sơ có email đó; không có thì tạo hồ sơ mới. Không bao giờ chọn hồ sơ theo số điện thoại.
  - Hồ sơ có sẵn chỉ được điền chỗ còn trống, không ghi đè.
  - Số điện thoại đã thuộc một hồ sơ khác thì hồ sơ được chọn không lưu số đó.
  - Lịch hẹn luôn lưu bản chụp `contact_name`, `contact_phone_e164` (BR-98.26 đến BR-98.32).
- **Vì sao email:** mã 6 số đã chứng minh khách đọc được email đó (D-13, BR-16); số điện thoại không được xác thực ở đâu cả. Danh tính phải là thứ đã được chứng minh.
- **Vì sao không ghép theo số điện thoại:** lễ tân tạo hồ sơ cho khách tại quầy chỉ với tên và số điện thoại (BR-30). Nếu khi đặt online hệ thống gắn email vào hồ sơ có cùng số, thì người biết số của một khách quầy chỉ cần nhập số đó kèm email của mình để chiếm hồ sơ, đọc tên của khách và về sau cả lịch sử lịch hẹn ở MH-17 (BR-17). Lộ dữ liệu của người khác nặng hơn việc một người có hai hồ sơ.
- **Đánh đổi:**
  - Khách đã có hồ sơ ở quầy, đặt online lần đầu bằng email, thành hai hồ sơ: hồ sơ quầy (có số, chưa có email) và hồ sơ online (có email, số để rỗng vì đã thuộc hồ sơ quầy). Lễ tân gộp hai hồ sơ ở MH-33.
  - Một người dùng hai email là hai hồ sơ.
- **Hệ quả:** `customers.email` lưu chữ thường, duy nhất theo `(tenant_id, email)`; `phone_e164` vẫn duy nhất theo cơ sở nhưng có thể rỗng. BR-60 giữ nguyên: cùng email ở hai cơ sở là hai hồ sơ độc lập. Tìm khách ở khu nội bộ (MH-32) vẫn tìm được theo số điện thoại.
