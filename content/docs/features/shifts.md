---
title: Xếp ca
description: Ca làm của nhân viên nhận khách theo chi nhánh và theo tuần; ngày chưa xếp ca; lặp theo tuần, chép tuần trước; hàm thuần dùng chung cho web và API.
---

## Phạm vi

| Có trong tính năng này | Ở tính năng khác |
|---|---|
| Lưới ca tuần của một chi nhánh, sửa ca một ô, lặp theo tuần, chép tuần trước (MH-38) | Đơn nghỉ, xin nghỉ, xử lý lịch bị ảnh hưởng (MH-36, MH-39, MH-40): [Nghỉ phép](./leave.md). Lưới đọc khoảng nghỉ để hiện ô "Nghỉ phép" và trừ giờ nghỉ đã duyệt khỏi giờ không ai trực (BR-99.14, BR-99.39) |
| Ngày chưa xếp ca làm theo giờ mở cửa; hàng "Mở cửa" cảnh báo giờ không ai trực (BR-35) | Giờ mở cửa, ngày đặc biệt: [Chi nhánh và tài nguyên](./branch-settings.md) (BR-02, BR-93.11 đến BR-93.14) |
| Hàm thuần của ca dùng chung cho web và API | Giờ trống đọc ca: [Thuật toán tính giờ trống](../architecture/availability-algorithm.md) |
| Xóa ca chưa bắt đầu khi một người đổi chi nhánh có cột lịch, ngừng nhận khách hoặc bị gỡ (BR-96.18) | Nhận khách trên lịch, gỡ thành viên: [Nhân sự](./staff.md) (BR-95.7, BR-95.13, BR-95.14) |

## Để sau

| Việc | Vì sao để sau | Làm cùng |
|---|---|---|
| Đưa một ngày đã xếp ca về "làm theo giờ mở cửa" | Ngày đã đánh dấu không tự trở về chưa xếp ca (BR-96.8); chưa có thao tác nào xóa dấu | |
| Danh sách "Cần xếp lại" và số lịch bị ảnh hưởng khi bớt ca (BR-34, BR-35) | Cần lịch hẹn. Hành vi mô tả ở dưới, đánh dấu **áp dụng khi có lịch hẹn**; API trả `affectedAppointments` bằng 0. Màn xử lý dùng lại MH-40 và module thao tác đổi lịch của [Nghỉ phép](./leave.md) (BR-99.38, BR-99.41) | Lõi đặt lịch, giai đoạn 3 |
| Mẫu tuần lặp không giới hạn | Mỗi khung là một dòng; lặp tối đa 12 tuần (BR-96.13) | |
| Ca qua nửa đêm | Một khung nằm trong một ngày địa phương (BR-96.6); cơ sở làm đẹp đóng cửa trước nửa đêm | |
| Ca của thành viên không có cột lịch | Ca thuộc về cột trên lịch (BR-95.10) | |

## Khái niệm

| Tên | Trong code | Nghĩa |
|---|---|---|
| Ca, khung ca | `shift` | Một khoảng giờ làm của một nhân viên trong một ngày, từ `starts_at` đến `ends_at`. Một ngày có tối đa 3 khung mỗi người (BR-96.6) |
| Ô ca | `cell` | Cặp (nhân viên, ngày) cùng tập khung của cặp đó. Đơn vị của một lần sửa và của một lần lưu |
| Hàng | `row` | Một nhân viên đang nhận khách của chi nhánh đang xem (BR-96.4) |
| Ngày chưa xếp ca | `rota = false` | Chi nhánh không có dòng `rota_days` cho ngày đó; mọi nhân viên làm theo giờ mở cửa (BR-96.8) |
| Ngày đã xếp ca | `rota = true` | Chi nhánh có dòng `rota_days` cho ngày đó; ai không có khung ở ngày đó là nghỉ |
| Ngày sửa được | `editable` | Từ hôm nay tới hôm nay cộng 84 ngày, chi nhánh mở cửa (BR-96.10) |
| Giờ của nhân viên trong ngày | `staffHours` | Khung ca của người đó, hoặc giờ mở cửa khi ngày chưa xếp ca (BR-96.8) |
| Giờ không ai trực | `uncoveredOpenHours` | Khoảng giờ mở cửa không nằm trong giờ của nhân viên nào (BR-35) |
| Tuần | `week` | Từ Thứ Hai đến Chủ Nhật theo giờ chi nhánh; gọi bằng ngày Thứ Hai (BR-96.9) |

## Quy tắc

### Quyền và gói (BR-96.1 đến BR-96.3)

| Mã | Quy tắc |
|---|---|
| BR-96.1 | **Chủ cơ sở** xem và sửa ca ở mọi chi nhánh đang dùng. **Quản lý** chỉ ở chi nhánh trong phạm vi của mình (BR-95.3). **Lễ tân, kỹ thuật viên:** 403 `FORBIDDEN`; tài khoản không phải thành viên đang làm, kể cả người đã gỡ: 404 `NOT_FOUND` |
| BR-96.2 | Gói hết hạn (BR-82) thì xem và sửa ca trả 402 `SUBSCRIPTION_EXPIRED`; cơ sở bị khóa (BR-75) thì trả 403 `TENANT_LOCKED`. Xếp ca có ở mọi gói và khi dùng thử (BR-81) |
| BR-96.3 | Chi nhánh ngoài cơ sở, hoặc ngoài phạm vi của quản lý: 404 `NOT_FOUND`. Chi nhánh đã ngừng dùng: 409 `BRANCH_ARCHIVED`, cả khi xem. Không chỉ định chi nhánh thì dùng chi nhánh đang dùng đầu tiên trong phạm vi, theo ngày tạo; có từ hai chi nhánh trong phạm vi thì giao diện có bộ chọn chi nhánh, ghi trên URL |

### Hàng và khung ca (BR-96.4 đến BR-96.7)

| Mã | Quy tắc |
|---|---|
| BR-96.4 | Hàng của lưới là tài nguyên nhân viên đang nhận khách (BR-95.10) của chi nhánh đang xem, theo thứ tự cột trên lịch (`resources.sort`). Chủ cơ sở và quản lý có cột lịch có hàng như mọi người. Thành viên không có cột lịch không có hàng |
| BR-96.5 | Mỗi khung là một dòng `shifts` với `starts_at`, `ends_at` kiểu `timestamptz`. Một nhân viên không có hai khung chồng nhau: exclusion constraint của DB, không chỉ ứng dụng. Không có mẫu tuần lặp: lặp theo tuần và chép tuần trước ghi từng khung của từng ngày |
| BR-96.6 | Khung nằm trong một ngày địa phương của chi nhánh, từ `00:00` đến `24:00`, không qua nửa đêm; giờ viết `HH:mm`, `24:00` chỉ làm giờ kết thúc. Phút chia hết cho 5, giờ bắt đầu trước giờ kết thúc, các khung trong ngày không chồng nhau; sai thì 400 `VALIDATION_FAILED`. Hai khung dính liền (khung trước kết thúc đúng lúc khung sau bắt đầu) gộp thành một; sau khi gộp, một ngày có tối đa 3 khung mỗi người |
| BR-96.7 | Ca được bắt đầu trước giờ mở cửa (chuẩn bị, BR-54) và kết thúc sau giờ đóng cửa; ca không bị kiểm với giờ mở cửa. Khách chỉ đặt trong giờ mở cửa (BR-02): giờ trống là phần giao của giờ mở cửa với giờ của nhân viên. Tài nguyên không phải nhân viên không có ca, dùng giờ mở cửa (BR-54) |

### Ngày chưa xếp ca (BR-96.8)

| Mã | Quy tắc |
|---|---|
| BR-96.8 | Ngày **đã xếp ca** là ngày chi nhánh có dòng `rota_days`; ngày không có dòng là **chưa xếp ca**: mọi nhân viên nhận khách của chi nhánh làm theo giờ mở cửa của ngày đó. Ngày đã xếp ca thì ai không có khung là nghỉ. Lưu bất kỳ ô nào của một ngày, kể cả `blocks` rỗng và ô không đổi, đánh dấu ngày đó trong cùng transaction; dấu không tự mất khi xóa khung, gỡ người hay đổi chi nhánh. Ngày đóng cửa không có giờ nên không ai làm |

### Thời gian (BR-96.9 đến BR-96.11)

| Mã | Quy tắc |
|---|---|
| BR-96.9 | Tuần bắt đầu Thứ Hai theo giờ chi nhánh; `week` là ngày Thứ Hai, mặc định tuần của hôm nay. Xem được từ 52 tuần trước tới tuần có chứa ngày cuối sửa được; ngoài khoảng đó hoặc không phải Thứ Hai: 400 `VALIDATION_FAILED` ở `week` |
| BR-96.10 | Chỉ sửa được ngày từ hôm nay (giờ chi nhánh, tính từ `Clock`) tới hôm nay cộng 84 ngày (12 tuần), và chi nhánh phải mở cửa ngày đó. Ngày đã qua chỉ xem: 409 `SHIFT_DATE_PAST`; ngày quá hạn: 409 `SHIFT_DATE_TOO_FAR`; ngày đóng cửa, do giờ thường lệ hoặc ngày đặc biệt không có khung (BR-02): 409 `SHIFT_DAY_CLOSED` |
| BR-96.11 | Ngày đang có ca mà sau đó chi nhánh đóng cửa (thêm ngày đặc biệt, đổi giờ thường lệ): các khung giữ nguyên trong DB nhưng không tính. Ô hiện "Đóng cửa", không tính vào tổng giờ tuần; khi chi nhánh mở cửa lại ngày đó thì các khung tính lại |

### Sửa và lưu (BR-96.12 đến BR-96.16)

| Mã | Quy tắc |
|---|---|
| BR-96.12 | Sửa một ô là thay cả tập khung của (nhân viên, ngày): 0 đến 3 khung, 0 là nghỉ. Một lần lưu chỉ ghi các ô có tập khung khác với đang lưu (so sau khi gộp); ô gửi lên mà không đổi không tính vào số ô đã đổi và không bị ghi lại, nhưng vẫn đánh dấu ngày đã xếp ca (BR-96.8) |
| BR-96.13 | "Áp cho mọi Thứ X trong n tuần": n từ 1 đến 12, mặc định 4, đếm cả tuần của ô đang sửa. Cùng tập khung vào cùng thứ của n tuần liền; ngày đóng cửa bị bỏ qua, ngày quá ngày cuối sửa được bị bỏ qua. Mỗi ngày áp là một ô ghi riêng, không có liên kết giữa các ngày |
| BR-96.14 | "Chép tuần trước" tạo bản nháp ở trình duyệt, chưa ghi: với mỗi ngày của tuần đang xem mà ngày cùng thứ tuần trước đã xếp ca, mọi ô của ngày đó lấy tập khung của ô cùng thứ tuần trước (người tuần trước không có khung thì nghỉ). Ngày tuần trước chưa xếp ca thì ngày cùng thứ tuần này không đổi và không có trong bản nháp. Bỏ qua ngày đóng cửa và ngày đã qua; tuần trước không có ngày nào đã xếp ca thì không tạo bản nháp. "Lưu ca tuần" ghi mọi ô của các ngày trong bản nháp, trong một lần |
| BR-96.15 | Một lần lưu thay khung của các ô gửi lên trong một transaction, chỉ các ô đó, tối đa 700 ô; một ô sai thì không ô nào đổi. Khóa dòng tài nguyên theo thứ tự `id` nên hai lần lưu chạm cùng người xếp hàng. Ô phải thuộc nhân viên đang nhận khách của chi nhánh gửi lên: 409 `SHIFT_STAFF_NOT_IN_BRANCH` |
| BR-96.16 | **Áp dụng khi có lịch hẹn:** bớt ca (rút ngắn, xóa khung) mà còn lịch sắp tới nằm ngoài ca mới thì lịch vẫn giữ giá và vào "Cần xếp lại", xử lý theo BR-34 (BR-35). Phản hồi báo số lịch ở `affectedAppointments`; giao diện báo số lịch trước khi lưu. Chưa có lịch hẹn thì luôn 0 |

### Hàm thuần và nhân sự (BR-96.17, BR-96.18)

| Mã | Quy tắc |
|---|---|
| BR-96.17 | Các hàm ở [Hàm thuần](#hàm-thuần-dùng-chung) nằm ở `packages/shared`, web và API cùng gọi. Chúng không import Nest hay Drizzle và không gọi `Date.now()`; ngày hôm nay là tham số |
| BR-96.18 | Đổi chi nhánh có cột lịch, ngừng nhận khách (kể cả khi gỡ thành viên) thì trong cùng transaction xóa các khung có `starts_at` sau `Clock.now()` của tài nguyên đó. Khung đã bắt đầu (đang diễn ra hoặc đã qua) giữ nguyên. Nhận khách lại không dựng lại khung. Ngày đã xếp ca vẫn đã xếp ca (BR-96.8) |

## Hàm thuần dùng chung

Giờ trong ngày tính bằng phút từ 00:00 địa phương (0 đến 1440). Khoảng giờ là nửa mở `[từ, đến)`.

| Hàm | Đầu vào | Kết quả | Quy tắc |
|---|---|---|---|
| `normalizeDayBlocks(blocks)` | Danh sách `{ start, end }` kiểu `HH:mm` của một người trong một ngày | Danh sách đã sắp theo giờ và gộp khung dính liền; hoặc danh sách lỗi theo trường (`blocks.{j}.start`, `blocks.{j}.end`, `blocks`) | BR-96.6 |
| `hasRota(day)` | Một phần tử của `days` ở [API #1](../api/shifts.md#1-xem-ca-tuần) | `day.rota` | BR-96.8 |
| `staffHours({ blocks, rota, open, leave })` | Khung của người đó, ngày đã xếp ca hay chưa, khoảng giờ mở cửa của ngày; tùy chọn `leave`: trường `leave` của ô ([API #1](../api/shifts.md#1-xem-ca-tuần)) | Khoảng giờ làm: `blocks` khi đã xếp ca, `open` khi chưa, trừ khoảng nghỉ của đơn `approved` (đơn `pending` không trừ); rỗng khi `open` rỗng | BR-96.8, BR-99.14 |
| `uncoveredOpenHours({ open, staff })` | Khoảng giờ mở cửa, giờ của từng nhân viên (`staffHours`) | Các khoảng của `open` không nằm trong giờ của ai; ngày chưa xếp ca và ngày đóng cửa cho rỗng | BR-35, BR-96.8 |
| `weekMinutes({ days })` | `staffHours` của một người cho 7 ngày | Tổng phút; ngày đóng cửa là 0, ngày chưa xếp ca tính theo giờ mở cửa | BR-96.11 |
| `repeatDates({ date, weeks, lastDate, isClosed })` | Ngày đang sửa, số tuần, ngày cuối sửa được, hàm hỏi ngày đóng cửa | `{ dates, skipped }`: các ngày áp, và các ngày bỏ qua kèm lý do `closed` hoặc `too_far` | BR-96.13 |
| `openingWindowsOn(date, openingHours, specialDays)` | Ngày; các khung giờ thường lệ theo thứ; các ngày đặc biệt | Các khung giờ mở cửa của ngày theo thứ tự giờ: ngày đặc biệt thay cả giờ của thứ đó, không có khung là đóng cửa. Ở `opening-hours.ts`, dùng chung với thuật toán giờ trống | BR-02, BR-93.13 |
| `editableRange(today)`, `weekOf(date)` | Ngày hôm nay; một ngày | `{ first, last }` bằng hôm nay và hôm nay cộng 84 ngày; ngày Thứ Hai của tuần | BR-96.9, BR-96.10 |

## Luồng

```mermaid
sequenceDiagram
  actor O as Chủ cơ sở hoặc quản lý
  participant W as Web
  participant A as API
  participant DB as PostgreSQL
  O->>W: Mở Xếp ca (chi nhánh, tuần)
  W->>A: GET /v1/tenants/{slug}/shifts?branchId=&week=
  A->>DB: hàng nhân viên, khung của tuần, giờ mở cửa từng ngày
  A-->>W: 200 (hàng, ô ca, ngày sửa được)
  O->>W: Sửa một ô, hoặc chép tuần trước
  W->>A: PUT /v1/tenants/{slug}/shifts (các ô đã đổi)
  A->>DB: một transaction: khóa tài nguyên theo id, kiểm ngày, thay khung của từng ô
  A-->>W: 200 (changedCells, affectedAppointments)
```

```mermaid
stateDiagram-v2
  [*] --> ChuaXep: ngày mới
  ChuaXep --> DaXep: có khung đầu tiên của một người
  DaXep --> ChuaXep: xóa khung cuối cùng của ngày
```

Một ngày có hai trạng thái, chưa xếp ca và đã xếp ca. Trạng thái là có hay không có dòng `rota_days` của chi nhánh cho ngày đó; từ chưa xếp ca sang đã xếp ca một chiều.

## Tiêu chí chấp nhận

Mỗi dòng là ít nhất một test. Tên test bắt đầu bằng mã quy tắc, như ở [Đăng ký cơ sở](./signup.md#tiêu-chí-chấp-nhận). Đồng hồ giả dùng `Clock`. Số thứ tự tiếp từ AC-235, đến AC-299. Dòng "Giao diện" là test của web. Dữ liệu mẫu:

- `toc-may` (gói `pro`): chủ `chinh@tocmay.vn`; quản lý `hung@tocmay.vn` (Quận 3, cột "Hùng") và `datlai@tocmay.vn` (mọi chi nhánh, không cột lịch); kỹ thuật viên `mai@tocmay.vn` (cột "Mai") và `lan@tocmay.vn` (cột "Lan"); lễ tân `linh.pham@email.vn` (không cột). Chi nhánh Quận 3 mở 09:00 đến 20:00 mỗi ngày, Thứ Bảy từ 08:00; ngày 2026-11-09 đóng cửa (ngày đặc biệt). Một số dòng có thêm chi nhánh Quận 7.
- `la-sen` (gói `basic`): chủ `ha.le@lasen.vn`; kỹ thuật viên `thao@lasen.vn`, `ngan@lasen.vn`.
- Đồng hồ giả: Thứ Bảy 2026-11-07, 10:00 giờ chi nhánh. Tuần hiện tại 02/11 đến 08/11; ngày cuối sửa được 2027-01-30. "Ngày D" là một ngày sửa được, chi nhánh mở cửa.

### Quyền và gói

| # | Cho | Khi | Thì | Quy tắc |
|---|---|---|---|---|
| AC-236 | Chủ `toc-may` | Gọi #1 và #2 của [API Xếp ca](../api/shifts.md) với dữ liệu hợp lệ | 200 cho cả hai | BR-96.1 |
| AC-237 | Quản lý `hung@tocmay.vn` (phạm vi Quận 3); quản lý `datlai@tocmay.vn` (mọi chi nhánh) | Hùng gọi #1, #2 cho Quận 3, rồi cho Quận 7; Đạt Lai gọi #1, #2 cho Quận 7 | Hùng: 200, 200, rồi 404 `NOT_FOUND`, 404 và Quận 7 không đổi; Đạt Lai: 200, 200 | BR-96.1, BR-96.3 |
| AC-238 | Phiên của lễ tân, kỹ thuật viên của `toc-may` | Gọi #1 và #2 | 403 `FORBIDDEN`; không có dữ liệu nào đổi | BR-96.1 |
| AC-239 | Tài khoản chỉ thuộc `la-sen`; chưa đăng nhập; chưa xác thực email; thành viên `toc-may` đã gỡ | `GET /v1/tenants/toc-may/shifts` | 404 `NOT_FOUND` (giống slug `khong-co`); 401 `UNAUTHENTICATED`; 403 `EMAIL_NOT_VERIFIED`; 404 `NOT_FOUND` | BR-96.1 |
| AC-240 | Gói `toc-may` hết hạn theo `Clock` giả; rồi cơ sở bị khóa | Gọi #1 và #2 | 402 `SUBSCRIPTION_EXPIRED`; sau khi khóa 403 `TENANT_LOCKED`; dữ liệu không đổi | BR-96.2 |
| AC-241 | `toc-may` đang dùng thử; `la-sen` (gói `basic`) | Chủ gọi #1 và #2 | 200 cho cả hai, không có `PLAN_FEATURE_REQUIRED` | BR-96.2 |
| AC-242 | Chủ `toc-may`; Quận 7 đã ngừng dùng | `GET` với `branchId` của `la-sen`; với id không có; với Quận 7; `PUT` với `branchId` của `la-sen` | 404 `NOT_FOUND`; 404; 409 `BRANCH_ARCHIVED`; 404 | BR-96.3 |
| AC-243 | `toc-may` có Quận 3 (tạo trước) và Quận 7 đang dùng | Quản lý `datlai@tocmay.vn` gọi #1 không có `branchId` | `branch` là Quận 3; `branches` có hai chi nhánh theo ngày tạo | BR-96.3 |
| AC-244 | Như trên | Quản lý `hung@tocmay.vn` gọi #1 không có `branchId` | `branch` là Quận 3; `branches` chỉ có Quận 3 | BR-96.3 |

### Hàng của lưới

| # | Cho | Khi | Thì | Quy tắc |
|---|---|---|---|---|
| AC-245 | Quận 3 có Mai, Lan (kỹ thuật viên), Hùng (quản lý, có cột lịch), Linh (lễ tân, không cột), chủ cơ sở chưa nhận khách | `GET` tuần | `rows` có Mai, Lan, Hùng theo thứ tự cột trên lịch; không có Linh, không có chủ cơ sở | BR-96.4 |
| AC-246 | Chủ bật nhận khách ở Quận 3; Hùng ngừng nhận khách; Mai đổi sang Quận 7 | `GET` Quận 3, rồi Quận 7 | Quận 3: Lan, chủ cơ sở; Quận 7: Mai | BR-96.4 |
| AC-247 | Chi nhánh chưa có ai nhận khách | `GET` tuần | 200, `rows` rỗng | BR-96.4 |

### Khung ca

| # | Cho | Khi | Thì | Quy tắc |
|---|---|---|---|---|
| AC-248 | Chạy bằng role `app_user` | Ghi thẳng hai khung chồng nhau của một người; một khung có `ends_at` không sau `starts_at`; một khung có `starts_at` không tròn 5 phút | Vi phạm exclusion constraint; vi phạm `check`; vi phạm `check` | BR-96.5 |
| AC-249 | Chạy bằng role `app_user` với `app.tenant_id` của `toc-may` | Đọc, ghi khung của tài nguyên `la-sen` | Không thấy dòng nào; ghi bị RLS từ chối | BR-96.5 |
| AC-250 | Mai, ngày D | `PUT` khung 08:45–17:00; rồi 13:00–17:00 và 09:00–12:00 theo thứ tự đó | 200 và `GET` đúng; 200 và `GET` trả khung sắp theo giờ | BR-96.5, BR-96.6 |
| AC-251 | Mai | `PUT` khung 10:00–10:00; 12:00–10:00; 10:03–12:00; 10:00–24:05; 9:00–12:00; 10:00–25:00 | Mỗi ca 400 `VALIDATION_FAILED` ở `cells.0.blocks.0.end`, `.end`, `.start`, `.end`, `.start`, `.end`; không đổi gì | BR-96.6 |
| AC-252 | Mai | `PUT` khung 00:00–24:00; 23:00–24:00 | 200; 200 | BR-96.6 |
| AC-253 | Mai | `PUT` bốn khung cách nhau (08:00–09:00, 10:00–11:00, 12:00–13:00, 14:00–15:00); ba khung | 400 ở `cells.0.blocks` (`TOO_LONG`); 200 | BR-96.6 |
| AC-254 | Mai | `PUT` 09:00–12:00 và 11:00–15:00; 09:00–12:00 và 12:00–15:00; bốn khung liền 08:00–09:00, 09:00–10:00, 10:00–11:00, 11:00–12:00 | 400 ở `cells.0.blocks.1.start`; 200 và đọc lại một khung 09:00–15:00; 200 và đọc lại một khung 08:00–12:00 (gộp trước khi đếm) | BR-96.6 |
| AC-255 | Quận 3 mở 09:00–20:00; Mai | `PUT` khung 06:00–23:00 | 200; đọc lại đúng, không kiểm với giờ mở cửa | BR-96.7 |

### Ngày chưa xếp ca

| # | Cho | Khi | Thì | Quy tắc |
|---|---|---|---|---|
| AC-256 | Hàm thuần `staffHours`. Ngày D1 không ai có khung; ngày D2 chỉ Mai có khung 10:00–15:00; một ngày đóng cửa | Hỏi giờ của Mai và Lan | D1: cả hai theo giờ mở cửa của D1 (09:00–20:00); D2: Mai 10:00–15:00, Lan rỗng; ngày đóng cửa: rỗng | BR-96.8 |
| AC-257 | Ngày D chưa xếp ca | `PUT` Mai khung 10:00–15:00 ở D; `GET` | Mai có khung; D đã xếp ca nên Lan và Hùng không có khung, và `staffHours` của họ ở D rỗng | BR-96.8 |
| AC-258 | Như trên, Mai là người duy nhất có khung ở D | `PUT` Mai với `blocks` rỗng ở D; `GET` | `changedCells` là 1; D vẫn có `rota` là `true`, Mai, Lan và Hùng đều không có giờ ở D | BR-96.8 |
| AC-297 | Hôm nay là D, đã xếp ca ở Quận 3, chưa xếp ca ở Quận 7; Hùng có ca đang diễn ra ở D | Chủ đổi chi nhánh có cột lịch của Hùng sang Quận 7 (#3); `GET` D ở hai chi nhánh | Ca đang diễn ra đi theo Hùng (hàng Quận 7, khung giữ nguyên); D ở Quận 3 vẫn có `rota` là `true`; D ở Quận 7 vẫn có `rota` là `false` | BR-96.8, BR-96.18 |
| AC-298 | Ngày D chưa xếp ca | `PUT` một ô của Mai ở D giữ `blocks` rỗng; `PUT` cùng ô lần nữa | `changedCells` là 0 cả hai lần; D có `rota` là `true`; một dòng `rota_days` duy nhất | BR-96.8, BR-96.12 |
| AC-299 | Chạy bằng role `app_user` | Ghi thẳng hai dòng `rota_days` cùng (chi nhánh, ngày); một dòng với `branch_id` của `la-sen` cho `tenant_id` của `toc-may`; đọc dòng của `la-sen` | Vi phạm khóa chính; vi phạm khóa ngoại kèm `tenant_id`; không thấy dòng nào (RLS) | BR-96.8 |

### Thời gian

| # | Cho | Khi | Thì | Quy tắc |
|---|---|---|---|---|
| AC-259 | `Clock` giả 2026-11-07 10:00 | `GET` không có `week`; `week=2026-11-09`; `week=2026-11-04` | 200 tuần 02/11 với `today` 2026-11-07, `editable` sai ở 02/11 đến 06/11 và đúng ở 07/11, 08/11; 200 tuần 09/11; 400 `VALIDATION_FAILED` ở `week` | BR-96.9, BR-96.10 |
| AC-260 | Cùng đồng hồ | `GET` `week` là 2027-01-25; 2027-02-01; 2025-11-03; 2025-10-27 | 200 với `lastEditableDate` là 2027-01-30; 400 ở `week`; 200; 400 ở `week` | BR-96.9 |
| AC-261 | Cùng đồng hồ; Mai | `PUT` ô ở ngày 2026-11-06; 2026-11-07; 2027-01-30; 2027-01-31 | 409 `SHIFT_DATE_PAST` kèm `date`; 200; 200; 409 `SHIFT_DATE_TOO_FAR` kèm `date` | BR-96.10 |
| AC-262 | Quận 3 đóng cửa ngày 2026-11-09 | `GET` tuần 09/11; `PUT` ô ngày 2026-11-09 | `days` của 09/11 có `open` rỗng và `editable` sai; 409 `SHIFT_DAY_CLOSED` kèm `date` | BR-96.10 |
| AC-263 | Mai có khung ở ngày D; sau đó D thành ngày đặc biệt đóng cửa; rồi bỏ ngày đặc biệt | `GET`; hàm `weekMinutes`; `GET` | D có `open` rỗng, `blocks` rỗng, không tính vào tổng giờ tuần, dòng khung còn trong DB; sau khi bỏ ngày đặc biệt khung hiện lại | BR-96.11 |

### Sửa và lưu

| # | Cho | Khi | Thì | Quy tắc |
|---|---|---|---|---|
| AC-264 | Mai có khung 08:45–17:00 ở D | `PUT` mười ô, trong đó một ô giữ nguyên tập khung của D và hai ô đổi | `changedCells` là 2; dòng khung của ô giữ nguyên không bị ghi lại (cùng `id`) | BR-96.12 |
| AC-265 | Mai có khung ở D | `PUT` ô của D với `blocks` rỗng | `changedCells` là 1; Mai nghỉ ở D | BR-96.12 |
| AC-266 | Giao diện. Ngày D chưa xếp ca | Bấm ô "Giờ mở cửa" của Mai | Bảng bên bắt đầu bằng một khung từ lúc mở đến lúc đóng cửa của D, kèm dải báo ngày chưa xếp ca | BR-96.12 |
| AC-267 | Hàm thuần `repeatDates`. Ô Thứ Sáu 2026-11-13, n = 4; ô cách hôm nay 70 ngày, n = 12; một ngày đóng cửa nằm trong dãy; n = 0, n = 13 | Gọi hàm | 13/11, 20/11, 27/11, 04/12; dãy dừng ở ngày cuối sửa được, các ngày cắt có trong `skipped` với `too_far`; ngày đóng cửa có trong `skipped` với `closed`; hai ca n báo lỗi | BR-96.13 |
| AC-268 | Mai | `PUT` bốn ô cùng Thứ Sáu của bốn tuần liền | `changedCells` là 4; đọc lại mỗi ngày cùng tập khung | BR-96.13 |
| AC-269 | Giao diện. Bảng bên của một ô sửa được, chưa có bản nháp | Tick "Áp cho mọi Thứ Sáu" | Ô số tuần mặc định 4, nhận 1 đến 12; dòng tóm tắt nêu các ngày sẽ áp và các ngày bỏ qua | BR-96.13 |
| AC-270 | Giao diện. Tuần trước Mai làm T2 đến T6, nghỉ T7 và CN (đã xếp ca); T4 tuần trước chưa xếp ca; tuần này có một ngày đóng cửa và ngày đã qua | Bấm "Chép tuần trước" | Bản nháp, chưa gọi API; các ngày tuần trước đã xếp ca có ô giống ô cùng thứ tuần trước, kể cả ô nghỉ của T7 và CN; T4 tuần này không đổi và không có trong bản nháp; ngày đóng cửa và ngày đã qua giữ nguyên | BR-96.14 |
| AC-271 | Giao diện. Có bản nháp | Bấm "Lưu ca tuần"; rời trang khi chưa lưu | Một `PUT` chứa mọi ô của các ngày trong bản nháp (không có T4); 200: bản nháp mất, hộp thông báo; rời trang thì hỏi "Rời trang này?" | BR-96.14 |
| AC-272 | Giao diện. Tuần trước không có ngày nào đã xếp ca | Bấm "Chép tuần trước" | Hộp thông báo "Tuần {từ}–{đến} chưa xếp ca nên chưa có gì để chép."; không có bản nháp | BR-96.14 |
| AC-273 | Chủ `toc-may` | `PUT` với `cells` rỗng; 701 ô; hai ô cùng (nhân viên, ngày); trường lạ; ngày `2026-13-01`; thiếu `branchId` | 400 `VALIDATION_FAILED` ở `cells` (`TOO_SHORT`); `cells` (`TOO_LONG`); `cells.1.date` (`INVALID_VALUE`); trường thừa (`INVALID_VALUE`); `cells.0.date` (`INVALID_VALUE`); `branchId` (`REQUIRED`) | BR-96.15 |
| AC-274 | Chủ `toc-may`; ô 1 và ô 2 hợp lệ | `PUT` ba ô, ô 3 ở ngày đóng cửa; rồi ba ô, ô 2 ở ngày đã qua | 409 `SHIFT_DAY_CLOSED`; 409 `SHIFT_DATE_PAST`; cả hai lần không ô nào đổi | BR-96.15 |
| AC-275 | Quận 3 có Ghế 1, Hùng đã ngừng nhận khách, Mai ở Quận 7 | `PUT` Quận 3 với ô của Ghế 1; của Hùng; của Mai; của tài nguyên `la-sen` | 409 `SHIFT_STAFF_NOT_IN_BRANCH` kèm `resourceId` (ba ca đầu); 404 `NOT_FOUND`; không đổi gì | BR-96.15 |
| AC-276 | Hai `PUT` cùng Mai, cùng ngày, chạy cùng lúc; hai `PUT` cùng Mai và Lan với `cells` xếp thứ tự ngược nhau | Chạy hai yêu cầu | Cả hai 200 theo thứ tự khóa; đọc lại là kết quả của yêu cầu sau; không 500, không khóa chết | BR-96.15 |
| AC-277 | Một `PUT` đặt khung cho Hùng và một `PUT` của [Nhân sự #3](../api/staff.md#3-lưu-thành-viên) ngừng nhận khách của Hùng, chạy cùng lúc | Chạy hai yêu cầu | `PUT` trước: 200, rồi khung chưa bắt đầu bị xóa; ngừng nhận khách trước: `PUT` 409 `SHIFT_STAFF_NOT_IN_BRANCH`; cuối cùng Hùng không còn khung chưa bắt đầu; không 500 | BR-96.15, BR-96.18 |
| AC-278 | **Áp dụng khi có lịch hẹn.** Hùng có ca 10:00–20:00 ở D và lịch xác nhận 16:00 | `PUT` ca của Hùng ở D thành 10:00–15:00 | 200; `affectedAppointments` là 1; lịch vào "Cần xếp lại", giữ giá | BR-96.16 |
| AC-279 | Chưa có lịch hẹn | `PUT` bớt ca | 200, `affectedAppointments` là 0 | BR-96.16 |

### Hàm thuần

| # | Cho | Khi | Thì | Quy tắc |
|---|---|---|---|---|
| AC-280 | `normalizeDayBlocks` (fast-check): danh sách khung hợp lệ về hình dạng | Gọi hàm, rồi gọi lại trên kết quả | Kết quả sắp theo giờ, không chồng nhau, không dính liền, mỗi khung đúng BR-96.6; gọi lại không đổi; với đầu vào không chồng nhau, tập phút được phủ không đổi | BR-96.6, BR-96.17 |
| AC-281 | `uncoveredOpenHours`: mở 09:00–12:00 và 14:00–20:00; ca của Mai 08:45–11:00, của Lan 15:00–20:00 | Gọi hàm | 11:00–12:00 và 14:00–15:00; khoảng nghỉ trưa 12:00–14:00 không tính | BR-35, BR-96.17 |
| AC-282 | `uncoveredOpenHours` cho ngày chưa xếp ca; cho ngày đóng cửa | Gọi hàm | Rỗng; rỗng | BR-35, BR-96.8 |
| AC-283 | `weekMinutes`: Lan nghỉ ở T2 (ngày đã xếp ca), T3 đóng cửa nhưng còn khung 12:00–20:00, T4 đến T7 mỗi ngày 12:00–20:00, CN 09:00–13:00 và 15:00–20:00; sau đó T2 là ngày chưa xếp ca mở 09:00–20:00 | Gọi hàm | 41 giờ (2.460 phút); rồi 52 giờ | BR-96.11, BR-96.17 |

### Nhân sự

| # | Cho | Khi | Thì | Quy tắc |
|---|---|---|---|---|
| AC-284 | Hùng có khung hôm qua, khung đang diễn ra lúc `Clock` giả, khung sau này | Chủ tắt "Nhận khách trên lịch" của Hùng (#3) | 200; khung chưa bắt đầu mất; khung đã qua và đang diễn ra còn | BR-96.18 |
| AC-285 | Mai và Lan có khung sau này | Chủ gỡ Mai (#4); chủ đổi chi nhánh có cột lịch của Lan sang Quận 7 (#3) | Khung chưa bắt đầu của người đó mất trong cùng transaction; khung của người khác còn | BR-96.18 |
| AC-286 | Hùng có khung sau này; Quận 7 có người tên "Hùng" đang dùng | Chủ đổi chi nhánh có cột lịch của Hùng sang Quận 7 (#3) | 409 `NAME_TAKEN`; khung của Hùng còn nguyên | BR-96.18 |
| AC-287 | Hùng đã ngừng nhận khách, khung chưa bắt đầu đã mất | Nhận khách lại (#3) | 200; không khung nào được dựng lại; Hùng có hàng và nghỉ ở các ngày đã xếp ca | BR-96.18 |
| AC-288 | Hùng là người duy nhất có khung ở ngày D (sau này) | Chủ gỡ Hùng (#4); `GET` tuần có D | 200; D vẫn có `rota` là `true`; Mai và Lan không có khung nên nghỉ ở D cho tới khi được xếp ca | BR-96.8, BR-96.18 |

### Giao diện

| # | Cho | Khi | Thì | Quy tắc |
|---|---|---|---|---|
| AC-289 | Giao diện. Chủ cơ sở có hai chi nhánh | Mở MH-38; đổi chi nhánh; tải lại trang | Có bộ chọn chi nhánh; URL ghi `?branch=`; tải lại giữ chi nhánh và tuần | BR-96.3 |
| AC-290 | Giao diện. Quản lý phạm vi một chi nhánh; quản lý phạm vi "tất cả" | Mở MH-38 | Không có bộ chọn, chỉ chi nhánh của mình; có bộ chọn với mọi chi nhánh đang dùng | BR-96.1, BR-96.3 |
| AC-291 | Giao diện. Lễ tân, kỹ thuật viên | Mở `/app/toc-may/shifts` | Trang 403 trong khung; thanh bên không có mục "Xếp ca" | BR-96.1 |
| AC-292 | Giao diện. Tuần có ngày đã qua | Bấm ô của ngày đã qua; bấm "Tuần trước" và "Tuần sau" cho tới hết | Không mở bảng bên, ô là chữ; "Tuần trước" dừng ở tuần cách hôm nay 52 tuần, "Tuần sau" dừng ở tuần có ngày cuối sửa được | BR-96.9, BR-96.10 |
| AC-293 | Giao diện. Tuần có ngày đóng cửa | Xem tuần | Ô của ngày đó ghi "Đóng cửa", hàng "Mở cửa" ghi "Đóng cửa"; không bấm được | BR-96.10, BR-96.11 |
| AC-294 | Giao diện. Ngày đã xếp ca mà giờ mở cửa có khoảng không ai trực | Xem hàng "Mở cửa" | Dòng đỏ "{từ}–{đến} không ai trực"; ngày chưa xếp ca, ngày đóng cửa và ngày đã qua không có dòng này | BR-35, BR-96.17 |
| AC-295 | Giao diện. Bảng bên | Nhập khung sai | Lỗi dưới ô theo [bảng kiểm trên máy](../screens/shifts.md#kiểm-trên-máy); "Lưu" khóa | BR-96.6 |
| AC-296 | Giao diện. Chi nhánh chưa có ai nhận khách | Mở MH-38 | Dòng hướng dẫn kèm link tới Nhân sự; không có lưới | BR-96.4 |

## Liên quan

- Màn hình: [Xếp ca](../screens/shifts.md) (MH-38), [Danh sách màn hình](../screens/index.md)
- API: [Xếp ca](../api/shifts.md), [Nhân sự](../api/staff.md) (#3, #4 xóa ca chưa bắt đầu)
- Bảng: `shifts` trong [ERD](../architecture/erd.md); giờ mở cửa ở `opening_hours`, `special_days`
- Thuật toán: [Thuật toán tính giờ trống](../architecture/availability-algorithm.md#23-tài-nguyên-thời-gian-rảnh)
- Quy tắc gốc: BR-02, BR-11, BR-34, BR-35, BR-47, BR-54 trong [Quy tắc nghiệp vụ](./business-rules.md)
- Quyết định: [T-05](../decisions/t05-scheduling-core.md), [T-07](../decisions/t07-row-level-security.md), [D-16](../decisions/d16-beauty-only-scope.md)
