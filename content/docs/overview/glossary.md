---
title: Thuật ngữ
description: Từ điển thuật ngữ nghiệp vụ và tên tương ứng trong code.
---

Dùng **đúng một tên** cho mỗi khái niệm, cả trong tài liệu lẫn trong code. Cột "Tên trong code" là quy ước đặt tên bảng, kiểu dữ liệu, module.

| Thuật ngữ | Tên trong code | Ý nghĩa |
|---|---|---|
| Khách thuê | `tenant` | Một cơ sở hoặc chuỗi cơ sở đăng ký dùng nền tảng |
| Thành viên | `membership` | Gắn một tài khoản với một khách thuê và một vai trò; có phạm vi vào (chi nhánh), cột lịch (tùy chọn) và trạng thái đã gỡ (BR-95) |
| Nhận khách trên lịch | `takesBookings` | Thành viên có tài nguyên nhân viên đang dùng, nên có cột trên lịch và được xếp vào lịch hẹn (BR-95.10) |
| Lời mời | `invitation` | Một email, một vai trò, một phạm vi, link dùng một lần hết hạn sau 7 ngày (BR-78, BR-95.30) |
| Đã gỡ | `disabledAt` | Thành viên không vào được cơ sở; dòng và dữ liệu giữ nguyên (BR-95.7) |
| Chi nhánh | `branch` | Một địa điểm của khách thuê |
| Nhật ký thao tác | `audit_logs`, `AuditLogEntry` | Danh sách chỉ thêm các thao tác nhạy cảm của một cơ sở, giữ 12 tháng, chỉ chủ cơ sở xem (BR-63). Nhật ký của quản trị nền tảng là `platform_audit_logs` (BR-75) |
| Mã thao tác | `action` | Mã ổn định của một dòng nhật ký, dạng `nhóm.sự_kiện` (`service.price_changed`); danh sách `AUDIT_ACTIONS` ở `packages/shared` (BR-63.1) |
| Đơn nghỉ | `leave_request` | Một lần xin nghỉ của nhân viên có cột lịch: cả ngày (1 đến 14 ngày liền) hoặc vài giờ; chờ duyệt, đã duyệt, từ chối, đã rút ([Nghỉ phép](../features/leave.md), BR-99) |
| Lịch bị ảnh hưởng | `affected appointment` | Lịch hẹn có mục của người nghỉ chạm khoảng nghỉ (BR-99.17) |
| Cách xử lý | `leave_handling` | Một cách cho một lịch bị ảnh hưởng: đổi người cùng giờ, dời giờ, hủy và báo khách; lưu thành kế hoạch trên đơn, lịch thật chưa đổi tới lúc duyệt (BR-34, BR-99.20) |
| Hỏi ý khách | `consent` | Đề nghị gửi khách khi đổi người cho khách chọn đích danh và khi dời giờ; email có link trả lời dùng một lần, hoặc ghi nhận qua điện thoại (BR-33, BR-99.25) |
| Khách hàng | `customer` | Người đặt lịch và trả tiền tại một khách thuê; nhận diện theo email; số điện thoại chuẩn hóa không dùng để chọn hồ sơ ([D-17](../decisions/d17-customer-identity-by-email.md)) |
| Phiên khách | `customerSession` | Một trình duyệt đã xác nhận email ở một khách thuê; cookie `__Host-sapio_customer`, 30 ngày ([T-24](../decisions/t24-customer-otp-and-session.md)) |
| Mã xác nhận | `otp` | 6 chữ số gửi tới email của khách để xác nhận lịch (BR-16, BR-98.11) |
| Bản chụp liên hệ | `contactName`, `contactPhoneE164` | Tên và số điện thoại khách khai lúc xác nhận, lưu trên lịch hẹn (BR-98.30) |
| Tài nguyên | `resource` | Thứ có hạn cần đặt chỗ: nhân viên, ghế, giường, phòng, bồn, máy |
| Hồ sơ nhân viên | `staffProfile` | Hai lớp: công khai (`displayName`, `avatar`, `title`, `specialty`, `bookableOnline`) cho trang khách; nội bộ (`fullName`, `employeeCode`, `phone`) chỉ trong quản trị (BR-15) |
| Loại tài nguyên | `resourceType` | Dịch vụ yêu cầu loại tài nguyên, hệ thống tự chọn tài nguyên cụ thể còn rảnh |
| Dịch vụ | `service` | Thứ khách đặt; có biến thể, giá, các đoạn chiếm dụng |
| Biến thể dịch vụ | `serviceVariant` | Cùng dịch vụ nhưng khác thời lượng, giá (tóc ngắn/dài, liệu trình 60/90 phút); khách tự chọn khi đặt (BR-13) |
| Nhóm dịch vụ | `serviceGroup` | Tiêu đề gom dịch vụ ở trang khách và danh sách (Cắt, Nhuộm và uốn); dịch vụ không nhóm hiện cuối dưới tên "Khác" (BR-94.7) |
| Tên trên lịch | `shortName` | Nhãn ngắn của biến thể trên lịch lễ tân, tối đa 20 ký tự (BR-94.18) |
| Giá gốc, giá riêng chi nhánh | `priceVnd`, `branchPrices` | Giá của biến thể; chi nhánh có thể đặt giá riêng, không đặt thì dùng giá gốc (BR-02, BR-94.29) |
| Đoạn chiếm dụng | `serviceSegment` | Một khoảng thời gian trong dịch vụ mà một loại tài nguyên bị chiếm, ví dụ thợ bận 0–20', rảnh 20–50', bận 50–70' |
| Đoạn chờ | `segment.kind = 'wait'` | Đoạn mà nhân viên được rảnh nhưng ghế, giường, phòng vẫn bị chiếm (processing time) |
| Đoạn chuẩn bị | `segment.kind = 'prep'` | Đoạn đầu dịch vụ, trước giờ hẹn, khách không thấy; ví dụ thợ pha thuốc (BR-51) |
| Đoạn làm | `segment.kind = 'work'` | Đoạn mà mọi tài nguyên đã chọn cùng bận |
| Dọn dẹp sau khi dùng | `cleanupMinutes` (theo loại tài nguyên của biến thể) | Số phút một tài nguyên còn bận sau đoạn cuối dùng nó (BR-52) |
| Gốc | `origin` | Đầu đoạn đầu tiên của một mục; mọi đoạn tính phút từ gốc. Giờ khách thấy = gốc + thời lượng chuẩn bị |
| Mẫu chiếm dụng | `occupation` | Các khoảng (tính từ gốc) mà một loại tài nguyên bị chiếm trong một biến thể, đã gồm dọn dẹp |
| Ca làm, khung ca | `shift` | Một khoảng giờ làm của một nhân viên trong một ngày; tối đa 3 khung mỗi người mỗi ngày (BR-96.6) |
| Ngày chưa xếp ca | `rota = false` | Ngày chi nhánh không có dòng `rota_days`; mọi nhân viên làm theo giờ mở cửa (BR-96.8) |
| Cấp nhân viên | `staffLevel` | Bậc của nhân viên, đánh số từ 1, tối đa 5 (Thợ, Thợ chính, Thợ cả); biến thể có thể có phụ thu theo cấp (BR-56, BR-95.15) |
| Phụ thu theo cấp | `levelSurcharge` | Số tiền cộng vào giá của biến thể khi người làm ở một cấp (BR-95.26) |
| Giờ trống | `availableSlot` | Thời điểm bắt đầu mà mọi đoạn chiếm dụng của dịch vụ đều xếp được |
| Giữ chỗ | `hold` | Các đoạn chiếm dụng tạm thời trong 10 phút khi khách đang hoàn tất đặt lịch |
| Lịch hẹn | `appointment` | Một lần khách đến, có thể gồm nhiều dịch vụ |
| Phiên bản lịch hẹn | `version` | Số nguyên của lịch hẹn, tăng mỗi lần ghi; thao tác ghi của lễ tân gửi số đã đọc, khác thì 409 `DESK_STALE` (BR-100.53) |
| Giờ đã báo khách | `notified_starts_at` | Giờ hẹn mà thư gần nhất tới khách đã nêu; thư đổi giờ chỉ gửi khi giờ hẹn khác nó (BR-100.65, BR-100.66) |
| Kiểu xem lịch | `view` | `staff` (cột là nhân viên) hoặc `resources` (cột là ghế, giường, phòng); không trộn ([Lịch lễ tân](../features/front-desk.md), BR-100.6) |
| Khoảng mờ | `unavailable` | Khoảng trong ngày mà một cột lịch không xếp được lịch mới: ngoài ca, ngoài giờ mở cửa, nghỉ phép, tạm ngưng (BR-100.9) |
| Khoảng thả hợp lệ | `drop ranges` | Các khoảng giờ bắt đầu hợp lệ của mục đang kéo trên từng cột nhân viên, loại trừ chính lịch đó (BR-100.31) |
| Khách lẻ | `contact_name = 'Khách lẻ'` | Lịch của khách vãng lai, không gắn hồ sơ khách, không số điện thoại (BR-30, BR-100.16) |
| Đích danh | `staffChoice = 'chosen'` | Khách chọn đúng một người khi đặt; trái với "Bất kỳ ai" (`any`, BR-31) |
| Câu hỏi đổi người | `appointment_question` | Đề nghị gửi khách khi mục đích danh đã đổi sang người khác; khách trả lời "Đồng ý" hoặc "Chọn lại giờ" bằng link ký, hoặc lễ tân ghi nhận qua điện thoại (BR-100.38) |
| Dấu trên lịch | `marks` | "Chưa xác nhận đổi người" (`swap_unconfirmed`) và "Khách muốn đổi giờ" (`wants_other_time`), suy từ câu hỏi đổi người đang mở (BR-100.40) |
| Sự kiện lịch đổi | `appointment.changed` | Sự kiện outbox rồi Socket.IO, chỉ mang id lịch, chi nhánh và ngày; phát sau commit (BR-100.58) |
| Lịch của tôi | `me/appointments` | Các lịch của khách đang đăng nhập ở một cơ sở: nhóm "Sắp tới" và "Đã qua" (MH-17, BR-101.9, BR-101.10) |
| Hạn tự đổi (X) | `change_cutoff_minutes`, `changeCutoffMinutes` | Số phút tối thiểu trước giờ hẹn mà khách còn tự đổi giờ hay hủy; chính sách của cơ sở, chốt lên từng lịch (BR-08, BR-101.15, BR-101.16) |
| Số lần tự đổi (N) | `max_reschedules`, `reschedule_count` | Số lần khách được tự đổi giờ một lịch, và số lần đã đổi (BR-08, BR-101.17) |
| Không đến sau (M) | `no_show_after_minutes` | Số phút sau giờ hẹn mà lịch chưa check-in thì job chuyển sang "không đến" (BR-09, BR-101.50) |
| Điều khoản chốt | `appointments.change_cutoff_minutes`, `appointments.max_reschedules` | X và N đã chốt lên lịch lúc xác nhận; sửa chính sách sau đó không đổi (BR-38, BR-101.15) |
| Lần đổi miễn hạn | `exempt` | Lần khách đổi giờ khi lịch có câu hỏi đổi người còn hạn trả lời: không áp X, không tính N, xếp lại với người khách đã chọn ban đầu (BR-101.39) |
| Đã chọn lại giờ | `appointment_questions.status = 'rescheduled'` | Câu hỏi đổi người đóng vì khách tự chọn giờ mới ở MH-18 (BR-101.40) |
| Job không đến | `no-show-sweep` | Job mỗi phút đánh dấu "không đến" lịch `confirmed` quá giờ hẹn M phút (BR-101.49) |
| Cọc của dịch vụ | `services.deposit_vnd`, `depositVnd` | Số tiền cọc chủ cơ sở đặt cho cả dịch vụ; rỗng là không cần cọc (BR-29, BR-102.1) |
| Cọc của lịch | `appointments.deposit_vnd` | Tổng cọc các mục, chốt lúc giữ chỗ cùng giá (BR-38, BR-102.3) |
| Bắt buộc cọc | `deposit_after_no_shows` (K), `forced_deposit_vnd` | Khách có từ K lần không đến trong 6 tháng thì lần đặt sau phải có cọc; đếm lúc xác nhận, không lưu cờ (BR-10, BR-102.6) |
| Chờ cọc | `awaiting_deposit` | Lịch đã xác nhận mã, chờ tiền cọc trong thời gian giữ chỗ (BR-102.12) |
| Khoản thanh toán cọc | `payments` (`purpose = 'deposit'`) | Một khoản cho mỗi lịch có cọc; `pending`, rồi `succeeded` khi webhook về (BR-102.13) |
| Mã chuyển khoản | `payments.provider_ref`, `transferContent` | Mã 5 ký tự khách ghi vào nội dung chuyển khoản, ví dụ "SP 7K2Q9" (BR-102.14) |
| Provider thanh toán | `PaymentProvider`, `MockPaymentProvider` | Interface `createPayment`, `verifyWebhook`, `refund`; bản chính là provider giả lập có chữ ký HMAC ([T-10](../decisions/t10-payment-provider.md)) |
| Giả lập chuyển khoản | `PAYMENT_SIMULATOR` | Nút ở MH-15 làm provider gửi webhook ký HMAC qua hàng đợi; chỉ khi bật biến môi trường (BR-102.15) |
| Webhook thanh toán | `POST /v1/payments/webhooks/{provider}` | Provider báo tiền đã về; idempotent: gửi lặp chỉ ghi nhận một lần (BR-21, BR-102.21 đến BR-102.25) |
| Tiền về muộn | `confirmed_late`, `refunded` | Tiền cọc về sau `hold_expires_at`: vẫn xác nhận nếu đặt chỗ cũ còn trống, không thì (hay khi khách đã tự hủy lịch) hoàn đủ (BR-29, BR-102.28, BR-102.29) |
| Mức hoàn cọc | `refund_rules` | Ba bậc giờ và phần trăm hoàn khi khách hủy; chốt lên lịch lúc xác nhận (BR-23, BR-102.31, BR-102.32) |
| Cọc đã trả | tổng `payments` `succeeded` của lịch | Phần cọc đã thật sự nhận; chỉ phần này được hoàn (BR-102.35) |
| Khoản hoàn | `refunds` | Hoàn cọc tự động tạo ở `approved` rồi `done`, không qua quản lý duyệt (BR-102.36, BR-102.37); yêu cầu hoàn tiền thủ công qua duyệt (BR-107) |
| Yêu cầu hoàn tiền | `refunds` (`trigger = 'manual'`) | Đề nghị trả lại một phần tiền của một khoản đã trả cho một dòng hóa đơn; `requested`, rồi quản lý hay chủ cơ sở duyệt hoặc từ chối (BR-107.2, BR-107.8) |
| Trả lại buổi | `refunds` (`package_usage_id`) | Yêu cầu trả lại một buổi gói đã dùng, số tiền 0; duyệt thì đảo doanh thu buổi và buổi dùng lại được (BR-107.16, BR-107.18) |
| Trần hoàn | `maxVnd` | Số nhỏ hơn trong phần còn lại của khoản và phần còn lại của dòng, trừ cả yêu cầu đang chờ (BR-107.4) |
| Chưa hoàn được | `pay_failed_at` | Khoản hoàn chuyển khoản `approved` mà nhà cung cấp lỗi hết 5 lần; có nút "Thử lại" (BR-107.11, BR-107.12) |
| Bút toán hoàn | `invoice_refunded`, `package_session_reversed` | Giao dịch sổ cái của yêu cầu hoàn tiền đã duyệt (nợ `revenue`) và của buổi gói trả lại (đảo nguyên vẹn) (BR-104.21) |
| Đã hoàn một phần, đã hoàn | `state = 'partially_refunded'`, `'refunded'` | Hóa đơn `paid` có khoản hoàn tiền; suy ra khi đọc (BR-107.20) |
| Mục lịch hẹn | `appointmentItem` | Một dịch vụ cho một người trong lịch hẹn: người đặt, hoặc người đi cùng khi đặt nhóm (BR-19) |
| Đặt chỗ tài nguyên | `resourceBooking` | Một đoạn chiếm dụng cụ thể trên một tài nguyên cụ thể; bảng có exclusion constraint |
| Hóa đơn | `invoice` | Tạo nháp cùng transaction khi lịch hoàn thành; `draft` rồi `paid`, mỗi lịch một hóa đơn (BR-103.2, BR-103.30) |
| Số hóa đơn | `invoices.number` | `HĐ-0001`, tăng theo từng chi nhánh (BR-103.4) |
| Dòng bán lẻ | `invoice_lines.kind = 'retail'` | Hàng bán thêm nhập tay trên hóa đơn: tên, số lượng, đơn giá, không quản lý kho (BR-103.10) |
| Còn phải thu | `due_vnd`, `dueVnd` | Tạm tính trừ giảm giá trừ cọc trừ vào hóa đơn (BR-103.13) |
| Lần thu | `payment_collections` | Các khoản có tổng đúng bằng còn phải thu, gửi cùng một `idempotencyKey` (BR-103.19) |
| Chờ tiền về | `state = 'awaiting_transfer'` | Hóa đơn có lần thu chờ chuyển khoản; suy ra khi đọc (BR-103.37) |
| Bút toán | `ledgerEntry` | Một dòng ghi sổ cái chỉ được thêm, không sửa, không xóa; nợ dương, có âm (BR-104.1) |
| Giao dịch sổ cái | `ledgerTransaction` | Một việc nghiệp vụ có tổng bút toán bằng 0 và khóa idempotency suy từ nghiệp vụ (BR-104.11) |
| Tài khoản sổ cái | `ledgerAccount` | `cash`, ví khách (tiền thật, tiền tặng), `customer_deposit`, `deposit_forfeited`, `promotion`, `revenue`, `refund_payable`, `deferred_revenue` (mỗi gói của khách một tài khoản), `package_forfeited`; hoa hồng nhân viên để sau (BR-104.3) |
| Hàm ghi sổ | `LedgerService.post` | Nơi duy nhất ghi `ledger_*`, gọi trong transaction của nghiệp vụ (BR-104.2, T-25) |
| Số dư tự nhiên | `naturalBalance` | Số dư đọc theo bản chất tài khoản: `cash` và `promotion` là tổng bút toán, loại còn lại là số đối của tổng (BR-104.1) |
| Cọc của khách | `customer_deposit` | Tiền khách đã trả mà cơ sở chưa dùng, chưa hoàn, chưa giữ (BR-104.3) |
| Cọc bị giữ | `deposit_forfeited` | Tiền cọc cơ sở giữ khi khách không đến hay hủy muộn (BR-104.8) |
| Ví | `customer_wallet_real`, `customer_wallet_bonus` | Hai tài khoản sổ cái của một khách ở một cơ sở: tiền thật và tiền tặng; số dư là số đối của tổng bút toán (BR-105.1) |
| Tiền tặng | `bonusVnd` | Tiền cơ sở tặng khi nạp ví theo mức "nạp từ X tặng Y%"; trả hóa đơn dùng được, rút không được (BR-105.3) |
| Đang giữ, khả dụng | `reserved`, `available` | Phần ví dành cho lần thu chờ chuyển khoản, và số dư trừ phần đó (BR-105.1, BR-105.10) |
| Lần nạp | `wallet_topups` | Một lần khách đưa tiền để nạp ví; không phải hóa đơn (BR-105.4) |
| Lần rút | `wallet_withdrawals` | Một lần cơ sở trả lại tiền thật trong ví cho khách (BR-105.12) |
| Cọc thừa | `deposit_excess_vnd` | Phần cọc đã trả vượt tổng sau giảm của hóa đơn, vào ví thật khi thu xong (BR-105.13) |
| Gói liệu trình | `package`, `customerPackage` | Nhiều buổi bán trước, dùng dần; `package` là mặt hàng cơ sở bán (một biến thể dịch vụ), `customerPackage` là gói một khách đã mua (BR-106.1, BR-106.8) |
| Lần bán gói | `package_sales` | Một lần khách đưa tiền mua gói; không phải hóa đơn (BR-106.5) |
| Buổi gói | `package_usages` | Một buổi đã dùng của gói, tạo lúc hóa đơn thu xong; dòng dùng buổi thành 0 (BR-106.16, BR-106.19); buổi đã trả lại có `reversed_at` (BR-107.18) |
| Đang giữ (buổi) | `sessionsHeld` | Buổi gói dành cho lần thu chờ chuyển khoản, trừ khỏi buổi dùng được của hóa đơn khác (BR-106.20) |
| Phí hủy gói | `cancelFeeVnd` | Mức chung của cơ sở trừ vào số hoàn khi hoàn gói; chốt lúc bán (BR-106.3) |
| Giá lẻ lúc mua | `unit_price_vnd` | Giá của biến thể ở chi nhánh bán, không gồm phụ thu cấp, dùng tính số hoàn gói (BR-106.6, BR-27) |
| Doanh thu hoãn | `deferred_revenue` | Tiền gói đã thu chưa là doanh thu; giảm dần khi dùng buổi (BR-106.12, BR-106.13) |
| Phần giữ của gói | `package_forfeited` | Phần tiền chưa dùng cơ sở giữ khi hoàn gói, không tính vào doanh thu (BR-106.14) |
| Doanh thu thực hiện | `recognizedRevenue` | Doanh thu ghi nhận khi dịch vụ thực sự được làm, khác tiền đã thu trước |
| Quy tắc hoa hồng | `commissionRule` | Có `effectiveFrom`; không ảnh hưởng kỳ đã chốt |
| Kỳ hoa hồng | `commissionPeriod` | `open` hoặc `closed` |
| Sự kiện outbox | `outboxEvent` | Sự kiện ghi trong cùng transaction với thay đổi nghiệp vụ, worker xử lý sau |
| Khóa idempotency | `idempotencyKey` | Đảm bảo một thao tác gửi lặp chỉ có tác dụng một lần |
| Tỉ lệ lấp đầy | `utilization` | Thời gian nhân viên có khách ÷ thời gian nhân viên có ca |
| Tỉ lệ không đến | `noShowRate` | Số lịch "không đến" ÷ số lịch đã xác nhận |
