---
title: Nghỉ phép
description: Gửi, rút và xem đơn nghỉ; lưu cách xử lý từng lịch bị ảnh hưởng, hỏi ý khách, duyệt và từ chối; trang khách trả lời đề nghị bằng link trong thư.
---

Nghiệp vụ ở [Nghỉ phép](../features/leave.md). Quy ước chung (cookie, lỗi, `Origin`, guard theo cơ sở và vai trò) ở [Quy ước API](./index.md). Xếp ca đọc thêm khoảng nghỉ ở [Xếp ca #1](./shifts.md#1-xem-ca-tuần).

## Danh sách

Mười hai endpoint đầu có `{slug}` trong đường dẫn (`/v1/tenants/{slug}/...`) và đi qua guard theo cơ sở và vai trò. Hai endpoint cuối dành cho khách, dưới `/v1/sites/{slug}` ([T-23](../decisions/t23-customer-site-api.md)), không cần đăng nhập.

| # | Endpoint | Vai trò | Thành công | Lỗi nghiệp vụ | Quy tắc |
|---|---|---|---|---|---|
| 1 | `POST /v1/tenants/{slug}/leave-requests` | Người có cột lịch | 201 | `LEAVE_DATE_PAST`, `LEAVE_DATE_TOO_FAR`, `LEAVE_OVERLAP` | BR-99.1, 99.6 đến 99.10 |
| 2 | `GET /v1/tenants/{slug}/leave-requests/preview` | Người có cột lịch | 200 | `LEAVE_DATE_PAST`, `LEAVE_DATE_TOO_FAR` | BR-99.17 đến 99.19 |
| 3 | `GET /v1/tenants/{slug}/leave-requests/mine` | Người có cột lịch | 200 | | BR-99.1 |
| 4 | `POST /v1/tenants/{slug}/leave-requests/{id}/withdraw` | Người gửi | 200 | `LEAVE_NOT_PENDING` | BR-99.4 |
| 5 | `GET /v1/tenants/{slug}/leave-requests` | owner, manager | 200 | | BR-99.2, 99.12, 99.18 |
| 6 | `GET /v1/tenants/{slug}/leave-requests/pending-count` | owner, manager | 200 | | BR-99.40 |
| 7 | `GET /v1/tenants/{slug}/leave-requests/{id}` | owner, manager | 200 | | BR-99.17 đến 99.22 |
| 8 | `PUT /v1/tenants/{slug}/leave-requests/{id}/handlings/{appointmentId}` | owner, manager | 200 | `LEAVE_NOT_PENDING`, `LEAVE_ENDED`, `LEAVE_OWN_REQUEST`, `LEAVE_HANDLING_INVALID`, `LEAVE_NO_CUSTOMER_EMAIL`, `LEAVE_ASK_TOO_LATE` | BR-99.20 đến 99.26 |
| 9 | `POST /v1/tenants/{slug}/leave-requests/{id}/handlings/{appointmentId}/consent` | owner, manager | 200 | `LEAVE_NOT_PENDING`, `LEAVE_ENDED`, `LEAVE_OWN_REQUEST`, `LEAVE_CONSENT_NOT_ASKED` | BR-99.25 |
| 10 | `DELETE /v1/tenants/{slug}/leave-requests/{id}/handlings/{appointmentId}` | owner, manager | 204 | `LEAVE_NOT_PENDING`, `LEAVE_ENDED`, `LEAVE_OWN_REQUEST` | BR-99.28 |
| 11 | `POST /v1/tenants/{slug}/leave-requests/{id}/approve` | owner, manager | 200 | `LEAVE_NOT_PENDING`, `LEAVE_ENDED`, `LEAVE_OWN_REQUEST`, `LEAVE_NOT_READY`, `LEAVE_HANDLING_FAILED`, `LEAVE_APPROVE_RETRY` | BR-99.29 đến 99.33 |
| 12 | `POST /v1/tenants/{slug}/leave-requests/{id}/reject` | owner, manager | 200 | `LEAVE_NOT_PENDING`, `LEAVE_ENDED`, `LEAVE_OWN_REQUEST` | BR-99.34, 99.35 |
| 13 | `GET /v1/sites/{slug}/replies/{token}` | Không đăng nhập | 200 | `REPLY_LINK_INVALID` | BR-99.27 |
| 14 | `POST /v1/sites/{slug}/replies/{token}` | Không đăng nhập | 200 | `REPLY_LINK_INVALID`, `REPLY_NOT_OPEN` | BR-99.27 |

#1 đến #4 mở cho mọi vai trò (`@Roles('owner', 'manager', 'receptionist', 'technician')`) rồi kiểm người gọi có cột lịch (BR-99.1); #5 đến #12 là `@Roles('owner', 'manager')`.

## Thứ tự chung

Với #1 đến #12:

1. Guard theo cơ sở và vai trò ([Quy ước API](./index.md#quyền-theo-cơ-sở-và-vai-trò)): 401 `UNAUTHENTICATED`, 403 `EMAIL_NOT_VERIFIED`, 404 `NOT_FOUND`, 403 `FORBIDDEN`, 403 `TENANT_LOCKED`, 402 `SUBSCRIPTION_EXPIRED`.
2. #1 đến #4: người gọi không có cột lịch (hoặc tài nguyên đã ngừng nhận khách): 403 `FORBIDDEN`.
3. Tham số hoặc body sai schema: 400 `VALIDATION_FAILED`. Schema không nhận trường lạ: trường thừa báo `INVALID_VALUE` ở chính trường đó.
4. Tìm đơn theo `tenant_id` (RLS, T-07). Không có, ngoài phạm vi của quản lý (BR-99.2), hoặc không phải đơn của người gọi ở #4: 404 `NOT_FOUND`.
5. Các bước riêng của từng endpoint. Việc ghi nằm trong một transaction qua `withTenant()`; vi phạm ràng buộc của DB trả đúng mã nghiệp vụ, không trả 500.
6. #8 đến #12 kiểm theo thứ tự: đơn không còn chờ duyệt (`LEAVE_NOT_PENDING`), khoảng nghỉ đã qua (`LEAVE_ENDED`), đơn của chính quản lý đó (`LEAVE_OWN_REQUEST`).

## Giới hạn theo phiên

Cùng hạn mức với [Chi nhánh và tài nguyên](./branch-settings.md#giới-hạn-theo-phiên): 300 `GET` và 60 yêu cầu ghi mỗi phút theo phiên, `RATE_LIMITED` kèm `Retry-After`. #13 và #14: 60 yêu cầu mỗi phút theo IP trong mỗi cơ sở.

## Mã lỗi của nhóm này

| Status | `code` | Trường thêm | Khi nào |
|---|---|---|---|
| 409 | `LEAVE_DATE_PAST` | `date` | Ngày đầu trước hôm nay (BR-99.8). `detail`: "Ngày nghỉ đã qua." |
| 409 | `LEAVE_DATE_TOO_FAR` | `lastAllowedDate` | Ngày đầu sau hôm nay cộng 84 ngày (BR-99.8). `detail`: "Chỉ xin nghỉ được trong 12 tuần tới." |
| 409 | `LEAVE_OVERLAP` | `leaveRequestId` | Khoảng nghỉ chồng đơn chờ duyệt hoặc đã duyệt khác của người đó (BR-99.9); `leaveRequestId` là đơn đang chồng. `detail`: "Bạn đã có đơn nghỉ trong khoảng này." |
| 409 | `LEAVE_NOT_PENDING` | `leaveStatus` | Đơn đã duyệt, từ chối hoặc rút (BR-99.4, BR-99.11); `leaveStatus` là trạng thái của đơn. `detail`: "Đơn đã được xử lý." |
| 409 | `LEAVE_ENDED` | | Đơn chờ duyệt mà khoảng nghỉ đã qua hết (BR-99.12). `detail`: "Khoảng nghỉ của đơn đã qua." |
| 409 | `LEAVE_OWN_REQUEST` | | Quản lý duyệt, từ chối hay xử lý đơn do chính mình gửi (BR-99.3). `detail`: "Bạn không xử lý được đơn của chính mình." |
| 409 | `LEAVE_HANDLING_INVALID` | `reason` | Cách xử lý chọn không áp được (BR-99.21, BR-99.22). `reason`: `UNSKILLED` (không có kỹ năng, hoặc đã ngừng nhận khách), `NOT_FREE` (ca, nghỉ phép, giờ mở cửa hay lịch khác). `detail`: "Cách xử lý này không áp được." |
| 409 | `LEAVE_NO_CUSTOMER_EMAIL` | | Gửi email hỏi ý cho khách chưa có email (BR-99.25). `detail`: "Khách chưa có email." |
| 409 | `LEAVE_ASK_TOO_LATE` | | Hạn trả lời không sau lúc gửi (BR-99.26). `detail`: "Còn quá ít thời gian để hỏi ý bằng email." |
| 409 | `LEAVE_CONSENT_NOT_ASKED` | | Ghi nhận khách đồng ý cho lịch không ở trạng thái đang hỏi (BR-99.25). `detail`: "Lịch này chưa gửi hỏi ý khách." |
| 409 | `LEAVE_NOT_READY` | `appointments` | Duyệt khi còn lịch chưa xử lý (BR-99.29). Mỗi phần tử `{ appointmentId, reason }`, `reason` là `UNHANDLED`, `AWAITING_CUSTOMER`, `DECLINED`, `HOLDING`. `detail`: "Còn lịch chưa xử lý xong." |
| 409 | `LEAVE_HANDLING_FAILED` | `appointments` | Lúc duyệt, cách xử lý không còn hợp lệ (BR-99.30). Mỗi phần tử `{ appointmentId, reason }`, `reason` là `UNSKILLED`, `NOT_FREE`, `CHANGED` (lịch đã đổi hoặc hủy). Các lịch đó đã trở về chưa xử lý. `detail`: "Có lịch không còn xử lý được theo cách đã chọn." |
| 409 | `LEAVE_APPROVE_RETRY` | | Postgres hủy lần duyệt để gỡ khóa chéo với một thao tác khác (`40P01`, BR-99.30). Không áp gì, không xóa cách xử lý nào; gửi lại được. `detail`: "Có thao tác khác đang xử lý cùng lúc. Thử duyệt lại sau giây lát." |
| 410 | `REPLY_LINK_INVALID` | | Link trả lời sai chữ ký, không có, đã bị thay hoặc hủy (BR-99.27). `detail`: "Link không còn dùng được." |
| 409 | `REPLY_NOT_OPEN` | `state` | Trả lời khi đề nghị không còn mở: `answered`, `expired`, `closed` (BR-99.27). `detail`: "Đề nghị này không còn nhận trả lời." |

## Hình dạng dùng chung

Một đơn nghỉ:

```json
{
  "id": "0193…",
  "staff": { "resourceId": "0193…", "displayName": "Lan" },
  "firstDate": "2026-11-10",
  "lastDate": "2026-11-10",
  "allDay": true,
  "from": null,
  "to": null,
  "startsAt": "2026-11-09T17:00:00.000Z",
  "endsAt": "2026-11-10T17:00:00.000Z",
  "timeZone": "Asia/Ho_Chi_Minh",
  "reason": "Việc gia đình",
  "status": "pending",
  "affectedCount": 4,
  "sentAt": "2026-11-07T01:05:00.000Z",
  "decidedAt": null,
  "decidedBy": null,
  "rejectReason": null
}
```

- `startsAt`, `endsAt` là UTC (quy ước thời gian của [Quy ước API](./index.md#thời-gian-tiền-id)); `firstDate`, `lastDate`, `from`, `to` là ngày và giờ theo `timeZone` của chi nhánh có cột lịch của người nghỉ. `from`, `to` là `null` khi `allDay`.
- `status` là `pending`, `approved`, `rejected`, `withdrawn` hoặc `expired` (BR-99.12, tính lúc đọc).
- `affectedCount` tính lúc đọc khi `pending`; số chốt khi `approved` hoặc `rejected`; `null` khi `withdrawn` (BR-99.18).
- `decidedBy` là tên hiển thị của người duyệt hoặc từ chối.
- `rejectReason` khác `null` chỉ khi `rejected`.

Một lịch bị ảnh hưởng (phần tử của `appointments` ở #2 và #7):

```json
{
  "appointmentId": "0193…",
  "startsAt": "2026-11-10T07:00:00.000Z",
  "endsAt": "2026-11-10T08:30:00.000Z",
  "customer": { "id": "0193…", "name": "Chị Quyên", "hasEmail": true, "phone": "+84901000003" },
  "items": [
    {
      "itemId": "0193…",
      "serviceName": "Nhuộm tóc",
      "variantName": "Nhuộm ngắn",
      "staffId": "0193…",
      "staffName": "Lan",
      "staffChoice": "chosen",
      "mine": true,
      "priceVnd": 500000
    }
  ],
  "resources": ["Ghế 2"],
  "totalVnd": 500000,
  "depositVnd": 100000,
  "depositPaidVnd": 0
}
```

`mine` là `true` cho mục của người nghỉ. Ở #2 (xem trước) thân không có số điện thoại và không có `customer.id`; `customer.phone`, `depositVnd` và `depositPaidVnd` chỉ ở #7. `depositPaidVnd` là cọc đã trả (BR-102.35), 0 ở lịch mẫu vì cọc 100.000 ₫ chưa có khoản thanh toán `succeeded`: cách xử lý "hủy" hoàn 100% số đã trả khi duyệt (BR-102.34).

## 1. Gửi đơn

Tham chiếu: [Gửi đơn nghỉ](./reference/leave/leaveCreate.mdx)

`POST /v1/tenants/{slug}/leave-requests`

| Trường | Kiểu | Bắt buộc | Ghi chú |
|---|---|---|---|
| `firstDate` | `YYYY-MM-DD` | Có | Ngày đầu, theo giờ chi nhánh của người gửi |
| `lastDate` | `YYYY-MM-DD` | Không | Ngày cuối, gồm cả ngày đó; mặc định bằng `firstDate`; không quá `firstDate` cộng 13 ngày |
| `from` | `HH:mm` | Không | Cùng `to`: nghỉ vài giờ. `00:00` đến `23:45`, bước 15 phút |
| `to` | `HH:mm` | Không | Sau `from`, bước 15 phút, `24:00` được. Có `from` thì phải có `to` và `lastDate` bằng `firstDate` |
| `reason` | string | Có | 1 đến 200 ký tự sau khi cắt khoảng trắng |

Không có trường chỉ định người: đơn là của người gọi (BR-99.1).

Xử lý, sau các bước chung:

1. Schema (bước chung 3): `firstDate` (`REQUIRED`, `INVALID_VALUE`), `lastDate` (`INVALID_VALUE`: sai dạng, trước `firstDate`, quá 14 ngày, hoặc khác `firstDate` khi có `from`), `from`, `to` (`REQUIRED` khi thiếu một trong hai, `INVALID_VALUE`: sai dạng, không chia hết 15, `to` không sau `from`), `reason` (`REQUIRED`, `TOO_LONG`).
2. Tính "hôm nay" theo giờ chi nhánh của người gọi và `Clock.now()`. `firstDate` trước hôm nay: **409** `LEAVE_DATE_PAST` kèm `date`; sau hôm nay cộng 84 ngày: **409** `LEAVE_DATE_TOO_FAR` kèm `lastAllowedDate`.
3. Đổi sang `starts_at`, `ends_at` UTC (BR-99.7), thêm một dòng `leave_requests` `pending`. Vi phạm exclusion constraint: **409** `LEAVE_OVERLAP` kèm `leaveRequestId` của đơn đang chồng.

Trả về 201 một đơn nghỉ như trên (`affectedCount` đã tính).

## 2. Xem trước lịch bị ảnh hưởng

Tham chiếu: [Xem trước lịch bị ảnh hưởng](./reference/leave/leavePreview.mdx)

`GET /v1/tenants/{slug}/leave-requests/preview?firstDate=&lastDate=&from=&to=`

Cùng tham số và kiểm tra ngày như #1, trừ `reason`. Không ghi gì. Trả về 200:

```json
{ "appointments": [ /* lịch bị ảnh hưởng, theo giờ */ ] }
```

Tính theo BR-99.17 cho khoảng đang chọn. Khoảng chồng đơn khác của người đó vẫn xem trước được; #1 mới từ chối.

## 3. Đơn của tôi

Tham chiếu: [Đơn của tôi](./reference/leave/leaveMine.mdx)

`GET /v1/tenants/{slug}/leave-requests/mine`

Trả về 200 `{ "items": [ /* đơn nghỉ */ ] }`: 20 đơn mới nhất của chính người gọi, theo ngày gửi giảm dần.

## 4. Rút đơn

Tham chiếu: [Rút đơn](./reference/leave/leaveWithdraw.mdx)

`POST /v1/tenants/{slug}/leave-requests/{id}/withdraw`

Không có thân. Xử lý, sau các bước chung:

1. Tìm đơn của chính người gọi: không có hoặc của người khác: **404** `NOT_FOUND`.
2. Khóa dòng đơn. Không còn `pending`: **409** `LEAVE_NOT_PENDING` kèm `leaveStatus`.
3. Đặt `withdrawn`, xóa các dòng `leave_handlings` của đơn, ghi sự kiện outbox `leave.withdrawn` kèm id các lịch đã hỏi ý (thư "Lịch giữ nguyên", BR-99.36).

Trả về 200 đơn nghỉ.

## 5. Danh sách đơn

Tham chiếu: [Danh sách đơn](./reference/leave/leaveList.mdx)

`GET /v1/tenants/{slug}/leave-requests?status=&upcoming=&staffId=&page=`

| Tham số | Ghi chú |
|---|---|
| `status` | `pending`: chỉ đơn chờ duyệt, không gồm `expired`. Không có tham số thì mọi đơn |
| `upcoming` | `1`: chỉ đơn có `ends_at` sau `Clock.now()` |
| `staffId` | uuid của tài nguyên nhân viên; id ngoài phạm vi trả danh sách rỗng |
| `page` | Từ 1; mỗi trang 50 đơn |

Chỉ đơn trong phạm vi của người gọi (BR-99.2). Sắp xếp: đơn `pending` trước, theo `firstDate` tăng dần; rồi các đơn khác theo `firstDate` giảm dần, rồi `id` giảm dần. Trả về 200:

```json
{ "items": [ /* đơn nghỉ */ ], "total": 6, "page": 1, "pendingCount": 2 }
```

`pendingCount` là số đơn chờ duyệt trong phạm vi, không lọc, không gồm `expired`.

## 6. Số đơn chờ duyệt

Tham chiếu: [Số đơn chờ duyệt](./reference/leave/leavePendingCount.mdx)

`GET /v1/tenants/{slug}/leave-requests/pending-count`

Trả về 200 `{ "count": 2 }`: số hiện ở menu "Nghỉ phép" (BR-99.40).

## 7. Chi tiết đơn

Tham chiếu: [Chi tiết đơn](./reference/leave/leaveDetail.mdx)

`GET /v1/tenants/{slug}/leave-requests/{id}`

Trả về 200 một đơn nghỉ kèm:

```json
{
  "request": { /* đơn nghỉ */ },
  "canDecide": true,
  "appointments": [
    {
      /* lịch bị ảnh hưởng, như trên */
      "status": "unhandled",
      "handling": null,
      "suggestion": {
        "swap": { "staffId": "0194…", "staffName": "Mai", "resources": ["Ghế 2"] },
        "candidates": [
          { "staffId": "0195…", "staffName": "Hùng", "ok": true, "resources": ["Ghế 3"], "reason": null }
        ],
        "moves": [
          { "startsAt": "2026-11-10T11:00:00.000Z", "staffId": "0195…", "staffName": "Hùng" }
        ],
        "reason": null
      }
    }
  ]
}
```

- `canDecide` là `false` khi người gọi là quản lý và đơn do chính họ gửi (BR-99.3), hoặc đơn không còn chờ duyệt.
- `customer.phone` là số điện thoại E.164 để người duyệt gọi khách (MH-40, "Gọi khách"): số trong hồ sơ khách, nếu không có thì số khách ghi lúc đặt (BR-98.30), `null` khi cả hai đều trống. Chỉ #7 trả số này, và #7 chỉ mở cho chủ cơ sở và quản lý trong phạm vi (BR-99.2); xem trước (#2) không bao giờ có (BR-36).
- `appointments` của đơn `pending` được tính lúc đọc (BR-99.17); của đơn đã duyệt là các lịch trong `leave_handlings`, kèm cách đã áp; của đơn từ chối hoặc rút là rỗng.
- `status` của một lịch: `unhandled` (chưa có cách xử lý), `waiting` (đã hỏi ý, chưa quá hạn), `overdue` (đã hỏi ý, quá hạn, BR-99.26), `declined` (khách không đồng ý), `done` (có cách xử lý đủ điều kiện duyệt).
- `handling`:

  ```json
  {
    "kind": "swap",
    "staffId": "0194…",
    "staffName": "Mai",
    "startsAt": null,
    "consent": "asked",
    "askedAt": "2026-11-07T02:40:00.000Z",
    "answerBy": "2026-11-08T02:40:00.000Z",
    "answeredAt": null,
    "answeredVia": null,
    "note": null
  }
  ```

  `kind` là `swap`, `move`, `cancel`; `startsAt` chỉ có khi `move`. `consent` là `not_needed`, `asked`, `agreed`, `declined`. `answeredVia` là `email` hoặc `phone`; `note` là ghi chú khi ghi nhận qua điện thoại.
- `suggestion` chỉ có ở lịch chưa `done`: `swap` là người thay mặc định theo BR-57 (hoặc `null`); `candidates` là mọi nhân viên có kỹ năng, `ok` và `reason` (`UNSKILLED`, `NOT_FREE`) cho từng người; `moves` là tối đa 5 giờ dời gần nhất trong ngày (BR-99.22); `reason` là chữ giải thích khi không ai trống cùng giờ. Gợi ý tính trên lịch **sau các cách đã chọn cho lịch khác của đơn** (BR-99.21).

## 8. Lưu cách xử lý

Tham chiếu: [Lưu cách xử lý một lịch](./reference/leave/leaveSave.mdx)

`PUT /v1/tenants/{slug}/leave-requests/{id}/handlings/{appointmentId}`

Thay cách xử lý của một lịch (BR-99.20). Thân là một trong ba dạng:

```json
{ "kind": "swap", "staffId": "0194…", "consent": { "by": "email" } }
```

```json
{ "kind": "move", "staffId": "0195…", "startsAt": "2026-11-10T11:00:00.000Z", "consent": { "by": "phone", "note": "Khách đồng ý qua điện thoại lúc 10:15" } }
```

```json
{ "kind": "cancel" }
```

| Trường | Ghi chú |
|---|---|
| `kind` | `swap`, `move`, `cancel` |
| `staffId` | uuid. Bắt buộc với `swap` và `move`; không có ở `cancel` |
| `startsAt` | Chỉ `move`: giờ mới, cùng ngày địa phương với giờ cũ |
| `consent` | `{ "by": "email" }` hoặc `{ "by": "phone", "note": "…" }` (`note` 1 đến 200 ký tự). Có khi cần hỏi ý, không có khi không cần (BR-99.24) |

Xử lý, sau các bước chung:

1. Schema: `kind` (`REQUIRED`, `INVALID_VALUE`), `staffId` (`REQUIRED` khi `swap`, `move`; `INVALID_VALUE` khi gửi cho `cancel` hoặc là chính người nghỉ), `startsAt` (`REQUIRED` khi `move`; `INVALID_VALUE`: sai dạng hoặc khác ngày), `consent` (`REQUIRED` khi cần hỏi ý; `INVALID_VALUE` khi không cần, hoặc `by` lạ), `consent.note` (`REQUIRED` khi `by = phone`, `TOO_LONG`).
2. Đơn: không còn chờ duyệt **409** `LEAVE_NOT_PENDING`; khoảng nghỉ đã qua **409** `LEAVE_ENDED`; quản lý và đơn của chính mình **409** `LEAVE_OWN_REQUEST`.
3. Lịch phải nằm trong lịch bị ảnh hưởng của đơn (tính lúc này, BR-99.17), không thì **404** `NOT_FOUND`. `staffId` phải là nhân viên làm ở chi nhánh của lịch hẹn (người ở chi nhánh khác, người không có trong cơ sở: như nhau), không thì **404** `NOT_FOUND`.
4. Kiểm cách xử lý bằng `checkStart` trên lịch sau các cách đã lưu cho lịch khác của đơn (BR-99.21, BR-99.22). Không áp được: **409** `LEAVE_HANDLING_INVALID` kèm `reason`.
5. `consent.by = 'email'`: khách không có email **409** `LEAVE_NO_CUSTOMER_EMAIL`; tính `answer_by` (BR-99.26), không sau lúc gửi **409** `LEAVE_ASK_TOO_LATE`.
6. Trong một transaction: thay dòng `leave_handlings` của lịch (xóa dòng cũ nếu có, vô hiệu link cũ), đặt `consent` (`not_needed`; `asked` kèm `asked_at`, `answer_by`; hoặc `agreed` kèm `answered_via = phone`, `note`, người ghi nhận); với `email` ghi sự kiện outbox `leave.consent_requested` (thư hỏi ý, BR-99.36).

Trả về 200 `handling` như ở #7.

## 9. Ghi nhận khách đồng ý

Tham chiếu: [Ghi nhận khách đồng ý](./reference/leave/leaveRecordConsent.mdx)

`POST /v1/tenants/{slug}/leave-requests/{id}/handlings/{appointmentId}/consent`

Thân `{ "note": "Khách đồng ý qua điện thoại" }`, `note` 1 đến 200 ký tự (`REQUIRED`, `TOO_LONG`). Dùng khi cách xử lý đang `asked`, kể cả đã quá hạn, sau khi gọi khách. Lịch không có cách xử lý: **404** `NOT_FOUND`; cách xử lý không `asked`: **409** `LEAVE_CONSENT_NOT_ASKED`. Đặt `agreed`, `answered_via = 'phone'`, `note`, người ghi nhận; link trong thư không dùng được nữa. Trả về 200 `handling`.

## 10. Hoàn tác cách xử lý

Tham chiếu: [Hoàn tác cách xử lý](./reference/leave/leaveRemove.mdx)

`DELETE /v1/tenants/{slug}/leave-requests/{id}/handlings/{appointmentId}`

Xóa dòng `leave_handlings` của lịch; lịch trở về chưa xử lý, link cũ hết hiệu lực (BR-99.28). Lịch chưa có cách xử lý: **404** `NOT_FOUND`. Trả về 204.

## 11. Duyệt

Tham chiếu: [Duyệt đơn](./reference/leave/leaveApprove.mdx)

`POST /v1/tenants/{slug}/leave-requests/{id}/approve`

Không có thân. Các bước (BR-99.29 đến BR-99.32), sau các bước chung, trong **một** transaction:

1. Khóa dòng đơn (`FOR UPDATE`). Kiểm như bước chung 6.
2. Tính lại lịch bị ảnh hưởng, kể cả giữ chỗ còn hạn (BR-99.19), và đọc kế hoạch. Có lịch chưa có cách xử lý, cách `asked` hay `declined`, hoặc giữ chỗ: hủy transaction, **409** `LEAVE_NOT_READY` kèm `appointments`.
3. Khóa `resources` liên quan theo thứ tự `id` (`FOR NO KEY UPDATE`). Với từng cách xử lý, theo giờ của lịch rồi `id`, trong một savepoint: kiểm `checkStart` trên dữ liệu hiện tại và ghi (đổi người, dời giờ, hủy, BR-99.38). Vi phạm `resource_bookings_no_overlap` hay `checkStart` báo không được: ghi nhận lịch đó là hỏng với `reason` tương ứng, tiếp tục các lịch còn lại. Lịch trong kế hoạch mà không còn bị ảnh hưởng (khách đã hủy hoặc đổi) bị bỏ qua, không phải lỗi (BR-99.33).
4. Có lịch hỏng: lùi mọi thay đổi của bước 3, xóa các dòng `leave_handlings` của những lịch hỏng, commit, trả **409** `LEAVE_HANDLING_FAILED` kèm `appointments`.
   Postgres hủy transaction để gỡ khóa chéo (`40P01`) ở bất kỳ bước nào: không có gì được ghi, trả **409** `LEAVE_APPROVE_RETRY`.
5. Không có lịch hỏng: đặt `approved`, `decided_by`, `decided_at`, `affected_count`; ghi `audit_logs` `leave.approved`; ghi sự kiện outbox `leave.approved` (thư, BR-99.36). Commit.

Trả về 200:

```json
{ "request": { /* đơn nghỉ, status approved */ }, "swapped": 3, "moved": 1, "cancelled": 0 }
```

## 12. Từ chối

Tham chiếu: [Từ chối đơn](./reference/leave/leaveReject.mdx)

`POST /v1/tenants/{slug}/leave-requests/{id}/reject`

Thân `{ "reason": "Cuối tuần đông khách" }`, `reason` 1 đến 200 ký tự (`REQUIRED`, `TOO_LONG`). Sau các bước chung, trong một transaction: khóa dòng đơn, kiểm như bước chung 6, ghi `affected_count`, đặt `rejected` kèm `reject_reason`, `decided_by`, `decided_at`, xóa `leave_handlings`, ghi `audit_logs` `leave.rejected`, ghi sự kiện outbox `leave.rejected` kèm id các lịch đã hỏi ý (thư, BR-99.35). Trả về 200 đơn nghỉ.

## 13. Xem đề nghị (trang khách)

Tham chiếu: [Xem đề nghị](./reference/leave/leaveReplyView.mdx)

`GET /v1/sites/{slug}/replies/{token}`

Qua `SiteGuard` ([T-23](../decisions/t23-customer-site-api.md)): 404 `NOT_FOUND` khi slug sai (kèm `currentSlug` khi là slug cũ), 403 `TENANT_LOCKED`. Route này không có `@SiteBooking()`, nên gói hết hạn hay đang dùng thử vẫn trả lời được.

1. Tách `{handlingId}.{chữ ký}`; tính lại HMAC trên `handlingId` và `asked_at` của dòng. Không có dòng, dòng chưa từng được hỏi (`asked_at` rỗng), hoặc sai chữ ký (kể cả link của lần hỏi cũ, vì `asked_at` đã đổi): **410** `REPLY_LINK_INVALID`, cùng thân cho mọi lý do. Cách xử lý của đơn từ chối hay rút đã bị xóa nên cũng vào trường hợp này (BR-99.27).
2. Xác định `state`: `closed` khi đơn đã duyệt; không thì `open` (đang `asked`, chưa quá `answer_by`), `expired` (đang `asked`, quá hạn), `answered` (đã `agreed` hoặc `declined`).

Cùng route phục vụ câu hỏi đổi người của lịch lễ tân (`source = 'desk'`): `{token}` có cùng dạng, được tìm ở `appointment_questions` khi không có ở `leave_handlings`, và chữ ký dùng tiền tố riêng. Phần khác biệt ở [Lịch lễ tân](./front-desk.md#phần-mở-rộng-của-trang-khách-trả-lời-13-14).

Trả về 200:

```json
{
  "source": "leave",
  "state": "open",
  "kind": "swap",
  "answerBy": "2026-11-08T02:40:00.000Z",
  "current": {
    "startsAt": "2026-11-10T07:00:00.000Z",
    "services": ["Nhuộm ngắn"],
    "staffName": "Lan"
  },
  "proposal": {
    "startsAt": "2026-11-10T07:00:00.000Z",
    "staffName": "Mai",
    "priceVnd": 500000
  },
  "answer": null,
  "branch": { "name": "Tóc Mây Quận 3", "phone": "+842812345678" },
  "timeZone": "Asia/Ho_Chi_Minh"
}
```

`source` là `leave` hoặc `desk`; `previous` (giờ và người trước khi đổi) chỉ có khi `desk`, `null` khi `leave`. `answer` là `agree` hoặc `decline` khi `state` là `answered`, `answeredVia` đi kèm (`email`, `phone`); `null` còn lại. Không có lý do nghỉ, số điện thoại hay tên của khách khác.

Nguồn `desk` trả thêm `appointmentId` (id lịch hẹn, để dựng liên kết `/me/appointments/{id}?reschedule=1` của nút "Chọn giờ mới") và `canReschedule`: `true` khi câu hỏi còn mở và chưa quá `answerBy`, lịch `confirmed` hay `awaiting_deposit`, và `mode = 'chain'`; `false` còn lại ([BR-101.42](../features/customer-changes.md#chọn-lại-giờ-sau-câu-hỏi-đổi-người-br-10137-đến-br-10142)). Khi khách đã tự chọn giờ mới ở MH-18, `state = 'answered'` kèm `answer = 'rescheduled'` ([BR-101.40](../features/customer-changes.md#chọn-lại-giờ-sau-câu-hỏi-đổi-người-br-10137-đến-br-10142)). Nguồn `leave` không có hai trường này. Chi tiết ở [Khách tự đổi, hủy và không đến](./customer-changes.md#phần-mở-rộng-của-trang-khách-trả-lời-13-14).

## 14. Trả lời đề nghị (trang khách)

Tham chiếu: [Trả lời đề nghị](./reference/leave/leaveReplyAnswer.mdx)

`POST /v1/sites/{slug}/replies/{token}`

Thân `{ "answer": "agree" }` hoặc `{ "answer": "decline" }` (`answer`: `REQUIRED`, `INVALID_VALUE`; câu hỏi của lịch lễ tân nhận `agree` hoặc `reschedule`, xem [Lịch lễ tân](./front-desk.md#phần-mở-rộng-của-trang-khách-trả-lời-13-14)). Kiểm `Origin` như mọi request ghi. Trong một transaction, sau các bước của #13:

1. Khóa dòng `leave_handlings`. `state` không phải `open`: **409** `REPLY_NOT_OPEN` kèm `state`.
2. `agree`: `consent = agreed`; `decline`: `consent = declined`; `answered_at = Clock.now()`, `answered_via = 'email'`.

Trả về 200 `{ "state": "answered", "answer": "agree" }`. Hai yêu cầu cùng lúc: một 200, một 409 `REPLY_NOT_OPEN`. Với `source = 'desk'`, thân 200 có thêm `appointmentId` và `canReschedule` như ở #13 (`canReschedule` là `true` sau `reschedule`, `false` sau `agree`), để MH-64 hiện nút "Chọn giờ mới" ([BR-101.37](../features/customer-changes.md#chọn-lại-giờ-sau-câu-hỏi-đổi-người-br-10137-đến-br-10142)).

Câu hiển thị ở MH-64 theo `state` và `code`: [Nghỉ phép](../screens/leave.md#mh-64-khách-trả-lời-đề-nghị).

## Thay đổi ở Xếp ca

[Xếp ca #1](./shifts.md#1-xem-ca-tuần) trả thêm `leave` ở mỗi ô `cells[]`: mảng các khoảng nghỉ của người đó trong ngày thuộc đơn `pending` hoặc `approved` (BR-99.39).

```json
{ "date": "2026-11-10", "blocks": [{ "start": "12:00", "end": "20:00" }], "leave": [{ "requestId": "0193…", "status": "pending", "from": null, "to": null }] }
```

`from`, `to` là `null` khi nghỉ cả ngày, không thì giờ nghỉ cắt trong ngày đó (nghỉ nhiều ngày: ngày giữa là cả ngày). Ô không có khoảng nghỉ có `leave` rỗng.

## Thử trong Scalar

Mọi tài khoản mẫu có mật khẩu `123456`. Dữ liệu mẫu của `toc-may` như ở [Nhân sự](./staff.md#thử-trong-scalar) và [Xếp ca](./shifts.md#thử-trong-scalar); lịch hẹn và đơn nghỉ mẫu tính theo ngày chạy seed (gọi là N) như ca mẫu: chạy seed ngày 07/11/2026 thì ngày N+3 là Thứ Ba 10/11.

| Đơn mẫu | Người | Khoảng nghỉ | Trạng thái | Lịch bị ảnh hưởng |
|---|---|---|---|---|
| `nghi-lan` | Lan | N+3 cả ngày, "Việc gia đình" | Chờ duyệt | 4: 12:00 Chị Hằng (Cắt dài, "Bất kỳ ai"), 13:00 Anh Kha (Cắt ngắn, "Bất kỳ ai"), 14:00 Chị Quyên (Nhuộm ngắn, chọn Lan, cọc 100.000 ₫, có email), 17:30 Chị Lam (Gội sấy, "Bất kỳ ai") |
| `nghi-hung` | Hùng | N+7 14:00–17:00, "Đi khám" | Chờ duyệt | 2: 14:30 Anh Tín (Cắt ngắn, "Bất kỳ ai"), 16:00 Chị My (Uốn, chọn Hùng, không có email) |
| `nghi-mai` | Mai | N+5 09:00–12:00, "Học thêm màu" | Đã duyệt | 0 |
| `nghi-lan-tu-choi` | Lan | N+12 cả ngày, "Đám cưới bạn" | Từ chối, lý do "Cuối tuần đông khách" | |

Hùng có lịch bận 17:00–18:00 vào N+3, Mai hết ca 17:00, nên lịch 17:30 của Chị Lam không có người trống cùng giờ (gần nhất 18:00 với Hùng). Danh sách ca nằm ở `apps/api/src/openapi/examples/leave.ts`, và một test chạy từng ca theo thứ tự của bảng dưới trên dữ liệu mẫu với `Clock` giả để kiểm kết quả. Ca nào làm đổi dữ liệu thì chạy lại cho kết quả khác; `db:seed -- --reset` đưa về như ban đầu. Thư hỏi ý nằm ở Mailpit (`http://localhost:8025`), gửi tới `quyen@example.com`; link của nó là `http://toc-may.localhost:3000/reply/{token}`, và phần sau `/reply/` là `{token}` của #13 và #14. Trang khách (#13, #14) không đăng nhập, nên gọi thẳng tới API với `slug = toc-may`.

| Ca | Endpoint | Đăng nhập là | Đầu vào | Kết quả |
|---|---|---|---|---|
| Danh sách | #5 | `chinh@tocmay.vn` | `slug = toc-may` | 200, bốn đơn mẫu; `nghi-lan` và `nghi-hung` đứng đầu, `pendingCount` 2; `nghi-lan` có `affectedCount` 4 |
| Quản lý trong phạm vi | #5 | `hung@tocmay.vn` | `slug = toc-may` | 200, cùng các đơn của Quận 3 |
| Lễ tân xem | #5 | `linh.pham@email.vn` | `slug = toc-may` | 403 `FORBIDDEN` |
| Không thuộc cơ sở | #5 | `ha.le@lasen.vn` | `slug = toc-may` | 404 `NOT_FOUND` |
| Chi tiết có gợi ý | #7 | `chinh@tocmay.vn` | `nghi-lan` | 200, bốn lịch `unhandled`; lịch 12:00, 13:00 và 14:00 gợi ý Mai (Mai và Hùng cùng cấp, Mai ít phút bận hơn), lịch 17:30 không có `swap`, có `moves` 18:00 với Hùng; mỗi lịch có `customer.phone` (`+84901000001` tới `+84901000004`) |
| Xem trước | #2 | `lan@tocmay.vn` | `firstDate` N+3 | 200, bốn lịch, không có số điện thoại |
| Gửi đơn cả ngày | #1 | `mai@tocmay.vn` | `firstDate` N+20, `reason` "Đi du lịch" | 201, `status` `pending`, `affectedCount` 0 |
| Gửi đơn vài giờ | #1 | `lan@tocmay.vn` | `firstDate` N+10, `from` `14:00`, `to` `16:00` | 201, `allDay` `false` |
| Đơn trùng | #1 | `lan@tocmay.vn` | `firstDate` N+3 | 409 `LEAVE_OVERLAP` kèm `leaveRequestId` của `nghi-lan` |
| Ngày đã qua | #1 | `lan@tocmay.vn` | `firstDate` hôm qua | 409 `LEAVE_DATE_PAST` |
| Quá 12 tuần | #1 | `lan@tocmay.vn` | `firstDate` N+85 | 409 `LEAVE_DATE_TOO_FAR` |
| Giờ sai bước | #1 | `lan@tocmay.vn` | `from` `14:10`, `to` `16:00` | 400 `VALIDATION_FAILED` ở `from` |
| Lễ tân không có cột lịch | #1 | `linh.pham@email.vn` | `firstDate` N+20 | 403 `FORBIDDEN` |
| Đơn của tôi | #3 | `lan@tocmay.vn` | `slug = toc-may` | 200, đơn của Lan, mới gửi trước |
| Rút đơn | #4 | `lan@tocmay.vn` | Đơn vài giờ N+10 vừa gửi ở ca "Gửi đơn vài giờ" | 200 `withdrawn` |
| Đổi người "Bất kỳ ai" | #8 | `chinh@tocmay.vn` | `nghi-lan`, lịch 12:00, `swap`, Mai | 200, `consent` `not_needed` |
| Thiếu hỏi ý | #8 | `chinh@tocmay.vn` | `nghi-lan`, lịch 14:00, `swap`, Mai, không `consent` | 400 `VALIDATION_FAILED` ở `consent` |
| Hỏi ý khách chọn đích danh | #8 | `chinh@tocmay.vn` | `nghi-lan`, lịch 14:00, `swap`, Mai, `consent` `{by: email}` | 200, `consent` `asked`, `answerBy` sớm hơn của 24 giờ sau và 2 giờ trước giờ hẹn; thư trong Mailpit |
| Xem đề nghị | #13 | không đăng nhập | `slug = toc-may`, link trong thư hỏi ý ở Mailpit | 200, `state` `open`, `proposal.staffName` Mai |
| Link sai | #13 | không đăng nhập | cùng link, đổi một ký tự của chữ ký | 410 `REPLY_LINK_INVALID` |
| Trả lời đồng ý | #14 | không đăng nhập | cùng link, `answer` `agree` | 200, `state` `answered`; chi tiết `nghi-lan` thì lịch 14:00 `agreed`, `answeredVia` `email` |
| Trả lời lần hai | #14 | không đăng nhập | cùng link | 409 `REPLY_NOT_OPEN` `state` `answered` |
| Khách không có email | #8 | `chinh@tocmay.vn` | `nghi-hung`, lịch 16:00, `swap` sang Mai, `consent` `{by: email}` | 409 `LEAVE_NO_CUSTOMER_EMAIL` |
| Người thay không rảnh | #8 | `chinh@tocmay.vn` | `nghi-lan`, lịch 17:30, `swap`, Hùng | 409 `LEAVE_HANDLING_INVALID` `NOT_FREE` |
| Dời giờ | #8 | `chinh@tocmay.vn` | `nghi-lan`, lịch 17:30, `move`, Hùng, 18:00, `consent` `{by: email}` | 200, `consent` `asked`; dời giờ luôn hỏi ý, kể cả khách "Bất kỳ ai" |
| Ghi nhận khách đồng ý | #9 | `chinh@tocmay.vn` | `nghi-lan`, lịch 17:30 (sau ca "Dời giờ"), `note` "Khách đồng ý lúc 10:15" | 200, `agreed`, `answeredVia` `phone` |
| Hủy và báo khách | #8 | `chinh@tocmay.vn` | `nghi-hung`, lịch 14:30, `cancel` | 200, `consent` `not_needed` |
| Hoàn tác | #10 | `chinh@tocmay.vn` | `nghi-hung`, lịch 14:30 | 204 |
| Duyệt khi chưa đủ | #11 | `chinh@tocmay.vn` | `nghi-lan` khi lịch 13:00 chưa có cách xử lý | 409 `LEAVE_NOT_READY` kèm lịch 13:00 `UNHANDLED` |
| Đổi người lịch 13:00 | #8 | `chinh@tocmay.vn` | `nghi-lan`, lịch 13:00, `swap`, Hùng | 200, `consent` `not_needed` |
| Duyệt | #11 | `chinh@tocmay.vn` | `nghi-lan` sau khi lịch 12:00, 13:00, 14:00, 17:30 đã có cách xử lý | 200, `swapped` 3, `moved` 1; `GET` Xếp ca ngày N+3 thì ô của Lan có `leave` `approved`; thư "Lịch đã đổi" tới Chị Quyên và Chị Lam trong Mailpit |
| Quản lý duyệt đơn của chính mình | #11 | `hung@tocmay.vn` | `nghi-hung`, đơn Hùng tự gửi | 409 `LEAVE_OWN_REQUEST` |
| Từ chối | #12 | `chinh@tocmay.vn` | `nghi-hung`, `reason` "Cuối tuần đông khách" | 200 `rejected`, `affectedCount` 2; Hùng nhận thư kèm lý do |
| Từ chối không lý do | #12 | `chinh@tocmay.vn` | `nghi-hung`, `reason` rỗng | 400 `VALIDATION_FAILED` ở `reason` |
