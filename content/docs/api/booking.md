---
title: Đặt lịch (trang khách)
description: Tìm giờ trống của một chi nhánh trong một ngày, tạo, xem và trả giữ chỗ. Không cần đăng nhập; giữ chỗ gắn với trình duyệt bằng cookie.
---

Nghiệp vụ ở [Tìm giờ và giữ chỗ](../features/booking.md). Quy ước chung (lỗi, `Origin`, thời gian, tiền) ở [Quy ước API](./index.md).

## Danh sách

Mọi endpoint nằm dưới `/v1/sites/{slug}` và đi qua `SiteGuard` ([T-23](../decisions/t23-customer-site-api.md)), không cần phiên.

| # | Endpoint | Thành công | Lỗi nghiệp vụ | Quy tắc |
|---|---|---|---|---|
| 1 | `GET /v1/sites/{slug}/availability` | 200 | | BR-97.2 đến 97.8 |
| 2 | `POST /v1/sites/{slug}/holds` | 201 | `SLOT_UNAVAILABLE`, `SLOT_TAKEN` | BR-97.9 đến 97.15 |
| 3 | `GET /v1/sites/{slug}/holds/current` | 200 | `HOLD_NOT_FOUND` | BR-97.16 |
| 4 | `DELETE /v1/sites/{slug}/holds/current` | 204 | | BR-97.16 |

## Thứ tự chung

1. `POST`, `DELETE`: kiểm nguồn gốc như [Quy ước API](./index.md#xác-thực): 403 `ORIGIN_NOT_ALLOWED`. Bước này đứng trước `SiteGuard`, nên `POST` từ nguồn lạ tới slug không có cũng nhận 403.
2. `SiteGuard`: slug không phải slug hiện tại của cơ sở nào: 404 `NOT_FOUND`. Cơ sở bị khóa: 403 `TENANT_LOCKED`. Với #1 và #2, gói hết hạn: 402 `SUBSCRIPTION_EXPIRED`. Guard đặt `app.tenant_id` cho RLS (T-07).
3. Giới hạn theo IP trong cơ sở (BR-97.18): 429 `RATE_LIMITED` kèm `Retry-After`.
4. Tham số hoặc body sai schema: 400 `VALIDATION_FAILED`. Body không nhận trường lạ.
5. Chi nhánh, biến thể, người được chọn không dùng được (BR-97.2): 404 `NOT_FOUND`.
6. Các bước riêng của từng endpoint. Việc ghi nằm trong một transaction qua `withTenant()`.

## Giới hạn theo IP

| Endpoint | Hạn mức trong mỗi cơ sở |
|---|---|
| #1 | 120 mỗi phút |
| #2 | 20 mỗi 10 phút |
| #3 và #4 | 60 mỗi phút, đếm chung cho cả hai |

## Mã lỗi của nhóm này

| Status | `code` | Trường thêm | Khi nào |
|---|---|---|---|
| 409 | `SLOT_UNAVAILABLE` | `suggestionMode`, `suggestions` | Kiểm lại lúc giữ chỗ thấy giờ không còn đặt được (BR-97.9) |
| 409 | `SLOT_TAKEN` | `suggestionMode`, `suggestions` | Có người giữ cùng tài nguyên, cùng giờ trước khi transaction ghi xong (BR-97.12) |
| 404 | `HOLD_NOT_FOUND` | | Trình duyệt không có giữ chỗ còn hạn (BR-97.16) |

`suggestions` có tối đa 3 phần tử, cùng dạng phần tử của `slots` ở #1 (BR-97.13). `suggestionMode` là `chain`, `group` hoặc `staggered`: chế độ của các gợi ý, để web giữ lại đúng chế độ khi khách chọn một gợi ý.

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
4. Ghi `appointments`, `appointment_items`, `resource_bookings` (BR-97.10), giá theo BR-97.14, `hold_token_hash` là SHA-256 của token mới. Exclusion constraint chặn: hủy transaction, 409 `SLOT_TAKEN`.

Với 409, `suggestions` tính sau khi transaction kết thúc (BR-97.13).

Trả về 201, kèm `Set-Cookie: __Host-sapio_hold=…; Max-Age=600; Path=/; Secure; HttpOnly; SameSite=Lax`:

```json
{
  "holdId": "0193…",
  "expiresAt": "2026-11-06T13:10:00.000Z",
  "branchId": "0193…",
  "date": "2026-11-07",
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
  "totalVnd": 500000
}
```

- `holdId` là id của lịch hẹn. `staff` là hồ sơ công khai của người được xếp (BR-15).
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
