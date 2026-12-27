---
title: Lịch lễ tân
description: Lịch nhiều cột theo nhân viên hoặc tài nguyên cho lễ tân, quản lý và chủ cơ sở; tạo lịch tại quầy, kéo thả đổi giờ và đổi người, hỏi ý khách đã chọn đích danh, check-in, không đến, hủy; cập nhật realtime qua Socket.IO.
---

## Phạm vi

| Có trong tính năng này | Ở tính năng khác |
|---|---|
| Lịch theo nhân viên và theo tài nguyên, khoảng mờ, bảng chi tiết (MH-24, MH-28) | Hàng chờ "Hôm nay" (MH-25): mục "Để sau" |
| Tạo lịch tại quầy hoặc qua điện thoại: tìm hoặc tạo khách, khách lẻ, chuỗi 1 đến 4 dịch vụ, giờ lệch lưới (MH-26) | Đặt nhóm, đặt cọc, đặt online: [Tìm giờ và giữ chỗ](./booking.md), [Xác nhận lịch](./booking-confirm.md) |
| Kéo thả và nút "Đổi giờ, đổi người": dời giờ, đổi người, hỏi ý khách chọn đích danh (MH-27, BR-32, BR-33) | Đổi người và dời giờ do nghỉ phép: [Nghỉ phép](./leave.md); cả hai dùng chung module thao tác đổi lịch (BR-99.38) |
| Trang khách trả lời câu hỏi đổi người bằng link ký (MH-64) | Khách tự chọn lại giờ, khách tự đổi hoặc hủy theo chính sách (BR-08): [Khách tự đổi, hủy và không đến](./customer-changes.md) |
| Check-in và hoàn tác, đánh dấu không đến bằng tay, hủy lịch do cơ sở | "Bắt đầu", "Xong" của kỹ thuật viên (MH-35): giai đoạn 4. Hoàn thành lịch và thu tiền (MH-29): [Hóa đơn và thu tiền](./invoices.md). Hoàn cọc khi cơ sở hủy (BR-24): [Đặt cọc và hoàn cọc](./deposit.md) |
| Realtime: Socket.IO theo cơ sở và chi nhánh, sự kiện phát sau commit qua outbox | Hạ tầng hàng đợi và outbox: [T-09](../decisions/t09-queue-outbox-realtime.md) |

## Để sau

| Việc | Vì sao để sau | Làm cùng |
|---|---|---|
| Hàng chờ "Hôm nay" (MH-25) | Màn riêng của lễ tân, đọc cùng dữ liệu lịch | |
| "Bắt đầu" và "Xong" của kỹ thuật viên (MH-35) | Cần màn riêng của kỹ thuật viên; hoàn thành ở lịch lễ tân là lối tạo hóa đơn (BR-103.1) | Giai đoạn 4 |
| Kỹ thuật viên mở chi tiết lịch của mình | Họ dùng MH-35; số điện thoại khách ẩn với họ (BR-36) | MH-35 |
| Dời lịch sang ngày khác, thêm dịch vụ vào lịch có sẵn, đổi khách của lịch, sửa ghi chú | Chưa có nhu cầu ở bước này; hủy rồi tạo mới | |
| Đặt nhóm ở quầy (BR-19) | Quầy tạo từng lịch cho từng khách | |
| Danh sách "Cần xếp lại" khi bớt ca, đổi giờ mở cửa, tạm ngưng tài nguyên, bỏ kỹ năng (BR-99.41) | Dùng module của BR-99.38 và màn của MH-40 | Sau tính năng này |
| Ghi nhật ký thao tác cho hủy lịch và không đến (BR-63) | BR-63 chưa liệt kê hai thao tác này | |

## Hạn chế

| Hạn chế | Hệ quả |
|---|---|
| Thư đổi giờ gửi trễ 60 giây sau khi dời (BR-100.65) | Hoàn tác trong khoảng đó thì khách không nhận thư; khách có email nhận thư báo giờ mới chậm một phút |
| Đổi người "Bất kỳ ai" mà giờ giữ nguyên, check-in, bỏ check-in và không đến không gửi thư | Khách "Bất kỳ ai" không chọn người nên không cần báo (BR-99.36) |
| Thư hủy không nêu lý do hủy (BR-100.67) | Lý do là ghi chú nội bộ; lễ tân nói với khách khi gọi |
| "Hoàn tác" sau khi dời trả lại giờ và người, không trả lại ghế hay giường cũ | Hệ thống giữ tài nguyên đang dùng nếu còn trống (BR-100.30), nên ghế có thể khác ghế trước lần dời |
| Hủy lịch hoàn 100% cọc đã trả bằng khoản hoàn tự động (BR-102.34); không ghi sổ cái, `deposit_vnd` giữ nguyên | Bước Sổ cái đọc `refund.done` |
| "Không đến" làm tay không hoàn tác được; cọc đã trả được giữ (BR-102.34) và bắt buộc cọc đếm lại lúc xác nhận lịch, không cập nhật ở đây (BR-102.8) | Đánh dấu nhầm thì tạo lịch mới |
| Lịch tạo ở quầy không có tiền cọc (BR-100.22) | Lễ tân thu cọc ở quầy: mục "Để sau" của [Đặt cọc và hoàn cọc](./deposit.md) |
| Kéo thả chỉ ở kiểu xem Nhân viên và chỉ trong cùng ngày | Kiểu Tài nguyên chỉ xem và mở chi tiết; sang ngày khác thì hủy rồi tạo mới |
| Sự kiện realtime có thể tới hai lần khi xử lý outbox chạy lại sau lỗi (BR-100.59) | Web làm mới lịch, nên không có tác dụng phụ |
| Chạy nhiều bản API thì socket ở bản khác không nhận sự kiện (chưa có adapter Redis) | Web vẫn đúng sau khi tải lại, vì máy chủ kiểm khi lưu. Cách sửa sau này: `@socket.io/redis-adapter` |
| Dùng thử (BR-81) không tạo được lịch (BR-100.2) | MH-24 hiện danh sách việc cần chuẩn bị thay cho lịch |

## Khái niệm

| Tên | Trong code | Nghĩa |
|---|---|---|
| Kiểu xem | `view` | `staff` (mỗi cột một nhân viên, mặc định) hoặc `resources` (mỗi cột một ghế, giường, phòng); không trộn (BR-100.6) |
| Cột | `column` | Một nhân viên hoặc một tài nguyên của chi nhánh trong ngày đang xem |
| Khối | `block` | Một mục lịch hẹn trên một cột, gồm các đoạn Chuẩn bị, Làm, Chờ, Dọn dẹp (BR-100.7) |
| Khoảng mờ | `unavailable` | Khoảng trong ngày mà cột không xếp được lịch mới: ngoài ca, ngoài giờ mở cửa, nghỉ phép, tạm ngưng (BR-100.9) |
| Khoảng thả hợp lệ | `drop ranges` | Với một mục đang kéo, các khoảng giờ bắt đầu hợp lệ trên từng cột nhân viên, đã loại trừ chính lịch đó (BR-100.31) |
| Đích danh | `staffChoice = 'chosen'` | Khách chọn đúng người này; `any` là "Bất kỳ ai" (BR-31) |
| Câu hỏi đổi người | `appointment_question` | Đề nghị gửi khách khi mục đích danh đã đổi sang người khác; trạng thái `asked`, `reschedule_requested`, `agreed`, `rescheduled`, `closed` (BR-100.38, BR-101.40) |
| Dấu trên lịch | `marks` | `swap_unconfirmed` "Chưa xác nhận đổi người" và `wants_other_time` "Khách muốn đổi giờ" (BR-100.40) |
| Phiên bản lịch hẹn | `version` | Số nguyên của `appointments`, tăng mỗi lần ghi; thao tác ghi gửi lên số đã đọc (BR-100.53) |
| Giờ đã báo khách | `notified_starts_at` | Giờ hẹn mà thư gần nhất tới khách đã nêu; thư đổi giờ chỉ gửi khi giờ hẹn khác nó (BR-100.65, BR-100.66) |
| Khách lẻ | `contact_name = 'Khách lẻ'` | Lịch không gắn hồ sơ khách (BR-100.16) |
| Sự kiện lịch đổi | `appointment.changed` | Sự kiện outbox, rồi socket, chỉ mang id và ngày (BR-100.58) |

## Quy tắc

### Quyền và gói (BR-100.1 đến BR-100.4)

| Mã | Quy tắc |
|---|---|
| BR-100.1 | **Xem lịch, xem chi tiết và mọi thao tác ghi:** chủ cơ sở ở mọi chi nhánh đang dùng; quản lý và lễ tân ở chi nhánh trong phạm vi vào (BR-95.5). Kỹ thuật viên: 403 `FORBIDDEN`, họ xem lịch của mình ở MH-35. Tài khoản không phải thành viên đang làm, kể cả người đã gỡ: 404 `NOT_FOUND` |
| BR-100.2 | Gói hết hạn (BR-82): 402 `SUBSCRIPTION_EXPIRED`; cơ sở bị khóa (BR-75): 403 `TENANT_LOCKED`. Dùng thử (BR-81): xem lịch được nhưng chưa có lịch hẹn; tạo lịch: 403 `BOOKING_NOT_OPEN` |
| BR-100.3 | Chi nhánh: không chỉ định thì dùng chi nhánh đang dùng đầu tiên trong phạm vi, theo ngày tạo. Chi nhánh ngoài cơ sở hoặc ngoài phạm vi: 404 `NOT_FOUND`; đã ngừng dùng: 409 `BRANCH_ARCHIVED`, kể cả khi xem (BR-96.3) |
| BR-100.4 | Lịch hẹn thuộc một chi nhánh. Lịch ngoài phạm vi của người gọi hoặc của cơ sở khác trả 404 `NOT_FOUND`, như id không có (BR-68.5); khách, nhân viên, biến thể gửi lên cũng phải thuộc cơ sở, nhân viên cũng phải thuộc chi nhánh của lịch |

### Xem lịch (BR-100.5 đến BR-100.11)

| Mã | Quy tắc |
|---|---|
| BR-100.5 | Một lần xem là một chi nhánh và một ngày theo giờ chi nhánh (`date`, mặc định hôm nay). Lịch hẹn nằm ở ngày chứa `starts_at` của nó, tính theo giờ chi nhánh |
| BR-100.6 | Hai kiểu xem, không trộn (D-12), ghi trên URL `?view=staff\|resources`, mặc định `staff`. **Nhân viên:** mỗi cột một nhân viên đang nhận khách (BR-96.4); khối là một mục, ghi khách, dịch vụ, giờ và tài nguyên khác (ghế, giường). **Tài nguyên:** mỗi cột một tài nguyên không phải nhân viên đang dùng, theo loại rồi `sort`; khối ghi tên nhân viên. Một lịch hẹn có mặt ở cả hai kiểu |
| BR-100.7 | Khối gồm các đoạn Chuẩn bị, Làm, Chờ, Dọn dẹp (BR-50, BR-52) của mục, lấy từ `resource_bookings`. Kiểu Nhân viên vẽ đoạn Chờ bằng vạch chéo (người rảnh, lịch khác của người đó có thể nằm trong); kiểu Tài nguyên vẽ liền khối (tài nguyên vẫn bận) |
| BR-100.8 | Hiện trên lịch: `held` (kèm giờ hết hạn; chưa có tên khách), `awaiting_deposit`, `confirmed`, `checked_in`, `in_service`, `completed`, `no_show`. Không hiện: `cancelled`, `expired`, và `held` đã quá `hold_expires_at` dù job chưa dọn (BR-07) |
| BR-100.9 | **Khoảng mờ** theo bảng dưới. Đơn nghỉ `pending` hay `approved` đều làm mờ, kèm `leaveStatus` để hiện nhãn "Chờ duyệt" như Xếp ca (BR-99.13, BR-99.14, BR-99.39); đơn `rejected`, `withdrawn`, `expired` không làm mờ (BR-99.12, BR-99.15) |
| BR-100.10 | Khoảng mờ chỉ để nhìn: khối đã có vẫn vẽ trên đó; bấm ô mờ không mở "Tạo lịch". Máy chủ vẫn kiểm khi lưu (BR-100.20) |
| BR-100.11 | Mỗi cột ghi số lịch của cột trong ngày (chỉ lịch hiện, BR-100.8). Đường "bây giờ" theo `now` của API (`Clock`), không theo đồng hồ máy khách. Dữ liệu lịch không có số điện thoại; chỉ chi tiết có (BR-100.12) |

Khoảng mờ theo cột (`reason`):

| `reason` | Cột | Khi nào |
|---|---|---|
| `off_shift` | Nhân viên | Ngoài ca, trong ngày đã xếp ca (BR-96.8) |
| `closed` | Nhân viên | Ngày chưa xếp ca: ngoài giờ mở cửa. Ngày chi nhánh đóng cửa: cả cột |
| `closed` | Tài nguyên | Ngoài giờ mở cửa; ngày đóng cửa: cả cột |
| `leave` | Nhân viên | Khoảng của đơn nghỉ `pending` hoặc `approved`; kèm `leaveStatus`, `leaveRequestId` |
| `paused` | Tài nguyên | Khoảng tạm ngưng bảo trì (BR-37) |

Khoảng chồng nhau lấy theo thứ tự `leave`, `off_shift`, `closed`, `paused`.

### Chi tiết lịch (BR-100.12, BR-100.13)

| Mã | Quy tắc |
|---|---|
| BR-100.12 | Chi tiết có: giờ, các mục (dịch vụ, biến thể, người, tài nguyên, giá, các đoạn), khách và số điện thoại, ghi chú nội bộ, kênh đặt, dấu đích danh của từng mục, dấu chờ khách trả lời, tiền cọc khi có (`depositVnd` và `depositPaidVnd`, BR-102.35), hóa đơn (số và trạng thái) khi lịch đã hoàn thành (BR-103.1). Số điện thoại hiện cho cả ba vai được xem (BR-36 chỉ ẩn với kỹ thuật viên); ghi chú nội bộ không có đường nào tới khách (BR-62) |
| BR-100.13 | Chi tiết trả `can`: từng thao tác (đổi, check-in, bỏ check-in, không đến, hủy, ghi nhận khách đồng ý, hoàn thành) làm được hay không theo trạng thái, giờ và ngày, để web bật hoặc khóa nút. Thao tác làm sai vẫn bị chặn theo luật của chính nó |

### Tạo lịch (BR-100.14 đến BR-100.25, BR-100.68)

| Mã | Quy tắc |
|---|---|
| BR-100.14 | Tìm khách theo số điện thoại đã chuẩn hóa (BR-61: `0912…` và `+84912…` là một) hoặc theo tên, không phân biệt hoa thường. Không thấy thì tạo hồ sơ mới: tên và số điện thoại bắt buộc, email không bắt buộc |
| BR-100.15 | Hồ sơ mới mà số hoặc email đã thuộc hồ sơ khác của cơ sở: 409 `DESK_CUSTOMER_EXISTS` kèm `customerId` và `field`, để chọn hồ sơ đó. Cùng số ở hai cơ sở là hai hồ sơ (BR-60) |
| BR-100.16 | Khách vãng lai không có hồ sơ: lịch ghi `contact_name = 'Khách lẻ'`, không số điện thoại, không email (BR-30). Với hồ sơ hay khách lẻ, lịch luôn lưu bản chụp `contact_name`, `contact_phone_e164` (BR-98.30) |
| BR-100.17 | Một khách, 1 đến 4 dịch vụ làm nối tiếp theo thứ tự lễ tân xếp (chuỗi, `mode = 'chain'`, BR-18); đặt nhóm (BR-19) không làm ở quầy. Mỗi mục: một biến thể đang dùng (BR-13) và người "Bất kỳ ai" (mặc định) hoặc một nhân viên. Ngoài khoảng 1 đến 4: 400 `VALIDATION_FAILED` ở `items` |
| BR-100.18 | `staff_choice` mặc định `any`, kể cả khi bấm từ cột của một người (BR-31). Chỉ khi lễ tân tick "Khách yêu cầu đích danh" cho mục có người cụ thể thì mục là `chosen`. "Bất kỳ ai" được xếp theo BR-57 và BR-18 |
| BR-100.19 | Giá chốt lúc tạo (BR-12, BR-56): mục `chosen` theo cấp của người đó; mục `any` theo cấp thấp nhất trong số người nhận khách có kỹ năng, kể cả khi lễ tân gán một người cụ thể |
| BR-100.20 | Giờ bắt đầu là giờ của phần khách thấy ở mục đầu, giờ bất kỳ kể cả lệch lưới (BR-58), không áp BR-06 (BR-30). Kiểm bằng `checkChainStart` của `scheduling-core`, kênh `desk`: BR-01 đến BR-05, BR-50 đến BR-54, ca, nghỉ phép chờ duyệt và đã duyệt (BR-99.13), kỹ năng. Không xếp được: 409 `DESK_NOT_FREE` hoặc `DESK_UNSKILLED` kèm `position` của mục; ngày trước hôm nay theo giờ chi nhánh: 409 `DESK_DATE_PAST` (giờ trước bây giờ trong hôm nay thì được) |
| BR-100.21 | Không giữ chỗ, xác nhận ngay (BR-30): một transaction `withTenant()` ghi `appointments` (`confirmed`, `version = 1`), `appointment_items`, `resource_bookings` `active`. Exclusion constraint là chốt cuối (BR-01): hai lễ tân cùng chỗ thì một người được, người kia 409 `DESK_NOT_FREE` |
| BR-100.22 | Kênh "Tại quầy" (`walk_in`, mặc định) hoặc "Điện thoại" (`phone`). Không đặt cọc ở quầy: `deposit_vnd` rỗng, bắt buộc cọc (BR-10) không áp (BR-102.5) |
| BR-100.23 | Ghi chú nội bộ tùy chọn, tối đa 500 ký tự; không bao giờ hiện cho khách (BR-62) |
| BR-100.24 | Trước khi lưu, hộp tạo lịch gọi một thao tác đọc có cùng phép kiểm của BR-100.20; nó trả người, tài nguyên, giờ xong, tổng tiền hoặc lý do không xếp được, và không ghi gì |
| BR-100.25 | Bấm ô trống điền sẵn giờ (đầu ô) và người của cột, không tick đích danh. Ở kiểu Tài nguyên chỉ điền giờ, vì tài nguyên do hệ thống chọn (BR-57). Trên điện thoại, MH-26 là trang `/app/[slug]/appointments/new?date=&time=&staff=&branch=` |
| BR-100.68 | **Danh sách để tạo lịch:** hộp tạo lịch đọc một lần các dịch vụ đang dùng của cơ sở, mỗi dịch vụ kèm biến thể đang dùng có phần khách thấy (BR-94.27) và những người có kỹ năng, cùng nhân viên của chi nhánh theo thứ tự cột lịch. Không lọc theo "Nhận đặt online", vì lễ tân đặt được cả dịch vụ và người không mở đặt online (BR-100.17). Chủ cơ sở, quản lý và lễ tân đọc được cho chi nhánh trong phạm vi vào (BR-95.5); kỹ thuật viên 403 (BR-100.1) |

### Đổi giờ, đổi người (BR-100.26 đến BR-100.37)

| Mã | Quy tắc |
|---|---|
| BR-100.26 | Đổi được lịch `confirmed` và `awaiting_deposit`. Lịch `checked_in` bỏ check-in trước (BR-100.48); lịch ở trạng thái khác: 409 `DESK_BAD_STATUS` |
| BR-100.27 | Hai cách cùng một thao tác ở máy chủ: kéo thả (MH-27, máy tính và tablet, kiểu Nhân viên) và nút "Đổi giờ, đổi người" ở bảng chi tiết và MH-28 (mọi thiết bị, không cần kéo). Điện thoại không kéo |
| BR-100.28 | Thao tác nhận một mục (khối bị kéo), người mới và giờ bắt đầu phần khách thấy mới của mục đó, cùng ngày theo giờ chi nhánh. Giờ đổi thì dời **cả lịch** cùng một khoảng, các mục giữ khoảng cách với nhau (BR-99.22). Người đổi thì chỉ **mục đó** đổi người, mục khác giữ người. Không đổi gì: 400 `INVALID_VALUE` ở `startsAt` |
| BR-100.29 | Kiểm bằng `checkStart` của `scheduling-core` (kênh `desk`) cho từng mục theo thứ tự, trên ngày sau khi bỏ các đặt chỗ của chính lịch này (BR-99.21, BR-99.38). Người mới phải nhận khách ở chi nhánh và có kỹ năng (BR-03). Không hợp lệ: 409 `DESK_NOT_FREE` hoặc `DESK_UNSKILLED` kèm `itemId`, không ghi gì |
| BR-100.30 | Tài nguyên khác (ghế, giường): giữ tài nguyên đang dùng nếu còn trống ở giờ mới; không thì chọn tài nguyên khác cùng loại theo thứ tự (BR-32, BR-57); không còn: `DESK_NOT_FREE`. Giá và `staff_choice` giữ nguyên (BR-12); `reschedule_count` không tăng (BR-08 chỉ đếm khách tự đổi) |
| BR-100.31 | **Khoảng thả hợp lệ:** lúc bắt đầu kéo, web đọc cho từng cột nhân viên các khoảng giờ bắt đầu hợp lệ của mục đang kéo, từng phút, cho cả lịch dời theo, đã loại trừ chính lịch này. Ô nằm ngoài khoảng tô `danger-soft`. Đây chỉ là gợi ý nhìn; lúc thả, máy chủ kiểm lại (BR-100.29) |
| BR-100.32 | **Không hỏi khách** khi mọi mục bị đổi người có `staff_choice = 'any'`, hoặc chỉ đổi giờ. Lịch đổi ngay và có "Hoàn tác" 5 giây (D-14 mức 2) |
| BR-100.33 | **Hoàn tác** là một lần dời ngược lại: cùng thao tác với người và giờ cũ (`previous` của kết quả) và `version` mới nhất, kiểm lại đầy đủ. Chỗ cũ đã có người lấy: 409 `DESK_NOT_FREE`, web báo bằng toast; lịch đã đổi tiếp: 409 `DESK_STALE`. Hoàn tác trong 60 giây thì thư đổi giờ không gửi (BR-100.65) |
| BR-100.34 | **Hỏi lại khi đổi người đích danh:** mục `chosen` đổi sang người khác thì web hiện `ConfirmDialog` (D-14 mức 1, BR-32) nêu giờ cũ và mới, người cũ và mới, tài nguyên, giá giữ nguyên (BR-12). Thao tác mang `askCustomer = true`; thiếu: 400 `REQUIRED` ở `askCustomer`; có mà không cần: 400 `INVALID_VALUE` |
| BR-100.35 | Đồng ý ở hộp thì lịch đổi ngay, mục giữ `staff_choice = 'chosen'`, lịch mang dấu "Chưa xác nhận đổi người" (BR-100.40). Không có "Hoàn tác" 5 giây, vì hộp hỏi lại đã là bước xác nhận; trả người cũ là một lần đổi nữa (BR-100.36) |
| BR-100.36 | Đổi mục đang có câu hỏi mở về đúng người trước câu hỏi thì không hỏi lại: đóng câu hỏi (khách lấy lại người mình chọn). Mọi trường hợp đổi mục `chosen` sang người khác còn lại đều hỏi, và câu hỏi mới thay câu hỏi mở cũ (BR-100.38) |
| BR-100.37 | Kéo chéo (đổi giờ và đổi người cùng lúc) là một thao tác: kiểm một lần, một transaction, một câu hỏi nếu cần, một lần "Hoàn tác" nếu không cần hỏi |

### Hỏi ý khách đã chọn đích danh (BR-100.38 đến BR-100.46)

| Mã | Quy tắc |
|---|---|
| BR-100.38 | **Câu hỏi đổi người** (`appointment_questions`) tạo cùng transaction với lần đổi ở BR-100.35: trạng thái `asked`, kèm mục, người cũ, người mới, giờ hẹn cũ, `asked_at`, `answer_by`. Mỗi lịch hẹn có tối đa một câu hỏi mở (`asked` hoặc `reschedule_requested`); câu hỏi mới đóng câu cũ và vô hiệu link cũ |
| BR-100.39 | **Hạn trả lời** (BR-33, cùng công thức BR-99.26): sớm hơn của 24 giờ sau lúc hỏi và 2 giờ trước giờ hẹn mới của lịch. Hạn không sau lúc hỏi: lịch vẫn đổi, câu hỏi có `answer_by = asked_at`, không gửi thư, MH-24 hiện "Quá hạn, gọi khách". Quá hạn không tự hủy hay hoàn lại lịch (BR-33) |
| BR-100.40 | **Dấu trên lịch:** `swap_unconfirmed` "Chưa xác nhận đổi người" khi câu hỏi `asked` (kể cả quá hạn); `wants_other_time` "Khách muốn đổi giờ" khi `reschedule_requested`. Câu hỏi `agreed` hay `closed` không có dấu. Dấu hiện ở khối, bảng chi tiết và MH-28 |
| BR-100.41 | **Khách có email:** thư hỏi ý mang link ký, hai nút "Đồng ý" và "Chọn lại giờ", nêu lịch đã đổi sang ai và lúc nào, giá giữ nguyên, hạn trả lời. **Không có email** (hồ sơ không email, khách lẻ): không có thư; lễ tân gọi điện rồi bấm "Ghi nhận khách đồng ý" (BR-100.44) |
| BR-100.42 | **"Đồng ý"** ở MH-64: câu hỏi `agreed`, `answered_via = 'email'`, dấu mất, lịch không đổi. **"Chọn lại giờ":** câu hỏi `reschedule_requested`, lịch không đổi và mang dấu "Khách muốn đổi giờ", trang hiện số điện thoại của chi nhánh để khách gọi. Khách tự chọn giờ khác ở MH-18 sau khi đăng nhập (BR-101.37 đến BR-101.40); "Chọn lại giờ" không tính vào số lần đổi của BR-08 |
| BR-100.43 | Link trả lời dùng cơ chế của BR-99.27: `{questionId}.{chữ ký}`, HMAC-SHA-256 trên `questionId` và `asked_at` với tiền tố riêng và cùng khóa máy chủ; hỏi lại đổi `asked_at` nên link cũ chết. Trả lời một lần, trong khóa dòng: chỉ khi `asked` và chưa quá hạn; lần hai, quá hạn hay câu hỏi đã đóng: 409 `REPLY_NOT_OPEN` |
| BR-100.44 | **Ghi nhận khách đồng ý** (lễ tân): với câu hỏi `asked` (kể cả quá hạn) hoặc `reschedule_requested`, kèm ghi chú 1 đến 200 ký tự và người ghi nhận; câu hỏi thành `agreed`, `answered_via = 'phone'`. Không có câu hỏi mở: 409 `DESK_QUESTION_NOT_OPEN` |
| BR-100.45 | Câu hỏi mở thành `closed` khi lịch đổi giờ hay đổi người tiếp, check-in, không đến (bằng tay hay do job, BR-101.51) hoặc hủy (cả khách hủy, BR-101.31). Ngoại lệ: khách tự chọn giờ mới khi câu hỏi còn hạn thì câu hỏi thành `rescheduled` (BR-101.40). Câu hỏi đã đóng giữ lại để xem; link của nó cho `state = closed` |
| BR-100.46 | Khách trả lời bằng link và lễ tân ghi nhận đều đổi dấu trên lịch, nên tăng `version` (BR-100.53) và phát sự kiện realtime (BR-100.60) |

### Check-in, không đến, hủy (BR-100.47 đến BR-100.52)

| Mã | Quy tắc |
|---|---|
| BR-100.47 | **Check-in:** `confirmed → checked_in`, `checked_in_at = Clock.now()`. Chỉ lịch của hôm nay theo giờ chi nhánh (409 `DESK_NOT_TODAY`); đến sớm trước giờ hẹn được. Chạy ngay và có "Hoàn tác" 5 giây (D-14 mức 2) |
| BR-100.48 | **Bỏ check-in:** `checked_in → confirmed`, xóa `checked_in_at`, đặt chỗ vẫn `active`. Lịch đã `in_service` trở đi: 409 `DESK_BAD_STATUS` |
| BR-100.49 | **Không đến:** `confirmed → no_show` bằng tay, chỉ khi `Clock.now()` không trước `starts_at` (409 `DESK_TOO_EARLY`). Hỏi lại bằng hộp xác nhận (D-14 mức 1). Các `resource_bookings` thành `released` |
| BR-100.50 | **Hủy lịch:** lý do bắt buộc, 1 đến 200 ký tự, và hỏi lại (D-14 mức 1). Lịch `confirmed`, `awaiting_deposit` hoặc `checked_in` thành `cancelled`, `cancelled_by = 'tenant'`, `cancel_reason`, `cancelled_at = Clock.now()`, đặt chỗ `released` (BR-99.23) |
| BR-100.51 | Hủy hoàn 100% cọc đã trả (BR-24): cùng transaction tạo khoản hoàn tự động khi cọc đã trả lớn hơn 0 (BR-102.34, BR-102.36). Ghi sự kiện outbox `appointment.cancelled` kèm `depositPaidVnd`, `refundPercent = 100`, `refundVnd` cho thư báo hủy (BR-100.67). Không ghi sổ cái, không đổi `deposit_vnd`; lịch `awaiting_deposit` chưa trả không có gì để hoàn (BR-102.35) |
| BR-100.52 | Bốn thao tác này đóng câu hỏi mở (BR-100.45) và chạy trong một transaction với việc tăng `version` và ghi sự kiện outbox. Trạng thái hiện tại không cho phép: 409 `DESK_BAD_STATUS` kèm `appointmentStatus` |

### Đồng thời và phiên bản (BR-100.53 đến BR-100.55)

| Mã | Quy tắc |
|---|---|
| BR-100.53 | `appointments.version` bắt đầu bằng 1 và tăng 1 trong mỗi transaction làm đổi lịch hẹn, mục, đặt chỗ hay câu hỏi của nó. Mọi nơi ghi lịch đều tăng, kể cả trang khách (giữ chỗ, xác nhận, trả lời link), job dọn giữ chỗ và duyệt nghỉ |
| BR-100.54 | Mọi thao tác ghi của lễ tân gửi `version` đã đọc. Khác số hiện tại: 409 `DESK_STALE` kèm `currentVersion`, không ghi gì; web tải lại bảng chi tiết và lịch, như `staleAfter` của nghỉ phép |
| BR-100.55 | Thứ tự: khóa dòng lịch hẹn (`FOR UPDATE`), kiểm `version`, rồi khóa tài nguyên liên quan theo `id` (như BR-99.30). Hai lễ tân thả hai lịch khác nhau vào cùng một chỗ: đúng một thành công, người kia 409 `DESK_NOT_FREE`. Postgres hủy giao dịch để gỡ khóa chéo (`40P01`): 409 `DESK_RETRY`, không ghi gì. Riêng tạo lịch (#5) chạy lại cả transaction một lần trước khi trả `DESK_RETRY`; lần hai thấy lịch của yêu cầu kia nên ra `DESK_NOT_FREE` |

### Realtime (BR-100.56 đến BR-100.63)

| Mã | Quy tắc |
|---|---|
| BR-100.56 | Máy chủ Socket.IO chạy cùng API (T-09); trình duyệt kết nối cùng origin. Lúc bắt tay xác thực bằng cookie phiên nhân sự (`__Host-sapio_session`) và kiểm `Origin` như request ghi; không có phiên, phiên hết hạn hay email chưa xác thực thì từ chối kết nối |
| BR-100.57 | Phòng theo cơ sở và chi nhánh. Client gửi `subscribe` kèm `slug` và `branchId`; máy chủ làm các bước của guard (thành viên chưa gỡ ở `slug`; vai chủ cơ sở, quản lý hoặc lễ tân; chi nhánh trong phạm vi; cơ sở không bị khóa; gói còn hạn) rồi mới cho vào phòng và trả ack. Cơ sở lấy từ `slug` đã kiểm, không từ tên phòng; client không có cách vào phòng theo tên |
| BR-100.58 | Sự kiện `appointment.changed` chỉ mang `appointmentId`, `branchId` và `dates` (ngày địa phương bị ảnh hưởng). Không có tên, số điện thoại, giờ hay trạng thái |
| BR-100.59 | Phát **sau commit**: sự kiện ghi vào `outbox_events` trong cùng transaction với thay đổi, `OutboxRelay` phát ra socket. Transaction lùi thì không có dòng outbox nên không phát gì. Xử lý lại sau lỗi có thể phát một sự kiện hai lần |
| BR-100.60 | **Mọi chỗ ghi lịch hẹn đều phát:** lễ tân (tạo, đổi, check-in, bỏ check-in, không đến, hủy, ghi nhận khách đồng ý); trang khách (tạo và bỏ giữ chỗ, xác nhận, trả lời link, job dọn giữ chỗ hết hạn); nghỉ phép khi duyệt, mỗi lịch đổi hoặc hủy. Việc ghi sự kiện nằm ở nơi ghi lịch hẹn dùng chung của các đường đó, không rải ở controller |
| BR-100.61 | Socket của cơ sở B không nhận sự kiện của cơ sở A; socket của người có phạm vi một chi nhánh không nhận sự kiện của chi nhánh khác |
| BR-100.62 | Máy chủ kiểm lại phiên và quyền của mỗi socket mỗi 60 giây (theo `Clock`); phiên bị thu hồi, hết hạn, thành viên bị gỡ hay chi nhánh ra khỏi phạm vi thì ngắt kết nối |
| BR-100.63 | Web nhận sự kiện có ngày đang xem thì làm mới (`invalidateQueries`) lịch và bảng chi tiết của ngày đó. Mất kết nối: dải báo trên lịch (BR-79), vẫn thao tác được vì máy chủ kiểm khi lưu; nối lại thì tải lại ngày đang xem |

### Thư (BR-100.64 đến BR-100.67)

| Mã | Quy tắc |
|---|---|
| BR-100.64 | Mọi thư đi qua outbox và `MailQueue` (T-09, BR-66), ghi sự kiện cùng transaction với thay đổi. Mỗi thư có tên việc riêng theo sự kiện, nên xử lý lại không gửi hai lần (như BR-99.36). Khách lẻ và hồ sơ không có email thì bỏ qua thư, không phải lỗi |
| BR-100.65 | **Thư đổi giờ:** lễ tân dời giờ (#7) làm `starts_at` của lịch đổi thì ghi sự kiện outbox `desk.time_changed` với `available_at` sau 60 giây. Lúc xử lý, đọc lại lịch trong `withTenant()`: chỉ gửi khi lịch `confirmed` hoặc `awaiting_deposit`, khách có email, `notified_starts_at` có giá trị và `starts_at <> notified_starts_at`; gửi xong đặt `notified_starts_at = starts_at`. Hoàn tác trong 60 giây nên không có thư; dời nhiều lần liền chỉ một thư với giờ cuối; tên việc theo lịch hẹn và `version` |
| BR-100.66 | **Giờ đã báo khách** (`appointments.notified_starts_at`) ghi khi gửi thư đặt lịch (trang khách và quầy), thư đổi giờ, thư hỏi ý đổi người (nêu giờ mới) và thư "Lịch đã đổi" của nghỉ phép khi báo giờ mới (BR-99.36). Dời giờ do nghỉ phép không ghi `desk.time_changed`, vì đã có thư riêng; lịch có sẵn lấy `starts_at` ở migration |
| BR-100.67 | **Thư hủy:** lễ tân hủy (#12) ghi sự kiện `appointment.cancelled` (BR-100.51), gửi ngay cho khách có email, một thư cho mỗi lịch. Thư dùng câu chung và số điện thoại chi nhánh, không có `cancel_reason` (ghi chú nội bộ); lịch có cọc đã trả thì nói cơ sở hoàn 100% cọc (BR-24); khoản hoàn tự động tạo cùng lúc, thư "Hoàn cọc" gửi khi hoàn xong (BR-102.39) |

| Thư | Gửi khi | Tới | Nội dung |
|---|---|---|---|
| Đã đặt lịch (mẫu của BR-98.24) | Lễ tân tạo lịch | Khách có email trong hồ sơ | Giờ, từng mục kèm người làm, giá, tệp `.ics`; không có mã xác nhận |
| Hỏi ý đổi người | Đổi người đích danh (BR-100.35), khi hạn trả lời sau lúc hỏi | Khách có email | Tiêu đề `Lịch của bạn đã đổi sang {Người mới}: bạn có đồng ý?`. Nêu giờ, người cũ và mới, giá giữ nguyên, hạn trả lời, hai nút "Đồng ý" và "Chọn lại giờ" tới MH-64; nói rõ lịch đã đổi và không tự hủy khi quá hạn. Việc `secret`. Có thư này thì không gửi thư đổi giờ cho cùng lần đổi |
| Đã đổi giờ | 60 giây sau khi lễ tân dời giờ (BR-100.65) | Khách có email | Tiêu đề `Lịch của bạn đã đổi sang {HH:mm} ngày {dd/mm}`. Nêu giờ cũ (`notified_starts_at`) và giờ mới, người làm, giá giữ nguyên, số điện thoại chi nhánh để khách gọi nếu không tiện |
| Đã hủy | Lễ tân hủy (BR-100.67) | Khách có email | Tiêu đề `Lịch {HH:mm} ngày {dd/mm} đã được hủy`. Nêu tiệm đã hủy lịch, mời đặt lại hoặc gọi chi nhánh; có cọc đã trả thì "Tiệm hoàn 100% tiền cọc ({tiền})". Không có lý do hủy |

Không gửi thư: đổi người "Bất kỳ ai" mà giờ giữ nguyên, check-in, bỏ check-in, không đến; khách lẻ và khách không có email.

## Luồng

Tạo lịch tại quầy:

```mermaid
sequenceDiagram
  participant L as Lễ tân (MH-26)
  participant A as Application service
  participant DB as PostgreSQL
  participant O as Outbox
  L->>A: POST appointments/check (khách chưa chọn xong)
  A-->>L: người, tài nguyên, giờ xong, tổng tiền hoặc lý do
  L->>A: POST appointments
  A->>DB: BEGIN, đặt app.tenant_id
  A->>DB: tìm hoặc tạo hồ sơ khách
  A->>DB: checkChainStart (kênh desk) trên dữ liệu của ngày
  A->>DB: INSERT appointments (confirmed), items, resource_bookings (active)
  alt trùng đặt chỗ khác (exclusion)
    A->>DB: ROLLBACK
    A-->>L: 409 DESK_NOT_FREE
  else
    A->>DB: INSERT outbox_events (appointment.changed, thư Đã đặt lịch)
    A->>DB: COMMIT
    A-->>L: 201
    O-->>L: socket appointment.changed (sau commit)
  end
```

Kéo một lịch đích danh sang người khác:

```mermaid
sequenceDiagram
  participant L as Lễ tân (MH-27)
  participant A as Application service
  participant DB as PostgreSQL
  participant O as Outbox, MailQueue
  participant K as Khách (MH-64)
  L->>A: GET drop-ranges (lúc bắt đầu kéo)
  A-->>L: khoảng giờ hợp lệ từng cột
  L->>L: thả, ConfirmDialog "Đổi sang Lan?"
  L->>A: POST move (version, itemId, staffId, startsAt, askCustomer)
  A->>DB: BEGIN, khóa lịch hẹn, kiểm version
  A->>DB: checkStart từng mục, đổi người và đặt chỗ
  A->>DB: INSERT appointment_questions (asked), outbox_events
  A->>DB: COMMIT
  A-->>L: 200 (dấu "Chưa xác nhận đổi người")
  O-->>K: thư hỏi ý, link {questionId}.{chữ ký}
  K->>A: POST replies/{token} (agree hoặc reschedule)
  A->>DB: asked → agreed hoặc reschedule_requested, version + 1
  O-->>L: socket appointment.changed, dấu đổi
```

Realtime:

```mermaid
sequenceDiagram
  participant W as Web (lễ tân)
  participant S as Socket.IO
  participant R as OutboxRelay
  participant DB as PostgreSQL
  W->>S: kết nối (cookie phiên), subscribe {slug, branchId}
  S->>DB: kiểm thành viên, vai trò, phạm vi
  S-->>W: ack ok, vào phòng tenant:branch
  Note over DB: một transaction ghi lịch hẹn và outbox_events
  DB-->>R: sau commit, lấy sự kiện chưa xử lý
  R->>S: emit appointment.changed vào phòng của chi nhánh
  S-->>W: {appointmentId, branchId, dates}
  W->>W: invalidateQueries ngày đó
```

## Tiêu chí chấp nhận

Mỗi dòng là ít nhất một test; tên test bắt đầu bằng mã quy tắc (`it('BR-100.9: ...')`). Cột "Bước" là bước làm ra dòng đó ([kế hoạch](../../../sessions/plans/front-desk.md)): F1 là API đọc lịch và realtime, F2 là API ghi, F3 là web MH-24 và MH-28, F4 là web MH-26 và MH-27. Số thứ tự tiếp từ AC-551. Đồng hồ giả dùng `Clock`.

**Dữ liệu:** `toc-may` và `la-sen` như ở [Nhân sự](./staff.md#tiêu-chí-chấp-nhận) và [Xếp ca](./shifts.md), `Clock` là Thứ Bảy 07/11/2026 08:00 giờ Việt Nam, chi nhánh Quận 3 mở cửa 08:00–20:00 (Thứ Bảy; các ngày thường 09:00–20:00). Mai (Thợ chính, cấp 2) ca 08:45–17:00; Lan (Thợ, cấp 1) ca 12:00–20:00; Hùng (quản lý, Thợ chính, cấp 2) ca 10:00–20:00. Linh là lễ tân phạm vi Quận 3, An là quản lý phạm vi Quận 7, Lan là kỹ thuật viên. Lịch hẹn mẫu của hôm nay (`lich-ha`, `lich-tuan`, `lich-ngoc`, `lich-van`, `lich-thu`) và của hôm qua (`lich-phuc`) ở [Thử trong Scalar](../api/front-desk.md#thử-trong-scalar). Tài nguyên: Ghế 1, 2, 3 (Ghế cắt), Giường gội 1.

### Đọc lịch và chi tiết (F1)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-551 | Chủ cơ sở, lịch mẫu của hôm nay | `GET` lịch ngày 07/11, không `view`, không `branchId` | 200, `view = staff`, chi nhánh Quận 3; ba cột Mai, Lan, Hùng theo `sort`; `appointmentCount` Mai 3 (`lich-ha`, `lich-tuan`, `lich-ngoc`), Lan 1, Hùng 1; mỗi khối có `status`, `customerName`, `serviceName`, `staffChoice`, `version`, `parts`; `lich-ha` có Chuẩn bị 08:45–09:00, Làm 09:00–09:30, Chờ 09:30–10:15, Làm 10:15–10:45; `now` là 08:00 giờ chi nhánh, `today = date`; thân không có số điện thoại nào | BR-100.5, BR-100.6, BR-100.7, BR-100.11 | F1 |
| AC-552 | Như AC-551 | `view=resources` | Cột là Ghế 1, Ghế 2, Ghế 3, Giường gội 1 (loại không phải nhân viên, theo loại rồi `sort`); khối `lich-ha` ở Ghế 1 liền khối qua đoạn Chờ và ở Giường gội 1, ghi tên Mai; mọi `appointmentId` của kiểu Nhân viên có mặt ở kiểu Tài nguyên và ngược lại | BR-100.6, BR-100.7 | F1 |
| AC-553 | Lịch ở đủ trạng thái: `held` còn hạn (còn 07:42), `held` đã quá `hold_expires_at` nhưng job chưa dọn, `awaiting_deposit`, `confirmed`, `checked_in`, `in_service`, `completed`, `no_show`, `cancelled`, `expired` | `GET` lịch | Hiện `held` còn hạn (kèm `holdExpiresAt`, `customerName` rỗng) và sáu trạng thái từ `awaiting_deposit` đến `no_show`; không hiện `held` quá hạn, `cancelled`, `expired` | BR-100.8 | F1 |
| AC-554 | Ngày đã xếp ca (Lan ca 12:00–20:00); ngày chưa xếp ca (BR-96.8); ngày chi nhánh đóng cửa | `GET` lịch kiểu Nhân viên | Đã xếp ca: Lan có `off_shift` 00:00–12:00 và 20:00–24:00 giờ chi nhánh, khoảng liền nhau gộp một; chưa xếp ca: mọi nhân viên có `closed` ngoài 09:00–20:00; đóng cửa: mỗi cột một khoảng `closed` cả ngày | BR-100.9 | F1 |
| AC-555 | Lan có đơn `pending` 14:00–16:00 hôm nay; Mai có đơn `approved` cả ngày; Hùng có đơn `rejected`, `withdrawn` và `pending` đã quá `ends_at` (hết hạn) | `GET` lịch kiểu Nhân viên | Lan: `leave` 14:00–16:00 kèm `leaveStatus = pending` và `leaveRequestId`; Mai: một khoảng `leave` cả ngày kèm `approved`; Hùng không có khoảng `leave`; khoảng `leave` đè lên `off_shift` | BR-100.9 | F1 |
| AC-556 | Ghế 2 tạm ngưng 13:00–15:00 | `GET` lịch kiểu Tài nguyên | Ghế 2: `closed` ngoài 09:00–20:00 và `paused` 13:00–15:00; tạm ngưng đã mở lại hay đã qua không có | BR-100.9 | F1 |
| AC-557 | Chủ cơ sở, An (quản lý Quận 7), Linh (lễ tân Quận 3), Lan (kỹ thuật viên), tài khoản ngoài cơ sở, chưa đăng nhập | `GET` lịch với `branchId` Quận 3 | Chủ cơ sở và Linh: 200; An: 404 `NOT_FOUND`; Lan: 403 `FORBIDDEN`; ngoài cơ sở: 404; chưa đăng nhập: 401; An không `branchId` thì thấy Quận 7; chi nhánh đã ngừng dùng: 409 `BRANCH_ARCHIVED` | BR-100.1, BR-100.3 | F1 |
| AC-558 | Cơ sở hết gói; bị khóa; đang dùng thử | `GET` lịch; `POST` tạo lịch (F2) | Hết gói: 402 `SUBSCRIPTION_EXPIRED`; khóa: 403 `TENANT_LOCKED`; dùng thử: `GET` 200 với cột và không có khối, `POST` 403 `BOOKING_NOT_OPEN` | BR-100.2 | F1, F2 |
| AC-559 | `date` sai dạng; `view` lạ; `branchId` không phải uuid | `GET` lịch | 400 `VALIDATION_FAILED` ở `date`, `view`, `branchId` (`INVALID_VALUE`) | BR-100.5, BR-100.6 | F1 |
| AC-560 | Lịch lúc 23:30 giờ chi nhánh ngày 07/11 (16:30 UTC) và lịch lúc 00:15 ngày 08/11 | `GET` lịch ngày 07/11 và ngày 08/11 | Lịch 23:30 chỉ ở ngày 07/11, lịch 00:15 chỉ ở ngày 08/11; giờ trả về là UTC | BR-100.5 | F1 |
| AC-561 | `lich-ngoc` (Chị Ngọc, `chosen` Mai, có email) và `lich-thu` (khách không email) | `GET` chi tiết | 200: giờ, khách và `phone` (kể cả khi cơ sở tắt "Kỹ thuật viên thấy số điện thoại"), `hasEmail`, các mục với người, `staffChoice`, giá, các đoạn và tài nguyên, `totalVnd`, `depositVnd` rỗng, `channel`, `note`, `marks` rỗng, `version`. Lan: 403; Linh ngoài phạm vi Quận 3: 404; id của cơ sở khác: 404 như id không có | BR-100.1, BR-100.4, BR-100.12 | F1 |
| AC-562 | Lịch ở từng trạng thái, giờ trước và sau giờ hẹn, ngày khác hôm nay | `GET` chi tiết, đọc `can` | `confirmed` hôm nay trước giờ hẹn: `checkIn`, `move`, `cancel` `true`, `noShow` `false` (sẽ là `DESK_TOO_EARLY`); sau giờ hẹn: `noShow` `true`; `confirmed` ngày khác: `checkIn` `false`; `checked_in`: `undoCheckIn`, `cancel` `true`, `move` `false`; `awaiting_deposit`: `move`, `cancel` `true`; `held`, `in_service`, `completed`, `no_show`, `cancelled`: mọi `can` `false`; `recordConsent` chỉ `true` khi có câu hỏi mở | BR-100.13 | F1 |

### Realtime (F1)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-563 | Không cookie; cookie sai; phiên đã thu hồi; email chưa xác thực; `Origin` lạ; phiên cửa quản trị nền tảng; phiên hợp lệ | Kết nối Socket.IO | Sáu trường hợp đầu: bị từ chối ở bắt tay (`connect_error`), không có phòng nào; phiên hợp lệ: kết nối được | BR-100.56 | F1 |
| AC-564 | Linh (lễ tân Quận 3), An (quản lý Quận 7), Lan (kỹ thuật viên), tài khoản ngoài cơ sở, cơ sở hết gói, cơ sở bị khóa | `subscribe` `{slug, branchId}`; `subscribe` kèm `room` hoặc `tenantId` | Linh Quận 3: `{ok: true}`; Linh Quận 7 và An Quận 3: `NOT_FOUND`; Lan: `FORBIDDEN`; ngoài cơ sở: `NOT_FOUND`; hết gói: `SUBSCRIPTION_EXPIRED`; khóa: `TENANT_LOCKED`; payload thừa trường: `VALIDATION_FAILED`, không vào phòng | BR-100.57 | F1 |
| AC-565 | Hai socket của Linh và chủ cơ sở đã subscribe Quận 3 | Chạy từng đường ghi lịch hẹn có sẵn: tạo giữ chỗ, bỏ giữ chỗ, xác nhận lịch, job dọn giữ chỗ hết hạn, duyệt nghỉ (đổi người, dời giờ, hủy) | Mỗi đường: đúng một dòng `outbox_events` `appointment.changed` cho mỗi lịch đổi, cùng transaction; sau commit hai socket nhận đúng một sự kiện `{appointmentId, branchId, dates}`; `dates` có ngày cũ và ngày mới nếu khác nhau | BR-100.59, BR-100.60 | F1 |
| AC-566 | Một transaction ghi lịch hẹn rồi lùi (lỗi giữa chừng); sự kiện có `appointmentId` của lịch có tên và số điện thoại | Chờ vòng `OutboxRelay`; quét thân sự kiện | Không có dòng outbox, không socket nào nhận; thân sự kiện chỉ có ba khóa `appointmentId`, `branchId`, `dates` và không chứa tên, số điện thoại, giờ, trạng thái; xử lý lại một sự kiện sau lỗi phát hai lần cũng không thêm khóa nào | BR-100.58, BR-100.59 | F1 |
| AC-567 | Cơ sở A (Quận 3 và Quận 7) và cơ sở B có socket đã subscribe; ghi lịch ở A Quận 3 | Chờ sự kiện | Chỉ socket của A Quận 3 nhận; socket A Quận 7 (quản lý An) và socket của B không nhận gì; thử `subscribe` bằng `slug` của B bằng phiên của A: `NOT_FOUND` | BR-100.61 | F1 |
| AC-568 | Socket của Linh; `Clock` chạy tới 60 giây sau khi phiên bị thu hồi, 60 giây sau khi Linh bị gỡ, sau khi phạm vi của Linh đổi sang Quận 7 | Chờ vòng kiểm | Cả ba trường hợp: socket bị ngắt trong vòng kiểm kế tiếp, không nhận thêm sự kiện | BR-100.62 | F1 |

### Tạo lịch (F2)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-569 | Chị Quyên (`+84901000003`, có email), Chị My (không email); cơ sở B có khách cùng số | `GET` tìm khách `0901000003`, `+84 901 000 003`, `84901000003`, `quyên`, `QUYÊN`, `x`, số lạ | Ba cách viết số và hai cách viết tên đều ra Chị Quyên với `hasEmail = true`; `x` (một ký tự): 400 `VALIDATION_FAILED` ở `q`; số lạ: `items` rỗng; không có khách của B; tối đa 10 kết quả | BR-100.14, BR-60, BR-61 | F2 |
| AC-570 | Linh, `Clock` 07/11 08:00; Chị Quyên | `POST` tạo lịch Cắt ngắn, Lan, `named = false`, 14:05, `channel = phone`, ghi chú "Gọi trước 30 phút" | 201; lịch `confirmed`, `channel = phone`, `mode = chain`, `version = 1`, `starts_at` 07:05 UTC, giờ xong 14:50; mục `staff_choice = any`, giá 150.000 chốt; `resource_bookings` `active` ở Lan và một ghế; `reschedule_count` 0; `deposit_vnd` rỗng; `contact_name`, `contact_phone_e164` là của Chị Quyên; ghi chú lưu và không có ở bất kỳ API khách nào | BR-100.20, BR-100.21, BR-100.22, BR-100.23, BR-62 | F2 |
| AC-571 | Như AC-570 | `POST` mục "Bất kỳ ai" Cắt ngắn lúc 14:00; lúc 10:00 | 14:00: xếp Lan (cấp thấp nhất, BR-57), `staff_choice = any`, giá cấp thấp nhất; 10:00: Lan chưa vào ca và Mai bận (đoạn Làm 10:15 của `lich-ha`) nên xếp Hùng, giá vẫn là giá cấp thấp nhất, không phải giá cấp của Hùng | BR-100.18, BR-100.19 | F2 |
| AC-572 | Như AC-570 | `POST` mục Cắt dài với Mai, `named = true`; cùng yêu cầu với `named = false`; `named = true` khi `staffId` rỗng | `named = true`: `staff_choice = chosen`, giá theo cấp của Mai; `named = false`: `any`, giá cấp thấp nhất dù gán Mai; `named` với `staffId` rỗng: 400 `INVALID_VALUE` ở `items.0.named` | BR-100.18, BR-100.19 | F2 |
| AC-573 | Như AC-570 | `POST` 2 mục (Cắt ngắn rồi Gội sấy), 4 mục, 0 mục, 5 mục; yêu cầu có `guests` | 2 và 4 mục: 201, mục sau bắt đầu ngay khi phần khách thấy của mục trước kết thúc (cộng đoạn Chuẩn bị của mục sau khi cùng người, BR-18), `mode = chain`, giá là tổng; 0 và 5 mục: 400 ở `items`; trường `guests`: 400 `INVALID_VALUE` | BR-100.17 | F2 |
| AC-574 | Linh, `Clock` 13:50 ngày 07/11 | `POST` Cắt ngắn với Lan lúc 14:05 (lệch lưới 15 phút, chỉ 15 phút sau `Clock`); Cắt ngắn với Hùng lúc 11:00 (trước `Clock`); lịch ngày 06/11 | 14:05: 201, không vướng "đặt trước 2 giờ" của BR-06; 11:00: 201; ngày 06/11: 409 `DESK_DATE_PAST` kèm `date` | BR-100.20 | F2 |
| AC-575 | Lan có `lich-van` 13:00–13:45 Ghế 2; đơn nghỉ `pending` của Hùng 14:00–17:00; test gỡ kỹ năng Cắt ngắn của Lan ở một ca; chi nhánh có ngày đóng cửa 08/11 | `POST` Cắt ngắn với Lan lúc 13:15; với Hùng lúc 16:00; với Lan khi Lan không có kỹ năng; ngày 08/11 | 409 `DESK_NOT_FREE` kèm `position = 1`; `DESK_NOT_FREE` (nghỉ chờ duyệt chặn lịch mới); 409 `DESK_UNSKILLED`; `DESK_NOT_FREE`; không dòng nào được ghi, không sự kiện outbox | BR-100.20, BR-99.13 | F2 |
| AC-576 | Như AC-570 | `POST` với `customer` mới (Lê Thu Hà, `0934 567 890`, email `thu.ha@example.com`); mới với số `0901000003`; mới với email của Chị Quyên; mới thiếu tên; số sai | Mới hợp lệ: 201, hồ sơ `phone_e164 = +84934567890`, email lưu chữ thường, lịch gắn hồ sơ; trùng số hoặc email: 409 `DESK_CUSTOMER_EXISTS` kèm `customerId` của hồ sơ có sẵn và `field`; thiếu tên `REQUIRED`; số sai `INVALID_VALUE` ở `customer.phone`; hồ sơ không được tạo khi lịch lỗi (một transaction) | BR-100.14, BR-100.15 | F2 |
| AC-577 | Như AC-570 | `POST` với `customer` `{kind: 'walk_in'}` | 201; `customer_id` rỗng, `contact_name = 'Khách lẻ'`, `contact_phone_e164` rỗng; không thư; số khách của cơ sở không đổi | BR-100.16 | F2 |
| AC-578 | Hai lễ tân (Linh và chủ cơ sở) | Hai `POST` cùng lúc: Cắt ngắn với Lan 14:05, khách khác nhau | Một 201 và một 409 `DESK_NOT_FREE`, không 500; DB có đúng một lịch; hồ sơ khách của yêu cầu thua không được tạo | BR-100.21 | F2 |
| AC-579 | Như AC-570 | `POST` kiểm trước với đầu vào của AC-570, của AC-575, rồi `GET` số dòng | Hợp lệ: 200 `ok = true`, người, tài nguyên, giờ xong 14:50, `totalVnd`; không hợp lệ: 200 `ok = false`, `reason`, `position`; không dòng nào được ghi, không outbox; kết quả giống kết quả của `POST` thật cho cùng đầu vào | BR-100.24 | F2 |
| AC-580 | Chị Quyên (có email), Chị My (không email), khách lẻ | `POST` tạo lịch cho từng người; xử lý outbox hai lần | Chị Quyên: một thư "Đã đặt lịch" tới `quyen@example.com` có giờ, người làm, giá, tệp `.ics`, không có mã; xử lý lại không gửi lần hai; Chị My và khách lẻ: không thư, không lỗi; lỗi gửi thư không làm tạo lịch lỗi (thử lại theo BR-66) | BR-100.64 | F2 |
| AC-581 | Cơ sở dùng thử; gói hết hạn; Lan (kỹ thuật viên); ngoài cơ sở | `POST` tạo lịch | 403 `BOOKING_NOT_OPEN`; 402 `SUBSCRIPTION_EXPIRED`; 403 `FORBIDDEN`; 404; không ghi gì | BR-100.1, BR-100.2 | F2 |
| AC-582 | Ghi chú 500 ký tự và 501 ký tự; `branchId` ngoài phạm vi của Linh; biến thể đã xóa; nhân viên ở chi nhánh khác | `POST` tạo lịch | 500: 201; 501: 400 `TOO_LONG` ở `note`; chi nhánh ngoài phạm vi: 404; biến thể đã ngừng dùng: 404; nhân viên chi nhánh khác: 404 | BR-100.4, BR-100.23 | F2 |

### Đổi giờ, đổi người (F2)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-583 | `lich-tuan` (Mai, Cắt ngắn, `any`); lịch ở Lan và Hùng | `GET` khoảng thả hợp lệ cho mục của `lich-tuan` | Mỗi cột nhân viên của chi nhánh có `ranges` (nửa mở, từng phút, UTC); với mọi phút `t` của ngày, `t` nằm trong `ranges` của cột `c` khi và chỉ khi dời mục đó về `c` lúc `t` thành công (so với phép thử từng phút trên module đổi lịch); giờ hiện tại của chính lịch nằm trong khoảng của cột Mai; test thuộc tính trên dữ liệu ngẫu nhiên | BR-100.31 | F2 |
| AC-584 | Lan chưa có kỹ năng của mục; Hùng có đơn nghỉ `pending` 14:00–17:00; lịch có hai mục (Mai, Hùng) | `GET` khoảng thả hợp lệ | Cột người không có kỹ năng: `ranges` rỗng; cột Hùng không có giờ trong 14:00–17:00 (cũng loại giờ làm mục khác của lịch rơi vào đó khi dời cả lịch); lịch `checked_in`: 409 `DESK_BAD_STATUS`; `itemId` không thuộc lịch: 404 | BR-100.31, BR-100.26 | F2 |
| AC-585 | Lịch hai mục (Cắt ngắn của Mai 15:00–15:45, Gội sấy của Mai ngay sau), mục `any` | `POST` đổi giờ mục 1 sang 15:30, cùng người | 200; cả hai mục dời 30 phút, khoảng cách giữ nguyên; giá, `staff_choice` y nguyên; `reschedule_count` 0; ghế giữ nếu còn trống, không thì ghế khác cùng loại; `version` tăng 1; `previous` là người và giờ cũ của mục 1; không câu hỏi; một sự kiện `desk.time_changed` trễ 60 giây (AC-643) | BR-100.28, BR-100.30, BR-100.32 | F2 |
| AC-586 | Lịch hai mục (mục 1 của Mai, mục 2 của Hùng), cả hai `any` | `POST` đổi người mục 1 sang Lan, giữ giờ | 200; chỉ mục 1 đổi sang Lan, mục 2 vẫn Hùng; giờ không đổi; mục của Lan có tài nguyên đúng BR-32; nếu Mai làm hai mục liền nhau thì chỉ mục được kéo đổi người | BR-100.28 | F2 |
| AC-587 | Lan bận lúc đó; giờ ngoài giờ mở cửa; ngày khác; người không có kỹ năng; Lan chưa vào ca | `POST` đổi | 409 `DESK_NOT_FREE` kèm `itemId`; `DESK_NOT_FREE`; 400 `INVALID_VALUE` ở `startsAt`; 409 `DESK_UNSKILLED`; `DESK_NOT_FREE`; không đổi gì, `version` giữ nguyên | BR-100.29 | F2 |
| AC-588 | `lich-ngoc` (`chosen` Mai, có email) | `POST` đổi mục sang Lan không kèm `askCustomer`; kèm `askCustomer: true`; `lich-tuan` (`any`) kèm `askCustomer: true`; đổi giờ cùng người kèm `askCustomer` | 400 `REQUIRED` ở `askCustomer`; 200; 400 `INVALID_VALUE` ở `askCustomer`; 400 `INVALID_VALUE` | BR-100.34 | F2 |
| AC-589 | Lan có thêm ca 10:00–12:00 ngày 07/11 (ca mẫu của Lan bắt đầu 12:00); `lich-ngoc` đổi sang Lan 11:15–12:15 kèm `askCustomer` | `POST`, rồi đọc chi tiết và outbox | 200; mục thuộc Lan, giờ 11:15, `staff_choice` vẫn `chosen`, giá 200.000 y nguyên; câu hỏi `asked` với người cũ Mai, người mới Lan, giờ hẹn cũ 11:00, `answer_by` = 09:15 ngày 07/11 (2 giờ trước giờ hẹn mới 11:15, sớm hơn 24 giờ sau lúc hỏi); `marks = ['swap_unconfirmed']`; một thư hỏi ý tới Chị Ngọc, `secret`, một lần dù xử lý lại | BR-100.35, BR-100.38, BR-100.39, BR-100.41 | F2 |
| AC-590 | `lich-thu` (`chosen` Hùng, không email) đổi sang Lan | `POST` kèm `askCustomer` | 200; câu hỏi `asked`; `mail = no_email`; không thư; dấu "Chưa xác nhận đổi người" | BR-100.41 | F2 |
| AC-591 | `lich-van` (`any`) vừa đổi giờ | `POST` hoàn tác với người và giờ cũ (`previous`) và `version` của kết quả; lần hai với `version` cũ; chỗ cũ bị `lich` khác lấy trong lúc đó | 200, lịch về giờ và người cũ, `version` tăng thêm 1, `reschedule_count` vẫn 0; `version` cũ: 409 `DESK_STALE` kèm `currentVersion`; chỗ cũ có người: 409 `DESK_NOT_FREE`, lịch giữ nguyên chỗ mới | BR-100.33 | F2 |
| AC-592 | `lich-ngoc` đã đổi sang Lan, câu hỏi `asked` | Đổi mục về Mai kèm `askCustomer: true`; hai lần đổi sang Lan rồi Hùng | Về Mai: không cần `askCustomer` (có thì 400), câu hỏi `closed`, không dấu, không thư mới; Lan rồi Hùng: câu hỏi thứ hai thay câu hỏi thứ nhất (`closed`), link cũ không trả lời được, một thư mới | BR-100.36, BR-100.38 | F2 |
| AC-593 | Lịch `chosen` lúc 14:00 ngày 07/11; lịch `chosen` lúc 14:00 ngày 10/11 | Đổi người đích danh lúc 07/11 09:40 (lịch 10/11); lúc 07/11 08:00 (lịch 07/11) | Lịch 10/11: `answer_by` 08/11 09:40 (24 giờ sau, sớm hơn 2 giờ trước giờ hẹn); lịch 07/11: `answer_by` 12:00 (2 giờ trước giờ hẹn, sớm hơn 24 giờ sau); cùng công thức và cùng test như AC-500 | BR-100.39 | F2 |
| AC-594 | Lịch lúc 12:30, `Clock` 11:00 (hạn sớm hơn của hai mốc không sau lúc hỏi) | Đổi người đích danh | 200; câu hỏi `answer_by = asked_at`; `mail = too_late`; không thư; chi tiết: dấu `swap_unconfirmed` và trạng thái quá hạn; lịch không tự hoàn lại sau đó | BR-100.39 | F2 |
| AC-595 | Lịch `checked_in`, `held`, `in_service`, `completed`, `no_show`, `cancelled` | `POST` đổi; `GET` khoảng thả | 409 `DESK_BAD_STATUS` kèm `appointmentStatus` cho cả sáu; `awaiting_deposit` đổi được; sau "Bỏ check-in" lịch đổi được | BR-100.26 | F2 |
| AC-596 | Mọi lần đổi hợp lệ ở AC-585 đến AC-589 | Đọc `appointment_items.price_vnd`, `reschedule_count`, `resource_bookings` | Giá không đổi (BR-12); `reschedule_count` không tăng; đặt chỗ cũ `released`, đặt chỗ mới `active`; ghế cũ giữ khi còn trống, ghế khác cùng loại khi không (đầu ra khớp thứ tự BR-57); không còn đặt chỗ `active` nào trùng nhau | BR-100.30 | F2 |
| AC-597 | Hai lễ tân; `lich-tuan` và `lich-van` | Cùng lúc thả cả hai vào Lan 15:00 Ghế 2; hai lễ tân cùng đổi `lich-tuan` với cùng `version` | Hai lịch khác nhau: một 200, một 409 `DESK_NOT_FREE`; cùng lịch: một 200, một 409 `DESK_STALE`; không 500; kiểm bằng integration trên PostgreSQL thật | BR-100.54, BR-100.55 | F2 |
| AC-598 | Lịch hai mục, mục 1 `chosen` Mai, mục 2 `any` Mai; kéo chéo mục 1 sang Lan và lùi 15 phút | `POST` kèm `askCustomer: true` | Một lần kiểm, một transaction; mục 1 sang Lan, cả hai mục lùi 15 phút; một câu hỏi; `version` tăng đúng 1; lỗi ở mục 2 thì mục 1 cũng không đổi và không có câu hỏi | BR-100.37 | F2 |

### Hỏi ý khách (F2)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-599 | `lich-ngoc` đã đổi sang Lan, link trong thư | `GET /v1/sites/toc-may/replies/{token}` không đăng nhập | 200 `source = desk`, `kind = swap`, `state = open`, `current` (giờ, dịch vụ, Lan), `previous` (giờ, Mai), `proposal` rỗng, `answerBy`, `branch` (tên, số điện thoại); không có lý do nghỉ, ghi chú, tên khách khác | BR-100.43 | F2 |
| AC-600 | Như AC-599 | `POST` `{answer: 'agree'}` | 200; câu hỏi `agreed`, `answered_via = email`; chi tiết `marks` rỗng; lịch giữ nguyên Lan; `version` tăng 1; một sự kiện realtime | BR-100.42, BR-100.46 | F2 |
| AC-601 | Như AC-599 | `POST` `{answer: 'reschedule'}` | 200 `{state: 'answered', answer: 'reschedule'}`; câu hỏi `reschedule_requested`; lịch **không** đổi (vẫn Lan, giờ mới); chi tiết `marks = ['wants_other_time']`; `reschedule_count` không tăng; một sự kiện realtime; `GET` lại: `state = answered`, `branch.phone` có | BR-100.42 | F2 |
| AC-602 | Link của câu hỏi lịch lễ tân; link của nghỉ phép (AC-506) | `POST` `decline` vào link lễ tân; `reschedule` vào link nghỉ phép; trả lời lạ; không `answer` | 400 `INVALID_VALUE` ở `answer` cho ba trường hợp đầu; `REQUIRED` cho trường hợp cuối; `agree` ở cả hai nguồn hoạt động (link nghỉ phép không đổi hành vi) | BR-100.43 | F2 |
| AC-603 | Câu hỏi quá `answer_by`; đã trả lời; đã `closed` (lịch đổi tiếp, hủy, check-in); hai `POST` cùng lúc | `GET` và `POST` | Quá hạn: `GET` `state = expired`, `POST` 409 `REPLY_NOT_OPEN` `state = expired`; đã trả lời: `answered`; đã đóng: `closed`; cùng lúc: một 200, một 409 | BR-100.43, BR-100.45 | F2 |
| AC-604 | Token đổi một ký tự; `questionId` không có; link của cơ sở khác (dùng ở `la-sen`); link của lần hỏi trước; chữ ký của link lễ tân ghép với `id` của một cách xử lý nghỉ phép, và ngược lại | `GET` và `POST` | 410 `REPLY_LINK_INVALID` cho cả sáu, cùng thân, không phân biệt lý do; link nghỉ phép hợp lệ vẫn mở bình thường (hai nguồn dùng chung một khóa HMAC nhưng khác tiền tố chữ ký) | BR-100.43 | F2 |
| AC-605 | Câu hỏi `asked` (quá hạn hoặc chưa); câu hỏi `reschedule_requested`; không có câu hỏi mở; câu hỏi `agreed` | `POST` ghi nhận khách đồng ý kèm `note`; thiếu `note`; `note` 201 ký tự | Hai trường hợp đầu: 200, `agreed`, `answered_via = phone`, người ghi nhận, dấu mất, `version` tăng; hai trường hợp sau: 409 `DESK_QUESTION_NOT_OPEN`; thiếu `note` `REQUIRED`; 201 ký tự `TOO_LONG` | BR-100.44 | F2 |
| AC-606 | Câu hỏi mở của `lich-ngoc` | Đổi giờ tiếp; check-in; hủy; không đến (lịch khác nhau) | Mỗi trường hợp: câu hỏi `closed`, `marks` rỗng, link `state = closed`; câu hỏi `agreed` không bị đổi | BR-100.45, BR-100.52 | F2 |
| AC-607 | Cơ sở bị khóa; hết gói; dùng thử; quá 60 yêu cầu mỗi phút theo IP | Mở link và trả lời | Khóa: 403 `TENANT_LOCKED`; hết gói và dùng thử: vẫn 200; quá giới hạn: 429 `RATE_LIMITED` kèm `Retry-After`; `POST` kiểm `Origin` | BR-100.43 | F2 |
| AC-608 | Thư hỏi ý của AC-589 | Đọc thư | Tiêu đề `Lịch của bạn đã đổi sang Lan: bạn có đồng ý?`; nội dung nêu giờ cũ và mới, Mai và Lan, giá 200.000 ₫ giữ nguyên, hạn trả lời, hai nút "Đồng ý" và "Chọn lại giờ" cùng trỏ `https://toc-may.{domain}/reply/{questionId}.{chữ ký}`, câu "không tự hủy khi quá hạn"; việc gửi thư là `secret` | BR-100.41, BR-100.64 | F2 |

### Check-in, không đến, hủy (F2)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-609 | `lich-ngoc` (`confirmed`, 11:00 hôm nay); `lich-phuc` (hôm qua); một lịch ngày 08/11 | `POST` check-in `lich-ngoc` lúc 08:00; lần hai; check-in `lich-phuc` và lịch 08/11 | Lần một: 200 `checked_in` dù còn ba giờ nữa tới giờ hẹn, `checked_in_at = Clock`, `version` tăng 1; lần hai: 409 `DESK_BAD_STATUS`; ngày khác hôm nay: 409 `DESK_NOT_TODAY` | BR-100.47 | F2 |
| AC-610 | `lich-ha` đã `checked_in`; lịch `in_service`; lịch `confirmed` | `POST` bỏ check-in | `checked_in` → 200 `confirmed`, `checked_in_at` rỗng, đặt chỗ vẫn `active`; `in_service`: 409 `DESK_BAD_STATUS`; `confirmed`: 409 `DESK_BAD_STATUS` | BR-100.48 | F2 |
| AC-611 | `lich-phuc` (hôm qua, chưa check-in); `lich-tuan` lúc 09:30 hôm nay; lịch `checked_in` | `POST` không đến `lich-phuc`; `lich-tuan` với `Clock` 08:00, 09:29, 09:30; lịch `checked_in` | `lich-phuc`: 200 `no_show`, đặt chỗ `released`; `lich-tuan` 08:00 và 09:29: 409 `DESK_TOO_EARLY` kèm `startsAt`; đúng 09:30: 200; `checked_in`: 409 `DESK_BAD_STATUS`; `customers.requires_deposit` không đổi | BR-100.49 | F2 |
| AC-612 | `lich-van` (`confirmed`, có email); lịch `checked_in`; lịch `completed` | `POST` hủy không `reason`; `reason` 201 ký tự; `reason` hợp lệ | `REQUIRED`; `TOO_LONG`; 200 `cancelled`, `cancelled_by = tenant`, `cancel_reason`, `cancelled_at = Clock`, mọi đặt chỗ `released`, giờ mở lại cho `GET` lịch và tìm giờ; `checked_in` hủy được; `completed`: 409 `DESK_BAD_STATUS`; thư báo hủy theo AC-647 | BR-100.50 | F2 |
| AC-613 | Lịch có cọc đã trả 100.000 (khoản `payments` `succeeded`) bị hủy; một lịch có `deposit_vnd` 100.000 chưa trả bị hủy | Đọc outbox, `refunds` và dòng lịch | Lịch đã trả: một sự kiện `appointment.cancelled` kèm `depositPaidVnd = 100000`, `refundPercent = 100`, `refundVnd = 100000` và một `refunds` `approved` 100.000 (AC-752); lịch chưa trả: `depositPaidVnd = 0`, không `refunds`; `deposit_vnd` giữ nguyên; lịch đã trả có bút toán `refund_approved` cùng transaction với việc hủy (AC-827), lịch chưa trả không có bút toán | BR-100.51 | F2 |
| AC-614 | Linh, Hùng (quản lý Quận 3), chủ cơ sở, An (Quận 7), Lan, tài khoản ngoài cơ sở | Gọi từng endpoint ghi (#5, #7 đến #12) | Linh, Hùng và chủ cơ sở: làm được; An: 404 `NOT_FOUND`; Lan: 403 `FORBIDDEN`; ngoài cơ sở: 404; mọi endpoint ghi đều kiểm `Origin` và trả 402, 403 theo BR-100.2 | BR-100.1, BR-100.2 | F2 |

### Thư đổi giờ và thư hủy (F2)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-643 | `lich-van` (Chị Vân, có email, `notified_starts_at` = 13:00), `Clock` 08:00 | `POST` dời sang 12:15 cùng Lan; chạy `OutboxRelay` lúc 08:00:30; chạy lúc 08:01 | Ghi một dòng `desk.time_changed` có `available_at` 08:01 cùng transaction; lúc 08:00:30 chưa có thư; lúc 08:01 một thư tới `van@example.com` nêu giờ cũ 13:00, giờ mới 12:15, Lan, giá giữ nguyên, số điện thoại chi nhánh; `notified_starts_at` = 12:15 | BR-100.65 | F2 |
| AC-644 | Như AC-643 | Dời sang 12:15 rồi hoàn tác về 13:00 trong 60 giây; dời sang 12:15 rồi 12:30 liền nhau; xử lý lại một sự kiện đã gửi | Hoàn tác: không có thư (giờ bằng `notified_starts_at`); dời hai lần: đúng một thư với giờ 12:30 và sự kiện còn lại bị bỏ qua; xử lý lại: không gửi hai lần; tên việc theo lịch hẹn và `version` | BR-100.65 | F2 |
| AC-645 | Chị Vân; Chị My (không email); khách lẻ; lịch bị hủy hoặc `checked_in` trong 60 giây sau khi dời | Đổi người "Bất kỳ ai" giữ nguyên giờ; check-in; bỏ check-in; không đến; dời giờ của Chị My và khách lẻ; xử lý `desk.time_changed` của lịch đã đổi trạng thái | Không thư nào; đổi người giữ nguyên giờ không ghi `desk.time_changed`; Chị My, khách lẻ không thư và không lỗi; lịch đã hủy hay `checked_in` lúc xử lý bị bỏ qua | BR-100.64, BR-100.65 | F2 |
| AC-646 | Lịch đặt trên trang khách (xác nhận), lịch tạo ở quầy, lịch dời ở AC-643, lịch có sẵn trước migration, lịch có nghỉ phép được duyệt dời giờ | Đọc `notified_starts_at` sau khi thư tương ứng gửi; duyệt nghỉ rồi lễ tân dời tiếp | Thư đặt lịch (cả hai kênh), thư đổi giờ và thư hỏi ý đổi người (BR-100.38) đặt cột bằng giờ hẹn đã nêu; lịch có sẵn lấy `starts_at`; thư "Lịch đã đổi" của nghỉ phép báo giờ mới thì đặt cột, và duyệt nghỉ không ghi `desk.time_changed`; lễ tân dời sau đó thì thư đổi giờ nêu giờ do nghỉ phép làm giờ cũ | BR-100.66 | F2 |
| AC-647 | `lich-van` (có email) hủy với `reason` "Khách báo bận 7f3a"; lịch có cọc đã trả 100.000 | `POST` hủy; chạy `OutboxRelay` | Một thư tới `van@example.com` ngay, tiêu đề `Lịch 13:00 ngày 07/11 đã được hủy`, nêu tiệm hủy, mời đặt lại, số điện thoại chi nhánh; thân thư không chứa "7f3a" hay lý do; lịch có cọc đã trả thì thêm "Tiệm hoàn 100% tiền cọc (100.000 ₫)"; xử lý lại không gửi hai lần | BR-100.67 | F2 |
| AC-648 | Chị My (không email) và khách lẻ; bộ gửi thư lỗi | `POST` hủy từng lịch | 200 `cancelled`; không thư, không lỗi; khi bộ gửi lỗi thì hủy vẫn 200 và thư thử lại tối đa 5 lần (BR-66) | BR-100.64, BR-100.67 | F2 |
| AC-649 | `lich-ngoc` (`chosen` Mai, có email) | Kéo chéo sang Lan lúc 11:15 kèm `askCustomer`; chạy `OutboxRelay` sau 60 giây | Một thư hỏi ý (nêu giờ mới); không có thư "Đã đổi giờ"; `notified_starts_at` = 11:15 | BR-100.65, BR-100.66 | F2 |
| AC-650 | Salon Tóc Mây, Quận 3 | `GET` danh sách để tạo lịch của Quận 3 (lễ tân); sau khi bỏ "Nhận đặt online" của Cắt tóc, ngừng một dịch vụ, xóa một biến thể và gỡ một cột | `staff` là Mai, Lan, Hùng theo thứ tự cột; `services` theo thứ tự nhóm, mỗi dịch vụ có biến thể kèm `minutes` của phần khách thấy và `staffIds` đúng kỹ năng; Cắt tóc vẫn có dù không nhận đặt online; dịch vụ đã ngừng, biến thể đã xóa, người đã gỡ cột và người của chi nhánh khác không có | BR-100.68 | F4 |
| AC-651 | Chủ cơ sở, quản lý Quận 3, lễ tân Quận 3, Lan (kỹ thuật viên), tài khoản ngoài cơ sở, chi nhánh ngoài phạm vi, chi nhánh đã ngừng dùng, thiếu `branchId` | `GET` danh sách để tạo lịch | Chủ cơ sở, quản lý, lễ tân: 200; Lan: 403 `FORBIDDEN`; ngoài cơ sở: 404; chi nhánh ngoài phạm vi: 404; đã ngừng dùng: 409 `BRANCH_ARCHIVED`; thiếu `branchId`: 400 `VALIDATION_FAILED` ở `branchId` | BR-100.1, BR-100.3, BR-100.68 | F4 |

### Phiên bản, đồng thời, cô lập (F1, F2)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-615 | Dòng `appointments` có sẵn; mỗi đường ghi lịch hẹn: lễ tân (bảy thao tác), giữ chỗ, xác nhận, trả lời link, ghi nhận khách đồng ý, job dọn giữ chỗ, duyệt nghỉ | Chạy từng đường, đọc `version` | Dòng có sẵn có `version = 1`; mỗi transaction ghi tăng đúng 1 (không tăng hai lần cho một transaction nhiều bước); transaction lùi không đổi `version`; `check (version >= 1)` | BR-100.53 | F1 |
| AC-616 | `version` cũ ở từng endpoint ghi (#7 đến #12) | `POST` | Mỗi endpoint: 409 `DESK_STALE` kèm `currentVersion`, không ghi gì, không outbox; `version` đúng thì làm được; thiếu `version`: 400 `REQUIRED` | BR-100.54 | F2 |
| AC-617 | Kéo hai lịch có khóa chéo (hai thao tác khóa tài nguyên theo thứ tự ngược nhau, ép bằng điểm dừng trong test) | Hai `POST move` cùng lúc | Postgres hủy một giao dịch (`40P01`): 409 `DESK_RETRY`, không ghi gì; thao tác kia xong thì làm lại: 200 | BR-100.55 | F2 |
| AC-618 | Cơ sở A và B có lịch hẹn và câu hỏi (tên khách, ghi chú và `note` của B mang `MARK_B`) | Catalog (AC-400, AC-409); `GET` lịch, chi tiết, khoảng thả của A; cùng lời gọi bằng B; `id` của B bằng phiên của A cho mọi endpoint; ghi dòng cho A với `tenant_id` của B | `appointment_questions` có `ENABLE` và `FORCE` RLS, policy theo BR-68.6, có dòng của cả A và B; thân của A không có `MARK_B`; id của B trả 404 như id không có; ghi sai cơ sở bị `42501`; tạo lịch bằng `customer.id` hay `staffId` của B: 404 | BR-100.4, BR-68.6 | F1, F2 |
| AC-619 | Các route #1 đến #12 và #15 | Bảng ca cô lập (AC-417) | Mọi route nằm trong `ROUTES` (slug và id của B), không nằm trong `EXEMPT`; thêm route mà thiếu ca làm AC-417 đỏ; bộ kiểm điều kiện AC-427 chạy cho các truy vấn mới; schema Zod không có `tenantId` (AC-418) | BR-68.11 | F1, F2 |
| AC-620 | Các đường ghi mới ở F2 (tạo, đổi, ghi nhận, check-in, bỏ check-in, không đến, hủy, trả lời link) | Chạy từng đường với hai socket đã subscribe | Mỗi đường: một sự kiện `appointment.changed` sau commit, đúng `dates`; lỗi 409 không phát; socket của cơ sở khác không nhận | BR-100.59, BR-100.60, BR-100.61 | F2 |

### Màn hình (F3, F4)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-621 | Lễ tân, lịch mẫu | Mở `/app/toc-may/calendar` | Kiểu Nhân viên mặc định; cột Mai, Lan, Hùng kèm "n lịch"; đổi kiểu và ngày ghi `?view=&date=&branch=` và còn sau khi tải lại; đổi kiểu giữ ngày; bộ chọn chi nhánh khi có từ hai chi nhánh trong phạm vi; đường "bây giờ" theo `now` của API | BR-100.5, BR-100.6, BR-100.11 | F3 |
| AC-622 | Lịch ở đủ trạng thái và có dấu | Xem lịch | Mỗi trạng thái có kiểu riêng và chữ cho trình đọc màn hình, không chỉ màu; đoạn Chờ có vạch chéo ở kiểu Nhân viên và liền khối ở kiểu Tài nguyên; dấu "Chưa xác nhận đổi người" và "Khách muốn đổi giờ" hiện bằng chữ; `held` có đếm ngược theo `holdExpiresAt` | BR-100.7, BR-100.8, BR-100.40 | F3 |
| AC-623 | Lan có `off_shift` và `leave` | Xem lịch; bấm ô mờ | Khoảng mờ vẽ và có chữ cho trình đọc ("Ngoài ca", "Nghỉ phép, chờ duyệt"...); khối đã có vẫn nằm trên khoảng mờ; bấm ô mờ không mở hộp tạo lịch | BR-100.9, BR-100.10 | F3 |
| AC-624 | Máy tính, iPad ngang, điện thoại 390×844 | Bấm một khối | Máy tính: bảng chi tiết bên phải; iPad ngang: ngăn trượt đè lên lịch; điện thoại: tab từng nhân viên và bấm khối mở MH-28 `/app/toc-may/appointments/{id}`; Esc đóng bảng và trả tiêu điểm về khối | BR-100.12 | F3 |
| AC-625 | Bảng chi tiết của `lich-ha`, `lich-ngoc`, lịch không email | Mở | Đúng nội dung của BR-100.12: giờ, các mục với người và tài nguyên, khách, số điện thoại, ghi chú, kênh đặt ("Trang đặt lịch", "Tại quầy", "Điện thoại"), nhãn "Chọn đích danh {Tên}" hay "Bất kỳ ai" ở từng mục, dấu chờ khách; nút theo `can` | BR-100.12, BR-100.13 | F3 |
| AC-626 | `lich-ngoc` `confirmed` hôm nay | Bấm "Check-in" rồi "Hoàn tác" trong 5 giây; để hết 5 giây | Check-in chạy ngay, toast kèm "Hoàn tác"; hoàn tác gọi bỏ check-in; hết 5 giây nút biến mất và "Bỏ check-in" vẫn ở bảng chi tiết; `DESK_STALE` tải lại, báo "Lịch này vừa được thay đổi. Đã tải lại." | BR-100.47, BR-100.48 | F3 |
| AC-627 | `lich-phuc` quá giờ; `lich-van` chưa tới giờ | Bấm "Không đến" | Chưa tới giờ: nút khóa kèm chữ "Chưa đến giờ hẹn."; quá giờ: `ConfirmDialog` "Đánh dấu {khách} không đến?", xác nhận mới ghi; `DESK_TOO_EARLY` có chữ riêng | BR-100.49 | F3 |
| AC-628 | `lich-van` | "Hủy lịch" | Hộp có ô "Lý do hủy" bắt buộc (lỗi dưới ô khi bỏ trống, tối đa 200 ký tự), nêu hoàn cọc 100% khi lịch có cọc đã trả ("Lịch này chưa có cọc đã trả." khi chưa) và câu "Khách có email sẽ nhận thư báo hủy"; xác nhận gọi #12, lịch biến khỏi lịch, toast | BR-100.50, BR-100.51, BR-100.67 | F3 |
| AC-629 | Lễ tân, Lan (kỹ thuật viên), gói hết hạn, bị khóa, dùng thử | Mở MH-24 và MH-28 | Lễ tân, quản lý, chủ cơ sở thấy "Lịch" ở menu; Lan: 403 trong khung; hết gói về Gói Sapio; khóa về trang khóa; dùng thử: danh sách việc cần chuẩn bị thay lịch, "Tạo lịch hẹn" khóa | BR-100.1, BR-100.2 | F3 |
| AC-630 | Một lễ tân sửa lịch ở tab khác; socket phát sự kiện; mất kết nối | Xem lịch | Sự kiện có ngày đang xem: lịch và bảng chi tiết tự làm mới; sự kiện ngày khác: không tải lại; mất kết nối: dải báo; nối lại: tải lại ngày; sự kiện đến hai lần: không lỗi | BR-100.63 | F3 |
| AC-631 | Đang tải; ngày không có lịch; lỗi 5xx; 429; chi nhánh ngừng dùng | Mở MH-24 | Đúng chữ ở [Lịch lễ tân](../screens/front-desk.md#trạng-thái-của-mh-24) | BR-100.3 | F3 |
| AC-632 | Lễ tân bấm ô trống Lan 14:00 | Mở "Tạo lịch hẹn" | Ngăn trượt điền sẵn giờ 14:00 và Lan, "Khách yêu cầu đích danh" chưa tick; ở kiểu Tài nguyên chỉ điền giờ; điện thoại mở `/app/toc-may/appointments/new?date=&time=&staff=&branch=` | BR-100.25 | F4 |
| AC-633 | Hộp tạo lịch | Gõ số khách `0901000003`; gõ số mới; bấm "Khách vãng lai" | Tìm theo số đã chuẩn hóa ra Chị Quyên; số mới hiện biểu mẫu tên, số, email; khách vãng lai hiện "Khách lẻ", không đòi số; trùng số hay email: dải báo "Đã có khách với số này" kèm nút chọn hồ sơ đó | BR-100.14, BR-100.15, BR-100.16 | F4 |
| AC-634 | Hộp tạo lịch | Thêm đến 4 dịch vụ, đổi thứ tự, gỡ; tick "Khách yêu cầu đích danh"; gõ giờ 14:05 | Nút "Thêm dịch vụ" khóa ở 4; thứ tự theo lúc làm; tick chỉ có khi chọn người cụ thể; giờ lệch lưới nhận; mỗi lần đổi, gọi kiểm trước (debounce, hủy request cũ) và hiện "Trống: {Người}, {Ghế}. Xong lúc {HH:mm}." hoặc lý do bằng chữ theo `reason` | BR-100.17, BR-100.18, BR-100.24 | F4 |
| AC-635 | Hộp tạo lịch | Bấm "Tạo lịch hẹn" rồi thử các lỗi `DESK_NOT_FREE`, `DESK_UNSKILLED`, `DESK_DATE_PAST`, `DESK_CUSTOMER_EXISTS`, `BOOKING_NOT_OPEN` | Thành công: hộp đóng, khối mới nằm đúng cột và giờ, toast ("Đã gửi email xác nhận" khi `mail = queued`); mỗi mã lỗi có chữ riêng theo bảng; đang gửi thì nút khóa, bấm hai lần chỉ gửi một | BR-100.20, BR-100.21 | F4 |
| AC-636 | Máy tính, tablet; lịch `any` | Bắt đầu kéo một khối | Gọi khoảng thả hợp lệ một lần; ô không hợp lệ tô `danger-soft`; thả vào ô hợp lệ: toast "Đã dời {Khách} sang {HH:mm}, {Tên}." kèm "Hoàn tác" 5 giây; thả vào ô không hợp lệ hay `DESK_NOT_FREE`: toast lý do, lịch về chỗ cũ; Esc huỷ kéo, không gọi API; ngón tay: nhấn giữ rồi kéo | BR-100.31, BR-100.32, BR-100.33 | F4 |
| AC-637 | `lich-ngoc` (`chosen` Mai) | Kéo sang cột Lan lúc 11:15 | `ConfirmDialog` "Đổi Chị Ngọc sang Lan?" nêu giờ, người, tài nguyên, giá, câu về email (hoặc "Khách chưa có email. Gọi khách rồi ghi nhận."); "Giữ như cũ" trả khối về chỗ cũ không gọi API; "Đổi sang Lan" gọi `POST` kèm `askCustomer`, khối mang dấu "Chưa xác nhận đổi người"; không có "Hoàn tác" | BR-100.34, BR-100.35 | F4 |
| AC-638 | Điện thoại và bàn phím | Mở bảng chi tiết, bấm "Đổi giờ, đổi người" | Hộp có ô người, ô giờ (gõ giờ lẻ), gợi ý các khoảng hợp lệ; cùng kiểm, cùng hộp hỏi lại và cùng "Hoàn tác" như kéo; làm được hoàn toàn bằng bàn phím; khối kéo được đọc bằng trình đọc màn hình với tên đầy đủ và gợi ý dùng nút này | BR-100.27 | F4 |
| AC-639 | `lich-ngoc` đã đổi, câu hỏi `asked`; `reschedule_requested` | Bấm "Ghi nhận khách đồng ý" | Hộp ghi chú bắt buộc; thành công thì dấu mất; `DESK_QUESTION_NOT_OPEN` tải lại bằng chữ "Lịch này không có đề nghị nào đang chờ khách."; quá hạn hiện "Quá hạn, gọi khách" kèm liên kết `tel:` | BR-100.40, BR-100.44 | F4 |
| AC-640 | Link trả lời hợp lệ của câu hỏi lễ tân ở 390×844 | Mở MH-64; bấm "Đồng ý"; mở lại; "Chọn lại giờ" | Hiện lịch đã đổi (người cũ, người mới, giờ), giá giữ nguyên, hạn trả lời, hai nút "Đồng ý" và "Chọn lại giờ"; "Đồng ý" hiện lời cảm ơn; mở lại hiện "Bạn đã trả lời: Đồng ý."; "Chọn lại giờ" hiện số điện thoại chi nhánh và liên kết `tel:`; link hết hạn, đã đóng, sai, 429: chữ riêng như bảng | BR-100.42, BR-100.43 | F4 |
| AC-641 | MH-24, MH-26, MH-27, MH-28 và MH-64 (nguồn lễ tân); 1440×900, 1024×768 (iPad ngang) và 390×844; sáng và tối | Playwright với axe | Không vi phạm mức nghiêm trọng; ngăn trượt và hộp thoại bẫy tiêu điểm, đóng bằng Esc; khối, dấu, khoảng mờ đều có tên cho trình đọc màn hình; chữ đạt tương phản 4,5 : 1 | BR-100.12 | F3, F4 |
| AC-642 | Cơ sở tạo mới bằng đăng ký, dữ liệu riêng | e2e: tạo lịch, kéo thả đích danh, trả lời bằng link lấy từ Mailpit, check-in, không đến, hủy; hai trình duyệt cùng xem một ngày | Mọi bước chạy đúng; trình duyệt thứ hai thấy thay đổi không cần tải lại; kéo hai khối vào cùng một chỗ ở hai trình duyệt: một thành công, một toast lỗi | BR-100.55, BR-100.63 | F4 |

## Liên quan

- Màn hình: [Lịch lễ tân](../screens/front-desk.md) (MH-24, MH-26, MH-27, MH-28), [Nghỉ phép](../screens/leave.md) (MH-64), [Danh sách màn hình](../screens/index.md)
- API: [Lịch lễ tân](../api/front-desk.md), [Nghỉ phép #13, #14](../api/leave.md#13-xem-đề-nghị-trang-khách)
- Bảng: `appointments`, `appointment_items`, `resource_bookings`, `appointment_questions` trong [ERD](../architecture/erd.md#7-đặt-lịch); giờ trống: [Thuật toán](../architecture/availability-algorithm.md) (`checkStart`, `checkChainStart`)
- Quy tắc gốc: BR-30 đến BR-33 trong [Quy tắc nghiệp vụ](./business-rules.md); thao tác đổi lịch dùng chung: [Nghỉ phép, BR-99.38](./leave.md#module-thao-tác-đổi-lịch-br-9938)
