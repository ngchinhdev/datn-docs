---
title: Nghỉ phép
description: Nhân viên gửi đơn nghỉ; đơn chờ duyệt chặn đặt lịch mới, đơn đã duyệt trừ giờ làm; người duyệt xử lý từng lịch bị ảnh hưởng (đổi người, dời giờ, hủy), hỏi ý khách khi cần, rồi duyệt trong một transaction.
---

## Phạm vi

| Có trong tính năng này | Ở tính năng khác |
|---|---|
| Đơn nghỉ: gửi, rút, xem; nghỉ cả ngày hoặc vài giờ (MH-36, MH-39) | Hủy một kỳ nghỉ đã duyệt: mục "Để sau" |
| Chặn đặt lịch mới khi đơn chờ duyệt, trừ giờ làm khi đơn đã duyệt | Giờ trống: [Thuật toán tính giờ trống](../architecture/availability-algorithm.md). Ô "Nghỉ phép" trên lưới ca: [Xếp ca](./shifts.md) (MH-38) |
| Lịch bị ảnh hưởng và ba cách xử lý: đổi người, dời giờ, hủy và báo khách (BR-34, MH-40) | Hoàn cọc khi cơ sở hủy (BR-24): [Đặt cọc và hoàn cọc](./deposit.md) (BR-102.34) |
| Hỏi ý khách: email có link, trang trả lời công khai, ghi nhận qua điện thoại (BR-33, MH-64) | Khách tự đổi hoặc hủy (BR-08): đổi và hủy lịch. "Chọn lại giờ" (BR-32): [Lịch lễ tân](./front-desk.md) |
| Duyệt, từ chối, thư cho khách và nhân viên, nhật ký `leave.approved`, `leave.rejected` | Danh sách "Cần xếp lại" khi bớt ca, đổi giờ mở cửa, tạm ngưng tài nguyên, bỏ kỹ năng: mục "Để sau" |
| Module thao tác đổi người, dời giờ, hủy do cơ sở, dùng chung với màn Lịch | Kéo thả trên màn Lịch (MH-26, MH-27, BR-32): [Lịch lễ tân](./front-desk.md) |

## Để sau

| Việc | Vì sao để sau | Làm cùng |
|---|---|---|
| Hủy một kỳ nghỉ đã duyệt (người gửi hoặc người duyệt) | Phải trả lại giờ cho người đó và hoàn các lịch đã đổi, cần quy tắc riêng | |
| Gửi đơn thay người khác | Mỗi đơn do chính người nghỉ gửi (BR-99.1) | |
| Danh sách "Cần xếp lại": bớt ca (BR-96.16), giờ mở cửa mới (BR-93.15), tạm ngưng tài nguyên (BR-93.26, BR-37), bỏ kỹ năng (BR-95.24) | Mục này dùng lại MH-40 và module thao tác của BR-99.38; chỉ khác nguồn của danh sách lịch | Sau [Lịch lễ tân](./front-desk.md) |
| Thông báo cho người duyệt khi có đơn mới | Số đơn chờ ở menu (BR-99.40) là đủ | |
| Số ngày phép năm, loại nghỉ (phép năm, ốm) | Ngoài phạm vi đồ án | |

## Hạn chế

| Hạn chế | Hệ quả |
|---|---|
| Đơn chờ duyệt đã hết hạn (BR-99.12) vẫn là `pending` trong DB, nên vẫn giữ chỗ trong exclusion constraint `leave_requests_no_overlap` (BR-99.9) | Xin lại đúng khung giờ đã qua trong hôm nay (đơn 09:00–12:00 chưa ai duyệt, xin lại 09:00–12:00 lúc 13:00) bị 409 `LEAVE_OVERLAP` kèm `leaveRequestId` của đơn hết hạn. Khung giờ không chồng thì gửi được; người gửi rút đơn hết hạn (#4) thì gửi lại được |
| Duyệt (#11) khóa đơn rồi các tài nguyên của chi nhánh theo thứ tự `id` (BR-99.30), nhưng một thao tác khác (giữ chỗ, lưu ca) lấy các khóa theo thứ tự khác vẫn có thể khóa chéo với nó | Postgres hủy một trong hai (`40P01`). Nếu là lần duyệt thì 409 `LEAVE_APPROVE_RETRY`, không áp gì, và MH-40 nói "Thử duyệt lại sau giây lát"; duyệt lại thì được |

## Khái niệm

| Tên | Trong code | Nghĩa |
|---|---|---|
| Đơn nghỉ | `leave_request` | Một lần xin nghỉ của một nhân viên: khoảng nghỉ, lý do, trạng thái |
| Khoảng nghỉ | `startsAt`, `endsAt` | Nửa mở `[startsAt, endsAt)`, lưu UTC. Cả ngày hoặc vài giờ (BR-99.6) |
| Trạng thái đơn | `status` | `pending` chờ duyệt, `approved` đã duyệt, `rejected` từ chối, `withdrawn` đã rút; thêm `expired` tính lúc đọc (BR-99.12) |
| Lịch bị ảnh hưởng | `affected appointment` | Lịch hẹn có mục của người nghỉ mà đoạn Chuẩn bị hoặc Làm chạm vào khoảng nghỉ (BR-99.17) |
| Cách xử lý | `leave_handling`, `kind` | Một dòng cho một lịch bị ảnh hưởng: `swap` (đổi người, cùng giờ), `move` (dời giờ), `cancel` (hủy và báo khách) |
| Kế hoạch | | Tập cách xử lý của một đơn. Lưu trên đơn; lịch thật chưa đổi cho tới lúc duyệt (BR-99.20) |
| Chưa xử lý | `unhandled` | Lịch bị ảnh hưởng chưa có cách xử lý, hoặc cách xử lý chưa đủ điều kiện duyệt (BR-99.29) |
| Hỏi ý khách | `consent` | Đề nghị gửi khách khi đổi người cho khách chọn đích danh, và mọi lần dời giờ (BR-99.24). Trạng thái `not_needed`, `asked`, `agreed`, `declined` |
| Hạn trả lời | `answerBy` | Mốc khách phải trả lời (BR-99.26) |
| Link trả lời | `replyToken` | Link ký trong thư hỏi ý, dùng một lần, mở trang MH-64 (BR-99.27) |
| Thao tác đổi lịch | `AppointmentChanges` (`apps/api/src/appointment-changes/`) | Module đổi người (`swap`), dời giờ (`move`), hủy do cơ sở (`cancel`); trả `NOT_FREE`, `UNSKILLED` hoặc `GONE` (lịch không còn có mục của người đó, hay không còn đổi được) (BR-99.38) |

## Quy tắc

### Quyền và gói (BR-99.1 đến BR-99.5)

| Mã | Quy tắc |
|---|---|
| BR-99.1 | **Gửi đơn:** thành viên có cột lịch (BR-95.10), ở mọi vai trò, kể cả quản lý và chủ cơ sở, tự gửi ở MH-36. Đơn luôn là của chính người gửi; không có thao tác tạo đơn thay người khác. Thành viên không có cột lịch: 403 `FORBIDDEN` |
| BR-99.2 | **Xem, duyệt, từ chối** (MH-39, MH-40): chủ cơ sở với mọi đơn; quản lý với đơn của nhân viên có cột lịch đang ở chi nhánh trong phạm vi của quản lý (BR-95.3), phạm vi "tất cả" thì mọi đơn. Đơn ngoài phạm vi: 404 `NOT_FOUND`. Lễ tân và kỹ thuật viên không xem danh sách đơn (403 `FORBIDDEN`); họ chỉ xem đơn của chính mình |
| BR-99.3 | **Đơn của chính mình:** quản lý không duyệt, không từ chối đơn do chính mình gửi (409 `LEAVE_OWN_REQUEST`); chủ cơ sở thì được. Quản lý khác trong phạm vi duyệt được đơn của một quản lý |
| BR-99.4 | **Rút đơn:** người gửi rút đơn của mình khi đơn còn chờ duyệt. Đơn thành `withdrawn`, kế hoạch bị bỏ, khoảng nghỉ mở lại (BR-99.15), khách đã được hỏi ý nhận thư báo lịch giữ nguyên (BR-99.36). Đơn đã duyệt hoặc đã quyết: 409 `LEAVE_NOT_PENDING`. Người khác, kể cả chủ cơ sở, không rút hộ: 404 `NOT_FOUND` |
| BR-99.5 | Gói hết hạn (BR-82): 402 `SUBSCRIPTION_EXPIRED`; cơ sở bị khóa (BR-75): 403 `TENANT_LOCKED`. Nghỉ phép có ở mọi gói và khi dùng thử (BR-81). Tài khoản không phải thành viên đang làm, kể cả người đã gỡ: 404 `NOT_FOUND` |

### Khoảng nghỉ (BR-99.6 đến BR-99.12)

| Mã | Quy tắc |
|---|---|
| BR-99.6 | Hai dạng. **Cả ngày:** một đến 14 ngày liền nhau (`lastDate` không quá `firstDate` cộng 13 ngày). **Vài giờ:** một ngày, từ `from` đến `to`, bước 15 phút, `to` sau `from`, `to` có thể là `24:00`. Sai dạng: 400 `VALIDATION_FAILED` |
| BR-99.7 | Ngày và giờ tính theo múi giờ của chi nhánh có cột lịch của người nghỉ (BR-93.6). Cả ngày là từ 00:00 ngày đầu đến 00:00 sau ngày cuối. Hai thời điểm lưu `timestamptz` UTC (`starts_at`, `ends_at`), cột `all_day` ghi dạng. Đơn gắn với người, không gắn chi nhánh: đổi chi nhánh có cột lịch (BR-95.13) thì đơn còn nguyên, và giờ của người đó bị trừ ở chi nhánh nào cũng vậy |
| BR-99.8 | Ngày đầu từ hôm nay tới hôm nay cộng 84 ngày theo giờ chi nhánh, cùng mốc `editableRange` của Xếp ca (BR-96.10). Ngày đầu đã qua: 409 `LEAVE_DATE_PAST`; xa hơn: 409 `LEAVE_DATE_TOO_FAR`. Ngày chi nhánh đóng cửa hay người đó không có ca vẫn gửi được |
| BR-99.9 | Khoảng nghỉ không chồng khoảng của đơn khác đang chờ duyệt hoặc đã duyệt của cùng người: 409 `LEAVE_OVERLAP` kèm `leaveRequestId` của đơn kia. DB giữ bằng exclusion constraint (hai yêu cầu cùng lúc: một thành công, một 409). Hai khoảng nối liền nhau thì hợp lệ |
| BR-99.10 | Lý do bắt buộc, sau khi cắt khoảng trắng hai đầu dài 1 đến 200 ký tự. Chủ cơ sở và quản lý trong phạm vi thấy lý do; khách không bao giờ thấy |
| BR-99.11 | Trạng thái: `pending → approved \| rejected \| withdrawn`. Đơn đã quyết không đổi trạng thái nữa. `decided_by` và `decided_at` ghi người và lúc duyệt hoặc từ chối; `reject_reason` ghi lý do từ chối (1 đến 200 ký tự) |
| BR-99.12 | Đơn `pending` mà `ends_at` không sau `Clock.now()` được trả với `status = 'expired'` (tính lúc đọc, không có job). Đơn này không duyệt và không từ chối được (409 `LEAVE_ENDED`), không tính vào số đơn chờ (BR-99.40) và không chặn giờ trống |

### Giờ trống (BR-99.13 đến BR-99.16)

| Mã | Quy tắc |
|---|---|
| BR-99.13 | **Đơn chờ duyệt** chặn đặt lịch mới với người đó trong khoảng xin nghỉ: tìm giờ và giữ chỗ mới trên trang khách, lễ tân tạo lịch, đổi người, đổi giờ. Lịch đã có của người đó giữ nguyên tới lúc duyệt. **Giữ chỗ lập trước khi gửi đơn vẫn xác nhận được**, vì xác nhận không tính lại giờ trống (BR-98.22); lịch đó vào danh sách bị ảnh hưởng (BR-99.18, BR-99.19). Khách chọn "Bất kỳ ai" không bao giờ được xếp người đang có đơn chờ duyệt trùng giờ |
| BR-99.14 | **Đơn đã duyệt** trừ khoảng nghỉ khỏi giờ làm của người đó (`avail`, BR-97.5) ở mọi nơi tính giờ trống. Thêm: trừ khỏi giờ của người đó ở Xếp ca (ô "Nghỉ phép", dòng "không ai trực", BR-35) và khỏi mẫu số của tỉ lệ lấp đầy (BR-47). Đơn chờ duyệt không đổi hai chỗ sau, vì giờ làm chưa mất |
| BR-99.15 | Đơn bị từ chối, đã rút hoặc hết hạn không trừ, không chặn gì: khoảng đó mở lại ngay khi đơn rời trạng thái chờ duyệt |
| BR-99.16 | Thành viên bị gỡ (BR-95.7) hay ngừng nhận khách (BR-95.14) thì đơn **chờ duyệt** của người đó thành `withdrawn` trong cùng transaction, như việc xóa ca chưa bắt đầu (BR-96.18); khách đã được hỏi ý nhận thư giữ nguyên. Đơn đã duyệt giữ nguyên |

### Lịch bị ảnh hưởng (BR-99.17 đến BR-99.19)

| Mã | Quy tắc |
|---|---|
| BR-99.17 | Lịch bị ảnh hưởng là lịch hẹn ở trạng thái `confirmed`, `awaiting_deposit` hoặc `checked_in`, có mục của người nghỉ mà một đặt chỗ `active` loại `prep` hoặc `work` của người đó chạm khoảng nghỉ (giao khác rỗng; khoảng nửa mở nên chạm đầu cuối không tính). Đoạn Chờ và Dọn dẹp, lịch đã hủy, `held`, `in_service`, `completed`, `no_show`, `expired` không tính. Lịch chung nhiều mục chỉ tính một lần |
| BR-99.18 | Số lịch bị ảnh hưởng tính **lúc đọc** cho đơn chờ duyệt; lịch mới phát sinh (như giữ chỗ lập trước khi gửi đơn rồi xác nhận sau) và lịch khách tự hủy hay tự đổi vào hoặc ra khỏi danh sách ở lần đọc kế. Đơn đã duyệt hoặc từ chối giữ số chốt lúc quyết (`affected_count`); đơn đã rút không có số |
| BR-99.19 | Giữ chỗ (`held`, còn hạn, BR-07) chạm khoảng nghỉ không phải lịch bị ảnh hưởng, nhưng chặn duyệt tới khi giữ chỗ được xác nhận (thành lịch bị ảnh hưởng chưa xử lý) hoặc hết hạn (BR-99.29). Xem trước ở MH-36 dùng cùng phép tính, không kèm số điện thoại của khách (BR-36). Chi tiết đơn (#7), chỉ chủ cơ sở và quản lý gọi được, trả kèm số điện thoại của khách để MH-40 có nút "Gọi khách" |

### Cách xử lý từng lịch (BR-99.20 đến BR-99.28)

| Mã | Quy tắc |
|---|---|
| BR-99.20 | Người duyệt chọn **một** cách cho mỗi lịch bị ảnh hưởng: đổi người, dời giờ hoặc hủy và báo khách. Hệ thống lưu thành kế hoạch trên đơn (bảng `leave_handlings`, một dòng mỗi lịch). Lịch thật (`appointment_items`, `resource_bookings`) chưa đổi cho tới lúc duyệt. Chọn lại thay dòng cũ; hoàn tác xóa dòng |
| BR-99.21 | **Đổi người, cùng giờ.** Người mới phải nhận khách trên lịch ở chi nhánh của lịch hẹn (BR-95.10), có kỹ năng mọi dịch vụ của các mục thay (BR-03), và còn trống đúng các khoảng mục chiếm theo `checkStart` của `scheduling-core`, tính trên lịch **sau các cách đã chọn cho lịch khác của cùng đơn** và trừ nghỉ phép của chính họ (BR-99.13, BR-99.14). Tài nguyên khác (ghế, giường) giữ nếu còn dùng được, không thì chọn tài nguyên khác cùng loại còn trống (BR-32). Gợi ý theo BR-57: cấp thấp nhất, rồi ít phút bận nhất. Giá, `staff_choice` giữ nguyên (BR-12) |
| BR-99.22 | **Dời giờ,** cùng người hoặc người khác. Giờ mới cùng ngày với giờ cũ (theo giờ chi nhánh), hợp lệ theo `checkStart` (giờ mở cửa, ca, nghỉ phép, kỹ năng, lịch khác). Gợi ý tối đa 5 giờ trống gần giờ cũ nhất trong ngày, mỗi giờ kèm người; gần nhất theo khoảng cách tới giờ cũ, cách đều thì giờ sớm hơn trước. Dời cả lịch hẹn, các mục giữ khoảng cách như cũ. Giá giữ nguyên (BR-12); `reschedule_count` không tăng (BR-08 chỉ đếm khách tự đổi) |
| BR-99.23 | **Hủy và báo khách.** Cơ sở hủy: lịch hẹn `cancelled`, `cancelled_by = 'tenant'`, `cancel_reason = 'Nhân viên nghỉ phép'`, `cancelled_at = Clock.now()`, các `resource_bookings` thành `released`. Hủy cả lịch hẹn, kể cả mục của người khác. Cọc đã trả lớn hơn 0 thì cùng transaction tạo khoản hoàn 100% cọc đã trả theo BR-24 (BR-102.34, BR-102.36): người ghi nhật ký `deposit.refunded` là người duyệt. `deposit_vnd` giữ nguyên, không có bút toán sổ cái |
| BR-99.24 | **Cần hỏi ý khách** khi: (a) đổi người mà có mục của người nghỉ có `staff_choice = 'chosen'` (BR-31); (b) dời giờ, luôn luôn. **Không cần:** đổi người khi mọi mục của người nghỉ là `any`; hủy. Cần hỏi ý mà thiếu `consent` trong yêu cầu: 400 ở `consent`; không cần mà có `consent`: 400 `INVALID_VALUE` ở `consent` |
| BR-99.25 | Hai cách hỏi ý. **Gửi email hỏi ý** (`consent.by = 'email'`): thư có hai nút "Đồng ý", "Không đồng ý" mở MH-64. Khách chưa có email: 409 `LEAVE_NO_CUSTOMER_EMAIL`. **Ghi nhận khách đồng ý** (`consent.by = 'phone'`): dùng sau khi gọi điện, kèm ghi chú 1 đến 200 ký tự, ghi người ghi nhận; cách xử lý thành `agreed` ngay. Với cách đã gửi email, người duyệt cũng ghi nhận được bằng điện thoại khi khách chưa trả lời |
| BR-99.26 | **Hạn trả lời** (BR-33) là sớm hơn của hai mốc: 24 giờ sau lúc gửi, và 2 giờ trước giờ hẹn hiện tại của lịch. Hạn không sau lúc gửi (còn dưới 2 giờ tới giờ hẹn): không gửi email được, 409 `LEAVE_ASK_TOO_LATE`. Quá hạn mà khách chưa trả lời: MH-40 hiện "Quá hạn, gọi khách"; trạng thái này tính lúc đọc từ `answer_by`, hệ thống không có job và không tự hủy lịch |
| BR-99.27 | **Link trả lời** gắn một cách xử lý: `{handlingId}.{chữ ký}`, chữ ký là HMAC-SHA-256 (khóa riêng của máy chủ) trên `handlingId` và `asked_at`. Mở được MH-64 mà không cần đăng nhập; mỗi lần hỏi lại có `asked_at` mới nên link cũ hết hiệu lực. **Dùng một lần:** chỉ trả lời được khi cách xử lý đang `asked` và chưa quá hạn; "Đồng ý" thành `agreed` (`answered_via = 'email'`), "Không đồng ý" thành `declined`. Sau khi `declined`, lịch trở về chưa xử lý kèm chú thích; người duyệt chọn cách khác |
| BR-99.28 | Đổi cách xử lý hoặc hoàn tác một lịch bỏ mọi hỏi ý của lịch đó (kể cả đã `agreed`) và vô hiệu link cũ. "Chọn lại giờ" của BR-32 không có trong tính năng này; nó thuộc câu hỏi đổi người của [Lịch lễ tân](./front-desk.md) (BR-100.42) |

### Duyệt (BR-99.29 đến BR-99.33)

| Mã | Quy tắc |
|---|---|
| BR-99.29 | Chỉ duyệt được khi **mọi** lịch bị ảnh hưởng, tính lại lúc duyệt (kể cả lịch phát sinh sau khi người duyệt lập kế hoạch), có cách xử lý, và lịch cần hỏi ý đã `agreed`; không có giữ chỗ chạm khoảng nghỉ (BR-99.19). Thiếu: 409 `LEAVE_NOT_READY` kèm danh sách lịch và lý do `UNHANDLED`, `AWAITING_CUSTOMER`, `DECLINED`, `HOLDING`; không áp gì |
| BR-99.30 | Duyệt chạy trong **một transaction** có khóa đơn (`FOR UPDATE`) và khóa các tài nguyên liên quan theo thứ tự `id`. Đơn không còn `pending`: 409 `LEAVE_NOT_PENDING`. Hệ thống kiểm lại từng cách xử lý theo thứ tự giờ của lịch, mỗi cách trong một savepoint, bằng `checkStart` và bằng việc ghi thử: exclusion constraint của `resource_bookings` (BR-01) báo trùng. Cách nào không còn hợp lệ (người đã bận, hết ca, mất kỹ năng, lịch đã đổi hay hủy) thì **không áp gì cả**: transaction bỏ mọi thay đổi, xóa cách xử lý của các lịch đó (trở về "chưa xử lý"), rồi commit và trả 409 `LEAVE_HANDLING_FAILED` kèm danh sách lịch và lý do `UNSKILLED`, `NOT_FREE`, `CHANGED`. Postgres hủy lần duyệt để gỡ khóa chéo với một thao tác khác (`40P01`) thì không áp gì và trả 409 `LEAVE_APPROVE_RETRY`; duyệt lại được |
| BR-99.31 | Mọi cách hợp lệ thì áp cùng lúc trong transaction đó: đổi người (đổi `appointment_items.staff_resource_id`, thả các đặt chỗ cũ, ghi các đặt chỗ mới), dời giờ, hủy (BR-99.23); đơn thành `approved`, ghi `decided_by`, `decided_at`, `affected_count`. Cách xử lý của đơn đã duyệt giữ lại để xem, không sửa nữa |
| BR-99.32 | Cùng transaction ghi nhật ký `leave.approved` (BR-99.37) và các sự kiện outbox để gửi thư (BR-99.36). Thư lỗi không làm duyệt lỗi; gửi lại theo BR-66 |
| BR-99.33 | Lịch được xử lý khi duyệt không tạo thêm hỏi ý. Khách `agreed` mà trước lúc duyệt tự đổi hay hủy lịch (BR-08) thì lịch đó rời danh sách (BR-99.18) và cách xử lý của nó bị bỏ lúc duyệt |

### Từ chối (BR-99.34, BR-99.35)

| Mã | Quy tắc |
|---|---|
| BR-99.34 | Từ chối cần lý do (BR-99.11). Đơn thành `rejected`, ghi `affected_count`, kế hoạch bị bỏ (xóa các dòng `leave_handlings`), khoảng nghỉ mở lại. Lịch thật không đổi. Ghi nhật ký `leave.rejected` |
| BR-99.35 | Nhân viên nhận email kèm lý do từ chối. Khách đã được hỏi ý (đang `asked`, `agreed` hoặc `declined`) và có email nhận thư báo lịch giữ nguyên |

### Thư (BR-99.36)

| Mã | Quy tắc |
|---|---|
| BR-99.36 | Mọi thư đi qua outbox và `MailQueue` (T-09, BR-66); thư hỏi ý mang link nên là việc `secret`. Sự kiện outbox xử lý lại sau lỗi không gửi lại thư đã gửi: mỗi thư có tên việc riêng theo sự kiện, như thư "Đã đặt lịch" (BR-98.24). Khách không có email thì bỏ qua thư của khách (không phải lỗi) |

| Thư | Gửi khi | Tới | Nội dung |
|---|---|---|---|
| Hỏi ý đổi người, hỏi ý dời giờ | Lưu cách xử lý với `consent.by = 'email'` | Khách | Tiêu đề `{Người nghỉ} nghỉ {dd/mm}: bạn có đồng ý đổi sang {Người mới}?` hoặc `…dời lịch sang {HH:mm}?`. Nêu đề nghị, giữ giá, hạn trả lời, hai nút "Đồng ý" và "Không đồng ý" tới MH-64; nói rõ lịch không tự hủy khi quá hạn |
| Lịch đã đổi | Duyệt, với lịch đổi người cho khách chọn đích danh hoặc dời giờ | Khách | Người hoặc giờ mới, giá giữ nguyên. Lịch đổi người của khách "Bất kỳ ai" không gửi thư vì khách không chọn ai. Thư báo giờ mới thì khi gửi đặt `notified_starts_at` bằng giờ mới, để thư đổi giờ của [Lịch lễ tân](./front-desk.md) (BR-100.66) so với đúng giờ khách đã biết; dời giờ do nghỉ phép không ghi thư đổi giờ đó |
| Lịch đã hủy | Duyệt, với lịch bị hủy | Khách | Cơ sở hủy vì người làm nghỉ, mời đặt lại; có cọc đã trả thì thêm câu hoàn 100% cọc (BR-102.34, BR-102.39) |
| Lịch giữ nguyên | Từ chối hoặc rút đơn | Khách đã được hỏi ý | Đề nghị đã hủy bỏ, lịch giữ như cũ |
| Đơn đã duyệt | Duyệt | Nhân viên | Khoảng nghỉ đã duyệt |
| Đơn bị từ chối | Từ chối | Nhân viên | Khoảng nghỉ và lý do từ chối |

### Nhật ký (BR-99.37)

| Mã | Quy tắc |
|---|---|
| BR-99.37 | Duyệt ghi `leave.approved`, từ chối ghi `leave.rejected` (BR-63), đúng một dòng khi thành công, cùng transaction (BR-63.8). Người là người duyệt hoặc từ chối; đối tượng `leave_request`, `target_label` là `{tên hiển thị của người nghỉ}`. `data` giữ ngày địa phương để câu "Chi tiết" là hàm thuần. Rút đơn và các cách xử lý chưa duyệt không ghi nhật ký |

`data` và câu "Chi tiết" (BR-63.17):

| Mã | `data` | Chi tiết (ví dụ) |
|---|---|---|
| `leave.approved` | `staffName`, `firstDate`, `lastDate`, `from`, `to` (`null` là cả ngày), `swapped`, `moved`, `cancelled` | `Lan · Thứ Ba 10/11, cả ngày · đổi người 2, dời giờ 1, hủy 1` |
| `leave.rejected` | `staffName`, `firstDate`, `lastDate`, `from`, `to`, `reason` | `Hùng · Thứ Bảy 14/11, 14:00–17:00 · Lý do: Cuối tuần đông khách` |

Nhiều ngày viết `Thứ Ba 10/11 – Thứ Sáu 13/11`; số lượng bằng 0 thì bỏ khỏi câu (`đổi người 2, hủy 1`); đơn không có lịch bị ảnh hưởng thì `không có lịch bị ảnh hưởng`.

### Module thao tác đổi lịch (BR-99.38)

| Mã | Quy tắc |
|---|---|
| BR-99.38 | Ba thao tác đổi người (BR-99.21), dời giờ (BR-99.22) và hủy do cơ sở (BR-99.23) nằm trong **một module dùng chung**, để Duyệt nghỉ, màn Lịch (MH-26, MH-27, BR-32) và mục "Cần xếp lại" cùng gọi. Mỗi thao tác chạy trong `tx` của người gọi, không mở transaction riêng; trả kết quả có kiểu (đã đổi gì) hoặc lỗi có kiểu (`UNSKILLED`, `NOT_FREE`); không gửi thư và không ghi nhật ký, việc đó của người gọi. Gợi ý (người trống, giờ gần nhất) là hàm thuần của `scheduling-core` và `domain` |

### Xếp ca, menu và Cần xếp lại (BR-99.39 đến BR-99.41)

| Mã | Quy tắc |
|---|---|
| BR-99.39 | `GET` xem ca tuần ([Xếp ca #1](../api/shifts.md#1-xem-ca-tuần)) trả thêm `leave` ở mỗi ô: các khoảng nghỉ của người đó trong ngày thuộc đơn `pending` hoặc `approved`, mỗi khoảng `{ requestId, status, from, to }` (`null` là cả ngày). Giờ không ai trực của hàng "Mở cửa" trừ khoảng của đơn `approved` (BR-99.14). Đơn `pending` hiện nhãn "Chờ duyệt" nhưng không đổi giờ không ai trực |
| BR-99.40 | Menu "Nghỉ phép" ở nhóm Nhân sự cho chủ cơ sở và quản lý, kèm số đơn chờ duyệt (không tính `expired`) trong phạm vi của người xem. Mục "Xin nghỉ" cho thành viên có cột lịch (kỹ thuật viên ở thanh tab dưới) |
| BR-99.41 | Mục "Cần xếp lại" khi bớt ca, đổi giờ mở cửa, tạm ngưng tài nguyên hoặc bỏ kỹ năng dùng lại MH-40 và module của BR-99.38. Hai việc khác: nguồn danh sách lịch là sự kiện đó thay cho khoảng nghỉ, và nút "Xếp lại xong" thay "Duyệt nghỉ". Tính năng đó chưa làm; trang này không cần nó |

## Luồng

Gửi đơn:

```mermaid
sequenceDiagram
  participant T as Nhân viên (MH-36)
  participant A as Application service
  participant DB as PostgreSQL
  T->>A: GET preview (ngày, giờ)
  A->>DB: đọc lịch của người đó chạm khoảng nghỉ
  A-->>T: các lịch bị ảnh hưởng
  T->>A: POST leave-requests
  A->>DB: BEGIN, đặt app.tenant_id
  A->>DB: INSERT leave_requests (pending)
  alt trùng đơn khác (exclusion)
    A->>DB: ROLLBACK
    A-->>T: 409 LEAVE_OVERLAP
  else
    A->>DB: COMMIT
    A-->>T: 201
  end
  Note over DB: Từ lúc commit, giờ của người đó trong khoảng nghỉ không còn trống cho lịch mới (BR-99.13)
```

Xử lý một lịch cần hỏi ý khách:

```mermaid
sequenceDiagram
  participant M as Người duyệt (MH-40)
  participant A as Application service
  participant DB as PostgreSQL
  participant O as Outbox, MailQueue
  participant K as Khách (MH-64)
  M->>A: PUT handlings/{lịch} (swap hoặc move, consent email)
  A->>DB: kiểm bằng checkStart trên lịch sau các cách đã chọn
  A->>DB: ghi leave_handlings (asked, asked_at, answer_by), outbox_events
  A-->>M: 200
  O-->>K: email hỏi ý, link {handlingId}.{chữ ký}
  K->>A: GET replies/{token}
  A-->>K: đề nghị, hạn trả lời
  K->>A: POST replies/{token} (agree hoặc decline)
  A->>DB: asked → agreed hoặc declined (khóa dòng, dùng một lần)
  Note over M: MH-40 hiện "đã đồng ý" hoặc "chưa xử lý, khách không đồng ý"; lịch thật chưa đổi
```

Duyệt:

```mermaid
sequenceDiagram
  participant M as Người duyệt (MH-40)
  participant A as Application service
  participant DB as PostgreSQL
  M->>A: POST approve
  A->>DB: BEGIN, SELECT leave_requests FOR UPDATE
  A->>DB: tính lại lịch bị ảnh hưởng, đọc kế hoạch
  alt còn lịch chưa xử lý hoặc chưa được đồng ý
    A->>DB: ROLLBACK
    A-->>M: 409 LEAVE_NOT_READY
  else
    A->>DB: SAVEPOINT apply
    loop từng cách xử lý, theo giờ
      A->>DB: SAVEPOINT, ghi đổi người, dời giờ hoặc hủy
      DB-->>A: thành công hoặc trùng (exclusion)
    end
    alt có cách không còn hợp lệ
      A->>DB: ROLLBACK TO apply, xóa cách xử lý đó
      A->>DB: COMMIT
      A-->>M: 409 LEAVE_HANDLING_FAILED (danh sách lịch)
    else
      A->>DB: UPDATE đơn approved, INSERT audit_logs, INSERT outbox_events
      A->>DB: COMMIT
      A-->>M: 200
    end
  end
```

## Tiêu chí chấp nhận

Mỗi dòng là ít nhất một test; tên test bắt đầu bằng mã quy tắc (`it('BR-99.9: ...')`). Cột "Bước" là bước làm ra dòng đó ([kế hoạch](../../../sessions/plans/leave.md)): L1 là bảng, gửi, rút, đọc, lịch bị ảnh hưởng, giờ trống; L2 là cách xử lý, hỏi ý, duyệt, từ chối, thư; L3 là MH-39, MH-40; L4 là MH-36 và MH-64. Số thứ tự tiếp từ AC-471. Đồng hồ giả dùng `Clock`; ví dụ dùng `Clock` là Thứ Bảy 07/11/2026 08:00 giờ Việt Nam, 84 ngày sau là 30/01/2027. Dữ liệu mẫu: `toc-may` và `la-sen` như ở [Nhân sự](./staff.md#tiêu-chí-chấp-nhận) và [Xếp ca](./shifts.md), thêm lịch hẹn và đơn mẫu ở [Thử trong Scalar](../api/leave.md#thử-trong-scalar). Lan (kỹ thuật viên, ca 12:00–20:00 các ngày trong tuần), Mai (Thợ chính, 08:45–17:00), Hùng (quản lý, 10:00–20:00), tất cả ở Quận 3.

### Gửi, rút, đọc đơn (L1)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-471 | Lan đăng nhập, `Clock` 07/11 08:00 | `POST` đơn cả ngày `firstDate` 10/11, lý do "Việc gia đình" | 201; `status = pending`, `allDay = true`, `startsAt = 2026-11-09T17:00:00.000Z`, `endsAt = 2026-11-10T17:00:00.000Z`, `sentAt` là 08:00, `affectedCount = 4`; không có trường `resourceId` trong yêu cầu, và gửi thêm `resourceId` hay `tenantId`: 400 `INVALID_VALUE` ở trường đó | BR-99.1, BR-99.6, BR-99.7 | L1 |
| AC-472 | Chủ cơ sở, Hùng (quản lý), Lan, một lễ tân đã bật nhận khách, đều có cột lịch; Linh (lễ tân, không có cột lịch) | Mỗi người `POST` một đơn | Bốn người có cột lịch: 201, đơn thuộc cột lịch của chính người gửi; Linh: 403 `FORBIDDEN` | BR-99.1 | L1 |
| AC-473 | Hùng | `POST` vài giờ 14/11 từ `14:00` đến `17:00`; `from` `14:10`; `to` bằng `from`; `to` `24:00` với `from` `23:00`; `lastDate` khác `firstDate` kèm `from`, `to`; chỉ có `from` | `14:00–17:00`: 201, `startsAt = 2026-11-14T07:00:00.000Z`, `endsAt = 2026-11-14T10:00:00.000Z`, `allDay = false`. `14:10`: 400 `INVALID_VALUE` ở `from`. `to` bằng `from`: 400 ở `to`. `23:00–24:00`: 201. Hai ngày kèm giờ: 400 ở `lastDate`. Thiếu một trong hai: 400 `REQUIRED` | BR-99.6 | L1 |
| AC-474 | `Clock` 07/11; Lan | `POST` với `firstDate` 06/11; 07/11; 30/01/2027; 31/01/2027; `10/11` đến `23/11`; `10/11` đến `24/11` | 06/11: 409 `LEAVE_DATE_PAST`; 07/11: 201; 30/01/2027: 201; 31/01/2027: 409 `LEAVE_DATE_TOO_FAR` kèm `lastAllowedDate`; 14 ngày (10/11 đến 23/11): 201; 15 ngày: 400 `INVALID_VALUE` ở `lastDate` | BR-99.6, BR-99.8 | L1 |
| AC-475 | Lan | `POST` với lý do rỗng, toàn khoảng trắng, 200 ký tự, 201 ký tự, `  Ốm  ` | 400 `REQUIRED`; 400 `REQUIRED`; 201; 400 `TOO_LONG`; 201 và lý do lưu `Ốm` | BR-99.10 | L1 |
| AC-476 | Lan có đơn `pending` 10/11 cả ngày | `POST` 10/11 14:00–16:00; `POST` 09/11 cả ngày (khoảng nối liền); hai `POST` 12/11 cùng lúc; `POST` 10/11 sau khi đơn đầu bị từ chối | 409 `LEAVE_OVERLAP` kèm `leaveRequestId` của đơn đầu; 201; một 201 và một 409 `LEAVE_OVERLAP`, không 500; 201 | BR-99.9 | L1 |
| AC-477 | Lan có đơn `pending`, đơn `approved` | Lan `POST` rút đơn chờ; rút lần hai; rút đơn đã duyệt; Hùng và chủ cơ sở rút đơn của Lan | 200 `status = withdrawn`; 409 `LEAVE_NOT_PENDING`; 409 `LEAVE_NOT_PENDING`; Hùng và chủ cơ sở: 404 `NOT_FOUND` | BR-99.4 | L1 |
| AC-478 | Đơn của Lan, Mai, Hùng ở Quận 3 và của An ở Quận 7 | Chủ cơ sở; Hùng (phạm vi Quận 3); quản lý phạm vi "tất cả"; lễ tân; kỹ thuật viên `GET` danh sách và `GET` đơn của An | Chủ cơ sở và quản lý "tất cả": cả bốn đơn; Hùng: ba đơn, đơn của An 404 `NOT_FOUND`; lễ tân, kỹ thuật viên: 403 `FORBIDDEN`; `GET .../mine` của mỗi người chỉ có đơn của chính họ | BR-99.2 | L1 |
| AC-479 | Hai đơn `pending` (Lan 10/11, Hùng 14/11), ba đơn đã quyết, 60 đơn lịch sử | `GET` mặc định; `status=pending`; `upcoming=1`; `staff=` Lan; trang 2 | Đơn chờ duyệt trước, theo ngày tăng dần, rồi đơn khác theo ngày giảm dần; mỗi bộ lọc đúng tập; mỗi trang 50 đơn kèm `total`; `pendingCount` đúng | BR-99.2 | L1 |
| AC-480 | Lan 10/11 như dữ liệu mẫu; thêm lịch `cancelled`, `held`, `completed`, `no_show`, lịch của Mai, lịch có đoạn Chờ nằm trong khoảng nhưng đoạn Làm ngoài khoảng | `GET` đơn của Lan; đơn Lan 12:00–13:00; đơn Lan 11:00–12:00 | Cả ngày: đúng 4 lịch (12:00, 13:00, 14:00, 17:30), không lịch nào khác; 12:00–13:00: chỉ lịch 12:00 (lịch 13:00 bắt đầu khi khoảng nghỉ kết thúc, nửa mở); 11:00–12:00: 0 lịch. Lịch chung nhiều mục có hai mục của Lan chỉ tính một lần | BR-99.17 | L1 |
| AC-481 | Đơn `pending` của Lan có 4 lịch | Thêm một lịch xác nhận của Lan trong khoảng; `GET`; duyệt (L2); thêm một lịch nữa; `GET` | Lúc đọc là 5; sau khi duyệt `affectedCount` giữ số chốt lúc duyệt và không đổi dù lịch mới; đơn đã rút không có số; đơn từ chối giữ số chốt lúc từ chối | BR-99.18 | L1 |
| AC-482 | Lan, đơn chưa gửi | `GET preview` cả ngày 10/11; vài giờ 14:00–15:00; ngày quá khứ | 200 với danh sách lịch (giờ, tên khách, dịch vụ, `staffChoice`), không có số điện thoại, kể cả khi cơ sở bật "Kỹ thuật viên thấy số điện thoại"; ngày quá khứ 409 `LEAVE_DATE_PAST`; xem trước không ghi gì | BR-99.19 | L1 |
| AC-483 | (a) Lan có đơn `pending` 10/11 cả ngày; `Clock` 07/11. (b) Một khách đang giữ chỗ còn hạn "Cắt ngắn" với Lan 10/11 15:00, lập lúc 07/11 08:00, trước khi đơn của Lan tồn tại | (a) Trang khách tìm giờ "Cắt ngắn" với Lan 10/11; với "Bất kỳ ai"; giữ chỗ mới với Lan 15:00; lễ tân tìm giờ với Lan. (b) Lan `POST` đơn cả ngày 10/11, `GET` đơn; khách xác nhận giữ chỗ (mã đúng, 07/11 08:05); `GET` đơn và chi tiết; tìm giờ với Lan | (a) Lan không có giờ nào; "Bất kỳ ai" chỉ ra giờ của Mai, Hùng, Lan không bao giờ được xếp; giữ chỗ mới: 409 `SLOT_UNAVAILABLE`; lễ tân: cùng kết quả; lịch cũ của Lan vẫn còn. (b) Trước khi xác nhận `affectedCount` là 4 (giữ chỗ `held` không tính); xác nhận thành công (200, lịch hẹn `confirmed`, không 409 vì xác nhận không tính lại giờ trống); sau đó `GET` đơn cho `affectedCount` là 5 và chi tiết có lịch 15:00; tìm giờ mới với Lan vẫn không có giờ nào | BR-99.13, BR-99.18, BR-99.19 | L1 |
| AC-484 | Như AC-483; sau đó duyệt (L2), hoặc từ chối, hoặc rút | Tìm giờ lại; `GET` Xếp ca tuần 09/11; `uncoveredOpenHours` | Đơn `pending`: ô của Lan có `leave: [{status: 'pending', from: null, to: null}]`, hàng "Mở cửa" không đổi. Đơn `approved`: `status: 'approved'` và Lan không có giờ trong "không ai trực"; từ chối hoặc rút: giờ của Lan mở lại ngay, ô không còn `leave` | BR-99.14, BR-99.15, BR-99.39 | L1 |
| AC-485 | Hùng có đơn 14/11 từ 14:00 đến 17:00 `pending`, không có lịch khác ngày 14/11 | Tìm "Cắt ngắn" 45 phút với Hùng cả ngày; dịch vụ có đoạn Chờ rơi vào khoảng nghỉ | Giờ 13:15 cho Hùng (xong 14:00) và 17:00 có; 13:30 không (đoạn Làm chạm 14:00); dịch vụ có đoạn Chờ nằm trong khoảng nghỉ mà đoạn Chuẩn bị và Làm nằm ngoài vẫn đặt được | BR-99.13 | L1 |
| AC-486 | Hàm `subtractLeave`, `leaveIntervals` ở `domain` | Ví dụ: `avail` 12:00–20:00, nghỉ 14:00–17:00 và 19:30–24:00; nghỉ cả ngày; không nghỉ; nghỉ ngoài ngày | `12:00–14:00, 17:00–19:30`; rỗng; `avail` nguyên; `avail` nguyên. Hàm thuần, không đọc `Clock`; test thuộc tính: kết quả không giao khoảng nghỉ và hợp với khoảng nghỉ phủ `avail` | BR-99.13, BR-99.14 | L1 |
| AC-487 | Lan có đơn `pending` và đơn `approved` tương lai | Chủ cơ sở gỡ Lan; tắt nhận khách của Mai (có đơn `pending`); gỡ Hùng | Đơn `pending` của Lan và Mai thành `withdrawn` cùng transaction; đơn `approved` của Lan giữ nguyên; lỗi giữa chừng thì cả thao tác của Nhân sự lùi | BR-99.16 | L1 |
| AC-488 | Đơn `pending` của Lan 10/11; `Clock` 11/11 00:01 (`ends_at` đã qua) | `GET` danh sách; số đơn chờ; `POST approve` và `POST reject` (L2) | Đơn có `status = expired`; số đơn chờ không tính; hai thao tác 409 `LEAVE_ENDED`; tìm giờ không đổi | BR-99.12 | L1 |
| AC-489 | Chưa đăng nhập; chưa xác thực email; tài khoản ngoài cơ sở; Linh đã gỡ; gói hết hạn; cơ sở bị khóa | Gọi `POST` đơn, `GET` danh sách | 401 `UNAUTHENTICATED`; 403 `EMAIL_NOT_VERIFIED`; 404 `NOT_FOUND`; 404 `NOT_FOUND`; 402 `SUBSCRIPTION_EXPIRED`; 403 `TENANT_LOCKED`; phiên quản trị nền tảng 401; không có dòng nào đổi | BR-99.5 | L1 |
| AC-490 | Cơ sở A và B có đơn và cách xử lý, nhãn và lý do của B mang `MARK_B` | Catalog (AC-400, AC-409); `GET` danh sách, chi tiết, `mine` của A; cùng lời gọi bằng B; slug và id của B bằng phiên của A; lệnh ghi dòng cho A với `tenant_id` của B | `leave_requests` có `ENABLE` và `FORCE` RLS, policy theo BR-68.6, có dòng của cả A và B; thân của A không có `MARK_B`; id của B trả 404 như id không có; ghi sai cơ sở bị `42501`; các route vào bảng ca cô lập (AC-417); schema không có `tenantId` (AC-418) | BR-99.2 | L1 |
| AC-491 | `app_user` ghi trực tiếp bằng SQL | Chèn hai đơn `pending` chồng khoảng của một người; `starts_at` không trước `ends_at`; `status` lạ; `reason` rỗng hoặc 201 ký tự; khoảng nhiều hơn 15 ngày; giờ không chia hết 15 phút ở đơn vài giờ; đơn của tài nguyên không phải nhân viên | Mỗi lệnh bị DB từ chối: exclusion (`23P01`), `check` (`23514`), trigger loại nhân viên; hai đơn chồng nhau nhưng một đơn đã `rejected` thì hợp lệ | BR-99.6, BR-99.9, BR-99.10 | L1 |

### Cách xử lý và hỏi ý (L2)

Dữ liệu: Lan nghỉ 10/11 cả ngày; bốn lịch như bản vẽ `NghiPhepXuLy`: 12:00 Chị Hằng "Cắt dài" (`any`, Ghế 2), 13:00 Anh Kha "Cắt ngắn" (`any`, Ghế 3), 14:00 Chị Quyên "Nhuộm ngắn" (`chosen` Lan, có email, cọc 100.000), 17:30 Chị Lam "Gội sấy" (`any`, Giường gội 1). Mai (cấp 2) hết ca lúc 17:00; Hùng (cấp 2) làm 10:00–20:00 và có Anh Bảo 17:00–18:00.

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-492 | Chủ cơ sở xem đơn của Lan | `GET` chi tiết | Bốn lịch theo giờ, mỗi lịch có `customer.hasEmail`, các mục (`staffChoice`, `mine`), `resources`, `totalVnd`, `depositVnd`, `handling` rỗng, `status = unhandled`, `suggestion`: lịch 12:00, 13:00 và 14:00 gợi ý Mai (`swap`, cùng cấp với Hùng nhưng ít phút bận hơn; kèm Ghế 2, Ghế 3, và Ghế 2 với Giường gội 1); lịch 17:30 không có `swap`, `reason` là "Không ai trống lúc 17:30.", `moves` đầu tiên là 18:00 với Hùng; `candidates` không có Lan; `moves` là năm giờ gần giờ hẹn nhất, giờ sớm hơn đứng trước khi cách đều; mọi gợi ý bỏ qua người có nghỉ phép trùng giờ | BR-99.17, BR-99.21, BR-99.22 | L2 |
| AC-493 | Lịch 12:00 của Chị Hằng (`any`) | `PUT` handling `swap` sang Mai không kèm `consent`; kèm `consent` | 200, `consent = not_needed`; `appointment_items.staff_resource_id` vẫn là Lan, `resource_bookings` chưa đổi; có `consent` thì 400 `INVALID_VALUE` ở `consent` | BR-99.20, BR-99.24 | L2 |
| AC-494 | Lịch 14:00 của Chị Quyên (`chosen` Lan) | `PUT` `swap` sang Mai không kèm `consent`; kèm `{by:'email'}`; chọn lại kèm `{by:'phone', note:'…'}`; `note` rỗng; `note` 201 ký tự | 400 `REQUIRED` ở `consent`; 200 `consent = asked`, `askedAt` là `Clock`, `answerBy` là 08/11 09:40 nếu hỏi lúc 07/11 09:40; 200 `consent = agreed`, `answeredVia = phone`, người ghi nhận; 400 `REQUIRED`; 400 `TOO_LONG` | BR-99.24, BR-99.25, BR-99.26 | L2 |
| AC-495 | Lịch 17:30 (`any`) | `PUT` `move` sang 18:00 Hùng không kèm `consent`; kèm `{by:'email'}`; `startsAt` ngày khác; `startsAt` ngoài giờ hợp lệ | 400 ở `consent`; 200 `asked`; 400 `INVALID_VALUE` ở `startsAt`; 409 `LEAVE_HANDLING_INVALID` với `reason = NOT_FREE`; dời giờ cần hỏi ý kể cả khách "Bất kỳ ai" | BR-99.22, BR-99.24 | L2 |
| AC-496 | Bốn lịch | `PUT` `cancel` cho lịch 17:30; kèm `consent`; chi tiết sau đó | 200, `consent = not_needed`; kèm `consent` thì 400; lịch thật vẫn `confirmed`; `GET` chi tiết có `handling.kind = cancel` | BR-99.20, BR-99.23, BR-99.24 | L2 |
| AC-497 | Người thay không hợp lệ | `PUT` `swap` sang: người không có kỹ năng Cắt dài; người đang có lịch bận 12:00; người nghỉ phép `pending` 10/11; người ngoài ca; chính Lan; người ở chi nhánh khác; id không có | 409 `LEAVE_HANDLING_INVALID` với `reason = UNSKILLED`; `NOT_FREE`; `NOT_FREE`; `NOT_FREE`; 400 `INVALID_VALUE` ở `staffId`; 404 `NOT_FOUND`; 404 `NOT_FOUND`. Không có dòng ghi | BR-99.21 | L2 |
| AC-498 | Lịch 12:00 đã chọn đổi sang Mai; Mai trống 12:30 trên lịch thật | `PUT` lịch 13:00 `move` sang 12:30 cho Mai kèm `{by:'email'}`; hoàn tác cách của lịch 12:00 rồi `PUT` lại như trên | Lần đầu 409 `LEAVE_HANDLING_INVALID` `NOT_FREE` (Mai đã nhận lịch 12:00 theo kế hoạch); lần sau 200 | BR-99.21 | L2 |
| AC-499 | Lịch có cách `asked` (link cũ) | `PUT` chọn lại cách khác; `DELETE`; mở link cũ | Sau `PUT` chọn lại, và sau `DELETE`: link cũ 410 `REPLY_LINK_INVALID`; hỏi ý lại có `asked_at` mới và link mới; `DELETE` trả 204, lịch trở về chưa xử lý; `DELETE` lịch không có cách xử lý: 404 | BR-99.20, BR-99.28 | L2 |
| AC-500 | Lịch lúc 10/11 14:00 | Hỏi lúc 07/11 09:40; lúc 10/11 09:00; lúc 10/11 12:30; lúc 10/11 12:00 đúng | `answerBy` = 08/11 09:40 (24 giờ sau); 10/11 12:00 (2 giờ trước giờ hẹn, sớm hơn 24 giờ sau); lần ba hạn 12:00 đã qua: 409 `LEAVE_ASK_TOO_LATE`; lần bốn hạn bằng lúc gửi: 409 `LEAVE_ASK_TOO_LATE` | BR-99.26 | L2 |
| AC-501 | Lịch `asked` với `answerBy` 08/11 09:40 | `GET` chi tiết lúc 08/11 09:39; lúc 08/11 09:41; khách chưa trả lời | `status = waiting`; `status = overdue` (tính lúc đọc); lịch vẫn `confirmed` và còn người cũ; không job nào đổi trạng thái | BR-99.26 | L2 |
| AC-502 | Khách của lịch không có email | `PUT` `swap` named kèm `{by:'email'}`; kèm `{by:'phone', note}` | 409 `LEAVE_NO_CUSTOMER_EMAIL`; 200 `agreed` | BR-99.25 | L2 |
| AC-503 | Lịch `asked` | `POST .../consent` với `note`; thiếu `note`; lịch chưa `asked` (`not_needed`, `agreed`, `declined`) | 200 `agreed`, `answeredVia = phone`, `consentBy` là người gọi; 400 `REQUIRED`; 409 `LEAVE_CONSENT_NOT_ASKED`; ghi cả khi quá hạn | BR-99.25 | L2 |
| AC-504 | Đơn đã `approved`, `rejected`, `withdrawn`, hoặc `expired` | `PUT`, `POST consent`, `DELETE` handling | 409 `LEAVE_NOT_PENDING` hoặc `LEAVE_ENDED`; không dòng ghi | BR-99.11, BR-99.12 | L2 |
| AC-505 | Hùng (quản lý) | `PUT` handling của đơn do chính Hùng gửi; của An ở Quận 7; chủ cơ sở làm việc đó | 409 `LEAVE_OWN_REQUEST`; 404 `NOT_FOUND`; 200 | BR-99.2, BR-99.3 | L2 |

### Trang khách trả lời (L2)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-506 | Lịch `asked` của Chị Quyên, link trong thư | `GET /v1/sites/toc-may/replies/{token}` không đăng nhập | 200 `state = open`, mô tả lịch hiện tại (giờ, dịch vụ, người), đề nghị (`kind`, người hoặc giờ mới, giá giữ nguyên), `answerBy`, `branch` (tên, số điện thoại). Không có lý do nghỉ, không có thông tin khách khác | BR-99.27 | L2 |
| AC-507 | Token đổi một ký tự chữ ký; `handlingId` không có; token của cơ sở khác (dùng ở `la-sen`) | `GET` và `POST` | 410 `REPLY_LINK_INVALID` cho cả ba, cùng thân, không phân biệt lý do | BR-99.27 | L2 |
| AC-508 | Lịch `asked`, hạn 08/11 09:40 | `POST` `{answer: 'agree'}`; `POST` lần hai; hai `POST` cùng lúc | 200, cách xử lý `agreed`, `answeredVia = email`; lần hai 409 `REPLY_NOT_OPEN` với `state = answered`; hai `POST` cùng lúc: một 200, một 409 | BR-99.27 | L2 |
| AC-509 | Lịch `asked` | `POST` `{answer: 'decline'}` | 200; `declined`; chi tiết đơn: lịch `status = declined`, vẫn tính là chưa xử lý; duyệt: 409 `LEAVE_NOT_READY` với `reason = DECLINED`; người duyệt chọn cách khác thì lịch thay dòng cũ | BR-99.27, BR-99.29 | L2 |
| AC-510 | `Clock` sau `answerBy` | `GET`; `POST` | `GET` 200 với `state = expired`; `POST` 409 `REPLY_NOT_OPEN` `state = expired`; cách xử lý vẫn `asked` và quá hạn ở MH-40 | BR-99.26, BR-99.27 | L2 |
| AC-511 | Đơn đã `approved`; đơn đã `rejected` hoặc `withdrawn` | Mở link của lịch trong hai đơn đó | Đơn đã duyệt: `state = closed`, `POST` 409 `REPLY_NOT_OPEN`; đơn đã từ chối hoặc rút: 410 `REPLY_LINK_INVALID` (cách xử lý đã bị xóa) | BR-99.27, BR-99.34 | L2 |
| AC-512 | Cơ sở bị khóa; cơ sở gói hết hạn; dùng thử | Mở link, trả lời | Bị khóa: 403 `TENANT_LOCKED`; hết hạn và dùng thử: vẫn 200 (khách trả lời được). Quá 60 lần mỗi phút theo IP: 429 `RATE_LIMITED` kèm `Retry-After`. `POST` kiểm `Origin` | BR-99.27 | L2 |

### Duyệt, từ chối, thư (L2)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-513 | Đơn của Lan; lịch 17:30 chưa xử lý; lịch 14:00 `asked`; lịch 13:00 `declined`; có thêm một giữ chỗ còn hạn của Lan 10/11 15:00, lập trước khi đơn được gửi | `POST approve` | 409 `LEAVE_NOT_READY` kèm `appointments`: 17:30 `UNHANDLED`, 14:00 `AWAITING_CUSTOMER`, 13:00 `DECLINED`, giữ chỗ `HOLDING`; không dòng nào đổi, không audit, không outbox | BR-99.29 | L2 |
| AC-514 | Đơn đã xử lý đủ: 12:00 `swap` Mai (any); 13:00 `swap` Hùng (any); 14:00 `swap` Mai (`agreed` qua email); 17:30 `move` 18:00 Hùng (`agreed` qua điện thoại) | `POST approve` | 200 `status = approved`, `affectedCount = 4`. `appointment_items` của 12:00, 13:00, 14:00 có người mới, giá và `staff_choice` y nguyên; 17:30 dời sang 18:00 (`starts_at`, `ends_at` của lịch và mục, `resource_bookings` mới `active`, cũ `released`); `reschedule_count` giữ nguyên; không còn đặt chỗ `active` của Lan trong ngày; `decided_by`, `decided_at` = `Clock`; một dòng `audit_logs` `leave.approved`; sự kiện outbox cho thư | BR-99.30, BR-99.31, BR-99.22 | L2 |
| AC-515 | Như AC-514 nhưng trước lúc duyệt Hùng có khách mới 13:00 (ghi trực tiếp) | `POST approve` | 409 `LEAVE_HANDLING_FAILED` kèm lịch 13:00 `NOT_FREE`; **không** lịch nào khác đổi (12:00, 14:00, 17:30 vẫn người cũ); cách xử lý của 13:00 bị xóa, các cách còn lại giữ nguyên; đơn vẫn `pending`; không audit, không outbox. Chọn lại cho 13:00 rồi duyệt: 200 | BR-99.30 | L2 |
| AC-516 | Kế hoạch đổi 12:00 sang Mai, rồi Xếp ca bỏ ca của Mai ngày 10/11; khách của một lịch khác tự hủy lịch trước lúc duyệt | `POST approve` | Lịch 12:00: 409 `LEAVE_HANDLING_FAILED` `NOT_FREE`; lịch khách đã hủy rời danh sách và cách xử lý của nó bị bỏ, không tính là lỗi | BR-99.30, BR-99.33 | L2 |
| AC-517 | Hai yêu cầu `approve` cùng lúc; `approve` và `reject` cùng lúc; `approve` và rút cùng lúc | Chạy đồng thời | Đúng một thành công; các yêu cầu còn lại 409 `LEAVE_NOT_PENDING`; lịch chỉ đổi một lần; một dòng audit | BR-99.30 | L2 |
| AC-518 | Cách `cancel` cho lịch 17:30 có cọc 100.000 | Duyệt | Lịch `cancelled`, `cancelled_by = 'tenant'`, `cancel_reason = 'Nhân viên nghỉ phép'`, `cancelled_at` = `Clock`; mọi `resource_bookings` `released`; `deposit_vnd` giữ nguyên 100.000, không bút toán; cọc chưa có khoản trả `succeeded` nên không có `refunds` (BR-102.35); khi cọc đã trả thì hoàn 100% (AC-752) | BR-99.23 | L2 |
| AC-519 | Lịch hai mục: mục 1 của Lan, mục 2 của Mai | Đổi người, dời giờ, hủy | Đổi người chỉ thay mục của Lan; dời giờ dời cả lịch và các mục giữ khoảng cách; hủy hủy cả lịch hẹn | BR-99.21, BR-99.22, BR-99.23 | L2 |
| AC-520 | Đơn có 0 lịch bị ảnh hưởng | `POST approve` | 200 ngay, `affectedCount = 0`; vẫn ghi audit | BR-99.29, BR-99.37 | L2 |
| AC-521 | Đơn `pending` | `POST reject` không lý do; lý do 201 ký tự; lý do hợp lệ | 400 `REQUIRED`; 400 `TOO_LONG`; 200 `status = rejected`, `reject_reason`, `decided_by`, `affected_count`; mọi `leave_handlings` của đơn bị xóa; lịch hẹn không đổi; khoảng nghỉ mở lại (tìm giờ ra giờ của Lan); một dòng `leave.rejected` | BR-99.34, BR-99.15, BR-99.37 | L2 |
| AC-522 | Linh (lễ tân), Lan (kỹ thuật viên), Hùng với đơn của An ở Quận 7 | Gọi `approve`, `reject`, `PUT` handling | Linh và Lan: 403 `FORBIDDEN`; Hùng: 404 `NOT_FOUND` | BR-99.2 | L2 |
| AC-523 | Thư sau khi duyệt AC-514 | Đọc hàng đợi thư | Chị Hằng, Anh Kha (đổi người của khách "Bất kỳ ai"): không thư; Chị Quyên: thư "Lịch đã đổi" kèm người mới; Chị Lam: thư "Lịch đã đổi" nêu giờ mới; Lan: thư "Đơn đã duyệt"; mỗi thư đúng một lần dù xử lý outbox chạy lại sau lỗi | BR-99.32, BR-99.36 | L2 |
| AC-524 | Thư hỏi ý, lịch 14:00 Chị Quyên | Đọc thư | Tiêu đề `Lan nghỉ 10/11: bạn có đồng ý đổi sang Mai?`; nội dung nêu giờ, người đề nghị, giá giữ nguyên, hạn trả lời, hai nút "Đồng ý", "Không đồng ý" cùng trỏ `https://toc-may.{domain}/reply/{handlingId}.{chữ ký}`; việc gửi thư là `secret`; thư của lịch dời giờ có tiêu đề `…dời lịch sang 18:00?` | BR-99.36 | L2 |
| AC-525 | Đơn bị từ chối hoặc rút khi có lịch `asked`, `agreed`, `declined` (có email) và `swap` của khách "Bất kỳ ai" | Từ chối hoặc rút | Ba khách đầu nhận thư "Lịch giữ nguyên"; khách "Bất kỳ ai" không nhận. Từ chối: Lan nhận thư "Đơn bị từ chối" kèm lý do; rút: Lan không nhận thư | BR-99.4, BR-99.35, BR-99.36 | L2 |
| AC-526 | Thư lỗi gửi | Duyệt khi bộ gửi thư lỗi | Duyệt vẫn 200 và lịch đã đổi; thư thử lại tối đa 5 lần (BR-66) | BR-99.32 | L2 |
| AC-527 | Khách của lịch bị hủy không có email | Duyệt | Không thư cho khách, không lỗi; thư của Lan vẫn gửi | BR-99.36 | L2 |
| AC-528 | Duyệt và từ chối | Đọc `audit_logs` và gọi `auditDetail` | Một dòng mỗi lần; `data` đúng khóa; `Lan · Thứ Ba 10/11, cả ngày · đổi người 3, dời giờ 1`; từ chối `Hùng · Thứ Bảy 14/11, 14:00–17:00 · Lý do: …`; đơn nhiều ngày, đơn 0 lịch viết đúng; không dòng cho rút đơn, lưu cách xử lý, duyệt lỗi; ghi lỗi thì duyệt lùi (BR-63.8); `AUDIT_ACTIONS` có hai mã mới, mỗi mã có nhãn và ví dụ (AC-458); lọc `action` nhận hai mã | BR-99.37 | L2 |
| AC-529 | Module thao tác đổi lịch, gọi từ test ngoài Duyệt nghỉ, khi không có đơn nghỉ nào | Đổi người, dời giờ, hủy; hàm gợi ý người và giờ | Dùng `tx` của người gọi; giá giữ nguyên; trùng trả lỗi có kiểu `NOT_FREE`, không ném ra ngoài; không thư, không nhật ký; lỗi giữa chừng thì người gọi lùi trọn. Đầu vào là lịch và người cần thay, không đọc bảng `leave_requests` | BR-99.38, BR-99.41 | L2 |
| AC-530 | Cơ sở A và B có cách xử lý (nhãn và ghi chú của B mang `MARK_B`); các route mới | Catalog (AC-400, AC-409); bảng ca cô lập | `leave_handlings` có `ENABLE` và `FORCE` RLS, policy đúng BR-68.6, có dòng của cả A và B; mọi route #8 đến #14 của [API Nghỉ phép](../api/leave.md) có trong `ROUTES` hoặc `EXEMPT` kèm lý do (AC-417); route công khai thử với slug của B và token của A: 410; thân của A không có `MARK_B` | BR-99.2 | L2 |

### Màn hình (L3, L4)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-531 | Chủ cơ sở, 2 đơn chờ, 4 đơn đã quyết | Mở `/app/toc-may/time-off` | Bảng bảy cột; đơn chờ trước; "Xử lý" ở đơn chờ; số "Lịch bị ảnh hưởng"; chip "Chờ duyệt 2" bật tắt, "Sắp tới", "Nhân viên"; bộ lọc ở `?status=&upcoming=&staff=` và còn sau khi tải lại | BR-99.2 | L3 |
| AC-532 | Chưa có đơn; bộ lọc không khớp; API chậm; 500; 429 | Mở, lọc | Đúng chữ ở [Nghỉ phép](../screens/leave.md#trạng-thái) | BR-99.2 | L3 |
| AC-533 | Chủ cơ sở, quản lý, lễ tân, kỹ thuật viên, tài khoản ngoài cơ sở, gói hết hạn, cơ sở bị khóa | Mở MH-39 và MH-40 | Chủ cơ sở, quản lý thấy "Nghỉ phép" ở menu kèm số đơn chờ; lễ tân, kỹ thuật viên 403 trong khung; ngoài cơ sở 404; hết hạn về Gói Sapio; bị khóa về trang khóa; quản lý mở đơn ngoài phạm vi: 404 | BR-99.2, BR-99.5, BR-99.40 | L3 |
| AC-534 | Đơn của Lan, lịch ở đủ trạng thái | Mở MH-40 | Mỗi lịch đúng chữ và nút theo [bảng trạng thái](../screens/leave.md#các-trạng-thái-của-một-lịch): chưa xử lý (gợi ý đổi người, hỏi ý, không ai trống), chờ trả lời, quá hạn, không đồng ý, đã xử lý; thanh tiến độ "Đã xử lý n trên m lịch"; "Duyệt nghỉ" khóa tới khi đủ | BR-99.20 đến BR-99.29 | L3 |
| AC-535 | Lịch 12:00, 14:00, 17:30 | Bấm "Đổi sang Mai"; "Gửi email hỏi ý"; "Hỏi ý dời sang 18:00"; "Cách khác"; "Ghi nhận khách đồng ý"; "Hủy và báo khách"; "Hoàn tác" | Mỗi nút gọi đúng endpoint; hộp "Hủy lịch" nói rõ hoàn cọc 100% (BR-24) khi lịch có cọc đã trả; hộp "Ghi nhận" cần ghi chú; "Gửi email hỏi ý" khóa khi khách chưa có email kèm câu giải thích | BR-99.21 đến BR-99.25 | L3 |
| AC-536 | Đơn đủ cách xử lý | Bấm "Duyệt nghỉ"; API trả 409 `LEAVE_NOT_READY` hoặc `LEAVE_HANDLING_FAILED` | Thành công: thông báo và về danh sách; lỗi: các lịch trong danh sách hiện lại "chưa xử lý" kèm câu theo `reason`, thanh lưu báo số lịch còn lại; không điều hướng | BR-99.29, BR-99.30 | L3 |
| AC-537 | MH-40 | "Từ chối đơn" | Hộp có ô lý do bắt buộc; bỏ trống không gửi được, lỗi dưới ô; gửi xong về danh sách; đơn đã quyết mở lại thì chỉ đọc (không thanh lưu), kèm kết quả hoặc lý do từ chối | BR-99.34 | L3 |
| AC-538 | Quản lý mở đơn do chính mình gửi | Mở MH-40 | Không có "Duyệt nghỉ" và "Từ chối đơn"; dòng "Đơn của bạn, chủ cơ sở duyệt" | BR-99.3 | L3 |
| AC-539 | Có dữ liệu, rỗng, lỗi tải; 390×844 và 1440×900; sáng và tối | Playwright với axe | Không vi phạm mức nghiêm trọng; ở 390×844 danh sách là thẻ, không cuộn ngang | BR-99.2 | L3 |
| AC-540 | Lan (kỹ thuật viên) | Mở `/app/toc-may/my/time-off`, chọn 10/11, "Cả ngày" | Dải ngày chọn được trong 12 tuần, "Ngày khác" mở hộp hai ô ngày; xem trước "4 lịch của bạn trong ngày này" kèm nhãn "Chọn bạn"; không có số điện thoại | BR-99.19 | L4 |
| AC-541 | MH-36 | Chọn "Vài giờ"; nhập giờ sai; để lý do rỗng; bấm "Gửi đơn"; API trả `LEAVE_OVERLAP`, `LEAVE_DATE_PAST` | Lỗi dưới từng ô theo [bảng](../screens/leave.md#mh-36-xin-nghỉ); gửi xong: thông báo, đơn vào "Đơn của bạn" ở trạng thái "Chờ duyệt" | BR-99.6 đến BR-99.10 | L4 |
| AC-542 | "Đơn của bạn" có một đơn chờ duyệt | Bấm "Rút đơn" rồi xác nhận | Đơn thành "Đã rút"; đơn đã duyệt không có nút | BR-99.4 | L4 |
| AC-543 | Chủ cơ sở có cột lịch; lễ tân không có cột lịch; quản lý | Mở MH-36 | Chủ cơ sở, quản lý có mục "Xin nghỉ" và gửi được; lễ tân không cột lịch thấy 403 trong khung; kỹ thuật viên có mục ở thanh tab dưới | BR-99.1, BR-99.40 | L4 |
| AC-544 | Link trả lời hợp lệ ở 390×844, không đăng nhập | Mở MH-64; bấm "Đồng ý"; mở lại | Hiện đề nghị, hạn trả lời, hai nút; sau "Đồng ý" hiện lời cảm ơn và nói lịch chỉ đổi khi tiệm xác nhận; mở lại hiện "Bạn đã trả lời: Đồng ý"; "Không đồng ý" hiện câu tiệm sẽ liên hệ | BR-99.27 | L4 |
| AC-545 | Link hết hạn, đã trả lời, đã đóng, sai, API lỗi, 429, cơ sở bị khóa | Mở MH-64 | Đúng chữ ở [bảng trạng thái](../screens/leave.md#mh-64-khách-trả-lời-đề-nghị) kèm số điện thoại tiệm khi có; `noindex` | BR-99.26, BR-99.27 | L4 |
| AC-546 | MH-36 và MH-64; 390×844 và 1440×900; sáng và tối | Playwright với axe | Không vi phạm mức nghiêm trọng; hộp chọn ngày bẫy tiêu điểm và đóng bằng Esc | BR-99.27 | L4 |
| AC-547 | Lan có đơn `pending` cả ngày 10/11, Mai có đơn `approved` 09:00–12:00 ngày 12/11 | Chủ cơ sở mở Xếp ca (MH-38) tuần có 10/11 và 12/11 | Ô của Lan ngày 10/11 là "Nghỉ phép" kèm nhãn "Chờ duyệt" và các khung ca còn hiện; ô của Mai ngày 12/11 hiện "Nghỉ 09:00–12:00" kèm khung ca; dòng "không ai trực" của 12/11 trừ giờ của Mai, của 10/11 không trừ giờ của Lan | BR-99.14, BR-99.39 | L3 |
| AC-548 | Đơn của Lan đã xử lý đủ; một thao tác khác giữ các tài nguyên của chi nhánh rồi xin khóa đơn, trong khi `approve` giữ đơn và đang chờ các tài nguyên | `POST approve` | Postgres hủy lần duyệt (`40P01`): 409 `LEAVE_APPROVE_RETRY`; không dòng nào đổi, cách xử lý còn nguyên, đơn vẫn `pending`; thao tác kia xong thì duyệt lại: 200 | BR-99.30 | L3 |
| AC-549 | Đơn của Lan; Chị Hằng không có số trong hồ sơ nhưng có số ghi lúc đặt, Anh Kha không có số ở đâu, hai khách còn lại có số trong hồ sơ | Chủ cơ sở `GET` chi tiết đơn (#7); Lan `GET` xem trước (#2) | #7: `customer.phone` là số ghi lúc đặt của Chị Hằng, `null` của Anh Kha, số trong hồ sơ của hai người kia; #2: `customer` chỉ có `name`, `hasEmail` | BR-99.19 | L4 |
| AC-550 | Chi tiết đơn có lịch đã hỏi ý (chờ, quá hạn) và lịch của khách chưa có email; khách có số và khách không có số | Mở MH-40 | Lịch của khách có số có liên kết `tel:` "Gọi khách {Tên}" đứng trước "Ghi nhận khách đồng ý"; lịch của khách không có số không có liên kết | BR-99.19, BR-99.25 | L4 |

## Liên quan

- Màn hình: [Nghỉ phép](../screens/leave.md) (MH-36, MH-39, MH-40, MH-64), [Danh sách màn hình](../screens/index.md)
- API: [Nghỉ phép](../api/leave.md), [Xếp ca #1](../api/shifts.md#1-xem-ca-tuần)
- Bảng: `leave_requests`, `leave_handlings` trong [ERD](../architecture/erd.md#4-tài-nguyên-và-nhân-sự); giờ trống: [Thuật toán](../architecture/availability-algorithm.md)
- Quy tắc gốc: BR-11, BR-31 đến BR-35, BR-24, BR-57 trong [Quy tắc nghiệp vụ](./business-rules.md); nhật ký: [Nhật ký thao tác](./audit-log.md)
