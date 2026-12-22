---
title: Tìm giờ và giữ chỗ
description: Trang khách tìm giờ trống của một chi nhánh trong một ngày cho một đến bốn mục, rồi giữ chỗ 10 phút; chống trùng bằng exclusion constraint, gợi ý giờ gần nhất khi trùng, dọn giữ chỗ hết hạn.
---

## Phạm vi

| Có trong tính năng này | Ở tính năng khác |
|---|---|
| API trang khách dưới `/v1/sites/{slug}` ([T-23](../decisions/t23-customer-site-api.md)) | Giao diện luồng đặt lịch (MH-12 đến MH-14): [Trang đặt lịch](../screens/booking.md) |
| Dựng đầu vào cho lõi giờ trống từ DB: giờ mở cửa, ngày đặc biệt, ca, nghỉ phép (đơn chờ duyệt và đã duyệt, [Nghỉ phép](./leave.md)), tạm ngưng, lịch bận, kỹ năng, cấp | Thuật toán: [Thuật toán tính giờ trống](../architecture/availability-algorithm.md) |
| Tìm giờ cho một mục, chuỗi dịch vụ, nhóm cùng giờ, gợi ý giờ lệch nhau (BR-18, BR-19) | Bước chọn thợ (BR-14), giờ sớm nhất của từng người (BR-15): [Danh mục công khai](./booking-confirm.md#danh-mục-công-khai-br-981-đến-br-989) |
| Giữ chỗ 10 phút, chốt giá lúc giữ (BR-07, BR-56), trả giữ chỗ, job dọn | Xác nhận bằng mã email, bảng `customers` (BR-16, BR-17): [Xác nhận lịch](./booking-confirm.md) |
| Chống trùng khi đặt đồng thời, gợi ý 3 giờ gần nhất (BR-01, BT2, E2) | Lễ tân tạo lịch tại quầy (BR-30): lịch lễ tân |
| Chốt cọc lên lịch lúc giữ chỗ cùng giá (BR-102.3) | Trạng thái `awaiting_deposit`, trả cọc, giữ chỗ không gia hạn (BR-29): [Đặt cọc và hoàn cọc](./deposit.md) |

## Để sau

| Việc | Vì sao để sau | Làm cùng |
|---|---|---|
| Màn sửa bước lưới của chi nhánh (BR-58) | Chưa có màn Chính sách; chi nhánh dùng mặc định 15 phút | Chính sách đặt lịch |
| Màn sửa chính sách đặt lịch (BR-06, BR-07) | Như trên; cơ sở dùng giá trị mặc định | Chính sách đặt lịch |

## Khái niệm

| Tên | Trong code | Nghĩa |
|---|---|---|
| Trang khách | `site` | Trang của một cơ sở trên tên miền con ([T-16](../decisions/t16-tenant-subdomains.md)); API của nó không cần đăng nhập ([T-23](../decisions/t23-customer-site-api.md)) |
| Mục | `item` | Một dịch vụ (một biến thể) cho một người, kèm người khách chọn hoặc "Bất kỳ ai" |
| Chế độ | `mode` | `chain`: các mục làm lần lượt cho một người (BR-18). `group`: các mục cho nhiều người cùng giờ (BR-19). `staggered`: nhóm theo một gợi ý giờ lệch nhau, mỗi mục một giờ |
| Giữ chỗ | `hold` | Lịch hẹn trạng thái `held` cùng các đặt chỗ tài nguyên trạng thái `hold`, hết hạn sau `hold_minutes` (BR-07) |
| Token giữ chỗ | `holdToken` | 32 byte ngẫu nhiên trong cookie `__Host-sapio_hold`; DB chỉ lưu SHA-256 |
| Chính sách đặt lịch | `booking_policies` | Đặt trước ít nhất `min_lead_minutes`, xa nhất `max_days_ahead` ngày (BR-06), giữ chỗ `hold_minutes` (BR-07) |

## Quy tắc

### Cơ sở và yêu cầu (BR-97.1 đến BR-97.3)

| Mã | Quy tắc |
|---|---|
| BR-97.1 | API trang khách nằm dưới `/v1/sites/{slug}` và không cần đăng nhập. `slug` phải là slug hiện tại của một cơ sở, không thì 404 `NOT_FOUND` (kèm `currentSlug` khi là slug cũ còn trong 90 ngày, BR-98.9); cơ sở bị khóa (BR-75): 403 `TENANT_LOCKED`, không kèm lý do. Gói hết hạn (BR-82): tìm giờ và tạo giữ chỗ trả 402 `SUBSCRIPTION_EXPIRED`; xem và trả giữ chỗ vẫn dùng được. Cơ sở đang dùng thử (BR-81): tìm giờ vẫn trả giờ trống, tạo giữ chỗ trả 403 `BOOKING_NOT_OPEN`; xem và trả giữ chỗ vẫn dùng được. Kiểm `Origin` như mọi request ghi ([Quy ước API](../api/index.md#xác-thực)) |
| BR-97.2 | Chi nhánh phải thuộc cơ sở và đang dùng. Biến thể phải chưa xóa, thuộc dịch vụ đang dùng và nhận đặt online. Người khách chọn (`staffId`) phải đang nhận khách ở chi nhánh đó (BR-95.10), nhận đặt online (BR-95.22) và có kỹ năng làm dịch vụ (BR-03). Sai một trong các điều đó: 404 `NOT_FOUND`, như id không có |
| BR-97.3 | Một yêu cầu có 1 đến 4 mục (BR-18, BR-19); ngoài khoảng đó: 400 `VALIDATION_FAILED`. Ngày là ngày địa phương `YYYY-MM-DD` của chi nhánh. Ngày trước hôm nay hoặc sau hôm nay cộng `max_days_ahead` (BR-06) không có giờ nào: tìm giờ trả danh sách rỗng mà không tính |

### Dựng đầu vào cho lõi (BR-97.4 đến BR-97.6)

| Mã | Quy tắc |
|---|---|
| BR-97.4 | Giờ mở cửa của ngày là các khung của ngày đặc biệt nếu ngày đó có dòng `special_days`, không thì các khung thường lệ của thứ đó (BR-02, BR-93.13). Không có khung nào là ngày đóng cửa: không có giờ. `day` là từ 00:00 đến 24:00 của ngày đó theo giờ chi nhánh; `step` là `slot_step_minutes` của chi nhánh; `now` là `Clock.now()`; `policy` đọc từ `booking_policies` |
| BR-97.5 | Tài nguyên là mọi tài nguyên đang dùng của chi nhánh, theo thứ tự `sort` (BR-93.23); với nhân viên chỉ lấy người đang nhận khách (BR-95.10). Nhân viên: ngày đã xếp ca thì `avail` là các khung ca của người đó trong ngày, người không có khung là nghỉ; ngày chưa xếp ca thì `avail` là giờ mở cửa (BR-96.8); rồi trừ khoảng nghỉ của mọi đơn nghỉ `pending` hoặc `approved` của người đó chồng lên ngày (BR-99.13, BR-99.14), chỉ cho tìm giờ và giữ chỗ mới: giữ chỗ lập trước khi đơn được gửi vẫn xác nhận được và thành lịch bị ảnh hưởng (BR-98.22, BR-99.18); cấp, nhận đặt online lấy từ hồ sơ, kỹ năng từ `staff_skills`. Tài nguyên khác: `avail` là giờ mở cửa trừ các khoảng tạm ngưng (BR-37, BR-93.24) |
| BR-97.6 | Lịch bận là mọi `resource_bookings` trạng thái `hold` hoặc `active` của các tài nguyên đó, chồng lên ngày đang tính. Giữ chỗ đã quá `expires_at` so với `Clock.now()` chính xác đến mili giây bị bỏ trước khi làm tròn phút (BR-07), nên kết quả không phụ thuộc job dọn đã chạy hay chưa: giữ chỗ hết hạn lúc 10:20:30 là giờ trống từ 10:20:30. Các khoảng còn lại lõi đếm theo phút nguyên, đầu khoảng làm tròn xuống và cuối khoảng làm tròn lên |

### Tìm giờ (BR-97.7, BR-97.8)

| Mã | Quy tắc |
|---|---|
| BR-97.7 | Chế độ `chain` (mặc định) trả mọi giờ mà chuỗi bắt đầu được (BR-18). Chế độ `group` trả mọi giờ mà cả nhóm cùng bắt đầu được (BR-19); không có giờ nào thì trả thêm danh sách gợi ý giờ lệch nhau, sắp theo giờ xong rồi theo giờ bắt đầu sớm nhất. Với một mục, hai chế độ cho cùng kết quả |
| BR-97.8 | Giờ trả về là `HH:mm` theo giờ chi nhánh: giờ bắt đầu, giờ xong và giờ của từng mục. Kết quả không có phương án gán và không có giá: lúc giữ chỗ hệ thống tính lại cả hai (BR-97.9, BR-97.14) |

### Giữ chỗ (BR-97.9 đến BR-97.17)

| Mã | Quy tắc |
|---|---|
| BR-97.9 | Tạo giữ chỗ là một transaction: (1) trả giữ chỗ cũ của cùng trình duyệt (BR-97.11); (2) dựng đầu vào như BR-97.4 đến BR-97.6 rồi kiểm lại giờ khách chọn bằng lõi; (3) trả các giữ chỗ đã quá hạn trên những tài nguyên sắp dùng; (4) ghi lịch hẹn, các mục và các đặt chỗ tài nguyên. Giờ khách chọn phải nằm trên lưới (BR-58) và, ở chế độ `staggered`, các giờ cách nhau không quá 60 phút (BR-19); không thì 400 `VALIDATION_FAILED`. Kiểm lại thấy giờ không còn đặt được: 409 `SLOT_UNAVAILABLE` |
| BR-97.10 | Lịch hẹn ghi `status = 'held'`, `channel = 'online'`, `mode` là chế độ của yêu cầu (để xác nhận biết có người đi cùng hay không, BR-98.19), chưa có khách, `starts_at` là giờ bắt đầu sớm nhất của các mục, `ends_at` là giờ xong muộn nhất (BR-51), `hold_expires_at = now + hold_minutes`. Mỗi mục ghi vị trí, biến thể, người được xếp, `staff_choice` (`chosen` khi khách chọn người, `any` khi "Bất kỳ ai"), giá và giờ khách thấy. `deposit_vnd` của lịch là tổng cọc các mục (số nhỏ hơn trong cọc của dịch vụ và giá chốt của mục), chốt cùng lúc với giá; rỗng khi tổng bằng 0 (BR-102.2, BR-102.3). Mỗi đoạn của mục ghi một `resource_bookings` trên từng tài nguyên đoạn đó chiếm, `kind` theo loại đoạn; mỗi dọn dẹp ghi một dòng `kind = 'cleanup'` (BR-52). Mọi dòng có `status = 'hold'` và `expires_at = hold_expires_at` |
| BR-97.11 | Mỗi trình duyệt có tối đa một giữ chỗ ([T-23](../decisions/t23-customer-site-api.md)). Cookie trỏ tới một giữ chỗ còn hạn thì bước (1) chuyển lịch hẹn đó sang `cancelled` (`cancelled_by = 'customer'`) và các đặt chỗ của nó sang `released`. Transaction thất bại thì giữ chỗ cũ còn nguyên |
| BR-97.12 | Exclusion constraint chặn bước (4) (BR-01, hai khách cùng giữ một giờ): transaction hủy cả, trả 409 `SLOT_TAKEN` |
| BR-97.13 | 409 `SLOT_UNAVAILABLE` và `SLOT_TAKEN` kèm `suggestions`: tối đa 3 giờ của cùng ngày, cùng chế độ, gần giờ khách chọn nhất, tính lại sau khi transaction kết thúc. Gần nhất theo khoảng cách tới giờ khách chọn, cách đều thì giờ sớm hơn trước. Chế độ `group` không còn giờ chung thì lấy từ gợi ý giờ lệch nhau, và `staggered` cũng vậy; khi đó khoảng cách tính theo giờ bắt đầu sớm nhất của gợi ý |
| BR-97.14 | Giá của mục chốt lúc giữ chỗ (BR-12): giá của chi nhánh, không có thì giá gốc của biến thể, cộng phụ thu theo cấp (BR-56). Khách chọn người thì lấy cấp của người đó. "Bất kỳ ai" thì lấy cấp thấp nhất trong số nhân viên của chi nhánh đang nhận khách, nhận đặt online và có kỹ năng làm dịch vụ, dù hệ thống xếp ai. Cấp không có phụ thu thì phụ thu bằng 0 |
| BR-97.15 | Tạo giữ chỗ thành công thì đặt cookie `__Host-sapio_hold` với token mới, `Max-Age` bằng `hold_minutes` phút. DB chỉ lưu SHA-256 của token ở `appointments.hold_token_hash` |
| BR-97.16 | Xem giữ chỗ hiện tại: cookie trỏ tới lịch hẹn `held` có `hold_expires_at > now` thì trả lịch hẹn đó; không có cookie, cookie lạ, đã hết hạn hoặc đã trả: 404 `HOLD_NOT_FOUND`. Trả giữ chỗ hiện tại: chuyển như BR-97.11 nếu còn hạn, xóa cookie, luôn trả 204 |
| BR-97.17 | Giữ chỗ hết hạn được trả lại theo hai đường, không đường nào xóa dòng: bước (3) của BR-97.9, và một job chạy mỗi phút chuyển mọi lịch hẹn `held` hay `awaiting_deposit` có `hold_expires_at ≤ now` sang `expired` cùng các đặt chỗ `hold` của chúng sang `released` (BR-07) |

### Giới hạn và lưới (BR-97.18, BR-97.19)

| Mã | Quy tắc |
|---|---|
| BR-97.18 | Theo IP, trong mỗi cơ sở: tạo giữ chỗ tối đa 20 lần mỗi 10 phút; tìm giờ 120 lần mỗi phút; xem và trả giữ chỗ 60 lần mỗi phút. Vượt: 429 `RATE_LIMITED` kèm `Retry-After` |
| BR-97.19 | Bước lưới của chi nhánh (`slot_step_minutes`, BR-58) chỉ là 15, 30 hoặc 60 phút; DB giữ bằng check constraint. Lưới nhỏ hơn làm phần gợi ý giờ lệch nhau tính quá lâu với nhóm bốn người ([E1](../architecture/availability-algorithm.md#68-đối-chứng)) |

## Luồng

```mermaid
sequenceDiagram
  actor K as Khách
  participant W as Web (tên miền của cơ sở)
  participant A as API
  participant DB as PostgreSQL
  K->>W: Chọn chi nhánh, dịch vụ, người, ngày
  W->>A: GET /v1/sites/{slug}/availability
  A->>DB: giờ mở cửa, ca, tạm ngưng, lịch bận, kỹ năng
  A-->>W: 200 (giờ trống, gợi ý giờ lệch nhau)
  K->>W: Chọn giờ
  W->>A: POST /v1/sites/{slug}/holds
  A->>DB: một transaction: trả giữ chỗ cũ, kiểm lại, trả giữ chỗ quá hạn, ghi
  alt Còn chỗ
    A-->>W: 201 + cookie __Host-sapio_hold
  else Đã có người giữ
    A-->>W: 409 SLOT_TAKEN + 3 giờ gần nhất
  end
```

```mermaid
stateDiagram-v2
  [*] --> held: tạo giữ chỗ
  held --> expired: quá hold_expires_at (job hoặc lần giữ chỗ sau)
  held --> cancelled: khách trả, hoặc giữ giờ khác
  held --> confirmed: xác nhận mã email (BR-98.22)
```

## Tiêu chí chấp nhận

Mỗi dòng là ít nhất một test. Tên test bắt đầu bằng mã quy tắc, như ở [Đăng ký cơ sở](./signup.md#tiêu-chí-chấp-nhận). Đồng hồ giả dùng `Clock`. Số thứ tự tiếp từ AC-300, đến AC-349. Dữ liệu mẫu là bối cảnh A và B của [thuật toán](../architecture/availability-algorithm.md#4-mười-ví-dụ-tính-tay), ghi vào DB:

- `toc-may`, chi nhánh Quận 3, Thứ Bảy 07/11/2026 đã xếp ca: Mai (Thợ chính) 08:00–17:00, Lan (Thợ) 12:00–20:00, Hùng (Thợ chính, không có kỹ năng Nhuộm) 08:00–20:00; Ghế 1, Ghế 2, Giường gội 1. Mở cửa 08:00–12:00 và 13:30–20:00, lưới 15′. Nhuộm ngắn giá 500.000 ₫, phụ thu Thợ chính 50.000 ₫. Cả ba người nhận đặt online.
- `la-sen`, Thứ Bảy 07/11/2026: Thảo, Ngân 08:00–18:00; Bồn 1, Bồn 2, Phòng xông 1, Phòng xông 2.
- Chính sách mặc định: đặt trước ít nhất 120 phút, xa nhất 30 ngày, giữ chỗ 10 phút. Đồng hồ giả: 20:00 ngày 06/11 giờ chi nhánh, trừ khi dòng ghi khác.

### Cơ sở và yêu cầu

| # | Cho | Khi | Thì | Quy tắc |
|---|---|---|---|---|
| AC-300 | Không có phiên, không có cookie | `GET /v1/sites/toc-may/availability` cho Cắt ngắn ngày 07/11 | 200 | BR-97.1 |
| AC-301 | Slug `khong-co`; slug cũ của `toc-may` sau khi đổi slug | Tìm giờ | 404 `NOT_FOUND` cho cả hai | BR-97.1 |
| AC-302 | `toc-may` bị khóa | Tìm giờ; tạo giữ chỗ | 403 `TENANT_LOCKED` cho cả hai, thân lỗi không có lý do khóa | BR-97.1 |
| AC-303 | Gói `toc-may` hết hạn theo `Clock` giả; trình duyệt đang giữ một chỗ tạo trước lúc hết hạn | Tìm giờ; tạo giữ chỗ; xem giữ chỗ; trả giữ chỗ | 402 `SUBSCRIPTION_EXPIRED`, 402; 200; 204 | BR-97.1 |
| AC-304 | Chi nhánh của `la-sen`; chi nhánh đã ngừng dùng; biến thể đã xóa; dịch vụ không nhận đặt online | Tìm giờ của `toc-may` với từng id | 404 `NOT_FOUND` | BR-97.2 |
| AC-305 | `staffId` là Hùng với Nhuộm ngắn; là người không nhận đặt online; là Thảo của `la-sen` | Tìm giờ | 404 `NOT_FOUND` | BR-97.2 |
| AC-306 | Không có mục; 5 mục | Tìm giờ; tạo giữ chỗ | 400 `VALIDATION_FAILED` | BR-97.3 |
| AC-307 | Ngày 05/11 (trước hôm nay); ngày 07/12 (hôm nay cộng 31 ngày) | Tìm giờ | 200, `slots` rỗng | BR-97.3 |

### Dựng đầu vào và tìm giờ

| # | Cho | Khi | Thì | Quy tắc |
|---|---|---|---|---|
| AC-308 | Dữ liệu của từng ví dụ VD1 đến VD10 ghi vào DB | Tìm giờ một mục qua API | Đúng danh sách giờ của ví dụ, và bằng `findSlots` gọi trực tiếp với đầu vào của ví dụ | BR-97.4 đến 97.7 |
| AC-309 | Dữ liệu của từng ví dụ VD11 đến VD15 ghi vào DB | Tìm giờ chế độ `chain` hoặc `group` | Đúng kết quả của ví dụ; VD15 có `slots` rỗng và 31 gợi ý trong `staggered`, gợi ý đầu 08:00 và 09:00 | BR-97.7 |
| AC-310 | Ngày 07/11 là ngày đặc biệt mở 10:00–14:00 | Tìm giờ Cắt ngắn | Giờ từ 10:00 đến 13:15, không theo giờ thường lệ | BR-97.4 |
| AC-311 | Ngày 07/11 là ngày đặc biệt không có khung | Tìm giờ | 200, `slots` rỗng | BR-97.4 |
| AC-312 | Ngày 08/11 chưa xếp ca, Chủ Nhật mở 09:00–18:00 | Tìm giờ Cắt ngắn, chọn Lan | 09:00…17:15: Lan làm theo giờ mở cửa | BR-97.5 |
| AC-313 | Ngày 07/11 đã xếp ca, Hùng không có khung nào | Tìm giờ Cắt ngắn, "Bất kỳ ai" | Giờ chỉ đến từ Mai và Lan; chọn Hùng thì `slots` rỗng | BR-97.5 |
| AC-314 | Ghế 1 tạm ngưng 08:00–12:00, Ghế 2 tạm ngưng 08:00–10:00 | Tìm giờ Cắt ngắn | Buổi sáng chỉ có 10:00…11:15 | BR-97.5 |
| AC-315 | Mai bỏ nhận khách; Ghế 2 ngừng dùng | Tìm giờ Cắt ngắn, "Bất kỳ ai" | Không giờ nào dùng Mai hay Ghế 2: kết quả bằng `findSlots` với danh sách tài nguyên không có hai tài nguyên đó | BR-97.5 |
| AC-316 | Như VD9: lịch thật, giữ chỗ H1 còn hạn, H2 quá hạn mà job chưa chạy, đồng hồ giả 10:20 ngày 07/11 | Tìm giờ Cắt ngắn | 14:15…19:15; lúc 10:26 thì 13:30…19:15 | BR-97.6 |
| AC-317 | Một đặt chỗ `released` 09:00–09:45 trên Mai và Ghế 1 | Tìm giờ Cắt ngắn, chọn Mai | 09:00 có trong kết quả | BR-97.6 |
| AC-318 | Một mục bất kỳ | Tìm giờ chế độ `chain` và chế độ `group` | Hai kết quả bằng nhau | BR-97.7 |
| AC-319 | VD2 | Tìm giờ | Mỗi giờ có `start`, `finish`, `items[].start`, `items[].end` dạng `HH:mm`; không có id tài nguyên, không có giá | BR-97.8 |

### Giữ chỗ

| # | Cho | Khi | Thì | Quy tắc |
|---|---|---|---|---|
| AC-320 | VD10: Nhuộm ngắn, "Bất kỳ ai" | Giữ 09:00 | 201; mục xếp Mai, `staff_choice = 'any'`, giá 500.000 ₫; `appointments` có `status = 'held'`, `channel = 'online'`, `customer_id` rỗng, `hold_expires_at` là 20:10 ngày 06/11 | BR-97.10, 97.14 |
| AC-321 | VD10: Nhuộm ngắn, chọn Mai | Giữ 09:00 | 201; giá 550.000 ₫, `staff_choice = 'chosen'` | BR-97.14 |
| AC-322 | Nhuộm ngắn (Chuẩn bị 15′ thợ; Làm 30′ thợ + ghế; Chờ 45′ ghế; Làm 15′ thợ + gội; Làm 15′ thợ + ghế; dọn ghế 10′) | Giữ 09:00 | `resource_bookings` có đúng các dòng của từng đoạn trên từng tài nguyên với `kind` theo đoạn, một dòng `cleanup` trên ghế, mọi dòng `hold` với `expires_at` bằng `hold_expires_at`; giờ khách thấy của mục là 09:00–10:45 | BR-97.10 |
| AC-323 | VD13: chuỗi Cắt ngắn rồi Gội sấy | Giữ 08:00 | Hai mục, vị trí 1 và 2, cùng Mai; `appointments.starts_at` 08:00, `ends_at` 09:15 | BR-97.10 |
| AC-324 | VD15: nhóm hai người Ngâm bùn | Giữ chế độ `staggered` với 08:00 và 09:00 | 201; mục 1 Thảo, mục 2 Ngân; `starts_at` 08:00, `ends_at` 10:30 | BR-97.9, 97.10 |
| AC-325 | Giờ 09:05 (lệch lưới); chế độ `staggered` với 08:00 và 09:15 | Giữ | 400 `VALIDATION_FAILED`, `field` lần lượt là `start` và `items.1.start` | BR-97.9 |
| AC-326 | Mai có lịch thật 09:00–09:45 | Giữ Cắt ngắn, chọn Mai, 09:00 | 409 `SLOT_UNAVAILABLE`, `suggestions` là 08:15, 09:45, 08:00 theo thứ tự đó; không có dòng nào được ghi | BR-97.9, 97.13 |
| AC-327 | Giữ chỗ H của khách khác trên Ghế 1 và Ghế 2 lúc 13:30, đã quá hạn, job chưa chạy | Giữ Cắt ngắn 13:30 | 201; H thành `expired`, các đặt chỗ của H thành `released`; các giữ chỗ quá hạn trên tài nguyên khác không đổi | BR-97.9, 97.17 |
| AC-328 | Hai transaction cùng giữ Cắt ngắn, chọn Mai, 09:00; transaction thứ hai kiểm lại trước khi transaction đầu commit | Transaction đầu commit, transaction sau ghi | Transaction sau nhận 409 `SLOT_TAKEN` kèm `suggestions` không có 09:00 | BR-97.12, 97.13 |
| AC-329 | E2: một ngày chỉ còn đúng một giờ trống cho Cắt ngắn | 100 request tạo giữ chỗ song song vào giờ đó, không cookie; test tắt giới hạn BR-97.18 | Đúng 1 request 201; 99 request 409 `SLOT_TAKEN` hoặc `SLOT_UNAVAILABLE`, mỗi lỗi có `suggestions`; DB có đúng 1 lịch hẹn `held` | BR-01, BR-97.12 |
| AC-330 | VD14 có Ghế 1 bận 09:00–09:45 | Giữ nhóm hai người Cắt ngắn lúc 09:00 | 409 `SLOT_UNAVAILABLE`; `suggestions` là 3 giờ gần 09:00 nhất trong kết quả tìm giờ chế độ `group` của cùng dữ liệu | BR-97.13 |
| AC-331 | VD15 | Giữ nhóm hai người Ngâm bùn, chế độ `group`, 08:00 | 409 `SLOT_UNAVAILABLE`; `suggestionMode = 'staggered'`, gợi ý đầu 08:00 và 09:00 | BR-97.13 |

### Cookie, xem, trả

| # | Cho | Khi | Thì | Quy tắc |
|---|---|---|---|---|
| AC-332 | | Tạo giữ chỗ | Header `Set-Cookie` có `__Host-sapio_hold`, `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, `Max-Age=600`, không có `Domain`; DB có SHA-256 của token, không có token | BR-97.15 |
| AC-333 | Trình duyệt đang giữ Cắt ngắn 09:00 với Mai | Giữ Cắt ngắn 09:00, chọn Mai, lần nữa | 201; lịch hẹn cũ `cancelled`, `cancelled_by = 'customer'`, đặt chỗ cũ `released`; lịch hẹn mới `held` | BR-97.11 |
| AC-334 | Trình duyệt đang giữ 09:00; 10:00 đã có người giữ | Giữ 10:00 | 409 `SLOT_TAKEN` hoặc `SLOT_UNAVAILABLE`; giữ chỗ 09:00 vẫn `held` | BR-97.11 |
| AC-335 | Đang giữ một chỗ | Xem giữ chỗ; đồng hồ giả qua `hold_expires_at`, xem lại | 200 với giờ, mục, tên công khai của người làm, giá, `expiresAt`; rồi 404 `HOLD_NOT_FOUND` | BR-97.16 |
| AC-336 | Không cookie; cookie lạ | Xem giữ chỗ | 404 `HOLD_NOT_FOUND` | BR-97.16 |
| AC-337 | Đang giữ một chỗ | Trả giữ chỗ, rồi trả lần nữa | 204 cả hai lần; lịch hẹn `cancelled`, đặt chỗ `released`; cookie bị xóa; tìm giờ lại có giờ đó | BR-97.16 |
| AC-338 | Request `POST` hoặc `DELETE` có `Sec-Fetch-Site: cross-site` | Tạo hoặc trả giữ chỗ | 403 `ORIGIN_NOT_ALLOWED` | BR-97.1 |

### Job, giới hạn, lưới

| # | Cho | Khi | Thì | Quy tắc |
|---|---|---|---|---|
| AC-339 | Hai giữ chỗ, một quá hạn, một còn hạn | Job chạy | Giữ chỗ quá hạn `expired`, đặt chỗ `released`; giữ chỗ còn hạn không đổi; không dòng nào bị xóa | BR-97.17 |
| AC-340 | Job chạy hai lần liên tiếp | | Lần hai không đổi dòng nào | BR-97.17 |
| AC-341 | Một IP đã tạo 20 giữ chỗ ở `toc-may` trong 10 phút | Tạo lần thứ 21 ở `toc-may`; tạo ở `la-sen` | 429 `RATE_LIMITED` kèm `Retry-After`; 201 | BR-97.18 |
| AC-342 | | Ghi `slot_step_minutes` 5, 15, 30, 60, 45 vào DB | 5 và 45 bị check constraint từ chối; 15, 30, 60 ghi được | BR-97.19 |
| AC-343 | Cơ sở mới đăng ký; cơ sở có sẵn trước migration | Đọc `booking_policies` | Mỗi cơ sở có đúng một dòng: 120, 30, 10 | BR-97.4 |

### Phút hết hạn

| # | Cho | Khi | Thì | Quy tắc |
|---|---|---|---|---|
| AC-344 | Lan giữ Cắt ngắn 13:30, giữ chỗ tạo lúc 10:10:30 nên hết hạn lúc 10:20:30 | Tìm giờ Cắt ngắn, chọn Lan, lúc 10:20:10; rồi lúc 10:20:45; rồi tạo giữ chỗ 13:30 lúc 10:20:45 | Kết quả đầu bắt đầu ở 14:15; kết quả sau bắt đầu ở 13:30; giữ chỗ mới được tạo, giữ chỗ cũ thành `expired` | BR-97.6 |

### Dùng thử

AC-345 làm ở bước Đ1 của kế hoạch Trang đặt lịch (#2); AC-346 ở Đ1 (#3, #4), Đ2a (gửi mã) và Đ2b (xác nhận), xem [Xác nhận lịch](./booking-confirm.md).

| # | Cho | Khi | Thì | Quy tắc |
|---|---|---|---|---|
| AC-345 | Gói `toc-may` đang dùng thử theo `Clock` giả (ngày thứ 7) | Tìm giờ Cắt ngắn ngày 07/11; tạo giữ chỗ | 200 có giờ trống; 403 `BOOKING_NOT_OPEN`; không dòng nào được ghi, không có `Set-Cookie` | BR-97.1 |
| AC-346 | Như AC-345 | Xem giữ chỗ; trả giữ chỗ; gửi mã; xác nhận; rồi đồng hồ giả tới đúng `trial_ends_at` và tạo giữ chỗ | 404 `HOLD_NOT_FOUND`; 204; 403 `BOOKING_NOT_OPEN`; 403 `BOOKING_NOT_OPEN`; rồi 402 `SUBSCRIPTION_EXPIRED` | BR-97.1, BR-98.25 |

## Liên quan

- [API Đặt lịch](../api/booking.md)
- [Danh mục công khai, xác nhận lịch và hồ sơ khách](./booking-confirm.md)
- [Thuật toán tính giờ trống](../architecture/availability-algorithm.md)
- [Mô hình dữ liệu, mục 7](../architecture/erd.md#7-đặt-lịch)
- [T-23](../decisions/t23-customer-site-api.md)
