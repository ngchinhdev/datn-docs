---
title: Lịch lễ tân
description: Đọc lịch theo ngày, tạo lịch tại quầy, khoảng thả hợp lệ, dời giờ và đổi người kèm hỏi ý khách, check-in, không đến, hủy; kênh realtime Socket.IO; phần mở rộng trang khách trả lời của Nghỉ phép.
---

Nghiệp vụ ở [Lịch lễ tân](../features/front-desk.md). Quy ước chung (cookie, lỗi, `Origin`, guard theo cơ sở và vai trò) ở [Quy ước API](./index.md). Thao tác đổi người, dời giờ, hủy dùng chung module với [Nghỉ phép](./leave.md) (BR-99.38).

## Danh sách

Mười ba endpoint có `{slug}` trong đường dẫn (`/v1/tenants/{slug}/...`), đi qua guard theo cơ sở và vai trò, `@Roles('owner', 'manager', 'receptionist')`. Trang khách trả lời dùng lại #13 và #14 của [Nghỉ phép](./leave.md#13-xem-đề-nghị-trang-khách), có phần mở rộng ở cuối trang này; vì vậy số tiếp theo của trang này là #15. Kênh realtime ở mục "Realtime".

| # | Endpoint | Thành công | Lỗi nghiệp vụ | Quy tắc |
|---|---|---|---|---|
| 1 | `GET /v1/tenants/{slug}/calendar` | 200 | `BRANCH_ARCHIVED` | BR-100.3, 100.5 đến 100.11 |
| 2 | `GET /v1/tenants/{slug}/appointments/{id}` | 200 | | BR-100.12, 100.13 |
| 3 | `GET /v1/tenants/{slug}/customers/search` | 200 | | BR-100.14 |
| 4 | `POST /v1/tenants/{slug}/appointments/check` | 200 | `BOOKING_NOT_OPEN` | BR-100.24 |
| 5 | `POST /v1/tenants/{slug}/appointments` | 201 | `BOOKING_NOT_OPEN`, `DESK_DATE_PAST`, `DESK_NOT_FREE`, `DESK_UNSKILLED`, `DESK_CUSTOMER_EXISTS`, `BRANCH_ARCHIVED`, `DESK_RETRY` | BR-100.14 đến 100.23, 100.55 |
| 6 | `GET /v1/tenants/{slug}/appointments/{id}/drop-ranges` | 200 | `DESK_BAD_STATUS` | BR-100.31 |
| 7 | `POST /v1/tenants/{slug}/appointments/{id}/move` | 200 | `DESK_STALE`, `DESK_BAD_STATUS`, `DESK_NOT_FREE`, `DESK_UNSKILLED`, `DESK_RETRY` | BR-100.26 đến 100.39 |
| 8 | `POST /v1/tenants/{slug}/appointments/{id}/consent` | 200 | `DESK_STALE`, `DESK_QUESTION_NOT_OPEN` | BR-100.44 |
| 9 | `POST /v1/tenants/{slug}/appointments/{id}/check-in` | 200 | `DESK_STALE`, `DESK_BAD_STATUS`, `DESK_NOT_TODAY` | BR-100.47 |
| 10 | `POST /v1/tenants/{slug}/appointments/{id}/check-in/undo` | 200 | `DESK_STALE`, `DESK_BAD_STATUS` | BR-100.48 |
| 11 | `POST /v1/tenants/{slug}/appointments/{id}/no-show` | 200 | `DESK_STALE`, `DESK_BAD_STATUS`, `DESK_TOO_EARLY` | BR-100.49 |
| 12 | `POST /v1/tenants/{slug}/appointments/{id}/cancel` | 200 | `DESK_STALE`, `DESK_BAD_STATUS` | BR-100.50, 100.51 |
| 15 | `GET /v1/tenants/{slug}/appointments/catalog` | 200 | `BRANCH_ARCHIVED` | BR-100.68 |

#4, #6 và #15 không ghi gì; chúng tính vào hạn mức đọc.

## Thứ tự chung

Với #1 đến #12 và #15:

1. Guard theo cơ sở và vai trò ([Quy ước API](./index.md#quyền-theo-cơ-sở-và-vai-trò)): 401 `UNAUTHENTICATED`, 403 `EMAIL_NOT_VERIFIED`, 404 `NOT_FOUND`, 403 `FORBIDDEN` (kỹ thuật viên), 403 `TENANT_LOCKED`, 402 `SUBSCRIPTION_EXPIRED` (BR-100.1, BR-100.2).
2. Tham số hoặc body sai schema: 400 `VALIDATION_FAILED`. Schema không nhận trường lạ: trường thừa báo `INVALID_VALUE` ở chính trường đó.
3. Chi nhánh (#1, #4, #5, #15): ngoài cơ sở hoặc ngoài phạm vi của người gọi 404 `NOT_FOUND`; đã ngừng dùng 409 `BRANCH_ARCHIVED`. Lịch hẹn (#2, #6 đến #12): tìm theo `tenant_id` (RLS, T-07) và chi nhánh trong phạm vi; không có hay ngoài phạm vi: 404 `NOT_FOUND` (BR-100.4).
4. #4 và #5 khi cơ sở đang dùng thử: 403 `BOOKING_NOT_OPEN` (BR-81).
5. Thao tác ghi (#7 đến #12), trong một transaction qua `withTenant()`: khóa dòng lịch hẹn (`FOR UPDATE`), kiểm `version` (409 `DESK_STALE`), kiểm trạng thái (409 `DESK_BAD_STATUS`), rồi các bước riêng của endpoint. Vi phạm ràng buộc của DB trả đúng mã nghiệp vụ, không trả 500; `40P01` trả 409 `DESK_RETRY` (BR-100.55).
6. Ghi xong trong cùng transaction: tăng `version`, ghi sự kiện outbox `appointment.changed` (BR-100.53, BR-100.59).

## Giới hạn theo phiên

Cùng hạn mức với [Chi nhánh và tài nguyên](./branch-settings.md#giới-hạn-theo-phiên): 300 yêu cầu đọc và 60 yêu cầu ghi mỗi phút theo phiên, `RATE_LIMITED` kèm `Retry-After`.

## Mã lỗi của nhóm này

| Status | `code` | Trường thêm | Khi nào |
|---|---|---|---|
| 409 | `DESK_STALE` | `currentVersion` | `version` gửi lên khác `version` hiện tại của lịch hẹn (BR-100.54). `detail`: "Lịch này vừa được thay đổi. Đã tải lại." |
| 409 | `DESK_BAD_STATUS` | `appointmentStatus` | Trạng thái của lịch không cho thao tác này (BR-100.26, BR-100.47 đến BR-100.50). `detail`: "Lịch đang ở trạng thái khác, không làm được thao tác này." |
| 409 | `DESK_NOT_FREE` | `itemId` (#7) hoặc `position` (#5) | Giờ, người hoặc tài nguyên không còn trống: ngoài giờ mở cửa, ngoài ca, nghỉ phép, lịch khác, hoặc exclusion constraint báo trùng (BR-100.20, BR-100.29). `detail`: "Giờ này không còn trống." |
| 409 | `DESK_UNSKILLED` | `itemId` hoặc `position` | Người được chọn không làm được dịch vụ, hoặc không nhận khách (BR-03, BR-100.29). `detail`: "Người này không làm được dịch vụ." |
| 409 | `DESK_DATE_PAST` | `date` | Ngày của lịch mới trước hôm nay theo giờ chi nhánh (BR-100.20). `detail`: "Không tạo được lịch cho ngày đã qua." |
| 409 | `DESK_NOT_TODAY` | | Check-in lịch không phải của hôm nay (BR-100.47). `detail`: "Chỉ check-in được lịch của hôm nay." |
| 409 | `DESK_TOO_EARLY` | `startsAt` | Không đến trước giờ hẹn (BR-100.49). `detail`: "Chưa đến giờ hẹn." |
| 409 | `DESK_QUESTION_NOT_OPEN` | | Ghi nhận khách đồng ý khi lịch không có câu hỏi mở (BR-100.44). `detail`: "Lịch này không có đề nghị nào đang chờ khách." |
| 409 | `DESK_CUSTOMER_EXISTS` | `customerId`, `field` | Hồ sơ khách mới trùng số điện thoại (`field = 'phone'`) hoặc email (`'email'`) của hồ sơ khác trong cơ sở (BR-100.15). `detail`: "Đã có khách với số hoặc email này." |
| 409 | `DESK_RETRY` | | Postgres hủy giao dịch để gỡ khóa chéo (`40P01`, BR-100.55); ở #5 sau khi đã chạy lại một lần. Không ghi gì; gửi lại được. `detail`: "Có thao tác khác đang xử lý cùng lúc. Thử lại sau giây lát." |
| 403 | `BOOKING_NOT_OPEN` | | Cơ sở đang dùng thử (BR-81, BR-100.2); mã của [Đặt lịch](./booking.md). `detail`: "Cơ sở đang dùng thử, chưa nhận đặt lịch." |
| 409 | `BRANCH_ARCHIVED` | | Chi nhánh đã ngừng dùng (BR-100.3), mã của [Nhân sự](./staff.md) |

Ở thân lỗi `DESK_NOT_FREE` và `DESK_UNSKILLED`, `itemId` hoặc `position` chỉ ra mục không xếp được. Hai mã này tương ứng `NOT_FREE` và `UNSKILLED` của module đổi lịch (BR-99.38).

## Hình dạng dùng chung

Một lịch hẹn (`appointment`, trả ở #2, #5, #7 đến #12):

```json
{
  "id": "0195…",
  "version": 3,
  "status": "confirmed",
  "channel": "walk_in",
  "branch": { "id": "0193…", "name": "Tóc Mây Quận 3" },
  "timeZone": "Asia/Ho_Chi_Minh",
  "date": "2026-11-07",
  "startsAt": "2026-11-07T04:00:00.000Z",
  "endsAt": "2026-11-07T05:00:00.000Z",
  "customer": { "id": "0197…", "name": "Chị Ngọc", "phone": "+84901000013", "hasEmail": true },
  "note": "Da đầu nhạy cảm",
  "items": [
    {
      "itemId": "0196…",
      "position": 1,
      "serviceName": "Cắt tóc",
      "variantName": "Tóc dài",
      "staffId": "0194…",
      "staffName": "Mai",
      "staffChoice": "chosen",
      "priceVnd": 200000,
      "startsAt": "2026-11-07T04:00:00.000Z",
      "endsAt": "2026-11-07T05:00:00.000Z",
      "segments": [
        { "kind": "work", "startsAt": "2026-11-07T04:00:00.000Z", "endsAt": "2026-11-07T05:00:00.000Z", "staffName": "Mai", "resourceNames": ["Ghế 1"] }
      ]
    }
  ],
  "totalVnd": 200000,
  "depositVnd": null,
  "depositPaidVnd": 0,
  "invoice": null,
  "checkedInAt": null,
  "hold": null,
  "cancel": null,
  "question": null,
  "marks": [],
  "can": { "move": true, "checkIn": true, "undoCheckIn": false, "noShow": false, "cancel": true, "recordConsent": false, "complete": false }
}
```

- `channel` là `online`, `walk_in`, `phone` hoặc `chatbot`. `status` là một trạng thái của `appointments`; lịch ở bảng chi tiết không bao giờ `expired`.
- `customer` của khách lẻ có `id` và `phone` là `null`, `name` là "Khách lẻ"; với lịch `held` chưa xác nhận `customer` là `null` và `hold` là `{ "expiresAt": "…" }`. `phone` là E.164, hiện cho cả ba vai được gọi (BR-100.12). Không có trường email, chỉ có `hasEmail`.
- `startsAt`, `endsAt` là phần khách thấy (BR-51). Mọi thời điểm là UTC; `date` là ngày địa phương của `startsAt`.
- `segments` của mục gồm các đoạn Chuẩn bị, Làm, Chờ, Dọn dẹp theo thứ tự thời gian. Mỗi đoạn có `staffName` (rỗng với đoạn Chờ và Dọn dẹp, người rảnh) và `resourceNames` (tài nguyên không phải nhân viên mà đoạn chiếm).
- `question` là câu hỏi mở của lịch (BR-100.38) hoặc `null`:

  ```json
  {
    "id": "0198…",
    "itemId": "0196…",
    "status": "asked",
    "state": "waiting",
    "fromStaff": { "id": "0194…", "name": "Mai" },
    "toStaff": { "id": "0199…", "name": "Lan" },
    "fromStartsAt": "2026-11-07T04:00:00.000Z",
    "askedAt": "2026-11-07T01:05:00.000Z",
    "answerBy": "2026-11-07T02:15:00.000Z",
    "viaEmail": true,
    "answeredAt": null,
    "answeredVia": null
  }
  ```

  `status` là `asked` hoặc `reschedule_requested` (câu hỏi mở); `state` là `waiting` (`asked`, chưa quá `answerBy`), `overdue` (`asked`, quá hạn: "Quá hạn, gọi khách"), `reschedule_requested`. `viaEmail` là `true` khi thư đã được xếp hàng gửi (khách có email và hạn trả lời sau lúc hỏi).
- `marks` là `swap_unconfirmed` khi `question.status = 'asked'` và `wants_other_time` khi `reschedule_requested`; rỗng khi `question` là `null` (BR-100.40).
- `depositVnd` là cọc của lịch, `depositPaidVnd` là cọc đã trả (BR-102.35): "Đã cọc" chỉ khi `depositPaidVnd` lớn hơn 0, "Chờ cọc" khi lịch `awaiting_deposit`.
- `can` do máy chủ tính theo trạng thái, giờ và ngày (BR-100.13): `move` khi `confirmed` hoặc `awaiting_deposit`; `checkIn` khi `confirmed` và hôm nay; `undoCheckIn` khi `checked_in`; `noShow` khi `confirmed` và `Clock.now()` không trước `startsAt`; `cancel` khi `confirmed`, `awaiting_deposit` hoặc `checked_in`; `recordConsent` khi có câu hỏi mở; `complete` khi `checked_in` hoặc `in_service` (BR-103.1). Đây là gợi ý cho nút; mỗi thao tác vẫn kiểm lại.
- `invoice` là `null` khi lịch chưa hoàn thành, không thì `{ "id": "0195…", "number": "HĐ-0187", "state": "draft" }` với `state` là `draft`, `awaiting_transfer`, `paid`, `partially_refunded` hay `refunded` ([Hóa đơn](./invoices.md#hình-dạng-dùng-chung), BR-103.37, BR-107.20). Hoàn thành lịch là [Hóa đơn #1](./invoices.md#1-hoàn-thành-lịch), dùng chung các bước 1 đến 5 ở mục "Thứ tự chung".
- `cancel` là `{ "at": "…", "by": "tenant", "reason": "…" }` khi lịch đã hủy, không thì `null`.

Một khối của lịch (`block`, phần tử của `columns[].blocks` ở #1):

```json
{
  "appointmentId": "0195…",
  "itemId": "0196…",
  "version": 3,
  "status": "confirmed",
  "startsAt": "2026-11-07T04:00:00.000Z",
  "endsAt": "2026-11-07T05:00:00.000Z",
  "customerName": "Chị Ngọc",
  "serviceName": "Cắt tóc",
  "shortName": "Cắt dài",
  "staffId": "0194…",
  "staffName": "Mai",
  "staffChoice": "chosen",
  "resourceNames": ["Ghế 1"],
  "channel": "online",
  "holdExpiresAt": null,
  "marks": ["swap_unconfirmed"],
  "parts": [
    { "kind": "work", "startsAt": "2026-11-07T04:00:00.000Z", "endsAt": "2026-11-07T05:00:00.000Z" }
  ]
}
```

`startsAt`, `endsAt` là phần khách thấy của mục. `shortName` là nhãn ngắn của biến thể trên lịch (BR-94.18). `customerName` rỗng với lịch `held` chưa xác nhận. `holdExpiresAt` chỉ có khi `status = 'held'`. `parts` là các đoạn của mục trên cột này, có `kind` là `prep`, `work`, `wait` hoặc `cleanup`: ở kiểu Nhân viên là đoạn Chuẩn bị và Làm của người đó cùng đoạn Chờ nằm giữa (người rảnh); ở kiểu Tài nguyên là các đặt chỗ của mục trên tài nguyên đó. Khối không có số điện thoại.

## 1. Đọc lịch

Tham chiếu: [Đọc lịch theo ngày](./reference/front-desk/frontDeskCalendar.mdx)

`GET /v1/tenants/{slug}/calendar?branchId=&date=&view=`

| Tham số | Ghi chú |
|---|---|
| `branchId` | uuid. Không có thì chi nhánh đang dùng đầu tiên trong phạm vi của người gọi, theo ngày tạo (BR-100.3) |
| `date` | `YYYY-MM-DD`, ngày theo giờ chi nhánh. Không có thì hôm nay |
| `view` | `staff` (mặc định) hoặc `resources` (BR-100.6) |

Xử lý, sau các bước chung:

1. Schema: `branchId`, `date`, `view` (`INVALID_VALUE`).
2. Chọn chi nhánh như bước chung 3.
3. Đọc theo giờ chi nhánh và `Clock.now()`:
   - `branches`: chi nhánh đang dùng trong phạm vi của người gọi, cho bộ chọn.
   - `open`: các khung giờ mở cửa của `date` (ngày đặc biệt thay giờ thường lệ, BR-02); rỗng là ngày đóng cửa.
   - `columns`: kiểu `staff` là nhân viên đang nhận khách của chi nhánh theo `sort` (BR-96.4); kiểu `resources` là tài nguyên không phải nhân viên đang dùng, theo loại rồi `sort`.
   - Với mỗi cột: `blocks` (BR-100.7, BR-100.8) và `unavailable` (BR-100.9).

Trả về 200:

```json
{
  "branch": { "id": "0193…", "name": "Tóc Mây Quận 3", "timeZone": "Asia/Ho_Chi_Minh", "stepMinutes": 15 },
  "branches": [{ "id": "0193…", "name": "Tóc Mây Quận 3" }],
  "date": "2026-11-07",
  "today": "2026-11-07",
  "now": "2026-11-07T01:00:00.000Z",
  "view": "staff",
  "open": [{ "opens": "08:00", "closes": "20:00" }],
  "columns": [
    {
      "id": "0194…",
      "name": "Mai",
      "title": "Thợ chính",
      "appointmentCount": 3,
      "unavailable": [
        { "from": "2026-11-07T10:00:00.000Z", "to": "2026-11-07T17:00:00.000Z", "reason": "off_shift" },
        { "from": "2026-11-07T07:00:00.000Z", "to": "2026-11-07T09:00:00.000Z", "reason": "leave", "leaveStatus": "pending", "leaveRequestId": "0193…" }
      ],
      "blocks": [ /* khối, theo giờ bắt đầu */ ]
    }
  ]
}
```

- `title` là chức danh của nhân viên (rỗng khi không có) ở kiểu `staff`, và tên loại tài nguyên ("Ghế cắt") ở kiểu `resources`.
- `unavailable` là các khoảng của ngày `date`, không chồng nhau, sắp theo giờ; `reason` là `off_shift`, `closed`, `leave` hoặc `paused`, và `leave` kèm `leaveStatus` (`pending`, `approved`) và `leaveRequestId` ([Nghỉ phép](./leave.md#thay-đổi-ở-xếp-ca)). Cách tính ở bảng "Khoảng mờ theo cột" của [Lịch lễ tân](../features/front-desk.md#xem-lịch-br-1005-đến-br-10011).
- `now` là `Clock.now()`, để web vẽ đường "bây giờ" và đếm ngược giữ chỗ.
- Dùng thử (BR-81): `columns` có đủ, không có `blocks`.

## 2. Chi tiết lịch hẹn

Tham chiếu: [Chi tiết lịch hẹn](./reference/front-desk/frontDeskDetail.mdx)

`GET /v1/tenants/{slug}/appointments/{id}`

Không có tham số. Trả về 200 `{ "appointment": { … } }` như ở "Hình dạng dùng chung". Dùng cho bảng chi tiết của MH-24 và trang MH-28; sau mỗi thao tác ghi web đọc lại hoặc dùng `appointment` trong kết quả. Lịch `expired` (giữ chỗ đã hết hạn) không phải một lượt khách: 404 `NOT_FOUND`. Mục của lịch đã hủy hay không đến vẫn có `segments`, lấy từ các đặt chỗ lúc đặt cuối cùng.

## 3. Tìm khách

Tham chiếu: [Tìm khách](./reference/front-desk/frontDeskSearchCustomers.mdx)

`GET /v1/tenants/{slug}/customers/search?q=`

| Tham số | Ghi chú |
|---|---|
| `q` | 2 đến 60 ký tự sau khi cắt khoảng trắng: số điện thoại (bỏ khoảng trắng, dấu chấm, gạch; `0912…`, `+84912…` và `84912…` là một, BR-61) hoặc tên (không phân biệt hoa thường) |

Trả về 200 `{ "items": [ … ] }`, tối đa 10 khách của cơ sở, theo tên, mỗi khách:

```json
{ "id": "0197…", "name": "Chị Quyên", "phone": "+84901000003", "hasEmail": true }
```

Không có khách khớp thì `items` rỗng. Số điện thoại chỉ so với `phone_e164` của cơ sở của người gọi (BR-60).

## 4. Kiểm trước khi tạo

Tham chiếu: [Kiểm trước khi tạo lịch](./reference/front-desk/frontDeskCheck.mdx)

`POST /v1/tenants/{slug}/appointments/check`

Thân như #5, không có `customer`, `channel`, `note`. Chạy cùng phép kiểm và cùng cách xếp người, tài nguyên của #5 (BR-100.20) nhưng không ghi gì. Không xếp được cũng trả 200, để hộp tạo lịch hiện lý do mà không coi là lỗi. Các lỗi của schema, chi nhánh, dùng thử ở bước chung.

Trả về 200:

```json
{
  "ok": true,
  "startsAt": "2026-11-07T07:05:00.000Z",
  "endsAt": "2026-11-07T07:50:00.000Z",
  "items": [
    { "position": 1, "staffId": "0199…", "staffName": "Lan", "resourceNames": ["Ghế 2"], "priceVnd": 150000, "startsAt": "2026-11-07T07:05:00.000Z", "endsAt": "2026-11-07T07:50:00.000Z" }
  ],
  "totalVnd": 150000
}
```

hoặc `{ "ok": false, "reason": "NOT_FREE", "position": 1 }` với `reason` là `NOT_FREE`, `UNSKILLED`, `DATE_PAST`.

## 5. Tạo lịch

Tham chiếu: [Tạo lịch tại quầy](./reference/front-desk/frontDeskCreate.mdx)

`POST /v1/tenants/{slug}/appointments`

```json
{
  "branchId": "0193…",
  "startsAt": "2026-11-07T07:05:00.000Z",
  "channel": "phone",
  "customer": { "kind": "existing", "id": "0197…" },
  "items": [
    { "variantId": "0192…", "staffId": "0199…", "named": false }
  ],
  "note": "Gọi trước 30 phút"
}
```

| Trường | Ghi chú |
|---|---|
| `branchId` | uuid, bắt buộc, chi nhánh đang dùng trong phạm vi |
| `startsAt` | Giờ bắt đầu phần khách thấy của mục đầu, ISO UTC, bất kỳ phút nào (BR-58, BR-100.20) |
| `channel` | `walk_in` (mặc định) hoặc `phone` (BR-100.22) |
| `customer` | Một trong `{ "kind": "existing", "id" }`, `{ "kind": "new", "name", "phone", "email"? }`, `{ "kind": "walk_in" }` (BR-100.14 đến BR-100.16). `name` 1 đến 80 ký tự, `phone` đúng dạng số Việt Nam, `email` chữ thường sau chuẩn hóa |
| `items` | 1 đến 4 mục, theo thứ tự làm (BR-100.17) |
| `items[].variantId` | uuid, biến thể đang dùng |
| `items[].staffId` | uuid hoặc `null` ("Bất kỳ ai") |
| `items[].named` | `true` là "Khách yêu cầu đích danh" (BR-100.18); chỉ khi `staffId` có giá trị, không thì `INVALID_VALUE`. Mặc định `false` |
| `note` | Tối đa 500 ký tự (BR-100.23); mặc định rỗng |

Xử lý, sau các bước chung:

1. Schema: `items` (`REQUIRED`, `INVALID_VALUE`, ngoài 1 đến 4 mục), `items.n.named`, `customer` (`REQUIRED`, `INVALID_VALUE`; `customer.phone` sai dạng; `customer.name` `REQUIRED`), `note` (`TOO_LONG`), `channel`, `startsAt`.
2. `startsAt` trước hôm nay theo giờ chi nhánh: **409** `DESK_DATE_PAST` kèm `date`.
3. `customer.id`, `items[].variantId`, `items[].staffId` phải thuộc cơ sở (nhân viên thuộc chi nhánh của lịch, biến thể đang dùng); không thì **404** `NOT_FOUND`.
4. Trong một transaction: hồ sơ mới trùng số hoặc email: **409** `DESK_CUSTOMER_EXISTS`; kiểm `checkChainStart` kênh `desk` trên dữ liệu của ngày (BR-100.20), không xếp được **409** `DESK_NOT_FREE` hoặc `DESK_UNSKILLED` kèm `position`; ghi `appointments` (kèm chốt `change_cutoff_minutes` và `max_reschedules` theo chính sách hiện hành, BR-101.15), `appointment_items`, `resource_bookings` `active` (BR-100.21); vi phạm `resource_bookings_no_overlap` là **409** `DESK_NOT_FREE`, mọi thay đổi (kể cả hồ sơ mới) bị bỏ. Postgres hủy giao dịch để gỡ khóa chéo (`40P01`) thì chạy lại cả transaction một lần: lần hai thấy lịch của yêu cầu kia và ra **409** `DESK_NOT_FREE`; vẫn khóa chéo thì **409** `DESK_RETRY`, không ghi gì (BR-100.55).
5. Ghi sự kiện outbox `appointment.changed` và, khi hồ sơ có email, `desk.appointment_created` (thư "Đã đặt lịch", BR-100.64), gửi xong thì đặt `notified_starts_at` (BR-100.66).

Trả về 201 `{ "appointment": { … }, "mail": "queued" }`; `mail` là `queued` khi có thư, `none` khi khách lẻ hoặc hồ sơ không email.

## 6. Khoảng thả hợp lệ

Tham chiếu: [Khoảng thả hợp lệ](./reference/front-desk/frontDeskDropRanges.mdx)

`GET /v1/tenants/{slug}/appointments/{id}/drop-ranges?itemId=`

`itemId` là mục đang kéo (`REQUIRED`, `INVALID_VALUE`; không thuộc lịch: 404). Lịch phải đổi được (BR-100.26), không thì **409** `DESK_BAD_STATUS`.

Với từng cột nhân viên của chi nhánh trong ngày của lịch, đọc các giờ bắt đầu hợp lệ của mục `itemId` trên cột đó: dời mục về cột đó lúc `t` (và cả lịch theo cùng khoảng) thành công theo phép kiểm của BR-100.29, đã loại trừ chính lịch này, tính từng phút. Trả về 200:

```json
{
  "appointmentId": "0195…",
  "version": 3,
  "itemId": "0196…",
  "date": "2026-11-07",
  "columns": [
    { "staffId": "0194…", "ranges": [{ "from": "2026-11-07T02:00:00.000Z", "to": "2026-11-07T04:15:00.000Z" }] },
    { "staffId": "0199…", "ranges": [] }
  ]
}
```

- Mỗi `ranges` là các khoảng nửa mở `[from, to)` của giờ bắt đầu phần khách thấy của mục, UTC, độ chính xác một phút, không chồng nhau, sắp theo giờ. Cột không có giờ nào (chưa vào ca, không có kỹ năng, nghỉ phép) có `ranges` rỗng.
- Cột của người đang làm mục đó có giờ hiện tại của lịch trong `ranges` (loại trừ chính nó).
- Kết quả chỉ để web tô ô. Lúc thả, #7 kiểm lại bằng cùng phép tính; `version` cho web biết bản nào đã dùng để tính.

## 7. Dời giờ, đổi người

Tham chiếu: [Dời giờ, đổi người](./reference/front-desk/frontDeskMove.mdx)

`POST /v1/tenants/{slug}/appointments/{id}/move`

```json
{ "version": 3, "itemId": "0196…", "staffId": "0199…", "startsAt": "2026-11-07T04:15:00.000Z", "askCustomer": true }
```

| Trường | Ghi chú |
|---|---|
| `version` | Bắt buộc, `version` đã đọc (BR-100.54) |
| `itemId` | Mục bị kéo; thuộc lịch, không thì 404 |
| `staffId` | Người mới của mục đó (có thể là người cũ); nhân viên ở chi nhánh của lịch, không thì 404 |
| `startsAt` | Giờ bắt đầu phần khách thấy mới của mục đó, ISO UTC, cùng ngày địa phương với giờ cũ (BR-100.28) |
| `askCustomer` | `true` khi mục `chosen` đổi sang người khác (BR-100.34); không có ở các trường hợp khác |

Xử lý, sau các bước chung:

1. Schema: `version` (`REQUIRED`), `itemId`, `staffId` (`REQUIRED`, `INVALID_VALUE`), `startsAt` (`REQUIRED`, `INVALID_VALUE`: sai dạng, khác ngày với giờ cũ, hoặc giống giờ cũ khi `staffId` không đổi), `askCustomer` (`REQUIRED` khi mục `chosen` đổi người trừ trường hợp BR-100.36; `INVALID_VALUE` khi không cần, hoặc giá trị khác `true`).
2. Khóa lịch, kiểm `version` và trạng thái (bước chung 5); lịch phải đổi được.
3. Lập kế hoạch bằng module đổi lịch (`planMove`, BR-99.38) theo từng mục: người mới có kỹ năng và nhận khách (BR-03), `checkStart` kênh `desk` trên ngày đã bỏ đặt chỗ của chính lịch (BR-100.29), tài nguyên khác giữ hoặc đổi cùng loại (BR-100.30). Không áp được: **409** `DESK_NOT_FREE` hoặc `DESK_UNSKILLED` kèm `itemId`; vi phạm `resource_bookings_no_overlap` khi ghi cũng là `DESK_NOT_FREE`.
4. Ghi: các mục đổi người và giờ, đặt chỗ cũ `released` và mới `active`; giá, `staff_choice`, `reschedule_count` giữ nguyên.
5. Có `askCustomer` (BR-100.35): đóng câu hỏi mở (nếu có), thêm `appointment_questions` `asked` với `answer_by` theo BR-100.39; khách có email và hạn sau lúc hỏi thì ghi sự kiện outbox `desk.swap_asked` (thư hỏi ý, BR-100.41). Đổi về đúng người trước câu hỏi mở (BR-100.36) thì chỉ đóng câu hỏi, không tạo câu mới.
6. Câu hỏi mở còn lại mà lịch đổi tiếp (không phải trường hợp trên) thì đóng (BR-100.45).
7. Giờ hẹn của lịch (`starts_at`) đổi mà không có thư hỏi ý ở bước 5: ghi sự kiện outbox `desk.time_changed` có `available_at` sau 60 giây (thư đổi giờ, BR-100.65); lúc xử lý đọc lại lịch và chỉ gửi khi còn `confirmed` hoặc `awaiting_deposit`, khách có email và `starts_at` khác `notified_starts_at`. Có thư hỏi ý thì thư đó đặt `notified_starts_at` và không có thư đổi giờ (BR-100.66).
8. Tăng `version`, ghi `appointment.changed`.

Trả về 200:

```json
{
  "appointment": { /* lịch hẹn sau khi đổi */ },
  "previous": { "itemId": "0196…", "staffId": "0194…", "startsAt": "2026-11-07T04:00:00.000Z" },
  "question": null,
  "mail": "none"
}
```

- `previous` là người và giờ của mục `itemId` trước lần đổi. "Hoàn tác" (BR-100.33) gọi lại endpoint này với `previous`, `version` của `appointment` trả về và không có `askCustomer`.
- `question` là câu hỏi vừa tạo, hoặc `null`.
- `mail` là `none` (không thư nào), `queued` (thư hỏi ý đã xếp hàng), `time_notice` (thư đổi giờ xếp hàng, gửi sau 60 giây, BR-100.65), `no_email` (có câu hỏi nhưng khách không có email, lễ tân gọi điện) hoặc `too_late` (hạn trả lời không sau lúc hỏi, không gửi thư). Đổi người "Bất kỳ ai" mà giờ giữ nguyên và khách lẻ hay khách không email khi chỉ đổi giờ là `none`.

## 8. Ghi nhận khách đồng ý

Tham chiếu: [Ghi nhận khách đồng ý](./reference/front-desk/frontDeskRecordConsent.mdx)

`POST /v1/tenants/{slug}/appointments/{id}/consent`

Thân `{ "version": 3, "note": "Khách đồng ý qua điện thoại lúc 10:15" }`, `note` 1 đến 200 ký tự (`REQUIRED`, `TOO_LONG`). Sau các bước chung (bước 5 kiểm `version` và trạng thái trước):

1. Lịch không có câu hỏi mở (`asked`, kể cả quá hạn, hoặc `reschedule_requested`): **409** `DESK_QUESTION_NOT_OPEN`.
2. Câu hỏi thành `agreed`, `answered_via = 'phone'`, `note`, người ghi nhận, `answered_at = Clock.now()`; link trong thư không dùng được nữa (BR-100.44).
3. Tăng `version`, ghi `appointment.changed`.

Trả về 200 `{ "appointment": { … } }`.

## 9. Check-in

Tham chiếu: [Check-in](./reference/front-desk/frontDeskCheckIn.mdx)

`POST /v1/tenants/{slug}/appointments/{id}/check-in`

Thân `{ "version": 3 }`. Sau các bước chung: lịch phải `confirmed` (đã kiểm ở bước chung 5 với `DESK_BAD_STATUS`); `date` của lịch không phải hôm nay theo giờ chi nhánh: **409** `DESK_NOT_TODAY`. Đặt `checked_in`, `checked_in_at = Clock.now()`, đóng câu hỏi mở (BR-100.52), tăng `version`, ghi `appointment.changed`. Trả về 200 `{ "appointment": { … } }`.

## 10. Bỏ check-in

Tham chiếu: [Bỏ check-in](./reference/front-desk/frontDeskUndoCheckIn.mdx)

`POST /v1/tenants/{slug}/appointments/{id}/check-in/undo`

Thân `{ "version": 3 }`. Lịch phải `checked_in`. Đặt `confirmed`, xóa `checked_in_at`, đặt chỗ vẫn `active`, tăng `version`, ghi `appointment.changed`. Trả về 200 `{ "appointment": { … } }`.

## 11. Không đến

Tham chiếu: [Không đến](./reference/front-desk/frontDeskNoShow.mdx)

`POST /v1/tenants/{slug}/appointments/{id}/no-show`

Thân `{ "version": 3 }`. Lịch phải `confirmed`; `Clock.now()` trước `starts_at` của lịch: **409** `DESK_TOO_EARLY` kèm `startsAt`. Đặt `no_show`, các `resource_bookings` thành `released`, đóng câu hỏi mở, tăng `version`, ghi `appointment.changed`. Trả về 200 `{ "appointment": { … } }`.

## 12. Hủy lịch

Tham chiếu: [Hủy lịch](./reference/front-desk/frontDeskCancel.mdx)

`POST /v1/tenants/{slug}/appointments/{id}/cancel`

Thân `{ "version": 3, "reason": "Khách báo bận" }`, `reason` 1 đến 200 ký tự sau khi cắt khoảng trắng (`REQUIRED`, `TOO_LONG`). Lịch phải `confirmed`, `awaiting_deposit` hoặc `checked_in`. Trong một transaction, qua module đổi lịch (BR-99.38, BR-99.23): `cancelled`, `cancelled_by = 'tenant'`, `cancel_reason`, `cancelled_at = Clock.now()`, đặt chỗ `released`; đóng câu hỏi mở; nếu cọc đã trả lớn hơn 0 thì tạo khoản hoàn 100% cọc đã trả (`refunds` `approved`, `trigger = 'tenant_cancel'`, nhật ký `deposit.refunded` có người là người hủy, outbox `refund.approved`, BR-102.34, BR-102.36); ghi sự kiện outbox `appointment.cancelled` kèm `depositPaidVnd`, `refundPercent = 100` và `refundVnd` (BR-100.51), từ đó gửi ngay thư báo hủy cho khách có email, không kèm `cancel_reason` (BR-100.67); tăng `version`, ghi `appointment.changed`. Trả về 200 `{ "appointment": { … }, "mail": "queued" }`; `mail` là `queued` khi có thư, `none` khi khách lẻ hoặc không email.

## 15. Dịch vụ và người để tạo lịch

Tham chiếu: [Dịch vụ và người để tạo lịch](./reference/front-desk/frontDeskCatalog.mdx)

`GET /v1/tenants/{slug}/appointments/catalog?branchId=`

`branchId` là bắt buộc (`REQUIRED`, `INVALID_VALUE`), một chi nhánh đang dùng trong phạm vi của người gọi; không có tham số nào khác. Route này không ghi gì, nên cơ sở đang dùng thử vẫn đọc được. Hộp "Tạo lịch hẹn" (MH-26) đọc nó một lần khi mở, để có danh sách dịch vụ, biến thể và người mà `GET /services` của chủ cơ sở và danh mục công khai không đưa cho lễ tân.

Trả về 200:

```json
{
  "branchId": "0193…",
  "staff": [
    { "id": "0194…", "name": "Mai", "title": "Thợ chính" },
    { "id": "0199…", "name": "Lan", "title": "Thợ" }
  ],
  "services": [
    {
      "id": "0192…",
      "name": "Cắt tóc",
      "variants": [
        { "id": "0192…", "name": "Tóc ngắn", "minutes": 45 },
        { "id": "0193…", "name": "Tóc dài", "minutes": 60 }
      ],
      "staffIds": ["0194…", "0199…"]
    }
  ]
}
```

- `staff` là người của chi nhánh có cột trên lịch (loại tài nguyên là nhân viên, đang dùng), theo thứ tự của các cột (BR-96.4); không lọc theo "Nhận đặt online".
- `services` là dịch vụ đang dùng, theo thứ tự nhóm rồi đến dịch vụ chưa có nhóm (BR-94.11), không lọc theo "Nhận đặt online" (BR-100.68). Mỗi dịch vụ có các biến thể đang dùng mà có phần khách thấy (BR-94.27), kèm `minutes` của phần đó; dịch vụ không còn biến thể nào thì bỏ.
- `staffIds` là các `id` của `staff` có kỹ năng làm dịch vụ (BR-03).
- Không có giá: giá chốt lúc tạo, và #4 trả giá của từng mục (BR-100.19).

## Realtime

Socket.IO chạy cùng API (T-09). Trình duyệt kết nối cùng origin tới `/api/socket.io` (T-20), không gửi `slug` hay tên phòng; namespace là `/calendar`. Hai phía đặt `addTrailingSlash: false`: đường dẫn không có dấu `/` cuối, vì Next trả 308 cho `/api/socket.io/`. Rewrite của Next chuyển được WebSocket, long-polling và nâng cấp từ polling lên WebSocket, kèm `Cookie`, `Origin` và `Sec-Fetch-Site`; `Host` đổi thành của API (`X-Forwarded-Host` giữ host của trang), nên kiểm `Origin` dựa vào `Sec-Fetch-Site` như request ghi.

**Kết nối** (BR-100.56): bắt tay gửi cookie `__Host-sapio_session`; máy chủ kiểm phiên cửa `staff` còn hiệu lực, email đã xác thực, và `Origin` như request ghi. Không qua: kết nối bị từ chối với `connect_error` mang `data.code` là `UNAUTHENTICATED`, `EMAIL_NOT_VERIFIED` hoặc `ORIGIN_NOT_ALLOWED`.

**Client gửi:**

| Sự kiện | Thân | Ack |
|---|---|---|
| `subscribe` | `{ "slug": "toc-may", "branchId": "0193…" }` | `{ "ok": true }` hoặc `{ "ok": false, "code": "…" }` |
| `unsubscribe` | `{ "branchId": "0193…" }` | `{ "ok": true }` |

`subscribe` làm các bước của guard (BR-100.57): thành viên chưa gỡ ở `slug`, vai chủ cơ sở, quản lý hoặc lễ tân, chi nhánh trong phạm vi, cơ sở không bị khóa, gói còn hạn. `code` là `NOT_FOUND` (slug không phải của người gọi, chi nhánh ngoài phạm vi hay ngoài cơ sở, cùng một câu trả lời), `FORBIDDEN` (kỹ thuật viên), `TENANT_LOCKED`, `SUBSCRIPTION_EXPIRED`, `VALIDATION_FAILED` (thiếu trường hay có trường lạ như `room`, `tenantId`). Qua thì socket vào phòng `tenant:{tenantId}:branch:{branchId}`; một socket vào được nhiều chi nhánh trong phạm vi.

**Máy chủ gửi:**

| Sự kiện | Thân | Khi nào |
|---|---|---|
| `appointment.changed` | `{ "appointmentId": "0195…", "branchId": "0193…", "dates": ["2026-11-07"] }` | Sau commit của mọi transaction ghi lịch hẹn (BR-100.58 đến BR-100.60) |

`dates` là các ngày địa phương bị ảnh hưởng (ngày cũ và ngày mới khi khác nhau). Không có trường nào khác. Phiên hay quyền của socket được kiểm lại mỗi 60 giây; không còn hợp lệ thì máy chủ ngắt (BR-100.62).

## Phần mở rộng của trang khách trả lời (#13, #14)

Câu hỏi đổi người của lịch lễ tân (BR-100.38) dùng lại hai route công khai của [Nghỉ phép](./leave.md#13-xem-đề-nghị-trang-khách), cùng đường dẫn, guard `SiteGuard` (không `@SiteBooking()`, nên dùng thử và hết gói vẫn trả lời được; cơ sở bị khóa 403), cùng hạn mức 60 yêu cầu mỗi phút theo IP và cùng trang MH-64.

`{token}` là `{questionId}.{chữ ký}`; chữ ký là HMAC-SHA-256 trên `questionId` và `asked_at` với tiền tố `desk-reply|` và cùng khóa máy chủ với link của nghỉ phép (tiền tố `leave-reply|`). Máy chủ tách `id`, tìm ở `leave_handlings` rồi ở `appointment_questions`, và kiểm chữ ký theo bảng tìm được; không thấy, sai chữ ký (kể cả chữ ký của nguồn kia), hay `asked_at` đã đổi: **410** `REPLY_LINK_INVALID`, cùng thân cho mọi lý do.

**#13 trả thêm hai trường cho cả hai nguồn:** `source` là `leave` hoặc `desk`, và `previous` (`null` ở `leave`). Với `source = 'desk'`:

```json
{
  "source": "desk",
  "state": "open",
  "kind": "swap",
  "answerBy": "2026-11-07T02:15:00.000Z",
  "current": { "startsAt": "2026-11-07T04:15:00.000Z", "services": ["Cắt dài"], "staffName": "Lan" },
  "previous": { "startsAt": "2026-11-07T04:00:00.000Z", "staffName": "Mai" },
  "proposal": null,
  "answer": null,
  "branch": { "name": "Tóc Mây Quận 3", "phone": "+842812345678" },
  "timeZone": "Asia/Ho_Chi_Minh"
}
```

- `current` là lịch như đang có (đã đổi sang người mới); `previous` là giờ và người trước khi đổi; không có `proposal` vì lịch đã đổi.
- `state`: `open` (`asked`, chưa quá `answerBy`), `expired` (`asked`, quá hạn), `answered` (`agreed`, `reschedule_requested` hoặc `rescheduled`, kèm `answer` là `agree`, `reschedule` hoặc `rescheduled` và `answeredVia`: `email`, `phone`, `web`), `closed` (câu hỏi đã đóng, BR-100.45). Thêm `appointmentId` và `canReschedule` cho nút "Chọn giờ mới" ([Khách tự đổi, hủy và không đến](./customer-changes.md#phần-mở-rộng-của-trang-khách-trả-lời-13-14), BR-101.42).
- Không có tên khách, ghi chú, số điện thoại khách.

**#14** nhận `{ "answer": "agree" }` hoặc `{ "answer": "reschedule" }` cho `source = 'desk'`; `agree` hoặc `decline` cho `source = 'leave'`. Giá trị của nguồn kia hoặc giá trị lạ: **400** `INVALID_VALUE` ở `answer`. Trong một transaction, khóa dòng câu hỏi: `state` không phải `open`: **409** `REPLY_NOT_OPEN` kèm `state`. `agree`: `agreed`; `reschedule`: `reschedule_requested`; cả hai ghi `answered_at = Clock.now()`, `answered_via = 'email'`, tăng `version` của lịch hẹn và ghi `appointment.changed` (BR-100.46). Trả về 200 `{ "state": "answered", "answer": "agree" }` hoặc `"reschedule"`. Câu hỏi `reschedule_requested` không đổi lịch; số điện thoại chi nhánh nằm trong `branch` của #13.

Câu hiển thị ở MH-64 theo `source`, `state` và `code`: [Nghỉ phép](../screens/leave.md#mh-64-khách-trả-lời-đề-nghị).

## Thử trong Scalar

Mọi tài khoản mẫu có mật khẩu `123456`. Dữ liệu mẫu của `toc-may` như ở [Nhân sự](./staff.md#thử-trong-scalar), [Xếp ca](./shifts.md#thử-trong-scalar) và [Nghỉ phép](./leave.md#thử-trong-scalar); lịch hẹn mẫu tính theo ngày chạy seed (gọi là N) như ca mẫu: chạy seed ngày 07/11/2026 thì N là Thứ Bảy 07/11. Ca của Mai 08:45–17:00, Lan 12:00–20:00, Hùng 10:00–20:00, giờ mở cửa 09:00–20:00 các ngày thường và 08:00–20:00 Thứ Bảy.

| Lịch mẫu | Giờ | Khách | Dịch vụ | Người, chọn | Tài nguyên | Trạng thái, email |
|---|---|---|---|---|---|---|
| `lich-ha` | N 09:00–10:45 | Chị Hà `+84901000011` | Nhuộm ngắn | Mai, "Bất kỳ ai" | Ghế 1, Giường gội 1 | `checked_in` lúc 08:56; `ha@example.com` |
| `lich-tuan` | N 09:30–10:15 | Anh Tuấn `+84901000012` | Cắt ngắn | Mai, "Bất kỳ ai" | Ghế 2 | `confirmed`; không email |
| `lich-ngoc` | N 11:00–12:00 | Chị Ngọc `+84901000013` | Cắt dài | Mai, đích danh | Ghế 1 | `confirmed`; `ngoc@example.com` |
| `lich-van` | N 13:00–13:45 | Chị Vân `+84901000014` | Cắt ngắn | Lan, "Bất kỳ ai" | Ghế 2 | `confirmed`; `van@example.com` |
| `lich-thu` | N 14:00–15:00 | Chị Thư `+84901000015` | Cắt dài | Hùng, đích danh | Ghế 3 | `confirmed`; không email |
| `lich-phuc` | N−1 10:00–10:45 | Anh Phúc `+84901000016` | Cắt ngắn | Hùng, "Bất kỳ ai" | Ghế 3 | `confirmed`, chưa check-in; không email |

Chị Quyên (`+84901000003`, `quyen@example.com`) là khách có sẵn của nghỉ phép. Các ca dưới làm đổi dữ liệu; chạy lại cho kết quả khác, và `db:seed -- --reset` đưa về như ban đầu. Ca nào cần `version` thì lấy từ kết quả ca trước hoặc từ #2. Thư nằm ở Mailpit (`http://localhost:8025`); link hỏi ý là `http://toc-may.localhost:3000/reply/{token}`, và phần sau `/reply/` là `{token}` của #13 và #14. Realtime kiểm bằng test tích hợp và bằng hai tab ở MH-24; Scalar không nhận sự kiện socket.

| Ca | Endpoint | Đăng nhập là | Đầu vào | Kết quả |
|---|---|---|---|---|
| Lịch kiểu Nhân viên | #1 | `linh.pham@email.vn` | `slug = toc-may`, `date` N | 200; ba cột Mai, Lan, Hùng; Mai 3 khối, Lan 1, Hùng 1; `lich-ha` có đoạn Chờ; Lan có `off_shift` 00:00–12:00 |
| Lịch kiểu Tài nguyên | #1 | `linh.pham@email.vn` | `view` `resources` | 200; cột Ghế 1, Ghế 2, Ghế 3, Giường gội 1; Ghế 1 bận liền 09:00–10:15 của `lich-ha` |
| Chi tiết | #2 | `linh.pham@email.vn` | `lich-ngoc` | 200; `staffChoice` `chosen`, `phone` `+84901000013`, `can.checkIn` `true`, `marks` rỗng |
| Quản lý trong phạm vi | #1 | `hung@tocmay.vn` | `slug = toc-may` | 200, cùng lịch |
| Kỹ thuật viên | #1 | `lan@tocmay.vn` | `slug = toc-may` | 403 `FORBIDDEN` |
| Không thuộc cơ sở | #1 | `ha.le@lasen.vn` | `slug = toc-may` | 404 `NOT_FOUND` |
| Tìm khách | #3 | `linh.pham@email.vn` | `q` `0901000003` | 200; Chị Quyên |
| Kiểm trước, được | #4 | `linh.pham@email.vn` | Cắt ngắn, Lan, N 14:05 | 200, `ok` `true`, giờ xong 14:50 |
| Kiểm trước, không được | #4 | `linh.pham@email.vn` | Cắt ngắn, Lan, N 13:15 | 200, `ok` `false`, `reason` `NOT_FREE`, `position` 1 |
| Tạo lịch cho khách có email | #5 | `linh.pham@email.vn` | `customer` Chị Quyên, Cắt ngắn, Lan, N 14:05, `channel` `phone` | 201; `confirmed`, `mail` `queued`; thư "Đã đặt lịch" tới `quyen@example.com` trong Mailpit |
| Tạo cho khách lẻ | #5 | `linh.pham@email.vn` | `customer` `{kind: walk_in}`, Cắt ngắn, Hùng, N 16:00 | 201; `contact_name` "Khách lẻ", `mail` `none` |
| Tạo, trùng số | #5 | `linh.pham@email.vn` | `customer` mới, `phone` `0901000003` | 409 `DESK_CUSTOMER_EXISTS` kèm `customerId` của Chị Quyên, `field` `phone` |
| Tạo, không xếp được | #5 | `linh.pham@email.vn` | Cắt ngắn, Lan, N 13:15 | 409 `DESK_NOT_FREE` kèm `position` 1 |
| Khoảng thả | #6 | `linh.pham@email.vn` | `lich-van`, `itemId` của mục | 200; cột Mai chỉ từ 12:00 (sau `lich-ngoc`); cột Lan 12:00–13:20 và từ 14:50 (lịch 14:05 vừa tạo nằm giữa); cột Hùng 10:00–13:15, 15:00–15:15 và từ 16:45 (lịch 14:00 và lịch 16:00 vừa tạo); giờ 13:00 hiện tại nằm trong khoảng của cột Lan |
| Dời giờ "Bất kỳ ai" | #7 | `linh.pham@email.vn` | `lich-van`, `staffId` Lan, `startsAt` N 12:15 | 200; `mail` `time_notice`; `previous` N 13:00; sau 60 giây thư "Đã đổi giờ" tới `van@example.com` trong Mailpit (nếu ca "Hoàn tác" chạy trong 60 giây thì không có thư) |
| Hoàn tác | #7 | `linh.pham@email.vn` | `lich-van`, `staffId` Lan, `startsAt` N 13:00, `version` của kết quả trước | 200; về 13:00 |
| Đổi người "Bất kỳ ai" | #7 | `linh.pham@email.vn` | `lich-van`, `staffId` Hùng, `startsAt` N 13:00 | 200; không câu hỏi; `mail` `none` (giờ giữ nguyên, khách "Bất kỳ ai") |
| Đổi người đích danh thiếu hỏi | #7 | `linh.pham@email.vn` | `lich-ngoc`, `staffId` Hùng, `startsAt` N 11:00, không `askCustomer` | 400 `VALIDATION_FAILED` ở `askCustomer` |
| Đổi người đích danh | #7 | `linh.pham@email.vn` | như trên, `askCustomer` `true` | 200; `question` `asked`, `mail` `queued`, `marks` `swap_unconfirmed`; thư hỏi ý tới `ngoc@example.com` |
| Xem câu hỏi | #13 | không đăng nhập | `slug = toc-may`, link trong thư | 200; `source` `desk`, `state` `open`, `current.staffName` Hùng, `previous.staffName` Mai |
| Trả lời sai loại | #14 | không đăng nhập | cùng link, `answer` `decline` | 400 `VALIDATION_FAILED` ở `answer` |
| Chọn lại giờ | #14 | không đăng nhập | cùng link, `answer` `reschedule` | 200, `state` `answered`; chi tiết `lich-ngoc` có `marks` `wants_other_time`, lịch vẫn của Hùng |
| Ghi nhận khách đồng ý | #8 | `linh.pham@email.vn` | `lich-ngoc`, `note` "Khách đồng ý lúc 10:15" | 200; `marks` rỗng |
| Đổi người, khách không email | #7 | `linh.pham@email.vn` | `lich-thu`, `staffId` Mai, `startsAt` N 14:00, `askCustomer` `true` | 200; `mail` `no_email`; `marks` `swap_unconfirmed` |
| Thông tin cũ | #9 | `linh.pham@email.vn` | `lich-thu`, `version` trước lần đổi | 409 `DESK_STALE` kèm `currentVersion` |
| Check-in | #9 | `linh.pham@email.vn` | `lich-ngoc`, `version` hiện tại | 200, `checked_in` |
| Check-in lịch hôm qua | #9 | `linh.pham@email.vn` | `lich-phuc` | 409 `DESK_NOT_TODAY` |
| Bỏ check-in | #10 | `linh.pham@email.vn` | `lich-ha` | 200, `confirmed` |
| Không đến, hôm qua | #11 | `linh.pham@email.vn` | `lich-phuc` | 200, `no_show` |
| Không đến, chưa tới giờ | #11 | `linh.pham@email.vn` | `lich-thu` khi giờ máy trước N 14:00 | 409 `DESK_TOO_EARLY` kèm `startsAt` (sau 14:00 thì 200) |
| Hủy | #12 | `linh.pham@email.vn` | `lich-van`, `reason` "Khách báo bận" | 200, `cancelled`, `mail` `queued`; `lich-van` biến khỏi #1; thư "Đã hủy" tới `van@example.com` ngay, không nêu lý do |
| Hủy không lý do | #12 | `linh.pham@email.vn` | `lich-tuan`, `reason` rỗng | 400 `VALIDATION_FAILED` ở `reason` |
