---
title: Đặt lịch (trang khách)
description: Danh mục công khai, tìm giờ trống, giữ chỗ, gửi mã và xác nhận lịch, đọc hồ sơ để điền sẵn. Không cần đăng nhập; giữ chỗ gắn với trình duyệt bằng cookie, phiên khách có sau khi xác nhận.
---

Nghiệp vụ ở [Tìm giờ và giữ chỗ](../features/booking.md) (#1 đến #4) và [Danh mục công khai, xác nhận lịch và hồ sơ khách](../features/booking-confirm.md) (#5 đến #10). Quy ước chung (lỗi, `Origin`, thời gian, tiền) ở [Quy ước API](./index.md).

## Danh sách

Mọi endpoint nằm dưới `/v1/sites/{slug}` và đi qua `SiteGuard` ([T-23](../decisions/t23-customer-site-api.md)), không cần phiên. Cột `@SiteBooking()` cho biết route có bị chặn khi gói hết hạn (402) và khi dùng thử (403, chỉ với `POST`).

| # | Endpoint | Thành công | Lỗi nghiệp vụ | `@SiteBooking()` | Quy tắc |
|---|---|---|---|---|---|
| 1 | `GET /v1/sites/{slug}/availability` | 200 | | Có | BR-97.2 đến 97.8 |
| 2 | `POST /v1/sites/{slug}/holds` | 201 | `SLOT_UNAVAILABLE`, `SLOT_TAKEN`, `BOOKING_NOT_OPEN` | Có | BR-97.9 đến 97.15 |
| 3 | `GET /v1/sites/{slug}/holds/current` | 200 | `HOLD_NOT_FOUND` | Không | BR-97.16 |
| 4 | `DELETE /v1/sites/{slug}/holds/current` | 204 | | Không | BR-97.16 |
| 5 | `GET /v1/sites/{slug}` | 200 | | Không | BR-98.1, 98.2, 98.9 |
| 6 | `GET /v1/sites/{slug}/branches/{branchId}/services` | 200 | | Không | BR-98.3, 98.4 |
| 7 | `GET /v1/sites/{slug}/branches/{branchId}/staff` | 200 | | Có | BR-98.5 đến 98.8 |
| 8 | `POST /v1/sites/{slug}/holds/current/otp` | 202 | `HOLD_NOT_FOUND`, `HOLD_EXPIRED`, `OTP_RESEND_TOO_SOON`, `BOOKING_NOT_OPEN` | Có | BR-98.10 đến 98.16 |
| 9 | `POST /v1/sites/{slug}/holds/current/confirm` | 200 | `HOLD_NOT_FOUND`, `HOLD_EXPIRED`, `OTP_INVALID`, `OTP_EXPIRED`, `OTP_ATTEMPTS_EXCEEDED`, `BOOKING_NOT_OPEN` | Có | BR-98.17 đến 98.35 |
| 10 | `GET /v1/sites/{slug}/me` | 200 | | Không | BR-98.36, 98.37 |

## Thứ tự chung

1. `POST`, `DELETE`: kiểm nguồn gốc như [Quy ước API](./index.md#xác-thực): 403 `ORIGIN_NOT_ALLOWED`. Bước này đứng trước `SiteGuard`, nên `POST` từ nguồn lạ tới slug không có cũng nhận 403.
2. `SiteGuard`:
   1. slug không phải slug hiện tại của cơ sở nào: 404 `NOT_FOUND`, kèm `currentSlug` khi là slug cũ còn trong 90 ngày (BR-98.9);
   2. cơ sở bị khóa: 403 `TENANT_LOCKED`;
   3. route `@SiteBooking()` và gói hết hạn: 402 `SUBSCRIPTION_EXPIRED`;
   4. route `@SiteBooking()` có phương thức `POST` (#2, #8, #9) và cơ sở đang dùng thử: 403 `BOOKING_NOT_OPEN` (BR-97.1).

   Guard đặt `app.tenant_id` cho RLS (T-07).
3. Giới hạn theo IP trong cơ sở (BR-97.18, BR-98.15): 429 `RATE_LIMITED` kèm `Retry-After`.
4. Tham số hoặc body sai schema: 400 `VALIDATION_FAILED`. Body không nhận trường lạ.
5. Phiên khách (#9, #10): đọc cookie `__Host-sapio_customer`; phiên của cơ sở khác, hết hạn hoặc đã thu hồi là không có phiên (BR-98.35). #10 không có phiên: 401 `UNAUTHENTICATED`; #9 coi như khách chưa có phiên.
6. Chi nhánh, biến thể, người được chọn không dùng được (BR-97.2): 404 `NOT_FOUND`.
7. Các bước riêng của từng endpoint. Việc ghi nằm trong một transaction qua `withTenant()`.

## Giới hạn theo IP

| Endpoint | Hạn mức trong mỗi cơ sở |
|---|---|
| #1 | 120 mỗi phút |
| #2 | 20 mỗi 10 phút |
| #3 và #4 | 60 mỗi phút, đếm chung cho cả hai |
| #5, #6, #7 | 120 mỗi phút, đếm chung cho cả ba |
| #8 | 10 mỗi 10 phút |
| #9 | 20 mỗi 10 phút |
| #10 | 60 mỗi phút |

## Mã lỗi của nhóm này

| Status | `code` | Trường thêm | Khi nào |
|---|---|---|---|
| 409 | `SLOT_UNAVAILABLE` | `suggestionMode`, `suggestions` | Kiểm lại lúc giữ chỗ thấy giờ không còn đặt được (BR-97.9) |
| 409 | `SLOT_TAKEN` | `suggestionMode`, `suggestions` | Có người giữ cùng tài nguyên, cùng giờ trước khi transaction ghi xong (BR-97.12) |
| 404 | `HOLD_NOT_FOUND` | | Trình duyệt không có giữ chỗ còn hạn (BR-97.16); ở #8 và #9: không có giữ chỗ nào đang chờ xác nhận (BR-98.10) |
| 409 | `HOLD_EXPIRED` | | #8 và #9: giữ chỗ của trình duyệt đã quá hạn (BR-98.10) |
| 403 | `BOOKING_NOT_OPEN` | | Cơ sở đang dùng thử (BR-81): tạo giữ chỗ, gửi mã, xác nhận (BR-97.1) |
| 400 | `OTP_INVALID` | `attemptsLeft` (4, 3, 2, 1) | Mã sai (BR-98.12) |
| 410 | `OTP_EXPIRED` | | Mã hết hạn, đã dùng, đã bị thay hoặc chưa từng gửi (BR-98.21) |
| 410 | `OTP_ATTEMPTS_EXCEEDED` | | Mã đã bị hủy vì nhập sai đủ `otp_max_attempts` lần (BR-98.12) |
| 429 | `OTP_RESEND_TOO_SOON` | `Retry-After` (giây còn chờ) | Gửi lại mã chưa đủ 60 giây (BR-98.13) |

`suggestions` có tối đa 3 phần tử, cùng dạng phần tử của `slots` ở #1 (BR-97.13). `suggestionMode` là `chain`, `group` hoặc `staggered`: chế độ của các gợi ý, để web giữ lại đúng chế độ khi khách chọn một gợi ý.

`OTP_EXPIRED` và `OTP_ATTEMPTS_EXCEEDED` là 410 như `RESET_LINK_INVALID`: mã một lần không còn dùng được. Quá 5 mã mỗi giờ cho một email (BR-98.14) dùng mã chung 429 `RATE_LIMITED`.

## 1. Tìm giờ

Tham chiếu: [Tìm giờ](./reference/booking/bookingFind.mdx)

`GET /v1/sites/{slug}/availability?branchId=&date=&mode=&item=`

| Tham số | Ghi chú |
|---|---|
| `branchId` | uuid, bắt buộc |
| `date` | `YYYY-MM-DD`, ngày theo giờ chi nhánh, bắt buộc |
| `mode` | `chain` (mặc định) hoặc `group` |
| `item` | Lặp lại 1 đến 4 lần, theo thứ tự khách xếp: `<variantId>` cho "Bất kỳ ai", `<variantId>:<staffId>` khi khách chọn người. Mục đầu là người đặt (BR-19) |

Xử lý, sau các bước chung:

1. Ngày ngoài khoảng đặt được (BR-97.3): trả 200 với `slots` và `staggered` rỗng, không đọc thêm gì.
2. Dựng đầu vào cho lõi (BR-97.4 đến 97.6) rồi gọi `findChainSlots` hoặc `findGroupSlots`. Chế độ `group` có kết quả rỗng thì gọi thêm `findStaggeredGroupSlots` (BR-97.7).

Trả về 200:

```json
{
  "branchId": "0193…",
  "date": "2026-11-07",
  "mode": "group",
  "step": 15,
  "slots": [],
  "staggered": [
    {
      "start": "08:00",
      "finish": "10:30",
      "items": [
        { "start": "08:00", "end": "09:30" },
        { "start": "09:00", "end": "10:30" }
      ]
    }
  ]
}
```

- Mỗi phần tử của `slots` có dạng như phần tử của `staggered`: `start` là giờ bắt đầu sớm nhất, `finish` là giờ xong muộn nhất, `items` theo thứ tự của tham số `item`. Ở `slots`, các mục của chế độ `group` có cùng `start`.
- `slots` sắp theo `start`. `staggered` sắp theo `finish` rồi theo `start`; chỉ khác rỗng khi `mode = group` và `slots` rỗng.
- Không có id tài nguyên và giá (BR-97.8).

## 2. Tạo giữ chỗ

Tham chiếu: [Giữ chỗ](./reference/booking/bookingCreate.mdx)

`POST /v1/sites/{slug}/holds`

```json
{
  "branchId": "0193…",
  "date": "2026-11-07",
  "mode": "chain",
  "start": "09:00",
  "items": [{ "variantId": "0193…", "staffId": null }]
}
```

| Trường | Ghi chú |
|---|---|
| `mode` | `chain`, `group` hoặc `staggered` |
| `start` | `HH:mm` trên lưới của chi nhánh. Bắt buộc với `chain` và `group`; không có với `staggered` |
| `items` | 1 đến 4 phần tử. `staffId` là `null`, hoặc bỏ trống, cho "Bất kỳ ai". Với `staggered` mỗi phần tử có thêm `start` (`HH:mm` trên lưới), và giờ muộn nhất trừ giờ sớm nhất không quá 60 phút |

Xử lý, sau các bước chung, trong một transaction (BR-97.9):

1. Cookie `__Host-sapio_hold` trỏ tới giữ chỗ còn hạn: trả giữ chỗ đó (BR-97.11).
2. Dựng đầu vào cho lõi rồi kiểm lại: `checkChainStart`, `checkGroupStart` hoặc `checkStaggeredStarts`. Kết quả `null`: hủy transaction, 409 `SLOT_UNAVAILABLE`. Ngày ngoài khoảng đặt được (BR-97.3) cũng là 409 `SLOT_UNAVAILABLE`, với `suggestions` rỗng.
3. Chuyển các giữ chỗ đã quá hạn trên những tài nguyên của phương án gán sang `released`, lịch hẹn của chúng sang `expired`.
4. Ghi `appointments`, `appointment_items`, `resource_bookings` (BR-97.10), giá theo BR-97.14 và `deposit_vnd` theo BR-102.2 (cùng lúc, cùng transaction), `hold_token_hash` là SHA-256 của token mới. Exclusion constraint chặn: hủy transaction, 409 `SLOT_TAKEN`.

Với 409, `suggestions` tính sau khi transaction kết thúc (BR-97.13).

Trả về 201, kèm `Set-Cookie: __Host-sapio_hold=…; Max-Age=600; Path=/; Secure; HttpOnly; SameSite=Lax`:

```json
{
  "holdId": "0193…",
  "expiresAt": "2026-11-06T13:10:00.000Z",
  "branchId": "0193…",
  "date": "2026-11-07",
  "mode": "chain",
  "start": "09:00",
  "finish": "10:45",
  "items": [
    {
      "variantId": "0193…",
      "serviceName": "Nhuộm",
      "variantName": "Tóc ngắn",
      "staff": { "id": "0193…", "displayName": "Mai" },
      "staffChoice": "any",
      "start": "09:00",
      "end": "10:45",
      "priceVnd": 500000
    }
  ],
  "totalVnd": 500000,
  "depositVnd": 100000
}
```

- `depositVnd` là tổng cọc các mục đã chốt cùng giá (BR-102.2, BR-102.3), `null` khi bằng 0; không gồm cọc bắt buộc theo BR-10 (BR-102.10).
- `holdId` là id của lịch hẹn. `mode` là chế độ của yêu cầu (`chain`, `group` hoặc `staggered`), để web biết có cần tên người đi cùng ở bước xác nhận (BR-98.19). `staff` là hồ sơ công khai của người được xếp (BR-15).
- Thân lỗi 409:

```json
{
  "status": 409,
  "code": "SLOT_TAKEN",
  "detail": "Giờ này vừa có người đặt.",
  "suggestionMode": "chain",
  "suggestions": [
    { "start": "09:15", "finish": "10:00", "items": [{ "start": "09:15", "end": "10:00" }] }
  ],
  "requestId": "0193…"
}
```

## 3. Xem giữ chỗ hiện tại

Tham chiếu: [Xem giữ chỗ hiện tại](./reference/booking/bookingCurrent.mdx)

`GET /v1/sites/{slug}/holds/current`

Đọc lịch hẹn có `hold_token_hash` bằng SHA-256 của cookie, `status = 'held'` và `hold_expires_at > now`. Trả về 200 cùng thân như #2. Không có: 404 `HOLD_NOT_FOUND`.

## 4. Trả giữ chỗ hiện tại

Tham chiếu: [Trả giữ chỗ hiện tại](./reference/booking/bookingRelease.mdx)

`DELETE /v1/sites/{slug}/holds/current`

Giữ chỗ còn hạn thì chuyển lịch hẹn sang `cancelled` (`cancelled_by = 'customer'`) và các đặt chỗ sang `released`. Luôn trả 204 và xóa cookie (`Max-Age=0`).

## 5. Cơ sở và chi nhánh

Tham chiếu: [Cơ sở và chi nhánh](./reference/booking/bookingSite.mdx)

`GET /v1/sites/{slug}`

Trả về 200:

```json
{
  "tenant": {
    "name": "Salon Tóc Mây",
    "slug": "toc-may",
    "monogram": "M",
    "brandColor": "#B4532A",
    "logoUrl": null
  },
  "bookingStatus": "open",
  "minLeadMinutes": 120,
  "maxDaysAhead": 30,
  "holdMinutes": 10,
  "changeCutoffMinutes": 1440,
  "maxReschedules": 2,
  "branches": [
    {
      "id": "0193…",
      "name": "Tóc Mây Quận 3",
      "address": "120 Võ Văn Tần, Phường Bàn Cờ, TP.HCM",
      "phone": "+842839301234",
      "timezone": "Asia/Ho_Chi_Minh",
      "slotStepMinutes": 15,
      "openingHours": [
        { "weekday": 1, "opens": "08:00", "closes": "12:00" },
        { "weekday": 1, "opens": "13:30", "closes": "20:00" }
      ],
      "specialDays": [{ "date": "2026-11-16", "note": "Nghỉ bảo trì", "windows": [] }]
    }
  ]
}
```

- `bookingStatus` là `open`, `trial` hoặc `closed` (BR-98.2). Với `trial` và `closed`, thân vẫn đủ; web quyết định hiển thị (BR-98.39).
- `changeCutoffMinutes` và `maxReschedules` là hạn X và số lần N hiện hành của cơ sở ([Khách tự đổi, hủy và không đến](./customer-changes.md#9-đọc-chính-sách-đặt-lịch)); MH-11 dùng chúng cho câu chính sách đổi và hủy (BR-101.47). Lịch đã đặt giữ giá trị lúc xác nhận (BR-101.15).
- `branches` là chi nhánh đang dùng, sắp theo `name`. `openingHours` và `specialDays` cùng dạng và cùng quy ước `weekday` (0 là Chủ Nhật) như [Chi nhánh và tài nguyên](./branch-settings.md#3-chi-tiết-chi-nhánh); `specialDays` chỉ gồm ngày từ hôm nay đến hôm nay cộng `maxDaysAhead` ngày (BR-98.1).
- `monogram` là chữ viết tắt hiện khi chưa có `logoUrl`. `brandColor` là `#1a6650` và `logoUrl` là `null` cho tới khi có bảng `tenant_profiles` (MH-50).
- Slug cũ còn trong 90 ngày: 404 `NOT_FOUND` có thêm `"currentSlug": "toc-may-q3"` (BR-98.9).

## 6. Dịch vụ của một chi nhánh

Tham chiếu: [Dịch vụ của một chi nhánh](./reference/booking/bookingServices.mdx)

`GET /v1/sites/{slug}/branches/{branchId}/services`

Chi nhánh phải thuộc cơ sở và đang dùng, không thì 404 `NOT_FOUND` (BR-97.2). Trả về 200:

```json
{
  "branchId": "0193…",
  "groups": [
    {
      "id": "0193…",
      "name": "Nhuộm và uốn",
      "services": [
        {
          "id": "0193…",
          "name": "Nhuộm",
          "description": "Nhuộm màu thời trang, tư vấn màu trước khi làm.",
          "variants": [
            {
              "id": "0193…",
              "name": "Tóc ngắn",
              "durationMinutes": 105,
              "waitMinutes": 45,
              "priceVnd": 500000,
              "priceMaxVnd": 550000,
              "depositVnd": 100000
            }
          ]
        }
      ]
    },
    { "id": null, "name": "Khác", "services": [] }
  ]
}
```

- `groups` theo thứ tự cơ sở đặt; nhóm "Khác" (`id` là `null`) chỉ có khi còn dịch vụ không nhóm, và đứng cuối (BR-98.3).
- `priceVnd` là giá "Bất kỳ ai", `priceMaxVnd` là giá cao nhất khi chọn đích danh (BR-98.4). Web hiện "từ {priceVnd}" khi hai số khác nhau hoặc dịch vụ có nhiều biến thể, và đúng `priceVnd` khi chỉ có một biến thể và hai số bằng nhau.
- `durationMinutes` là phần khách thấy (BR-51), đã gồm `waitMinutes`.
- `depositVnd` là cọc của biến thể: số nhỏ hơn trong `deposit_vnd` của dịch vụ và `priceVnd`, `null` khi dịch vụ không cọc (BR-102.4). Cọc bắt buộc theo BR-10 không có ở đây (BR-102.10).

## 7. Người làm của một biến thể trong một ngày

Tham chiếu: [Người làm của một biến thể trong một ngày](./reference/booking/bookingStaff.mdx)

`GET /v1/sites/{slug}/branches/{branchId}/staff?variantId=&date=`

| Tham số | Ghi chú |
|---|---|
| `variantId` | uuid, bắt buộc. Biến thể phải dùng được ở chi nhánh (BR-97.2), không thì 404 `NOT_FOUND` |
| `date` | `YYYY-MM-DD`, ngày theo giờ chi nhánh, bắt buộc |

Trả về 200:

```json
{
  "branchId": "0193…",
  "variantId": "0193…",
  "date": "2026-11-07",
  "anyone": { "priceVnd": 500000, "earliest": "09:00", "fullyBooked": false },
  "staff": [
    {
      "id": "0193…",
      "displayName": "Mai",
      "title": "Thợ chính",
      "specialty": "Nhuộm màu thời trang",
      "priceVnd": 550000,
      "earliest": null,
      "fullyBooked": true
    },
    {
      "id": "0193…",
      "displayName": "Lan",
      "title": "Thợ",
      "specialty": "",
      "priceVnd": 500000,
      "earliest": "09:00",
      "fullyBooked": false
    }
  ]
}
```

- `anyone` đứng riêng, và web hiện nó trước `staff` (BR-14). `staff` theo thứ tự cột trên lịch (BR-98.5).
- `earliest` là `HH:mm` giờ chi nhánh, hoặc `null` khi `fullyBooked` là `true` (BR-98.7). Người "Hết giờ ngày này" vẫn có trong danh sách.
- Chỉ có hồ sơ công khai (BR-98.6). `id` là id của người, dùng làm `staffId` ở #1 và #2. `title` và `specialty` là chuỗi, rỗng khi không có.

## 8. Gửi mã xác nhận

Tham chiếu: [Gửi mã xác nhận](./reference/booking/bookingOtp.mdx)

`POST /v1/sites/{slug}/holds/current/otp`

```json
{ "email": "thu@example.com" }
```

Xử lý, sau các bước chung:

1. Cookie `__Host-sapio_hold` phải trỏ tới lịch hẹn `held` còn hạn: không có thì 404 `HOLD_NOT_FOUND`, quá hạn thì 409 `HOLD_EXPIRED` (BR-98.10).
2. Chuẩn hóa email (chữ thường, bỏ khoảng trắng hai đầu).
3. Mã gần nhất của (cơ sở, email) gửi chưa đủ 60 giây: 429 `OTP_RESEND_TOO_SOON` (BR-98.13).
4. Email đã đủ 5 mã trong 60 phút qua: 429 `RATE_LIMITED` (BR-98.14).
5. Sinh mã, ghi `otp_requests` (BR-98.11), đưa email mã vào hàng đợi mail qua `OtpChannel` (BR-98.16). Mã cũ của (cơ sở, email) hết hiệu lực (BR-98.12). Không đổi `hold_expires_at`.

Trả về 202, thân cùng dạng cho mọi email:

```json
{ "expiresAt": "2026-11-06T13:10:00.000Z", "resendAfter": "2026-11-06T13:01:00.000Z" }
```

`expiresAt` là hạn của mã, `resendAfter` là lúc được gửi lại.

## 9. Xác nhận lịch

Tham chiếu: [Xác nhận lịch](./reference/booking/bookingConfirm.mdx)

`POST /v1/sites/{slug}/holds/current/confirm`

```json
{
  "name": "Nguyễn Minh Thư",
  "phone": "0912 345 678",
  "email": "thu@example.com",
  "dataConsent": true,
  "marketingConsent": false,
  "guests": [],
  "code": "482193"
}
```

| Trường | Ghi chú |
|---|---|
| `name` | 1 đến 100 ký tự |
| `phone` | Số điện thoại Việt Nam, nhận `0912 345 678` và `+84912345678`; lưu dạng E.164 (BR-61) |
| `email` | Email hợp lệ; hồ sơ được chọn theo email này (BR-98.27) |
| `dataConsent` | Phải là `true` (BR-64) |
| `marketingConsent` | Mặc định `false` |
| `guests` | Tên người đi cùng, theo thứ tự các mục 2 đến `n`: `n − 1` tên khi lịch hẹn `mode` là `group` hoặc `staggered`, rỗng khi `chain` (BR-98.19) |
| `code` | 6 chữ số. Bắt buộc, trừ khi phiên khách có email bằng `email` (BR-98.17) |

Xử lý, sau các bước chung:

1. Giữ chỗ như #8 bước 1; `guests` kiểm theo `mode` của lịch hẹn (400 `VALIDATION_FAILED` ở `guests`).
2. Có phiên khách với email bằng `email` thì bỏ qua mã. Không thì kiểm mã theo BR-98.21: 410 `OTP_EXPIRED`, 400 `OTP_INVALID` kèm `attemptsLeft`, 410 `OTP_ATTEMPTS_EXCEEDED`. Lần sai được ghi dù các bước sau thất bại.
3. Một transaction (BR-98.22): đọc lại giữ chỗ dưới khóa (quá hạn hoặc đã xác nhận ở yêu cầu khác thì 409 `HOLD_EXPIRED` hoặc 404 `HOLD_NOT_FOUND`), chọn hồ sơ khách (BR-98.27 đến 98.29), cập nhật lịch hẹn (kèm chốt `change_cutoff_minutes`, `max_reschedules` và `refund_rules` theo chính sách hiện hành, BR-101.15, BR-102.32), mục và đặt chỗ, ghi mã đã dùng (mã đã được yêu cầu khác dùng trước thì 410 `OTP_EXPIRED`), tạo phiên. Đếm lịch `no_show` của hồ sơ trong 6 tháng, nếu từ K lần thì nâng `deposit_vnd` (BR-102.7, BR-102.9). Lịch có `deposit_vnd` lớn hơn 0 thì `awaiting_deposit` và tạo khoản `payments` `pending` (BR-102.12, BR-102.13), các đặt chỗ vẫn `hold`, `hold_expires_at` giữ nguyên; lịch không cọc thì `confirmed` và ghi sự kiện email xác nhận vào outbox.

Trả về 200, kèm `Set-Cookie: __Host-sapio_customer=…; Max-Age=2592000; Path=/; Secure; HttpOnly; SameSite=Lax` và `Set-Cookie: __Host-sapio_hold=; Max-Age=0; Path=/; Secure; HttpOnly; SameSite=Lax`:

```json
{
  "appointmentId": "0193…",
  "status": "confirmed",
  "branchId": "0193…",
  "date": "2026-11-07",
  "mode": "chain",
  "start": "09:00",
  "finish": "10:45",
  "items": [
    {
      "variantId": "0193…",
      "serviceName": "Nhuộm",
      "variantName": "Tóc ngắn",
      "guestName": null,
      "staff": { "id": "0193…", "displayName": "Mai" },
      "staffChoice": "any",
      "start": "09:00",
      "end": "10:45",
      "priceVnd": 500000
    }
  ],
  "totalVnd": 500000,
  "contact": { "name": "Nguyễn Minh Thư", "phone": "+84912345678", "email": "thu@example.com" },
  "deposit": null
}
```

`items` cùng dạng như thân #2, thêm `guestName` (`null` cho người đặt). `contact` là bản chụp liên hệ của lịch hẹn (BR-98.30). `status` là `confirmed` khi lịch không có cọc, `awaiting_deposit` khi có; thân thêm `deposit`, là `null` khi không có cọc hay một đối tượng khi có ([Thanh toán cọc](./payments.md#hình-dạng-dùng-chung)): `{ "amountVnd": 100000, "reason": "service", "holdExpiresAt": "…" }`. Web chuyển tới MH-15 `/book/pay?appointment={appointmentId}` khi `deposit` khác `null` (BR-102.12).

Thân lỗi `OTP_INVALID`:

```json
{
  "status": 400,
  "code": "OTP_INVALID",
  "detail": "Mã chưa đúng.",
  "attemptsLeft": 4,
  "requestId": "0193…"
}
```

## 10. Hồ sơ để điền sẵn

Tham chiếu: [Hồ sơ để điền sẵn](./reference/booking/bookingMe.mdx)

`GET /v1/sites/{slug}/me`

Cần phiên khách của cơ sở này (BR-98.35); không có thì 401 `UNAUTHENTICATED`. Trả về 200:

```json
{
  "name": "Nguyễn Minh Thư",
  "phone": "+84912345678",
  "email": "thu@example.com",
  "marketingConsent": false,
  "dataConsentAt": "2026-11-06T13:00:00.000Z"
}
```

`phone` là `null` khi hồ sơ chưa có số (BR-98.29), `dataConsentAt` là `null` khi hồ sơ chưa có mốc đồng ý (BR-98.31). Gói hết hạn vẫn đọc được (BR-98.37).
