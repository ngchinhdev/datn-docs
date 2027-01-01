---
title: Hóa đơn
description: Hoàn thành lịch tạo hóa đơn nháp, danh sách và chi tiết hóa đơn, dòng bán lẻ, giảm giá tay, thu tiền idempotent, hủy lần thu, giả lập chuyển khoản, chọn buổi gói cho dòng; phần mở rộng của lịch lễ tân và webhook thanh toán.
---

Nghiệp vụ ở [Hóa đơn và thu tiền](../features/invoices.md); hoàn tiền từ hóa đơn đã thu ở [Hoàn tiền](./refunds.md). Quy ước chung (cookie, lỗi, `Origin`, guard theo cơ sở và vai trò, tiền, thời gian) ở [Quy ước API](./index.md). Hoàn thành lịch (#1) dùng chung các bước của thao tác ghi ở [Lịch lễ tân](./front-desk.md#thứ-tự-chung). Chuyển khoản về qua webhook của [Thanh toán cọc](./payments.md#3-webhook-thanh-toán).

## Danh sách

Mười hai endpoint có `{slug}` trong đường dẫn (`/v1/tenants/{slug}/...`), `@Roles('owner', 'manager', 'receptionist')`. Không có `@RequiresFeature` ở cấp route, trừ #12 khi chọn gói: cả hai gói Sapio dùng được; khoản `wallet` và dòng dùng buổi gói ở #9, và việc chọn buổi gói ở #12, đòi tính năng `packages_wallet` (403 `PLAN_FEATURE_REQUIRED`, [Ví](./wallet.md), [Gói liệu trình](./packages.md)); bỏ chọn buổi gói (`customerPackageId = null`) không đòi.

| # | Endpoint | Thành công | Lỗi nghiệp vụ | Quy tắc |
|---|---|---|---|---|
| 1 | `POST /v1/tenants/{slug}/appointments/{id}/complete` | 200 | `DESK_STALE`, `DESK_BAD_STATUS` | BR-103.1 đến 103.7 |
| 2 | `GET /v1/tenants/{slug}/invoices` | 200 | `BRANCH_ARCHIVED` | BR-103.36 đến 103.39 |
| 3 | `GET /v1/tenants/{slug}/invoices/{id}` | 200 | | BR-103.40 |
| 4 | `GET /v1/tenants/{slug}/appointments/{appointmentId}/invoice` | 200 | | BR-103.40 |
| 5 | `POST /v1/tenants/{slug}/invoices/{id}/lines` | 201 | `INVOICE_STALE`, `INVOICE_LOCKED`, `INVOICE_LINE_LIMIT`, `INVOICE_TOTAL_BELOW_DEPOSIT` | BR-103.10 đến 103.12 |
| 6 | `PUT /v1/tenants/{slug}/invoices/{id}/lines/{lineId}` | 200 | `INVOICE_STALE`, `INVOICE_LOCKED`, `INVOICE_LINE_FIXED`, `INVOICE_DISCOUNT_ABOVE_SUBTOTAL`, `INVOICE_TOTAL_BELOW_DEPOSIT` | BR-103.10 đến 103.12, BR-103.16 |
| 7 | `DELETE /v1/tenants/{slug}/invoices/{id}/lines/{lineId}` | 200 | `INVOICE_STALE`, `INVOICE_LOCKED`, `INVOICE_LINE_FIXED`, `INVOICE_DISCOUNT_ABOVE_SUBTOTAL`, `INVOICE_TOTAL_BELOW_DEPOSIT` | BR-103.12, BR-103.16 |
| 8 | `PUT /v1/tenants/{slug}/invoices/{id}/discount` | 200 | `INVOICE_STALE`, `INVOICE_LOCKED`, `INVOICE_TOTAL_BELOW_DEPOSIT` | BR-103.15, BR-103.16 |
| 9 | `POST /v1/tenants/{slug}/invoices/{id}/collections` | 200 | `INVOICE_STALE`, `INVOICE_LOCKED`, `COLLECTION_TOTAL_MISMATCH`, `IDEMPOTENCY_KEY_REUSED`, `WALLET_INSUFFICIENT`, `WALLET_NEEDS_CUSTOMER`, `PACKAGE_NOT_USABLE` | BR-103.18 đến 103.24, BR-105.9, BR-105.10, BR-106.18 đến 106.20 |
| 10 | `POST /v1/tenants/{slug}/invoices/{id}/collections/{collectionId}/cancel` | 200 | `INVOICE_STALE`, `COLLECTION_NOT_PENDING` | BR-103.26 |
| 11 | `POST /v1/tenants/{slug}/invoices/{id}/collections/{collectionId}/simulate` | 202 | `PAYMENT_ALREADY_PAID` | BR-103.25 |
| 12 | `PUT /v1/tenants/{slug}/invoices/{id}/lines/{lineId}/package` | 200 | `INVOICE_STALE`, `INVOICE_LOCKED`, `INVOICE_DISCOUNT_ABOVE_SUBTOTAL`, `PACKAGE_NEEDS_CUSTOMER`, `PACKAGE_NOT_USABLE` | BR-106.15, BR-106.16 |

#2, #3 và #4 chỉ đọc: không ghi gì, không đổi `version`; chúng tính vào hạn mức đọc. #11 chỉ đăng ký route khi `PAYMENT_SIMULATOR=true`.

## Thứ tự chung

Với #1 đến #12:

1. Guard theo cơ sở và vai trò ([Quy ước API](./index.md#quyền-theo-cơ-sở-và-vai-trò)): 401 `UNAUTHENTICATED`, 403 `EMAIL_NOT_VERIFIED`, 404 `NOT_FOUND`, 403 `FORBIDDEN` (kỹ thuật viên), 403 `TENANT_LOCKED`, 402 `SUBSCRIPTION_EXPIRED` (BR-103.32, BR-103.33).
2. Tham số hoặc thân sai schema: 400 `VALIDATION_FAILED`. Schema không nhận trường lạ: trường thừa báo `INVALID_VALUE` ở chính trường đó.
3. Hóa đơn, dòng, lần thu, lịch: tìm theo `tenant_id` (RLS, T-07) và chi nhánh trong phạm vi của người gọi; không có hay ngoài phạm vi: 404 `NOT_FOUND` như id không có (BR-68.5). Chi nhánh của #2: không chỉ định thì dùng chi nhánh đang dùng đầu tiên trong phạm vi (BR-100.3); ngoài phạm vi 404, đã ngừng dùng 409 `BRANCH_ARCHIVED`.
4. Thao tác ghi (#1, #5 đến #10, #12), trong một transaction qua `withTenant()`: khóa dòng lịch (`FOR UPDATE`), khóa dòng hóa đơn, khóa lần thu và khoản thanh toán khi cần, rồi dòng `customer_packages` ở #9 và #12 (BR-103.29, BR-106.30). Với #5 đến #10 và #12, rồi theo thứ tự: gửi lại cùng `idempotencyKey` (chỉ #9), kiểm `version` (409 `INVOICE_STALE`), kiểm khóa sửa (409 `INVOICE_LOCKED`), kiểm giá trị, rồi ghi. `40P01` trả 409 `DESK_RETRY` ([Lịch lễ tân](./front-desk.md#mã-lỗi-của-nhóm-này)).
5. Ghi xong trong cùng transaction: tăng `invoices.version` (trừ khi nói khác), ghi nhật ký và sự kiện outbox của endpoint.

## Giới hạn theo phiên

Cùng hạn mức với [Chi nhánh và tài nguyên](./branch-settings.md#giới-hạn-theo-phiên): 300 yêu cầu đọc và 60 yêu cầu ghi mỗi phút theo phiên, `RATE_LIMITED` kèm `Retry-After`. MH-29 hỏi #3 mỗi 3 giây khi chờ tiền về (20 lần mỗi phút).

## Mã lỗi của nhóm này

| Status | `code` | Trường thêm | Khi nào |
|---|---|---|---|
| 409 | `INVOICE_STALE` | `currentVersion` | `version` gửi lên khác `version` hiện tại của hóa đơn (BR-103.8). `detail`: "Hóa đơn vừa được thay đổi. Đã tải lại." |
| 409 | `INVOICE_LOCKED` | `reason` (`awaiting_transfer` hay `paid`) | Hóa đơn đang chờ tiền về hay đã thu, không sửa được (BR-103.9). `detail`: "Hóa đơn đang khóa, không sửa được." |
| 409 | `INVOICE_LINE_FIXED` | | Sửa hay xóa dòng dịch vụ (BR-103.5). `detail`: "Dòng dịch vụ không sửa được." |
| 409 | `INVOICE_LINE_LIMIT` | `max` (30) | Thêm dòng bán lẻ thứ 31 (BR-103.10). `detail`: "Hóa đơn đã đủ số dòng bán lẻ." |
| 409 | `INVOICE_DISCOUNT_ABOVE_SUBTOTAL` | `discountVnd` | Sửa hay xóa dòng bán lẻ làm tạm tính thấp hơn giảm giá là số tiền đang đặt (BR-103.16); kiểm trước `INVOICE_TOTAL_BELOW_DEPOSIT`. `detail`: "Mức giảm giá lớn hơn tạm tính. Sửa hoặc gỡ giảm giá trước." |
| 409 | `INVOICE_TOTAL_BELOW_DEPOSIT` | `minTotalVnd` | Tổng sau giảm sẽ thấp hơn cọc đã trả, ở hóa đơn của khách lẻ hay của cơ sở không có `packages_wallet` (BR-103.16, BR-105.13). `detail`: "Tổng sau giảm không được thấp hơn tiền cọc đã trả." |
| 409 | `COLLECTION_TOTAL_MISMATCH` | `dueVnd` | Tổng các khoản khác số còn phải thu (BR-103.19). `detail`: "Tổng các khoản chưa đúng số còn phải thu." |
| 409 | `COLLECTION_NOT_PENDING` | `collectionStatus` | Hủy lần thu không còn `pending` (BR-103.26). `detail`: "Lần thu này không còn chờ tiền." |
| 409 | `IDEMPOTENCY_KEY_REUSED` | | Cùng `idempotencyKey` với các khoản khác, hay đã dùng cho một hóa đơn khác; không trả dữ liệu của hóa đơn kia (BR-103.20). `detail`: "Khóa này đã dùng cho một lần thu khác." |

Dùng lại: `DESK_STALE`, `DESK_BAD_STATUS`, `DESK_RETRY` ([Lịch lễ tân](./front-desk.md#mã-lỗi-của-nhóm-này)); `WALLET_INSUFFICIENT`, `WALLET_NEEDS_CUSTOMER` ([Ví](./wallet.md#mã-lỗi-của-nhóm-này)); `PACKAGE_NEEDS_CUSTOMER`, `PACKAGE_NOT_USABLE` ([Gói liệu trình](./packages.md#mã-lỗi-của-nhóm-này)); `PAYMENT_ALREADY_PAID`, `PAYMENT_AMOUNT_MISMATCH`, `PAYMENT_NOT_FOUND`, `WEBHOOK_SIGNATURE_INVALID` ([Thanh toán cọc](./payments.md#mã-lỗi-của-nhóm-này)); `BRANCH_ARCHIVED`.

## Hình dạng dùng chung

Một hóa đơn (`invoice`, trả ở #1, #3 đến #10):

```json
{
  "id": "0195…",
  "number": "HĐ-0187",
  "version": 4,
  "status": "paid",
  "state": "paid",
  "branch": { "id": "0193…", "name": "Tóc Mây Quận 3", "timeZone": "Asia/Ho_Chi_Minh" },
  "appointment": {
    "id": "0194…",
    "status": "completed",
    "startsAt": "2026-11-07T02:00:00.000Z",
    "endsAt": "2026-11-07T03:45:00.000Z"
  },
  "customer": { "id": "0197…", "name": "Bùi Khánh Vy", "phone": "+84935678901" },
  "createdAt": "2026-11-07T03:45:00.000Z",
  "paidAt": "2026-11-07T03:48:00.000Z",
  "lines": [
    {
      "id": "0196…",
      "kind": "service",
      "description": "Nhuộm tóc · Tóc ngắn",
      "variantId": "0190…",
      "package": null,
      "guestName": null,
      "quantity": 1,
      "unitPriceVnd": 500000,
      "amountVnd": 500000,
      "netVnd": 500000,
      "staff": { "id": "0198…", "name": "Mai" }
    },
    {
      "id": "0199…",
      "kind": "retail",
      "description": "Dầu xả giữ màu 250 ml",
      "variantId": null,
      "package": null,
      "guestName": null,
      "quantity": 1,
      "unitPriceVnd": 120000,
      "amountVnd": 120000,
      "netVnd": 120000,
      "staff": { "id": "0198…", "name": "Mai" }
    }
  ],
  "discount": null,
  "totals": {
    "subtotalVnd": 620000,
    "packageVnd": 0,
    "discountVnd": 0,
    "totalVnd": 620000,
    "depositPaidVnd": 100000,
    "depositAppliedVnd": 100000,
    "depositExcessVnd": 0,
    "dueVnd": 520000
  },
  "collections": [
    {
      "id": "019a…",
      "status": "succeeded",
      "amountVnd": 520000,
      "createdAt": "2026-11-07T03:48:00.000Z",
      "createdBy": { "id": "0192…", "name": "Thu" },
      "completedAt": "2026-11-07T03:48:00.000Z",
      "cancelledAt": null,
      "payments": [
        {
          "id": "019b…",
          "method": "cash",
          "status": "succeeded",
          "amountVnd": 320000,
          "tenderedVnd": 500000,
          "changeVnd": 180000,
          "providerRef": null,
          "paidAt": "2026-11-07T03:48:00.000Z",
          "transfer": null
        },
        {
          "id": "019c…",
          "method": "card",
          "status": "succeeded",
          "amountVnd": 200000,
          "tenderedVnd": null,
          "changeVnd": null,
          "providerRef": null,
          "paidAt": "2026-11-07T03:48:00.000Z",
          "transfer": null
        }
      ]
    }
  ],
  "history": [
    { "at": "2026-11-07T03:45:00.000Z", "kind": "created", "actor": { "id": "0192…", "name": "Thu" } },
    { "at": "2026-11-07T03:48:00.000Z", "kind": "collected", "actor": { "id": "0192…", "name": "Thu" }, "data": { "amountVnd": 520000 } }
  ],
  "can": { "edit": false, "discount": false, "collect": false, "cancelCollection": false },
  "refund": { "refundedVnd": 0, "refundableVnd": 520000, "pendingCount": 0 },
  "simulator": false
}
```

- `status` là `draft` hay `paid` (cột). `state` là `draft`, `awaiting_transfer`, `paid`, `partially_refunded` hay `refunded`, suy ra khi đọc: `awaiting_transfer` khi có lần thu `pending` (BR-103.37); `partially_refunded` và `refunded` khi hóa đơn `paid` đã có khoản hoàn tiền `approved` hay `done`, so với tổng khoản không kể cọc (BR-107.20). `refund` là `refundedVnd`, `refundableVnd` và `pendingCount` (số yêu cầu hoàn `requested`); khoản hoàn và hộp yêu cầu đọc ở [Hoàn tiền #4](./refunds.md#4-khoản-hoàn-của-một-hóa-đơn). `number` là `HĐ-0001`, `HĐ-10000` (BR-103.4).
- `customer` là `null` với khách lẻ; `phone` là E.164 (BR-100.12). `appointment.status` luôn `completed` ở bước này.
- `lines`: `kind` là `service` hay `retail`; `guestName` rỗng là người đặt (BR-103.5); `staff` là người làm hay người bán, `null` khi không ai (BR-103.11); `netVnd` là thành tiền sau phần giảm giá được phân bổ (BR-103.17), bằng 0 ở dòng dùng buổi gói; `variantId` là biến thể của mục lịch (`null` ở dòng bán lẻ); `package` là `null` hay `{ "id": "019e…", "name": "Gói 10 lần gội sấy", "sessionNo": 1, "sessionsTotal": 10, "returned": false }` là gói của khách mà dòng dùng (BR-106.15), `sessionNo` là số thứ tự buổi và chỉ có sau khi thu xong, trước đó `null`, `sessionsTotal` là số buổi của gói, để màn hình viết "buổi 1/10" (BR-106.23), `returned` là `true` khi buổi đã được trả lại (BR-107.18). Sắp theo thứ tự hiển thị (dòng dịch vụ theo `position` của mục, rồi dòng bán lẻ theo thứ tự thêm).
- `discount` là `null` hay `{ "kind": "percent" | "amount", "value": 10, "amountVnd": 62000, "reason": "Khách quen", "by": { "id": "…", "name": "Hùng" }, "at": "…" }`; `value` là phần trăm hay số tiền.
- `totals`: BR-103.13; `packageVnd` là tổng thành tiền các dòng dùng buổi gói (BR-106.16); `totalVnd` là tổng sau buổi gói và giảm giá (`subtotalVnd − packageVnd − giảm giá`); `depositPaidVnd` là cọc đã trả (BR-103.14); `depositAppliedVnd` là cọc trừ vào hóa đơn (bằng `depositPaidVnd`, hay phần không vượt `totalVnd` khi cọc thừa vào ví); `depositExcessVnd` là cọc thừa vào ví khi thu xong, 0 khi không có (BR-105.13); `dueVnd = totalVnd − depositAppliedVnd`.
- `collections` gồm mọi lần thu của hóa đơn, mới nhất trước. `payments[].status` là `pending`, `succeeded` hay `cancelled`. `tenderedVnd` và `changeVnd` chỉ có ở khoản tiền mặt (BR-103.21). `providerRef` là mã chuyển khoản 5 ký tự của khoản chuyển khoản, `null` ở phương thức khác. Mỗi khoản có `wallet`: `null`, trừ khoản `wallet` có `{ "realVnd": 150000, "bonusVnd": 50000 }` (BR-105.11). `transfer` có giá trị chỉ khi khoản chuyển khoản `pending` thuộc lần thu `pending`:

  ```json
  {
    "provider": "mock",
    "providerRef": "7K2Q9",
    "transferContent": "SP 7K2Q9",
    "payeeName": "SAPIO PAY · TOC MAY",
    "qrPayload": "00020101021238…6304ABCD"
  }
  ```

  Không có trường hết hạn (BR-103.25). `qrPayload` là chuỗi VietQR (EMVCo) để web dựng QR (BR-102.14).
- `history` là dữ liệu có cấu trúc, sắp theo giờ tăng dần, không có câu đã ghép: `created` (hóa đơn nháp được tạo, người hoàn thành), `discount` (giảm giá hiện tại, `data` như `discount`), `collection_started` (lần thu `pending` bắt đầu, `data.amountVnd`), `collection_cancelled`, `collected` (thu xong, `data.amountVnd`), `refund_requested`, `refund_approved`, `refund_rejected` (`data`: `kind`, `amountVnd`, `reason` hay `note`, và ở trả lại buổi `packageName`, `sessionNo`, `sessionsTotal`) và `refund_done` (khoản chuyển khoản hoàn xong, `data.amountVnd`; BR-107.20). Giao diện ghép câu.
- `can` do máy chủ tính theo trạng thái, vai trò và khóa: `edit` (thêm, sửa, xóa dòng) khi `draft` và không chờ tiền về; `discount` khi `edit` và vai trò quản lý hay chủ cơ sở; `collect` khi `edit`; `cancelCollection` khi có lần thu `pending`. Đây là gợi ý cho nút; mỗi thao tác vẫn kiểm lại.
- `simulator` là `true` khi `PAYMENT_SIMULATOR=true` và hóa đơn có lần thu `pending`.

Một dòng của danh sách (`item`, phần tử của `items` ở #2):

```json
{
  "id": "0195…",
  "number": "HĐ-0187",
  "at": "2026-11-07T03:48:00.000Z",
  "state": "paid",
  "customer": { "id": "0197…", "name": "Bùi Khánh Vy" },
  "lineNames": ["Nhuộm tóc", "Dầu xả giữ màu 250 ml"],
  "moreLines": 0,
  "amountVnd": 520000,
  "methods": ["cash", "card"]
}
```

`at` là `paid_at` khi `paid`, không thì `created_at` (BR-103.36). `customer` là `null` với khách lẻ. `lineNames` là tên tối đa ba dòng đầu (dòng dịch vụ lấy tên dịch vụ, không kèm biến thể), `moreLines` là số dòng còn lại. `amountVnd` theo BR-103.39. `methods` là phương thức của lần thu không `cancelled`, theo thứ tự `cash`, `card`, `transfer`, `wallet`.

## 1. Hoàn thành lịch

Tham chiếu: [Hoàn thành lịch và tạo hóa đơn nháp](./reference/invoices/invoiceCompleteComplete.mdx)

`POST /v1/tenants/{slug}/appointments/{id}/complete`

Thân `{ "version": 3 }`, `version` của lịch. Các bước chung 1 đến 3 như [Lịch lễ tân](./front-desk.md#thứ-tự-chung). Trong một transaction (BR-103.2):

1. Khóa dòng lịch (`FOR UPDATE`). Lịch đã `completed` và có hóa đơn: **200** trả lịch và hóa đơn đó, không ghi gì, không kiểm `version` (BR-103.3).
2. `version` khác `appointments.version`: 409 `DESK_STALE` kèm `currentVersion`. Lịch không `checked_in` hay `in_service`: 409 `DESK_BAD_STATUS` kèm `appointmentStatus`.
3. Cấp số hóa đơn bằng bộ đếm của chi nhánh (BR-103.4), tạo hóa đơn `draft` và các dòng dịch vụ (BR-103.5), tính tổng và cọc đã trả (BR-103.13, BR-103.14).
4. Đặt lịch `completed`, `completed_at = Clock.now()`, tăng `version`, ghi `appointment.changed` (BR-100.59).

Trả về 200:

```json
{
  "appointment": { "id": "0194…", "version": 4, "status": "completed" },
  "invoice": { "id": "0195…", "number": "HĐ-0187", "state": "draft" }
}
```

`appointment` là [hình dạng lịch hẹn](./front-desk.md#hình-dạng-dùng-chung) đầy đủ; `invoice` là hình dạng ở trên, rút gọn ở ví dụ.

## 2. Danh sách hóa đơn

Tham chiếu: [Danh sách hóa đơn](./reference/invoices/invoiceReadList.mdx)

`GET /v1/tenants/{slug}/invoices?branch=&from=&to=&status=&method=&q=&cursor=`

| Tham số | Kiểu | Bắt buộc | Ghi chú |
|---|---|---|---|
| `branch` | uuid | Không | Chi nhánh; mặc định như BR-100.3 |
| `from`, `to` | `YYYY-MM-DD` | Không | Ngày địa phương của chi nhánh, mặc định mỗi tham số là hôm nay; không gửi cả hai mà `status` là `draft` hay `awaiting_transfer` thì không giới hạn ngày; `from` sau `to` hay quá 92 ngày: 400 `OUT_OF_RANGE` ở `to` |
| `status` | chuỗi | Không | `draft`, `awaiting_transfer`, `paid`, `partially_refunded` hay `refunded`; `paid` không gồm hóa đơn đã hoàn một phần hay đã hoàn (BR-107.20); giá trị khác: 400 `INVALID_VALUE` |
| `method` | chuỗi | Không | `cash`, `card`, `transfer` hay `wallet`: hóa đơn có khoản của phương thức đó trong lần thu không bị hủy (BR-103.36, BR-105.11); giá trị khác: 400 `INVALID_VALUE` |
| `q` | chuỗi | Không | Tối đa 100 ký tự; số hóa đơn, tên khách hay số điện thoại (BR-103.36) |
| `cursor` | chuỗi | Không | `nextCursor` của trang trước; chuỗi đục, không đoán, không tự dựng; sai dạng: 400 `VALIDATION_FAILED` ở `cursor` |

Sắp theo `at` rồi `id` giảm dần; 50 hóa đơn một trang. Trả về 200:

```json
{
  "branch": { "id": "0193…", "name": "Tóc Mây Quận 3", "timeZone": "Asia/Ho_Chi_Minh" },
  "range": { "from": "2026-11-07", "to": "2026-11-07" },
  "summary": { "invoices": 4, "collectedVnd": 600000, "awaitingTransferVnd": 150000 },
  "items": [],
  "nextCursor": null
}
```

`summary` tính trên mọi hóa đơn khớp bộ lọc, không chỉ trang này (BR-103.38). `range` là khoảng đã dùng, kể cả khi lấy mặc định, và là `null` khi không giới hạn ngày (BR-103.36).

## 3. Chi tiết hóa đơn

Tham chiếu: [Chi tiết hóa đơn](./reference/invoices/invoiceReadDetail.mdx)

`GET /v1/tenants/{slug}/invoices/{id}`

Trả 200 `{ "invoice": { … } }` theo hình dạng ở trên. MH-29 hỏi endpoint này mỗi 3 giây khi `state = 'awaiting_transfer'` (BR-103.25).

## 4. Hóa đơn của một lịch

Tham chiếu: [Hóa đơn của một lịch](./reference/invoices/invoiceReadOfAppointment.mdx)

`GET /v1/tenants/{slug}/appointments/{appointmentId}/invoice`

Cùng thân với #3. Lịch chưa có hóa đơn (chưa hoàn thành), ngoài phạm vi hay của cơ sở khác: 404 `NOT_FOUND`. MH-29 mở theo id của lịch.

## 5. Thêm dòng bán lẻ

Tham chiếu: [Thêm dòng bán lẻ](./reference/invoices/invoiceLinesAdd.mdx)

`POST /v1/tenants/{slug}/invoices/{id}/lines`

```json
{
  "version": 1,
  "description": "Dầu xả giữ màu 250 ml",
  "quantity": 1,
  "unitPriceVnd": 120000,
  "staffResourceId": "0198…"
}
```

`description` 1 đến 100 ký tự sau khi cắt khoảng trắng, `quantity` nguyên 1 đến 99, `unitPriceVnd` nguyên 1.000 đến 100.000.000 (BR-103.10). `staffResourceId` là tùy chọn: không gửi thì mặc định người làm của mục đầu, `null` là không ai, một id thì phải là nhân viên của chi nhánh (BR-103.11). Thêm xong tính lại tổng (BR-103.13) và kiểm BR-103.16. Trả về **201** `{ "invoice": { … } }`.

## 6. Sửa dòng bán lẻ

Tham chiếu: [Sửa dòng bán lẻ](./reference/invoices/invoiceLinesUpdate.mdx)

`PUT /v1/tenants/{slug}/invoices/{id}/lines/{lineId}`

Cùng thân như #5 (thay toàn bộ, `staffResourceId` bắt buộc ở đây: id hay `null`). Thứ tự kiểm: dòng không có (404), `version`, khóa sửa, dòng dịch vụ (409 `INVOICE_LINE_FIXED`), người bán. Sửa làm tạm tính thấp hơn giảm giá là số tiền đang đặt: 409 `INVOICE_DISCOUNT_ABOVE_SUBTOTAL` kèm `discountVnd`, kiểm trước `INVOICE_TOTAL_BELOW_DEPOSIT`, không ghi gì. Trả về 200 `{ "invoice": { … } }`.

## 7. Xóa dòng bán lẻ

Tham chiếu: [Xóa dòng bán lẻ](./reference/invoices/invoiceLinesRemove.mdx)

`DELETE /v1/tenants/{slug}/invoices/{id}/lines/{lineId}?version=1`

`version` ở tham số truy vấn (nguyên, bắt buộc). Thứ tự kiểm như #6. Dòng dịch vụ: 409 `INVOICE_LINE_FIXED`. Xóa làm tạm tính thấp hơn giảm giá là số tiền đang đặt: 409 `INVOICE_DISCOUNT_ABOVE_SUBTOTAL` kèm `discountVnd`. Xóa làm tổng sau giảm thấp hơn cọc đã trả (giảm giá là số tiền): 409 `INVOICE_TOTAL_BELOW_DEPOSIT`, kiểm sau mã trên. Cả hai: dòng còn nguyên, không ghi gì. Trả về 200 `{ "invoice": { … } }`.

## 8. Đặt giảm giá

Tham chiếu: [Đặt giảm giá](./reference/invoices/invoiceDiscountSet.mdx)

`PUT /v1/tenants/{slug}/invoices/{id}/discount`

```json
{ "version": 2, "discount": { "kind": "percent", "value": 10, "reason": "Khách quen" } }
```

`discount` là `null` để gỡ. `kind` là `percent` (`value` nguyên 1 đến 100) hay `amount` (`value` nguyên 1 đến tạm tính trừ buổi gói); `reason` 1 đến 200 ký tự sau khi cắt khoảng trắng (BR-103.15). `@Roles('owner', 'manager')` cho riêng endpoint này: lễ tân 403 `FORBIDDEN`. Đặt y nguyên giá trị hiện tại: 200, không ghi gì, không đổi `version`. Còn lại: tính lại tổng, kiểm BR-103.16, ghi `invoice.discount_applied` (`before`, `after`) cùng transaction. Trả về 200 `{ "invoice": { … } }`.

## 9. Thu tiền

Tham chiếu: [Thu tiền](./reference/invoices/invoiceCollectCollect.mdx)

`POST /v1/tenants/{slug}/invoices/{id}/collections`

```json
{
  "version": 2,
  "idempotencyKey": "0195c8a2-3e1b-7d4a-9f20-6a1c5b0d9e77",
  "payments": [
    { "method": "cash", "amountVnd": 320000, "tenderedVnd": 500000 },
    { "method": "card", "amountVnd": 200000 }
  ]
}
```

`idempotencyKey` 8 đến 100 ký tự `A-Z a-z 0-9 _ -`. `payments`: mỗi phương thức tối đa một khoản; rỗng khi còn phải thu bằng 0 (BR-103.18). `tenderedVnd` chỉ ở `cash` (BR-103.21). `method` còn nhận `wallet`, ví dụ `{ "method": "wallet", "amountVnd": 200000 }` kết hợp với khoản tiền mặt 320.000 (BR-105.9); khoản `wallet` không có `tenderedVnd`. Sau các bước chung:

1. Gửi lại cùng `idempotencyKey`: cùng hóa đơn và cùng khoản thì 200 trả thân của lần đầu (ở trạng thái hiện tại của lần thu); khác khoản, hay khóa đã dùng cho hóa đơn khác, thì 409 `IDEMPOTENCY_KEY_REUSED` và không trả dữ liệu của hóa đơn kia (BR-103.20).
2. `version` khác: 409 `INVOICE_STALE`. Hóa đơn đang chờ tiền về hay đã thu: 409 `INVOICE_LOCKED`.
3. Có khoản `wallet` hay dòng dùng buổi gói mà cơ sở không có `packages_wallet`: 403 `PLAN_FEATURE_REQUIRED`. Khóa các dòng `customer_packages` của hóa đơn; gói không dùng được (đã hoàn, hết hạn, không đủ buổi, BR-106.18): 409 `PACKAGE_NOT_USABLE` kèm `reason`. Tổng các khoản khác `dueVnd`: 409 `COLLECTION_TOTAL_MISMATCH` kèm `dueVnd`. Rồi, khi có khoản `wallet` (khóa dòng ví, BR-105.14): hóa đơn không có hồ sơ khách: 409 `WALLET_NEEDS_CUSTOMER`; số tiền vượt khả dụng: 409 `WALLET_INSUFFICIENT` kèm `availableRealVnd`, `availableBonusVnd`. Không ghi gì ở mọi lỗi này.
4. Không có chuyển khoản: mọi khoản `succeeded`, hóa đơn `paid`, bút toán `invoice_paid` (và `deposit_excess` cùng giờ khi `totals.depositExcessVnd` lớn hơn 0, lúc `payments` rỗng; khóa dòng ví trước khi lấy giờ; không xét gói, BR-105.2, BR-105.13), nhật ký `payment.collected`, outbox `invoice.paid` (BR-103.23, BR-103.30, BR-104.6); với mỗi dòng dùng buổi gói: `package_usages`, bút toán `package_session_used`, nhật ký `package.session_used` (BR-106.19). Có chuyển khoản: lần thu và mọi khoản `pending`, `provider.createPayment` cho khoản chuyển khoản, hóa đơn `awaiting_transfer` (BR-103.24); khoản `wallet` `pending` giữ tiền ví với phần thật và phần tặng đã chốt, chưa ghi sổ (BR-105.10), và các buổi gói của hóa đơn được giữ, chưa trừ (BR-106.20).

Trả về 200:

```json
{
  "invoice": { "id": "0195…", "state": "awaiting_transfer", "version": 3 },
  "collection": {
    "id": "019a…",
    "status": "pending",
    "amountVnd": 520000,
    "payments": [
      { "id": "019b…", "method": "cash", "status": "pending", "amountVnd": 100000, "tenderedVnd": null, "changeVnd": null, "providerRef": null, "paidAt": null, "transfer": null },
      {
        "id": "019c…",
        "method": "transfer",
        "status": "pending",
        "amountVnd": 420000,
        "tenderedVnd": null,
        "changeVnd": null,
        "providerRef": "7K2Q9",
        "paidAt": null,
        "transfer": { "provider": "mock", "providerRef": "7K2Q9", "transferContent": "SP 7K2Q9", "payeeName": "SAPIO PAY · TOC MAY", "qrPayload": "00020101021238…6304ABCD" }
      }
    ]
  }
}
```

`invoice` là hình dạng đầy đủ, rút gọn ở ví dụ; `collection` là phần tử của `invoice.collections`.

## 10. Hủy lần thu (đổi phương thức)

Tham chiếu: [Hủy lần thu](./reference/invoices/collectionCancelCancel.mdx)

`POST /v1/tenants/{slug}/invoices/{id}/collections/{collectionId}/cancel`

Thân `{ "version": 3 }`. Lần thu phải `pending`, không thì 409 `COLLECTION_NOT_PENDING` kèm `collectionStatus`, kể cả khi `version` đã cũ: trạng thái lần thu được kiểm trước `version` (BR-103.8, BR-103.26). Lần thu còn `pending` mà `version` cũ: 409 `INVOICE_STALE`. Lần thu và mọi khoản thành `cancelled`, `cancelled_at`, `cancelled_by`, hóa đơn trở lại `draft` sửa được, `version` + 1; khoản `wallet` của lần thu thành `cancelled` và phần ví đã giữ nhả lại (BR-105.10); buổi gói đã giữ cũng nhả lại (BR-106.20). Trả về 200 `{ "invoice": { … } }`.

## 11. Giả lập chuyển khoản

Tham chiếu: [Giả lập chuyển khoản](./reference/invoices/collectionSimulateSimulate.mdx)

`POST /v1/tenants/{slug}/invoices/{id}/collections/{collectionId}/simulate`

```json
{ "repeat": 10 }
```

`repeat` là tùy chọn, nguyên từ 1 đến 10, mặc định 1: số lần gửi lặp cùng một webhook. Thân rỗng hay không có thân là `repeat = 1`. Sau các bước chung:

1. `PAYMENT_SIMULATOR` tắt: **404** `NOT_FOUND`, thân như route không tồn tại. Route không có trong OpenAPI khi tắt.
2. `repeat` ngoài 1 đến 10: 400 `OUT_OF_RANGE` ở `repeat`.
3. Lần thu đã `succeeded` (kể cả lần thu chỉ có tiền mặt hay thẻ): **409** `PAYMENT_ALREADY_PAID`. Lần thu chưa `succeeded` mà không có khoản chuyển khoản: 404 `NOT_FOUND`. Lần thu `pending` hay `cancelled` có khoản chuyển khoản đều giả lập được: `cancelled` là cách thử tiền về cho lần thu đã hủy (BR-103.28).
4. `MockPaymentProvider` đưa `repeat` việc `payment-webhook` vào hàng đợi BullMQ; mỗi việc dựng thân `{ eventId, providerRef, amountVnd }` của khoản chuyển khoản, ký HMAC-SHA256 và gửi tới `/v1/payments/webhooks/mock` của chính API ([Thanh toán cọc #2](./payments.md#2-giả-lập-chuyển-khoản)).

Trả về 202 `{ "queued": 10 }`. Việc đưa vào hàng đợi không đổi hóa đơn; kết quả thấy ở #3.

## 12. Chọn buổi gói cho dòng

Tham chiếu: [Chọn buổi gói cho dòng](./reference/invoices/invoicePackageChoose.mdx)

`PUT /v1/tenants/{slug}/invoices/{id}/lines/{lineId}/package`

```json
{ "version": 3, "customerPackageId": "019e…" }
```

`customerPackageId` là gói của khách trên hóa đơn, hay `null` để bỏ chọn. Chọn gói có `@RequiresFeature('packages_wallet')` (BR-106.4); bỏ chọn thì không. Chọn chưa giữ và chưa trừ buổi nào: buổi chỉ được giữ khi có lần thu chờ chuyển khoản và trừ khi thu xong (BR-106.19, BR-106.20). Sau các bước chung, theo thứ tự:

1. Dòng không có hay không thuộc hóa đơn: 404 `NOT_FOUND`. `version` khác: 409 `INVOICE_STALE`. Hóa đơn đang chờ tiền về hay đã thu: 409 `INVOICE_LOCKED`.
2. `customerPackageId` là `null`: bỏ chọn, sang bước 6 (dòng không có chọn sẵn thì 200, không ghi gì).
3. Cơ sở không có `packages_wallet`: 403 `PLAN_FEATURE_REQUIRED` kèm `feature`. Hóa đơn không có hồ sơ khách: 409 `PACKAGE_NEEDS_CUSTOMER`.
4. Khóa dòng `customer_packages` (BR-106.30). Gói của cơ sở khác hay không có: 404 `NOT_FOUND`. Kiểm theo BR-106.15, báo `reason` đầu tiên sai: `wrong_customer` (gói của khách khác), `refunded`, `expired`, `wrong_service` (dòng bán lẻ, hay biến thể khác), `no_sessions` (kèm `sessionsLeft`, `sessionsHeld`; tính cả các dòng khác của hóa đơn đã chọn gói này). Sai: 409 `PACKAGE_NOT_USABLE`, không ghi gì.
5. Đặt y nguyên gói đang chọn: 200, không ghi gì, không đổi `version`.
6. Ghi `customer_package_id` của dòng, tính lại tổng (BR-103.13, BR-106.16) và kiểm BR-103.16: phần còn lại sau buổi gói thấp hơn giảm giá là số tiền đang đặt thì 409 `INVOICE_DISCOUNT_ABOVE_SUBTOTAL` kèm `discountVnd`, không ghi gì. Tăng `version`.

Trả về 200 `{ "invoice": { … } }`. Không ghi nhật ký.

## Phần mở rộng của các nhóm khác

| Nhóm | Thay đổi | Quy tắc |
|---|---|---|
| [Lịch lễ tân](./front-desk.md) hình dạng `appointment` | Thêm `can.complete` (`true` khi `checked_in` hoặc `in_service`) và `invoice` (`null` khi lịch chưa hoàn thành, không thì `{ "id", "number", "state" }`) | BR-103.1 |
| [Thanh toán cọc](./payments.md) #3 | Webhook nhận cả khoản `purpose = 'invoice'`; `result` thêm `collected` (lần thu `pending` đã ghi) và dùng `refunded` cho khoản của lần thu đã hủy; thứ tự khóa lịch, hóa đơn, lần thu, khoản | BR-103.27 đến BR-103.29 |
| [Nhật ký thao tác](../features/audit-log.md) | Mã `invoice.discount_applied`, `payment.collected`, `payment.refunded` vào `AUDIT_ACTIONS` | BR-103.15, BR-103.28, BR-103.30 |
| [Gói liệu trình](./packages.md) | Dòng dịch vụ có thể dùng buổi gói: `lines[].variantId`, `lines[].package`, `totals.packageVnd`; #12 chọn buổi; #9 kiểm lại gói, trừ buổi, giữ buổi | BR-106.15 đến BR-106.23 |
| [Hoàn tiền](./refunds.md) | `state` thêm `partially_refunded` và `refunded`; `invoice` thêm `refund`; `history` thêm `refund_requested`, `refund_approved`, `refund_rejected`, `refund_done`; `lines[].package.returned`; #2 nhận `status` mới; #4 (Hoàn tiền) đọc khoản hoàn và hộp yêu cầu | BR-107.20 |

## Công việc nền

| Hàng đợi (BullMQ) | Ghi khi | Việc làm |
|---|---|---|
| `payment-webhook` | #11 | Ký và gửi `repeat` webhook tới #3 của [Thanh toán cọc](./payments.md#3-webhook-thanh-toán); chỉ khi `PAYMENT_SIMULATOR=true` |
| `refund-pay` | Outbox `refund.approved` sau commit | Hoàn đủ khoản chuyển khoản của lần thu đã hủy (BR-103.28), như hoàn cọc muộn |

Cả hai chạy với `withTenant()` của cơ sở của khoản; không có đường tắt bỏ qua RLS.

## Sự kiện outbox của nhóm này

| Sự kiện | Ghi khi | Xử lý |
|---|---|---|
| `appointment.changed` | #1 hoàn thành lịch | Phát socket sau commit (BR-100.58) |
| `invoice.paid` | Thu xong ở #9 (không chuyển khoản) hay webhook về cho lần thu `pending` | Cho Hoa hồng; trường ở BR-103.31 (gồm `totals.packageVnd` và `packageUse` của dòng dùng buổi gói, BR-106.23). Sổ cái không đọc sự kiện: bút toán ghi cùng transaction (BR-104.6) |
| `payment.succeeded` | Webhook ghi nhận khoản chuyển khoản của lần thu đã hủy (BR-103.28) | Không ghi sổ từ sự kiện (bút toán `payment_received` ghi cùng transaction, BR-104.4); mang thêm `purpose = 'invoice'` và `invoiceId` |
| `refund.approved`, `refund.done` | Hoàn đủ khoản của lần thu đã hủy | Kích job `refund-pay`; bút toán `refund_approved` và `refund_paid` ghi cùng transaction (BR-104.5). Hoàn tiền thủ công của hóa đơn đã thu: [Hoàn tiền](./refunds.md#sự-kiện-outbox-của-nhóm-này) |

## Thử trong Scalar

Hóa đơn mẫu mang số từ `HĐ-9000` (`numberSeq` từ 9000: `hd-h3` là 9003, `hd-h4` 9004, `hd-h5` 9005) để số của hóa đơn do test tạo không đổi. Dữ liệu mẫu do các bước H1, H2 và H5a thêm vào `scripts/seed.ts` (id cố định, ngày theo ngày chạy seed N), đăng nhập bằng `chinh@tocmay.vn` (chủ cơ sở). Ví của chị Bùi Khánh Vy chưa có tiền: làm #1 của `lich-h1` rồi nạp tiền ở API Ví trước khi thử #9 bằng ví. #11 dùng được khi `PAYMENT_SIMULATOR=true`. Scalar không tính được HMAC, nên ví dụ webhook ở [Thanh toán cọc](./payments.md#thử-trong-scalar) mang chữ ký đã tính bằng khóa dev, trên thân thụt hai dấu cách như ô soạn thảo hiện.

| Dữ liệu | Trạng thái | Ca thử | Kết quả |
|---|---|---|---|
| `lich-h1`: Bùi Khánh Vy, Nhuộm tóc ngắn, N + 40, 10:00 | `checked_in`, không cọc | #1 với `version` hiện tại; #1 lần hai | 200 hóa đơn nháp "HĐ-…"; lần hai 200 cùng hóa đơn |
| `lich-h2`: Chị Hồng Nhung, Nhuộm tóc ngắn, N + 40, 14:00 | `checked_in`, cọc đã trả 100.000 ₫ | #1; #8 với `percent` 100 và `amount` 400.000 | #1: `dueVnd` 400.000 ₫; #8 100%: nhận, `totalVnd` 0, `depositAppliedVnd` 0, `depositExcessVnd` 100.000 ₫ (cọc thừa vào ví khi thu xong, BR-105.13); #8 400.000: nhận, `totalVnd` 100.000 ₫, `depositExcessVnd` 0, `dueVnd` 0 |
| `lich-h1`: Bùi Khánh Vy, sau khi #1 làm hóa đơn nháp (Nhuộm tóc ngắn 500.000 ₫), [API Gói liệu trình](./packages.md#thử-trong-scalar) #3 bật bán "Gói 3 lần nhuộm phủ bạc" và #6 bán gói đó cho chị bằng tiền mặt | `draft` | #12 với gói của Lê Thu Hà (ví dụ `goi-cua-khach-khac`); #12 với `customerPackage.id` vừa bán; #12 với `null` (ví dụ `bo-chon`); chọn lại rồi #9 thu phần còn lại | 409 `PACKAGE_NOT_USABLE` `reason` `wrong_customer`; 200, dòng Nhuộm `netVnd` 0 và `package` là gói, `totals.packageVnd` 500.000 ₫, `version` + 1; 200 bỏ chọn; #9 200 `paid`: `package_usages` buổi 1 doanh thu 450.000 ₫, sổ `package_session_used`, nhật ký `package.session_used` |
| `lich-h1`: Bùi Khánh Vy, sau khi #1 làm hóa đơn 500.000 ₫ và [API Ví](./wallet.md) #5 nạp tiền mặt 300.000 ₫ cho chị | `draft` | #9 với ví 500.000; #9 với tiền mặt 200.000 và ví 300.000 | 409 `WALLET_INSUFFICIENT` kèm `availableRealVnd` 300.000, `availableBonusVnd` 0; 200 `paid`, khoản `wallet` kèm `wallet: { realVnd: 300000, bonusVnd: 0 }` |
| `hd-h3` (`HĐ-9003`): nháp 620.000 ₫ (Nhuộm và dầu xả 120.000 ₫), lịch `completed` ở N + 41, Chị Diệu Linh | `draft` | #5 thêm "Lược gỡ rối"; #6 sửa dòng dầu xả; #7 xóa dòng vừa thêm; #9 với tiền mặt 620.000 (khách đưa 700.000) và khóa lặp | 201; 200; 200; 200 thối 80.000 ₫; 200 cùng thân khi gửi lại khóa |
| `hd-h4`: nháp có lần thu chuyển khoản 420.000 ₫ và tiền mặt 100.000 ₫, mã `4HJ7K` | `awaiting_transfer` | #3; #11; webhook `4HJ7K`; webhook lần hai | #3 có `transfer`; 202; 200 `collected`; 200 `duplicate` |
| `hd-h5`: như `hd-h4`, mã `8PM3X`, rồi #10 | `draft` sau khi hủy | #10; webhook `8PM3X` | 200 `cancelled`; 200 `refunded`, hóa đơn vẫn `draft` |
| `lich-ha` (`checked_in`) và `lich-thu` (`confirmed`) của [Lịch lễ tân](./front-desk.md#thử-trong-scalar) | | #1 với `version` 9; #1 ở lịch chưa check-in | 409 `DESK_STALE` kèm `currentVersion` 1; 409 `DESK_BAD_STATUS` kèm `appointmentStatus` `confirmed` |
| (không có) | | #9 với tổng sai, khóa khác khoản; #2 với `status=paid&method=cash` | 409 `COLLECTION_TOTAL_MISMATCH`; 409 `IDEMPOTENCY_KEY_REUSED`; danh sách lọc |
