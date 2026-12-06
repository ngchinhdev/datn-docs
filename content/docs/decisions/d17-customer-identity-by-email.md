---
title: D-17. Khách hàng nhận diện theo email, số điện thoại chỉ để ghép hồ sơ cũ
---

Chốt ngày 06/12/2026 khi viết đặc tả [Xác nhận lịch](../features/booking-confirm.md).

- **Quyết định:** hồ sơ khách ở một cơ sở nhận diện theo **email**. Lúc xác nhận lịch, hệ thống tìm hồ sơ theo thứ tự:
  1. hồ sơ có email đó;
  2. hồ sơ chưa có email với số điện thoại (đã chuẩn hóa, BR-61) đó: gắn email vào hồ sơ này;
  3. không có thì tạo hồ sơ mới.

  Hồ sơ có sẵn chỉ được điền chỗ còn trống, không ghi đè. Số điện thoại đã thuộc một hồ sơ khác thì hồ sơ mới không lưu số đó. Lịch hẹn luôn lưu bản chụp `contact_name`, `contact_phone_e164` (BR-98.26 đến BR-98.32).
- **Vì sao email:** mã 6 số đã chứng minh khách đọc được email đó (D-13, BR-16); số điện thoại không được xác thực ở đâu cả. Danh tính phải là thứ đã được chứng minh.
- **Vì sao vẫn ghép theo số điện thoại ở bước 2:** lễ tân tạo hồ sơ cho khách tại quầy chỉ với tên và số điện thoại (BR-30). Khi khách đó đặt online lần đầu, hồ sơ cũ được nối với email thay vì thành hai hồ sơ cùng một người, nên lịch sử và ghi chú không bị tách.
- **Đánh đổi:**
  - Ở bước 2, người nhập đúng số điện thoại của một hồ sơ chưa có email, kèm email của mình, được gắn vào hồ sơ đó và thấy tên cùng lịch hẹn của nó khi có phiên (BR-17, BR-98.36). Số điện thoại không được xác thực, nên điều duy nhất giới hạn thiệt hại là hồ sơ chưa có email chỉ chứa tên, số điện thoại và lịch hẹn ở một cơ sở.
  - Một người dùng hai email là hai hồ sơ. Gộp hồ sơ làm sau (MH-33).
  - Bước 2 không chạy khi hồ sơ đã có email khác: hai người cùng số điện thoại không bao giờ chiếm hồ sơ của nhau.
- **Hệ quả:** `customers.email` lưu chữ thường, duy nhất theo `(tenant_id, email)`; `phone_e164` vẫn duy nhất theo cơ sở nhưng có thể rỗng. BR-60 giữ nguyên: cùng email ở hai cơ sở là hai hồ sơ độc lập. Tìm khách ở khu nội bộ (MH-32) vẫn tìm được theo số điện thoại.
