---
title: T-25. Sổ cái ghi cùng transaction với nghiệp vụ
---

Chốt ngày 27/12/2026 khi viết đặc tả [Sổ cái](../features/ledger.md) và [Ví](../features/wallet.md). Cụ thể hóa phần `ledger` của [T-04](./t04-backend-nestjs.md) và cách dùng outbox ở [T-09](./t09-queue-outbox-realtime.md).

## Hai cách

| | A. Handler outbox ghi bút toán | B. Ghi cùng transaction (chọn) |
|---|---|---|
| Cách làm | `payment.succeeded`, `refund.done`, `invoice.paid` ghi vào outbox; worker đọc rồi ghi `ledger_*` | Mọi đường đổi tiền gọi một hàm ghi sổ chung (`LedgerService.post`) trong `tx` của nghiệp vụ |
| Số dư ví lúc thu tiền | Trễ tới khi worker chạy: hai hóa đơn đọc cùng một số dư đều thấy đủ tiền | Đúng ngay trong transaction: dòng tài khoản ví bị khóa, hóa đơn sau thấy số dư đã trừ |
| Bất biến "tổng bằng 0, số dư không âm" | Chỉ đúng sau khi hàng đợi cạn; có khoảng thời gian `payments` và sổ lệch nhau | Đúng ở mọi lần commit; `payments`, `refunds` và sổ không bao giờ lệch |
| Lỗi ghi sổ | Thử lại sau, nghiệp vụ đã commit | Nghiệp vụ lùi theo (như nhật ký, BR-63.8) |
| Sự kiện đến lặp hay sai thứ tự | Handler phải tự chống | Không có sự kiện để chống; khóa idempotency theo nghiệp vụ là lớp thứ hai |
| Chi phí | Không thêm câu lệnh vào transaction đường tiền | Thêm vài câu `INSERT` mỗi đường |

## Quyết định

- **Cách B.** Trả bằng ví phải biết số dư đúng ngay lúc thu (BR-105.9), nên sổ không thể đứng sau một hàng đợi.
- Hàm ghi sổ nhận danh sách bút toán đã dựng bằng hàm thuần ở lớp domain (tổng bằng 0 kiểm ở đó và ở DB), khóa idempotency suy từ loại nghiệp vụ và id nguồn (BR-104.11).
- Handler `payment.succeeded`, `refund.done` và `invoice.paid` không ghi sổ. Sự kiện outbox giữ cho hoa hồng, thư và realtime.

## Hệ quả

- BR-102.42 và BR-103.31 nói sổ ghi cùng transaction; các AC "không có dòng `ledger_*`" của đặt cọc, lịch lễ tân, khách tự hủy và hóa đơn kiểm bút toán theo [BR-104](../features/ledger.md#quy-tắc).
- Mọi đường mới làm đổi cọc, tiền thu, hoàn hay ví phải gọi hàm ghi sổ; test quét mã (AC-833) đỏ nếu thiếu.
