---
title: Xếp ca
description: Đọc lưới ca của một chi nhánh theo tuần và thay khung ca của các ô (nhân viên, ngày) trong một lần lưu.
---

Nghiệp vụ ở [Xếp ca](../features/shifts.md). Quy ước chung (cookie, lỗi, `Origin`, guard theo cơ sở và vai trò) ở [Quy ước API](./index.md).

## Danh sách

Mọi endpoint có `{slug}` trong đường dẫn (`/v1/tenants/{slug}/...`) và đi qua guard theo cơ sở và vai trò. Quản lý gọi được trong phạm vi chi nhánh của mình (BR-96.1).

| # | Endpoint | Vai trò | Thành công | Lỗi nghiệp vụ | Quy tắc |
|---|---|---|---|---|---|
| 1 | `GET /v1/tenants/{slug}/shifts` | owner, manager | 200 | `BRANCH_ARCHIVED` | BR-96.1 đến 96.4, 96.8 đến 96.11 |
| 2 | `PUT /v1/tenants/{slug}/shifts` | owner, manager | 200 | `BRANCH_ARCHIVED`, `SHIFT_DATE_PAST`, `SHIFT_DATE_TOO_FAR`, `SHIFT_DAY_CLOSED`, `SHIFT_STAFF_NOT_IN_BRANCH` | BR-96.5 đến 96.7, 96.10, 96.12 đến 96.16 |

Hai endpoint của nhóm khác xóa ca chưa bắt đầu trong cùng transaction (BR-96.18):

| Endpoint | Đổi |
|---|---|
| [Nhân sự #3](./staff.md#3-lưu-thành-viên) | Ngừng nhận khách, đổi chi nhánh có cột lịch |
| [Nhân sự #4](./staff.md#4-gỡ-thành-viên) | Gỡ thành viên có cột lịch |

## Thứ tự chung

1. Guard theo cơ sở và vai trò với `@Roles('owner', 'manager')` ([Quy ước API](./index.md#quyền-theo-cơ-sở-và-vai-trò)): 401 `UNAUTHENTICATED`, 403 `EMAIL_NOT_VERIFIED`, 404 `NOT_FOUND`, 403 `FORBIDDEN`, 403 `TENANT_LOCKED`, 402 `SUBSCRIPTION_EXPIRED`.
2. Tham số hoặc body sai schema, hoặc khung sai luật (BR-96.6): 400 `VALIDATION_FAILED`. Schema của body không nhận trường lạ: trường thừa báo `INVALID_VALUE` ở chính trường đó.
3. Tìm chi nhánh theo `tenant_id` (RLS, T-07). Không có, thuộc cơ sở khác, hoặc ngoài phạm vi của quản lý: 404 `NOT_FOUND`. Chi nhánh đã ngừng dùng: 409 `BRANCH_ARCHIVED`.
4. Các bước riêng của từng endpoint. Việc ghi nằm trong một transaction qua `withTenant()`. Vi phạm ràng buộc của DB (hai yêu cầu cùng lúc) trả đúng mã nghiệp vụ của ràng buộc đó, không trả 500.

## Giới hạn theo phiên

Cùng hạn mức với [Chi nhánh và tài nguyên](./branch-settings.md#giới-hạn-theo-phiên): 300 `GET` và 60 yêu cầu ghi mỗi phút, `RATE_LIMITED` kèm `Retry-After`.

## Mã lỗi của nhóm này

| Status | `code` | Trường thêm | Khi nào |
|---|---|---|---|
| 409 | `BRANCH_ARCHIVED` | | Chi nhánh đã ngừng dùng (BR-96.3) |
| 409 | `SHIFT_DATE_PAST` | `date` | Ô ở ngày đã qua (BR-96.10) |
| 409 | `SHIFT_DATE_TOO_FAR` | `date`, `lastDate` | Ô quá ngày cuối sửa được (BR-96.10) |
| 409 | `SHIFT_DAY_CLOSED` | `date` | Ô ở ngày chi nhánh đóng cửa (BR-96.10) |
| 409 | `SHIFT_STAFF_NOT_IN_BRANCH` | `resourceId` | Tài nguyên của ô không phải nhân viên đang nhận khách của chi nhánh (BR-96.15) |

## 1. Xem ca tuần

Tham chiếu: [Xem ca tuần](./reference/shifts/shiftsWeek.mdx)

`GET /v1/tenants/{slug}/shifts?branchId=&week=`

| Tham số | Ghi chú |
|---|---|
| `branchId` | uuid. Không có thì chi nhánh đang dùng đầu tiên trong phạm vi của người gọi, theo ngày tạo (BR-96.3) |
| `week` | `YYYY-MM-DD`, phải là Thứ Hai. Không có thì tuần của hôm nay theo giờ chi nhánh. Xem được từ 52 tuần trước tới tuần có chứa `lastEditableDate` (BR-96.9) |

Xử lý, sau các bước chung:

1. Schema: `branchId` (`INVALID_VALUE`), `week` (`INVALID_VALUE`: sai dạng, không phải Thứ Hai, hoặc ngoài khoảng xem).
2. Chọn chi nhánh như bước chung 3.
3. Đọc, theo giờ chi nhánh và `Clock.now()`:
   - `branches`: chi nhánh đang dùng trong phạm vi của người gọi, theo ngày tạo. Quản lý không đọc được API chi nhánh (BR-93.1), nên bộ chọn lấy danh sách từ đây.
   - `days`: bảy ngày của tuần với khung giờ mở cửa của từng ngày (ngày đặc biệt thay giờ thường lệ, BR-02), `editable` (BR-96.10) và `rota` (có dòng `rota_days` của chi nhánh, BR-96.8).
   - `rows`: nhân viên đang nhận khách của chi nhánh theo thứ tự cột trên lịch (BR-96.4), mỗi hàng có bảy ô. Ô của ngày đóng cửa có `blocks` rỗng (BR-96.11).

Trả về 200:

```json
{
  "branch": { "id": "0193…", "name": "Tóc Mây Quận 3" },
  "branches": [{ "id": "0193…", "name": "Tóc Mây Quận 3" }],
  "week": "2026-11-02",
  "today": "2026-11-07",
  "lastEditableDate": "2027-01-30",
  "days": [
    { "date": "2026-11-02", "editable": false, "rota": true, "open": [{ "opens": "09:00", "closes": "20:00" }] },
    { "date": "2026-11-08", "editable": true, "rota": false, "open": [{ "opens": "09:00", "closes": "20:00" }] }
  ],
  "rows": [
    {
      "resourceId": "0193…",
      "displayName": "Mai",
      "title": "Thợ chính",
      "cells": [
        { "date": "2026-11-02", "blocks": [{ "start": "08:45", "end": "17:00" }], "leave": [] },
        { "date": "2026-11-08", "blocks": [], "leave": [{ "requestId": "0193…", "status": "approved", "from": "10:00", "to": "12:00" }] }
      ]
    }
  ]
}
```

- `days` và `cells` có đủ bảy phần tử, từ Thứ Hai đến Chủ Nhật; ví dụ trên rút gọn. Giờ là `HH:mm` theo giờ chi nhánh; `end` có thể là `24:00`.
- `open` rỗng là ngày đóng cửa. `editable` là `true` khi `date` từ `today` tới `lastEditableDate` và `open` không rỗng.
- `rota` là `true` khi chi nhánh có dòng `rota_days` cho ngày đó (BR-96.8); `false` là ngày chưa xếp ca, mọi hàng làm theo giờ mở cửa. Hàm `hasRota` đọc trường này.
- `title` là chức danh trong hồ sơ, chuỗi rỗng khi không có.
- `rows` rỗng khi chi nhánh chưa có ai nhận khách (BR-96.4).
- `leave` của một ô là các khoảng nghỉ của người đó trong ngày thuộc đơn `pending` hoặc `approved` ([Nghỉ phép](./leave.md#thay-đổi-ở-xếp-ca), BR-99.39): `status` và khoảng `from`, `to` (`null` là cả ngày). Rỗng khi không có. Giờ không ai trực của hàng "Mở cửa" trừ khoảng của đơn `approved`, không trừ đơn `pending` (BR-99.14).

## 2. Lưu ca

Tham chiếu: [Lưu ca](./reference/shifts/shiftsSave.mdx)

`PUT /v1/tenants/{slug}/shifts`

Thay khung của các ô gửi lên. Ô không có trong `cells` không đổi.

| Trường | Kiểu | Bắt buộc | Ghi chú |
|---|---|---|---|
| `branchId` | uuid | Có | Chi nhánh đang xếp ca |
| `cells` | mảng, 1 đến 700 | Có | Mỗi cặp (`resourceId`, `date`) tối đa một lần |
| `cells.{i}.resourceId` | uuid | Có | Tài nguyên nhân viên |
| `cells.{i}.date` | `YYYY-MM-DD` | Có | Ngày theo giờ chi nhánh |
| `cells.{i}.blocks` | mảng, 0 đến 3 khung sau khi gộp | Có | Rỗng là nghỉ cả ngày |
| `cells.{i}.blocks.{j}.start` | `HH:mm` | Có | `00:00` đến `23:55`, phút chia hết cho 5 |
| `cells.{i}.blocks.{j}.end` | `HH:mm` | Có | `00:05` đến `24:00`, phút chia hết cho 5, sau `start` |

Xử lý, sau các bước chung:

1. Schema và luật khung (bước chung 2, hàm `normalizeDayBlocks`). Lỗi theo trường: `branchId` (`REQUIRED`, `INVALID_VALUE`), `cells` (`REQUIRED`, `TOO_SHORT` khi rỗng, `TOO_LONG` khi quá 700), `cells.{i}.resourceId` (`REQUIRED`, `INVALID_VALUE`), `cells.{i}.date` (`REQUIRED`, `INVALID_VALUE`: sai dạng hoặc trùng cặp với một ô trước), `cells.{i}.blocks` (`REQUIRED`, `TOO_LONG` khi quá 3 khung sau khi gộp), `cells.{i}.blocks.{j}.start`, `….end` (`REQUIRED`, `INVALID_VALUE`: sai dạng, không chia hết cho 5, ngoài khoảng, `end` không sau `start`, khung chồng khung trước: lỗi ở `start` của khung sau). Khung dính liền được gộp, không phải lỗi (BR-96.6).
2. Chi nhánh như bước chung 3.
3. Khóa dòng `resources` của các `resourceId` trong `cells` theo thứ tự `id` (`FOR NO KEY UPDATE`). `resourceId` không thuộc cơ sở: **404** `NOT_FOUND`. Tài nguyên không phải loại nhân viên, đã ngừng dùng, hoặc ở chi nhánh khác: **409** `SHIFT_STAFF_NOT_IN_BRANCH` kèm `resourceId`.
4. Với từng ô theo thứ tự trong `cells`, lỗi đầu tiên dừng cả yêu cầu: ngày trước hôm nay: **409** `SHIFT_DATE_PAST`; ngày sau `lastEditableDate`: **409** `SHIFT_DATE_TOO_FAR` kèm `lastDate`; chi nhánh không mở cửa ngày đó: **409** `SHIFT_DAY_CLOSED`. Hôm nay là ngày theo giờ chi nhánh của `Clock.now()` (BR-96.10).
5. Đọc khung hiện có của các ô. Ô có tập khung (đã gộp) khác với đang lưu là ô đã đổi (BR-96.12): xóa dòng `shifts` của (tài nguyên, ngày) rồi thêm dòng mới, đặt `starts_at`, `ends_at` bằng giờ chi nhánh đổi sang UTC. Ô không đổi không bị ghi. Với mọi ngày có ô gửi lên, kể cả ô không đổi và `blocks` rỗng, thêm dòng `rota_days` của (chi nhánh, ngày) nếu chưa có (`ON CONFLICT DO NOTHING`), cùng transaction (BR-96.8). Vi phạm `shifts_no_overlap` (không xảy ra khi bước 3 đã khóa, giữ để không trả 500): **400** `VALIDATION_FAILED` ở `cells`.
6. **Áp dụng khi có lịch hẹn:** đếm lịch sắp tới nằm ngoài ca mới của các ô đã đổi, đưa vào "Cần xếp lại" (BR-96.16). Chưa có lịch hẹn thì bỏ qua bước này.

Trả về 200:

```json
{ "changedCells": 2, "affectedAppointments": 0 }
```

`changedCells` là số ô đã đổi; `affectedAppointments` là số lịch cần xếp lại, luôn 0 cho tới khi có lịch hẹn.

| Status | `code` | Câu hiển thị (MH-38) |
|---|---|---|
| 409 | `SHIFT_DATE_PAST`, `SHIFT_DATE_TOO_FAR`, `SHIFT_DAY_CLOSED` | Hộp thông báo "Ngày {dd/mm} không còn sửa được. Tải lại trang." (`date` của lỗi), đóng bảng bên, tải lại lưới; bản nháp bỏ ngày đó |
| 409 | `SHIFT_STAFF_NOT_IN_BRANCH` | Hộp thông báo "Danh sách nhân viên vừa đổi. Tải lại trang." và tải lại lưới |
| 409 | `BRANCH_ARCHIVED` | Hộp thông báo "Chi nhánh {tên} đã ngừng dùng.", bỏ bản nháp, trang chuyển sang chi nhánh đầu tiên (bỏ `?branch=`) |
| 400 | `VALIDATION_FAILED` | Bảng bên đang mở: dưới ô Từ hoặc Đến của khung `j` ([bảng kiểm trên máy](../screens/shifts.md#kiểm-trên-máy)). "Lưu ca tuần": hộp thông báo "Có ô chưa hợp lệ. Tải lại trang." |
| 404 | `NOT_FOUND` | Hộp thông báo như `SHIFT_STAFF_NOT_IN_BRANCH` và tải lại lưới; chi nhánh không còn thì lần tải lại báo "Không tìm thấy chi nhánh này." thay lưới |

## Thử trong Scalar

Mọi tài khoản mẫu có mật khẩu `123456`. Dữ liệu mẫu của `toc-may` và `la-sen` như ở [Chi nhánh và tài nguyên](./branch-settings.md#thử-trong-scalar) và [Nhân sự](./staff.md#thử-trong-scalar). Ca mẫu nằm trong hai tuần tính theo ngày chạy seed: tuần có ngày đó (Thứ Hai đến Chủ Nhật) và tuần sau.

| Cơ sở | Ca mẫu |
|---|---|
| `toc-may` | Thứ Hai đến Thứ Bảy: Mai 08:45–17:00, Lan 12:00–20:00, Hùng 10:00–20:00. Chủ Nhật: Lan 09:00–13:00 và 15:00–20:00, Hùng 08:00–12:00, Mai nghỉ. **Thứ Tư của tuần sau chưa xếp ca**: không có dòng `rota_days`, nên ba người làm theo giờ mở cửa (BR-96.8). Mọi ngày khác có ca mẫu có dòng `rota_days` |
| `la-sen` | Thứ Hai đến Thứ Bảy: Thảo 08:00–18:00, Ngân 09:00–18:00. Chủ Nhật: Thảo 08:00–12:00, Ngân nghỉ |

Danh sách ca nằm ở `apps/api/src/openapi/examples/shifts.ts`, và một test chạy từng ca theo thứ tự của bảng trên dữ liệu mẫu với `Clock` giả để kiểm kết quả ghi dưới đây. Ca nào làm đổi dữ liệu thì chạy lại cho kết quả khác; `db:seed -- --reset` đưa về như ban đầu.

| Ca | Endpoint | Đăng nhập là | Đầu vào | Kết quả |
|---|---|---|---|---|
| Xem tuần này | #1 | `chinh@tocmay.vn` | `slug = toc-may`, không tham số | 200, `branch` Quận 3, `rows` Mai, Lan, Hùng, mỗi hàng bảy ô; ngày trước hôm nay có `editable` là `false` |
| Xem tuần sau | #1 | `chinh@tocmay.vn` | `week` là Thứ Hai tuần sau | 200; `rota` của Thứ Tư tuần sau là `false`, các ngày khác là `true` |
| Tuần không phải Thứ Hai | #1 | `chinh@tocmay.vn` | `week` là một Thứ Ba | 400 `VALIDATION_FAILED` ở `week` |
| Quản lý xem | #1 | `hung@tocmay.vn` | `slug = toc-may` | 200, `branches` chỉ có Quận 3 |
| Lễ tân xem | #1 | `linh.pham@email.vn` | `slug = toc-may` | 403 `FORBIDDEN` |
| Không thuộc cơ sở | #1 | `ha.le@lasen.vn` | `slug = toc-may` | 404 `NOT_FOUND` |
| Sửa một ô | #2 | `chinh@tocmay.vn` | Mai, Thứ Sáu tuần sau, 09:00–12:00 và 13:00–17:00 | 200, `changedCells` 1, `affectedAppointments` 0 |
| Giữ nguyên ô | #2 | `chinh@tocmay.vn` | Như ca "Sửa một ô" | 200, `changedCells` 0 |
| Xếp ca một ngày chưa xếp | #2 | `chinh@tocmay.vn` | Mai, Thứ Tư tuần sau, 10:00–15:00 | 200, `changedCells` 1; `GET` tuần sau thì `rota` của ngày đó là `true`, Lan và Hùng không có khung ở ngày đó, tức nghỉ |
| Lặp bốn tuần | #2 | `chinh@tocmay.vn` | Hùng, bốn ô Thứ Sáu liền từ Thứ Sáu tuần sau, 10:00–15:00 | 200, `changedCells` 4 |
| Khung không chia hết 5 | #2 | `chinh@tocmay.vn` | Mai, Thứ Sáu tuần sau, 10:03–12:00 | 400 `VALIDATION_FAILED` ở `cells.0.blocks.0.start` |
| Quá ba khung | #2 | `chinh@tocmay.vn` | Mai, Thứ Sáu tuần sau, bốn khung cách nhau | 400 `VALIDATION_FAILED` ở `cells.0.blocks` |
| Ngày đã qua | #2 | `chinh@tocmay.vn` | Mai, hôm qua | 409 `SHIFT_DATE_PAST` |
| Quá 12 tuần | #2 | `chinh@tocmay.vn` | Mai, hôm nay cộng 85 ngày | 409 `SHIFT_DATE_TOO_FAR` |
| Ngày đóng cửa | #2 | `chinh@tocmay.vn` | Mai, ngày đặc biệt "Nghỉ Tết" 06/02/2027 của dữ liệu mẫu (đóng cả ngày), khi còn trong 12 tuần tới; không thì một ngày đặc biệt đóng cửa tạo bằng #4 của [Chi nhánh và tài nguyên](./branch-settings.md#thử-trong-scalar) | 409 `SHIFT_DAY_CLOSED` |
| Không phải nhân viên | #2 | `chinh@tocmay.vn` | `resourceId` của Ghế 1, Thứ Sáu tuần sau, 09:00–12:00 | 409 `SHIFT_STAFF_NOT_IN_BRANCH` |
| Chọn chi nhánh | #1 | `datlai@tocmay.vn` | Sau ca "Thêm chi nhánh" của Chi nhánh và tài nguyên; không `branchId` | 200, `branch` Quận 3, `branches` có Quận 3 và Quận 7 |
| Quản lý ngoài phạm vi | #1 | `hung@tocmay.vn` | `branchId` của Quận 7 | 404 `NOT_FOUND` |
| Ca của Lá Sen | #1 | `ha.le@lasen.vn` | `slug = la-sen` | 200, `rows` Thảo và Ngân |
| Gỡ người có ca | [Nhân sự #4](./staff.md#4-gỡ-thành-viên) | `chinh@tocmay.vn` | Hùng | 200; `GET` tuần sau thì không còn hàng Hùng, và ca chưa bắt đầu của Hùng đã mất |
