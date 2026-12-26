---
title: Khách tự đổi, hủy và không đến
description: Đăng nhập khách bằng mã email, lịch của tôi, giờ trống để đổi, đổi giờ và hủy trong hạn chính sách, đọc và sửa chính sách (hạn X, số lần N, số phút M); job đánh dấu không đến; phần mở rộng của trang khách trả lời cho "Chọn lại giờ".
---

Nghiệp vụ ở [Khách tự đổi, hủy và không đến](../features/customer-changes.md). Quy ước chung (cookie, lỗi, `Origin`, guard theo cơ sở và vai trò) ở [Quy ước API](./index.md). Mã và phiên khách dùng lại của [Đặt lịch](./booking.md) (#8, #9, #10); đổi giờ và hủy dùng chung module với [Nghỉ phép](./leave.md) (BR-99.38) và [Lịch lễ tân](./front-desk.md).

## Danh sách

Tám endpoint đầu của khách nằm dưới `/v1/sites/{slug}` và đi qua `SiteGuard` ([T-23](../decisions/t23-customer-site-api.md)); #4 đến #8 cần phiên khách. Hai endpoint cuối của chủ cơ sở có `{slug}` trong đường dẫn (`/v1/tenants/{slug}/...`), đi qua guard theo cơ sở và vai trò, `@Roles('owner')`. Cột `@SiteBooking()` cho biết route có bị chặn khi gói hết hạn (402) và khi dùng thử (403, chỉ với `POST`).

| # | Endpoint | Thành công | Lỗi nghiệp vụ | `@SiteBooking()` | Quy tắc |
|---|---|---|---|---|---|
| 1 | `POST /v1/sites/{slug}/login/otp` | 202 | `OTP_RESEND_TOO_SOON` | Không | BR-101.2, 101.3, 101.8 |
| 2 | `POST /v1/sites/{slug}/login` | 200 | `OTP_INVALID`, `OTP_EXPIRED`, `OTP_ATTEMPTS_EXCEEDED` | Không | BR-101.4, 101.5 |
| 3 | `POST /v1/sites/{slug}/logout` | 204 | | Không | BR-101.6 |
| 4 | `GET /v1/sites/{slug}/me/appointments` | 200 | | Không | BR-101.9 đến 101.12 |
| 5 | `GET /v1/sites/{slug}/me/appointments/{id}` | 200 | | Không | BR-101.9, 101.13, 101.14 |
| 6 | `GET /v1/sites/{slug}/me/appointments/{id}/slots` | 200 | `CHANGE_BAD_STATUS`, `CHANGE_GROUP` | Có | BR-101.23 |
| 7 | `POST /v1/sites/{slug}/me/appointments/{id}/reschedule` | 200 | `CHANGE_STALE`, `CHANGE_BAD_STATUS`, `CHANGE_GROUP`, `CHANGE_TOO_LATE`, `CHANGE_LIMIT_REACHED`, `CHANGE_OUT_OF_WINDOW`, `CHANGE_NOT_FREE`, `CHANGE_RETRY`, `BOOKING_NOT_OPEN` | Có | BR-101.16 đến 101.30, 101.39 đến 101.41 |
| 8 | `POST /v1/sites/{slug}/me/appointments/{id}/cancel` | 200 | `CHANGE_STALE`, `CHANGE_BAD_STATUS`, `CHANGE_TOO_LATE`, `CHANGE_RETRY` | Không | BR-101.31 đến 101.35 |
| 9 | `GET /v1/tenants/{slug}/booking-policies` | 200 | | | BR-101.43 |
| 10 | `PUT /v1/tenants/{slug}/booking-policies` | 200 | | | BR-101.43 đến 101.46 |

Phần mở rộng ở cuối trang: #13 và #14 của [Nghỉ phép](./leave.md#13-xem-đề-nghị-trang-khách) trả thêm `appointmentId`, `canReschedule`; #5 của [Đặt lịch](./booking.md#5-cơ-sở-và-chi-nhánh) trả thêm hai chính sách. Việc nền không có endpoint: job `no-show-sweep` (mục "Job không đến").

## Thứ tự chung

Với #1 đến #8 (route của khách), theo thứ tự của [Đặt lịch](./booking.md#thứ-tự-chung):

1. `POST`: kiểm nguồn gốc ([Quy ước API](./index.md#xác-thực)): 403 `ORIGIN_NOT_ALLOWED`, đứng trước `SiteGuard`.
2. `SiteGuard`: slug sai 404 `NOT_FOUND` (kèm `currentSlug` khi là slug cũ còn trong 90 ngày); cơ sở bị khóa 403 `TENANT_LOCKED`; route `@SiteBooking()` và gói hết hạn 402 `SUBSCRIPTION_EXPIRED`; route `@SiteBooking()` có `POST` và cơ sở đang dùng thử 403 `BOOKING_NOT_OPEN`. Guard đặt `app.tenant_id` cho RLS (T-07).
3. Giới hạn theo IP trong cơ sở: 429 `RATE_LIMITED` kèm `Retry-After`.
4. Tham số hoặc body sai schema: 400 `VALIDATION_FAILED`. Schema không nhận trường lạ: trường thừa báo `INVALID_VALUE` ở chính trường đó.
5. #4 đến #8: phiên khách của cơ sở (cookie `__Host-sapio_customer`, BR-98.35); không có: 401 `UNAUTHENTICATED`. #3 không cần phiên.
6. #5 đến #8: tìm lịch theo `tenant_id` (RLS) **và** `customer_id` của phiên; không có, của khách khác, `held` hay `expired`: 404 `NOT_FOUND` (BR-101.9).
7. #7 và #8, trong một transaction qua `withTenant()`: khóa dòng lịch (`FOR UPDATE`), kiểm `version` (409 `CHANGE_STALE`), trạng thái (409 `CHANGE_BAD_STATUS`), rồi các bước riêng của endpoint (BR-101.21). Vi phạm ràng buộc của DB trả đúng mã nghiệp vụ, không trả 500; `40P01` trả 409 `CHANGE_RETRY`.
8. Ghi xong trong cùng transaction: tăng `version`, ghi sự kiện outbox `appointment.changed` (BR-101.56).

Với #9 và #10: guard theo cơ sở và vai trò ([Quy ước API](./index.md#quyền-theo-cơ-sở-và-vai-trò)): 401 `UNAUTHENTICATED`, 403 `EMAIL_NOT_VERIFIED`, 404 `NOT_FOUND`, 403 `FORBIDDEN` (mọi vai trừ chủ cơ sở), 403 `TENANT_LOCKED`, 402 `SUBSCRIPTION_EXPIRED`; rồi schema (400).

## Giới hạn

| Endpoint | Hạn mức trong mỗi cơ sở, theo IP |
|---|---|
| #1 | 10 mỗi 10 phút |
| #2 | 20 mỗi 10 phút |
| #3, #4, #5 | 60 mỗi phút, đếm chung |
| #6 | 120 mỗi phút |
| #7, #8 | 20 mỗi 10 phút, đếm chung |

Thêm giới hạn theo email của #1 (60 giây giữa hai mã, 5 mã mỗi giờ, đếm chung với mã của luồng đặt lịch, BR-98.13, BR-98.14). #9 và #10 cùng hạn mức với [Chi nhánh và tài nguyên](./branch-settings.md#giới-hạn-theo-phiên): 300 yêu cầu đọc và 60 yêu cầu ghi mỗi phút theo phiên.

## Mã lỗi của nhóm này

| Status | `code` | Trường thêm | Khi nào |
|---|---|---|---|
| 409 | `CHANGE_STALE` | `currentVersion` | `version` gửi lên khác `version` hiện tại của lịch (BR-101.30). `detail`: "Lịch này vừa được thay đổi. Đã tải lại." |
| 409 | `CHANGE_BAD_STATUS` | `appointmentStatus` | Lịch không ở `confirmed` hay `awaiting_deposit` (BR-101.18). `detail`: "Lịch đang ở trạng thái khác, không làm được thao tác này." |
| 409 | `CHANGE_GROUP` | | Đổi giờ lịch đặt nhóm (BR-101.19). `detail`: "Lịch đặt nhóm chỉ đổi giờ qua tiệm." |
| 409 | `CHANGE_TOO_LATE` | `deadline` | Quá hạn X: `Clock.now()` sau `starts_at` trừ X của lịch (BR-101.16). `detail`: "Đã quá hạn tự đổi hoặc hủy. Vui lòng gọi tiệm." |
| 409 | `CHANGE_LIMIT_REACHED` | `max` | Đã đổi giờ đủ N lần (BR-101.17). `detail`: "Bạn đã đổi giờ đủ số lần. Vui lòng gọi tiệm." |
| 409 | `CHANGE_OUT_OF_WINDOW` | | Giờ mới sớm hơn hay xa hơn khoảng đặt được theo BR-06 (BR-101.25). `detail`: "Giờ này ngoài khoảng đặt được." |
| 409 | `CHANGE_NOT_FREE` | | Giờ mới không còn trống, lệch lưới, ngoài giờ mở cửa hay ca, hoặc exclusion constraint báo trùng (BR-101.25). `detail`: "Giờ này không còn trống." |
| 409 | `CHANGE_RETRY` | | Postgres hủy giao dịch để gỡ khóa chéo (`40P01`, BR-101.24). Không ghi gì; gửi lại được. `detail`: "Có thao tác khác đang xử lý cùng lúc. Thử lại sau giây lát." |
| 400 | `OTP_INVALID` | `attemptsLeft` | Mã sai (BR-98.12); mã của luồng khác (mã đặt lịch ở #2, mã đăng nhập ở #9 của Đặt lịch); mã đúng nhưng hồ sơ không còn lúc kiểm mã (BR-101.4); mã của [Đặt lịch](./booking.md#mã-lỗi-của-nhóm-này) |
| 410 | `OTP_EXPIRED`, `OTP_ATTEMPTS_EXCEEDED` | | Như Đặt lịch (BR-98.21); ở #2 còn khi hồ sơ mất giữa lúc kiểm mã và transaction đăng nhập (BR-101.4) |
| 429 | `OTP_RESEND_TOO_SOON` | `Retry-After` | Gửi lại chưa đủ 60 giây (BR-98.13) |
| 403 | `BOOKING_NOT_OPEN` | | Đổi giờ khi cơ sở đang dùng thử (BR-81), mã của Đặt lịch |
| 401 | `UNAUTHENTICATED` | | Không có phiên khách của cơ sở (BR-98.35) |

Mọi lỗi 409 `CHANGE_*` không ghi gì, không đổi `version` và `reschedule_count`.

## Hình dạng dùng chung

Một lịch của tôi (`appointment`, trả ở #5, #7, #8):

```json
{
  "id": "0195…",
  "version": 2,
  "status": "confirmed",
  "mode": "chain",
  "branch": {
    "id": "0193…",
    "name": "Tóc Mây Quận 3",
    "address": "120 Võ Văn Tần, Phường Bàn Cờ, TP.HCM",
    "phone": "+842812345678",
    "timeZone": "Asia/Ho_Chi_Minh"
  },
  "date": "2026-11-10",
  "startsAt": "2026-11-10T07:00:00.000Z",
  "endsAt": "2026-11-10T07:45:00.000Z",
  "items": [
    {
      "position": 1,
      "serviceName": "Cắt tóc",
      "variantName": "Tóc ngắn",
      "staffName": "Lan",
      "staffChoice": "any",
      "guestName": null,
      "priceVnd": 150000,
      "startsAt": "2026-11-10T07:00:00.000Z",
      "endsAt": "2026-11-10T07:45:00.000Z"
    }
  ],
  "totalVnd": 150000,
  "depositVnd": null,
  "depositPaidVnd": 0,
  "rescheduleCount": 0,
  "maxReschedules": 2,
  "reschedulesLeft": 2,
  "changeDeadline": "2026-11-09T07:00:00.000Z",
  "exempt": false,
  "question": null,
  "can": { "reschedule": true, "cancel": true },
  "rescheduleBlock": null,
  "cancelBlock": null,
  "cancelPreview": null
}
```

- `startsAt`, `endsAt` là phần khách thấy (BR-51), UTC; `date` là ngày địa phương của `startsAt`. `staffName` là tên hiển thị (BR-15); `guestName` rỗng với người đặt, có tên với người đi cùng. Thân không có `note`, `cancel_reason`, số điện thoại của lịch, hồ sơ nội bộ của nhân viên, `hold_token_hash`, id tài nguyên (BR-101.13).
- `maxReschedules` và `changeDeadline` theo điều khoản chốt của lịch (BR-101.15): `changeDeadline` là `startsAt` trừ `change_cutoff_minutes`. `reschedulesLeft` là `maxReschedules` trừ `rescheduleCount`, không âm.
- `question` là câu hỏi đổi người của lịch lễ tân đang mở (BR-100.38), hoặc `null`: `{ "state": "waiting" | "requested" | "overdue", "fromStaffName", "toStaffName", "answerBy" }`. `waiting` là `asked` chưa quá `answerBy`; `requested` là `reschedule_requested` chưa quá `answerBy`; `overdue` là đã quá `answerBy`. `exempt` là `true` khi `state` là `waiting` hay `requested` (BR-101.39).
- `can.reschedule` và `can.cancel` do máy chủ tính; `rescheduleBlock` là `null`, `STATUS`, `GROUP`, `TOO_LATE` hoặc `LIMIT_REACHED`; `cancelBlock` là `null`, `STATUS` hoặc `TOO_LATE` (BR-101.14, BR-101.21). Khi `exempt`, `TOO_LATE` và `LIMIT_REACHED` không xuất hiện ở `rescheduleBlock`.
- `depositVnd` là cọc của lịch; `depositPaidVnd` là cọc đã trả (tổng khoản `succeeded`, 0 khi chưa trả, BR-102.35).
- `cancelPreview` chỉ có khi `depositPaidVnd` lớn hơn 0 và lịch còn là `confirmed` hay `awaiting_deposit`: `{ "depositPaidVnd": 100000, "refundPercent": 100, "refundVnd": 100000 }` theo `refund_rules` đã chốt của lịch, tính tại `Clock.now()` (BR-101.33, BR-102.33, BR-102.40); không thì `null`.

Một dòng của danh sách (`summary`, trả ở #4):

```json
{
  "id": "0195…",
  "status": "confirmed",
  "startsAt": "2026-11-10T07:00:00.000Z",
  "endsAt": "2026-11-10T07:45:00.000Z",
  "branch": { "id": "0193…", "name": "Tóc Mây Quận 3" },
  "items": [
    { "serviceName": "Cắt tóc", "variantName": "Tóc ngắn", "staffName": "Lan", "staffChoice": "any", "guestName": null }
  ],
  "totalVnd": 150000,
  "depositVnd": null,
  "depositPaidVnd": 0,
  "needsAnswer": false,
  "rebook": null
}
```

`depositPaidVnd` là cọc đã trả (BR-102.35); web chỉ ghi "đã cọc" khi lớn hơn 0 và ghi chip "Chờ cọc" khi `status = 'awaiting_deposit'`. `needsAnswer` là `true` khi lịch có câu hỏi đổi người ở `waiting`. `rebook` là `{ "variantIds": ["0192…"] }` ở lịch `completed` (BR-101.12), `null` còn lại.

## 1. Gửi mã đăng nhập

Tham chiếu: [Gửi mã đăng nhập](./reference/customer-changes/customerAuthSendCode.mdx)

`POST /v1/sites/{slug}/login/otp`

```json
{ "email": " Quyen@Example.com " }
```

Sau các bước chung, trong một transaction (khóa theo `(tenant_id, email)` như #8 của [Đặt lịch](./booking.md#8-gửi-mã-xác-nhận)):

1. Schema: `email` (`REQUIRED`, `INVALID_EMAIL`), chuẩn hóa chữ thường và cắt khoảng trắng; trường lạ 400.
2. Mã mới nhất của `(tenant_id, email)` chưa đủ 60 giây: 429 `OTP_RESEND_TOO_SOON` kèm `Retry-After`; đã có 5 mã trong 60 phút: 429 `RATE_LIMITED` kèm `Retry-After` (BR-101.3).
3. Ghi `otp_requests` (`code_hash`, không có `appointment_id`) cho **mọi** email hợp lệ.
4. Chỉ khi email có hồ sơ (`customers.email`): xếp thư mã vào hàng đợi mail qua `OtpChannel` (BR-98.16).

Trả về 202 cùng thân cho mọi email: `{ "expiresAt": "…", "resendAfter": "…" }` (BR-101.2, BR-101.8). Không có trường nào cho biết email có hồ sơ hay không.

## 2. Đăng nhập

Tham chiếu: [Đăng nhập](./reference/customer-changes/customerAuthLogin.mdx)

`POST /v1/sites/{slug}/login`

```json
{ "email": "quyen@example.com", "code": "482193" }
```

1. Schema: `email`, `code` (`REQUIRED`, 6 chữ số: `INVALID_VALUE`).
2. Kiểm mã như BR-98.21 trong transaction riêng, commit trước các bước sau để lần sai được đếm. Mã mới nhất của email phải là mã đăng nhập (`appointment_id` rỗng); là mã của luồng đặt lịch thì tính như sai. Email không còn hồ sơ lúc kiểm mã (bị xóa từ lúc gửi mã) cũng tính như sai: hồ sơ được tìm trong chính transaction này, cùng `OtpRepository.check` với #9 của [Đặt lịch](./booking.md#9-xác-nhận-lịch). Không có mã, hết hạn, đã dùng, đã bị thay: 410 `OTP_EXPIRED`; sai: 400 `OTP_INVALID` kèm `attemptsLeft`, hoặc 410 `OTP_ATTEMPTS_EXCEEDED` khi đủ 5 lần.
3. Mã đúng, trong một transaction: tìm lại hồ sơ theo email (hồ sơ có lúc kiểm mã nhưng bị xóa trước transaction này: 410 `OTP_EXPIRED`, mã chưa dùng, không có phiên; không tính lần sai), dùng mã (`consumed_at`), ghi `email_verified_at` khi rỗng, tạo `customer_sessions` (30 ngày), thu hồi phiên đang có trong cookie.
4. Đặt cookie `__Host-sapio_customer` (BR-98.33).

Trả về 200 `{ "profile": { "name": "Nguyễn Thị Quyên", "phone": "+84901000003", "email": "quyen@example.com", "marketingConsent": false, "dataConsentAt": "…" } }`, cùng dạng với `GET /v1/sites/{slug}/me` ([Đặt lịch #10](./booking.md#10-hồ-sơ-để-điền-sẵn)).

## 3. Đăng xuất

Tham chiếu: [Đăng xuất](./reference/customer-changes/customerAuthLogout.mdx)

`POST /v1/sites/{slug}/logout`

Không thân. Có phiên khách của cơ sở trong cookie: đặt `revoked_at = Clock.now()`. Xóa cookie (`Max-Age=0`). Luôn trả 204, kể cả khi không có phiên hay phiên đã thu hồi (BR-101.6).

## 4. Lịch của tôi

Tham chiếu: [Lịch của tôi](./reference/customer-changes/customerAppointmentsList.mdx)

`GET /v1/sites/{slug}/me/appointments?group=&page=`

| Tham số | Ghi chú |
|---|---|
| `group` | `upcoming` (mặc định) hoặc `past` (BR-101.10) |
| `page` | Số nguyên từ 1, mặc định 1; 20 lịch mỗi trang |

Điều kiện: `customer_id` của phiên (BR-101.9). Trả về 200 `{ "group": "upcoming", "page": 1, "pageSize": 20, "total": 3, "branchCount": 1, "items": [ summary… ] }`. `branchCount` là số chi nhánh đang dùng của cơ sở, để web biết có hiện tên chi nhánh (BR-101.11). Nhóm `upcoming`: `confirmed`, `awaiting_deposit`, `checked_in`, `in_service`, theo `startsAt` tăng; `past`: `completed`, `no_show`, `cancelled`, theo `startsAt` giảm.

## 5. Chi tiết lịch của tôi

Tham chiếu: [Chi tiết lịch của tôi](./reference/customer-changes/customerAppointmentsDetail.mdx)

`GET /v1/sites/{slug}/me/appointments/{id}`

Trả về 200 `{ "appointment": { … } }` như "Hình dạng dùng chung". Lịch `held` và `expired` không phải lịch của khách: 404.

## 6. Giờ trống để đổi

Tham chiếu: [Giờ trống để đổi](./reference/customer-changes/customerAppointmentsSlots.mdx)

`GET /v1/sites/{slug}/me/appointments/{id}/slots?date=`

| Tham số | Ghi chú |
|---|---|
| `date` | `YYYY-MM-DD`, ngày theo giờ chi nhánh, bắt buộc |

Sau các bước chung (`@SiteBooking()`):

1. Lịch phải đổi giờ được về trạng thái và kiểu: không phải `confirmed` hay `awaiting_deposit`: **409** `CHANGE_BAD_STATUS`; `mode` là `group` hay `staggered`: **409** `CHANGE_GROUP`. Hạn X và số lần N không kiểm ở đây: danh sách chỉ để chọn, #7 kiểm lại.
2. Ngày ngoài khoảng đặt được theo BR-06: 200 với `slots` rỗng.
3. Dựng đầu vào cho lõi như [Đặt lịch #1](./booking.md#1-tìm-giờ) (BR-97.4 đến 97.6) cho các mục của lịch (`<variantId>` với mục `any`, `<variantId>:<staffId>` với mục `chosen`, theo thứ tự), bỏ đặt chỗ `active` và `hold` của chính lịch này, rồi gọi `findChainSlots` kênh `online`. Bỏ giờ bắt đầu hiện tại của lịch. Khi lịch có câu hỏi đổi người mở còn hạn (`exempt`), mục `item_id` của câu hỏi dùng `<variantId>:<fromStaffId>`, người khách đã chọn ban đầu (BR-101.39), thay cho người hiện tại; người đó không còn kỹ năng, không còn nhận khách hay không rảnh giờ nào: `slots` rỗng.

Trả về 200:

```json
{
  "appointmentId": "0195…",
  "branchId": "0193…",
  "date": "2026-11-11",
  "step": 15,
  "exempt": false,
  "slots": [
    { "start": "09:00", "finish": "09:45", "items": [{ "start": "09:00", "end": "09:45" }] }
  ]
}
```

`slots` có cùng dạng phần tử với `slots` của #1 của Đặt lịch. Không có id tài nguyên và giá. `exempt` như ở lịch (BR-101.39).

## 7. Đổi giờ

Tham chiếu: [Đổi giờ](./reference/customer-changes/customerAppointmentsReschedule.mdx)

`POST /v1/sites/{slug}/me/appointments/{id}/reschedule`

```json
{ "version": 2, "startsAt": "2026-11-11T08:00:00.000Z" }
```

| Trường | Ghi chú |
|---|---|
| `version` | Bắt buộc, `version` đã đọc ở #5 |
| `startsAt` | Giờ bắt đầu mới của mục đầu (phần khách thấy), ISO UTC; phải là một giờ của #6 |

Sau các bước chung (`@SiteBooking()`):

1. Schema: `version` (`REQUIRED`), `startsAt` (`REQUIRED`, `INVALID_VALUE`).
2. Khóa lịch, kiểm `version` (**409** `CHANGE_STALE`) và trạng thái (**409** `CHANGE_BAD_STATUS`).
3. `mode` là `group` hay `staggered`: **409** `CHANGE_GROUP`.
4. Tìm câu hỏi đổi người mở của lịch (`asked` hay `reschedule_requested`, chưa quá `answer_by`): có thì lần đổi **miễn hạn** (bỏ bước 5 và 6, không tăng `reschedule_count`) và mục `item_id` của câu hỏi được xếp lại với `from_staff_resource_id` của câu hỏi, vẫn `chosen` (BR-101.39). Không có câu hỏi mở còn hạn thì giữ người hiện tại của mục (BR-101.41).
5. `Clock.now()` sau `starts_at` trừ `change_cutoff_minutes` của lịch: **409** `CHANGE_TOO_LATE` kèm `deadline`.
6. `reschedule_count >= max_reschedules`: **409** `CHANGE_LIMIT_REACHED` kèm `max`.
7. `startsAt` bằng giờ hiện tại của lịch (giờ bắt đầu của mục đầu) hay không tròn phút: **400** `INVALID_VALUE` ở `startsAt`. Ngoài khoảng đặt được theo BR-06: **409** `CHANGE_OUT_OF_WINDOW`.
8. Kiểm lại bằng `checkChainStart` kênh `online` trên ngày của `startsAt`, đã bỏ đặt chỗ của chính lịch; mục `any` được xếp lại người theo BR-57; lần miễn hạn thì mục của câu hỏi chỉ xếp cho người ban đầu. Không xếp được (kể cả người ban đầu không còn kỹ năng hay không rảnh) hay lệch lưới: **409** `CHANGE_NOT_FREE`.
9. Ghi qua module `AppointmentChanges` (BR-101.24): các mục và đặt chỗ mới, đặt chỗ cũ `released`, `starts_at`, `ends_at`, `reschedule_count + 1` (trừ lần miễn hạn), đóng câu hỏi mở thành `rescheduled` (`answered_via = 'web'`) khi miễn hạn hay `closed` khi không (BR-101.40, BR-101.41). Vi phạm `resource_bookings_no_overlap` là **409** `CHANGE_NOT_FREE`, mọi thay đổi bị bỏ.
10. Tăng `version`, ghi `appointment.changed` mang ngày cũ và ngày mới, ghi sự kiện outbox `customer.time_changed` (thư "Đã đổi giờ" gửi ngay, BR-101.27).

Trả về 200:

```json
{
  "appointment": { /* lịch sau khi đổi */ },
  "previous": { "startsAt": "2026-11-10T07:00:00.000Z" },
  "exempt": false
}
```

`previous` là giờ hẹn trước lần đổi. `exempt` là `true` khi lần đổi không tính vào N.

## 8. Hủy lịch

Tham chiếu: [Hủy lịch](./reference/customer-changes/customerAppointmentsCancel.mdx)

`POST /v1/sites/{slug}/me/appointments/{id}/cancel`

```json
{ "version": 2, "reason": "Bận việc đột xuất" }
```

`reason` là tùy chọn, tối đa 200 ký tự sau khi cắt khoảng trắng (`TOO_LONG`). Sau các bước chung:

1. Khóa lịch, kiểm `version` (**409** `CHANGE_STALE`) và trạng thái (**409** `CHANGE_BAD_STATUS`).
2. Quá hạn X: **409** `CHANGE_TOO_LATE` kèm `deadline`. Số lần N không áp. Lịch nhóm hủy được.
3. Qua module `AppointmentChanges` (BR-99.23): `cancelled`, `cancelled_by = 'customer'`, `cancel_reason`, `cancelled_at = Clock.now()`, đặt chỗ `released`; đóng câu hỏi mở (BR-100.45).
4. Cọc đã trả lớn hơn 0 và mức hoàn lớn hơn 0 (BR-102.33): cùng transaction tạo `refunds` `approved` (`trigger = 'customer_cancel'`), ghi nhật ký `deposit.refunded` (người là "Hệ thống") và outbox `refund.approved` (BR-102.36, BR-102.43); lịch chưa trả cọc không tạo gì (BR-102.35). Khóa lịch trước, đọc `payments` sau (BR-102.24).
5. Tăng `version`, ghi `appointment.changed` và `appointment.cancelled` kèm `by = 'customer'`, `depositPaidVnd`, `refundPercent`, `refundVnd` (BR-101.33); từ đó gửi ngay thư "Bạn đã hủy lịch" (BR-101.34); thư "Hoàn cọc" gửi khi `refund-pay` xong (BR-102.39).

Trả về 200 `{ "appointment": { … } }` với `status = 'cancelled'`, `can` đều `false`.

## 9. Đọc chính sách đặt lịch

Tham chiếu: [Đọc chính sách đặt lịch](./reference/customer-changes/bookingPoliciesGet.mdx)

`GET /v1/tenants/{slug}/booking-policies`

Không có tham số. Trả về 200:

```json
{
  "minLeadMinutes": 120,
  "maxDaysAhead": 30,
  "holdMinutes": 10,
  "changeCutoffMinutes": 1440,
  "maxReschedules": 2,
  "noShowAfterMinutes": 15,
  "depositAfterNoShows": 2,
  "forcedDepositVnd": 100000,
  "refundRules": [
    { "hoursBefore": 24, "percent": 100 },
    { "hoursBefore": 4, "percent": 50 },
    { "hoursBefore": 0, "percent": 0 }
  ],
  "updatedAt": "2026-11-07T01:00:00.000Z"
}
```

`holdMinutes` chỉ để hiện (BR-07). Cơ sở không có dòng `booking_policies` (không xảy ra sau migration) nhận giá trị mặc định.

## 10. Sửa chính sách đặt lịch

Tham chiếu: [Sửa chính sách đặt lịch](./reference/customer-changes/bookingPoliciesUpdate.mdx)

`PUT /v1/tenants/{slug}/booking-policies`

```json
{
  "minLeadMinutes": 180,
  "maxDaysAhead": 30,
  "changeCutoffMinutes": 720,
  "maxReschedules": 3,
  "noShowAfterMinutes": 30,
  "depositAfterNoShows": 2,
  "forcedDepositVnd": 100000,
  "refundRules": [
    { "hoursBefore": 24, "percent": 100 },
    { "hoursBefore": 4, "percent": 50 },
    { "hoursBefore": 0, "percent": 0 }
  ]
}
```

Thay cả tám trường; `holdMinutes` không nhận (`INVALID_VALUE`). Sau các bước chung:

1. Schema (BR-101.44, BR-102.6, BR-102.31): `minLeadMinutes` bội của 60 từ 60 đến 10.080; `maxDaysAhead` từ 1 đến 365; `changeCutoffMinutes` bội của 60 từ 0 đến 10.080; `maxReschedules` từ 0 đến 10; `noShowAfterMinutes` từ 5 đến 240; `depositAfterNoShows` từ 0 đến 10; `forcedDepositVnd` từ 1.000 đến 100.000.000, bội của 1.000; `refundRules` đúng ba bậc, `hoursBefore` bậc đầu và bậc giữa nguyên từ 1 đến 720 và bậc đầu lớn hơn bậc giữa, bậc cuối là 0, `percent` nguyên từ 0 đến 100 và không tăng theo bậc. Thiếu: `REQUIRED`; sai: `INVALID_VALUE`, `OUT_OF_RANGE`. Một bậc ngoài khoảng: `OUT_OF_RANGE` ở `refundRules.{i}.hoursBefore` hay `refundRules.{i}.percent`; không đủ ba bậc, bậc cuối khác 0, bậc giữa không nhỏ hơn bậc đầu hay `percent` tăng: `INVALID_VALUE` ở `refundRules`. Mỗi lần chỉ báo một lỗi.
2. Một transaction: đọc dòng hiện tại, ghi các trường đổi và `updated_at`, ghi `policy.updated` vào nhật ký (BR-63, BR-101.45) kèm `data` là các trường đổi dạng trước → sau. Không trường nào đổi thì không ghi gì, không ghi nhật ký.

Trả về 200 như #9. X và N chỉ áp cho lịch xác nhận sau lần lưu (BR-101.46).

## Job không đến

Hàng đợi BullMQ `no-show-sweep`, một job lặp mỗi phút (BR-101.49), cùng cách dựng với `hold-sweep` ([Tìm giờ và giữ chỗ](../features/booking.md), BR-97.17): `upsertJobScheduler` theo id nên chạy nhiều bản API vẫn một job. Mỗi lần chạy, ở mỗi cơ sở, trong `withTenant()` (BR-101.53):

1. Đọc `no_show_after_minutes` (không có dòng thì 15).
2. Chọn lịch `confirmed` có `starts_at + M phút <= Clock.now()`, khóa `FOR UPDATE SKIP LOCKED`, kiểm lại điều kiện sau khóa (BR-101.54).
3. Đặt `no_show`, đặt chỗ `released`, đóng câu hỏi mở, gọi `recordAppointmentChanged` (BR-101.51).
4. Sau commit, nudge outbox một lần cho mỗi cơ sở có lịch đổi (BR-100.59).

Job trả về số lịch đã đánh dấu. Không gửi thư, không ghi nhật ký (BR-101.52). Biến môi trường `NO_SHOW_SWEEP` bật tắt bộ lập lịch (mặc định bật trừ khi test).

## Sự kiện outbox của nhóm này

| Sự kiện | Ghi khi | Xử lý |
|---|---|---|
| `appointment.changed` | Mọi đường ghi ở #7, #8 và job | Phát socket sau commit (BR-100.59); `dates` có ngày cũ và ngày mới khi đổi giờ |
| `customer.time_changed` | #7 đổi giờ thành công | Thư "Đã đổi giờ" ngay (không có `available_at` trễ); điều kiện gửi và `notified_starts_at` như BR-100.65. Mang `appointmentId`, `version` sau lần đổi và `previousStartsAt`: giờ cũ trong thư là `notified_starts_at`, hoặc `previousStartsAt` khi khách chưa được báo giờ nào |
| `appointment.cancelled` | #8 (`by = 'customer'`); #12 của lễ tân (`by = 'tenant'`) | `by = 'customer'`: thư "Bạn đã hủy lịch"; `by = 'tenant'`: thư "Đã hủy" (BR-100.67). Mang `depositPaidVnd`, `refundPercent`, `refundVnd` (BR-102.40); khoản hoàn tạo cùng transaction, xem [Thanh toán cọc](./payments.md#sự-kiện-outbox-của-nhóm-này) |

## Phần mở rộng của trang khách trả lời (#13, #14)

Với `source = 'desk'`, #13 của [Nghỉ phép](./leave.md#13-xem-đề-nghị-trang-khách) trả thêm hai trường:

```json
{
  "source": "desk",
  "state": "answered",
  "answer": "reschedule",
  "appointmentId": "0195…",
  "canReschedule": true
}
```

(các trường còn lại như ở #13.) `appointmentId` là id của lịch hẹn. `canReschedule` là `true` khi câu hỏi còn mở và chưa quá `answerBy`, lịch `confirmed` hay `awaiting_deposit`, và `mode = 'chain'` (BR-101.42); `false` còn lại. Nguồn `leave` không có hai trường này. `state = 'answered'` có thêm `answer = 'rescheduled'` khi khách đã tự chọn giờ mới (BR-101.40). #14 không đổi cách chạy: `reschedule` vẫn đặt `reschedule_requested` (BR-100.42); thân 200 của nó trả thêm `appointmentId` và `canReschedule` như #13 (cả khi trả lời `agree`, lúc đó `canReschedule` là `false`), để MH-64 hiện nút "Chọn giờ mới".

## Thử trong Scalar

Mọi tài khoản nhân sự mẫu có mật khẩu `123456`. Dữ liệu của `toc-may` như ở [Lịch lễ tân](./front-desk.md#thử-trong-scalar); lịch của khách tính theo ngày chạy seed (gọi là N) như các ca mẫu: chạy seed ngày 07/11/2026 thì N là Thứ Bảy 07/11. Chính sách mặc định: X 24 giờ, N 2, M 15 phút. Thư nằm ở Mailpit (`http://localhost:8025`); mã đăng nhập đọc từ thư tới `quyen@example.com`. Ở dev cookie phiên khách không có tiền tố `__Host-` (`COOKIE_SECURE` tắt), Scalar giữ được cookie giữa các ca. Các ca đổi dữ liệu; `db:seed -- --reset` đưa về như ban đầu. Ca nào cần `version` thì lấy từ #5.

| Lịch mẫu | Giờ | Khách | Dịch vụ | Người, chọn | Trạng thái |
|---|---|---|---|---|---|
| `lich-q1` | N+9 14:00–14:45 | Chị Quyên `quyen@example.com` | Cắt ngắn | Lan, "Bất kỳ ai" | `confirmed`, đã đổi 0 lần |
| `lich-q2` | N+4 10:00–11:45 | Chị Quyên | Nhuộm ngắn | Mai, đích danh | `confirmed`, đã đổi 2 lần |
| `lich-q3` | N+1 09:30–10:15 | Chị Quyên | Cắt ngắn | Hùng, "Bất kỳ ai" | `confirmed`, đặt khi hạn X là 48 giờ (cột chốt 2.880), nên đã quá hạn tự đổi |
| `lich-q4` | N−7 10:00–10:45 | Chị Quyên | Cắt ngắn | Mai, đích danh | `completed` |
| `lich-q6` | N+5 14:00–14:45 | Chị Quyên và người đi cùng Hà | Cắt ngắn mỗi người | Mai và Lan | `confirmed`, `mode` `group` |
| `lich-q7` | N+6 13:00–14:15 | Chị Quyên | Cắt ngắn rồi Gội sấy | Mai, đích danh | `confirmed`, `mode` `chain` |
| `lich-t1` | N+9 16:00–16:45 | Chị Thư `thu@example.com` | Cắt ngắn | Hùng, "Bất kỳ ai" | `confirmed` |

Chị Quyên còn có lịch Nhuộm ngắn N+3 14:00 của [mẫu nghỉ phép](./leave.md#thử-trong-scalar) (Lan đích danh, cọc 100.000 ₫, nằm trong đơn `nghi-lan`), nên danh sách của chị có thêm lịch đó. Các lịch trên nằm ở những giờ mà mẫu nghỉ phép (N+3, N+7) và mẫu lịch lễ tân (N, N−1) không dùng cùng người, ghế hay giường.

| Ca | Endpoint | Đăng nhập là | Đầu vào | Kết quả |
|---|---|---|---|---|
| Gửi mã, email có hồ sơ | #1 | không | `slug = toc-may`, `email` `quyen@example.com` | 202; thư có mã trong Mailpit |
| Gửi mã, email chưa có hồ sơ | #1 | không | `email` `chua-co@example.com` | 202, cùng thân với ca trước; không có thư |
| Gửi lại sớm | #1 | không | gửi lần hai ngay | 429 `OTP_RESEND_TOO_SOON` kèm `Retry-After` |
| Đăng nhập sai mã | #2 | không | `code` `000000` | 400 `OTP_INVALID`, `attemptsLeft` 4 |
| Đăng nhập | #2 | không | mã trong thư | 200 kèm hồ sơ; có cookie phiên |
| Đăng nhập, email chưa có hồ sơ | #2 | không | `chua-co@example.com`, mã bất kỳ | 400 `OTP_INVALID` như email có hồ sơ |
| Lịch của tôi | #4 | khách Quyên | `group` `upcoming` | 200; `lich-q3`, lịch Nhuộm ngắn N+3 của mẫu nghỉ phép, `lich-q2`, `lich-q6`, `lich-q7`, `lich-q1`, rồi `lich-d4` (cọc đã trả, [Thanh toán cọc](./payments.md#thử-trong-scalar)) theo giờ; `total` 7 |
| Lịch đã qua | #4 | khách Quyên | `group` `past` | 200; `lich-q4` có `rebook` |
| Chi tiết | #5 | khách Quyên | `lich-q1` | 200; `can` đều `true`, `reschedulesLeft` 2, `changeDeadline` N+8 14:00 |
| Lịch của người khác | #5 | khách Quyên | id `lich-t1` | 404 `NOT_FOUND` |
| Giờ trống | #6 | khách Quyên | `lich-q1`, `date` N+4 | 200; `slots` có 09:00, không có giờ lịch khác của Lan chiếm |
| Đổi giờ | #7 | khách Quyên | `lich-q1`, `startsAt` N+4 15:00, `version` | 200; `reschedulesLeft` 1; thư "Đã đổi giờ" tới `quyen@example.com` ngay |
| Đổi giờ, `version` cũ | #7 | khách Quyên | như ca trước | 409 `CHANGE_STALE` kèm `currentVersion` |
| Đổi giờ, đủ N | #7 | khách Quyên | `lich-q2` | 409 `CHANGE_LIMIT_REACHED` kèm `max` 2 |
| Đổi giờ, quá hạn | #7 | khách Quyên | `lich-q3` | 409 `CHANGE_TOO_LATE` kèm `deadline` |
| Đổi giờ, lịch nhóm | #7 | khách Quyên | `lich-q6` | 409 `CHANGE_GROUP` |
| Đổi giờ, ngoài khoảng đặt được | #7 | khách Quyên | `lich-q7`, `startsAt` N+40 09:00 | 409 `CHANGE_OUT_OF_WINDOW` |
| Chuỗi | #7 | khách Quyên | `lich-q7`, `startsAt` N+6 14:00 | 200; Cắt ngắn 14:00, Gội sấy nối tiếp, cùng Mai |
| Hủy | #8 | khách Quyên | `lich-q6`, `reason` "Bận việc đột xuất" | 200 `cancelled`; thư "Bạn đã hủy lịch" ngay; `lich-q6` ở nhóm `past` |
| Hủy, quá hạn | #8 | khách Quyên | `lich-q3` | 409 `CHANGE_TOO_LATE` |
| Câu hỏi đổi người rồi "Chọn lại giờ" | #7 (lễ tân), #13, #14, #7 (khách) | `linh.pham@email.vn`, không đăng nhập, khách Quyên | lễ tân đổi `lich-q7` sang Lan kèm `askCustomer` (#7 của [Lịch lễ tân](./front-desk.md#7-dời-giờ-đổi-người)); #13 link trong thư; #14 `reschedule`; rồi #7 của khách | #13 có `canReschedule` `true` và `appointmentId`; #14 200, lịch có `marks` `wants_other_time`; đổi giờ của khách 200 không tính vào N, mục 1 về Mai và không còn đặt chỗ của Lan, câu hỏi `rescheduled` |
| Đăng xuất | #3 | khách Quyên | | 204; #4 trả 401 |
| Đọc chính sách | #9 | `chinh@tocmay.vn` | `slug = toc-may` | 200; `changeCutoffMinutes` 1440, `maxReschedules` 2, `noShowAfterMinutes` 15 |
| Sửa chính sách | #10 | `chinh@tocmay.vn` | `changeCutoffMinutes` 720, `maxReschedules` 3, `noShowAfterMinutes` 30 | 200; dòng `policy.updated` ở nhật ký |
| Chính sách sai | #10 | `chinh@tocmay.vn` | `changeCutoffMinutes` 30 | 400 `VALIDATION_FAILED` ở `changeCutoffMinutes` |
| Quản lý sửa chính sách | #10 | `hung@tocmay.vn` | như ca sửa | 403 `FORBIDDEN` |
| Job không đến | job | | `lich-q3` sau N+1 09:45 | `no_show`; thư không có; `lich-q3` nằm ở nhóm `past` của #4 |
