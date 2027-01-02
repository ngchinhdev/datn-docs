---
title: Gói liệu trình
description: Cấu hình gói và phí hủy gói, bán gói bằng tiền mặt, thẻ hay chuyển khoản QR, hủy lần bán, giả lập chuyển khoản, đọc gói của khách, gia hạn, hoàn gói; phần mở rộng của hóa đơn và webhook thanh toán.
---

Nghiệp vụ ở [Gói liệu trình](../features/packages.md) và [Sổ cái](../features/ledger.md). Quy ước chung (cookie, lỗi, `Origin`, guard theo cơ sở và vai trò, tiền, thời gian) ở [Quy ước API](./index.md). Chuyển khoản về qua webhook của [Thanh toán cọc](./payments.md#3-webhook-thanh-toán). Chọn buổi gói cho dòng hóa đơn là [Hóa đơn #12](./invoices.md#12-chọn-buổi-gói-cho-dòng); trừ buổi xảy ra lúc thu xong ở [Hóa đơn #9](./invoices.md#9-thu-tiền).

## Danh sách

Mười ba endpoint có `{slug}` trong đường dẫn (`/v1/tenants/{slug}/...`). Đọc (#1, #4, #7, #10, #11) không cần tính năng `packages_wallet`; ghi (#2, #3, #5, #6, #8, #9, #12) có `@RequiresFeature('packages_wallet')`: gói thiếu tính năng nhận 403 `PLAN_FEATURE_REQUIRED` kèm `feature` (BR-87, BR-106.4). Hoàn gói (#13) không có `@RequiresFeature`: tiền của khách, gói nào cũng hoàn được.

| # | Endpoint | Vai trò | Thành công | Lỗi nghiệp vụ | Quy tắc |
|---|---|---|---|---|---|
| 1 | `GET /v1/tenants/{slug}/packages` | chủ, quản lý, lễ tân | 200 | | BR-106.1 |
| 2 | `POST /v1/tenants/{slug}/packages` | chủ | 201 | `PACKAGE_LIMIT`, `NAME_TAKEN` | BR-106.1 |
| 3 | `PUT /v1/tenants/{slug}/packages/{id}` | chủ | 200 | `NAME_TAKEN` | BR-106.2 |
| 4 | `GET /v1/tenants/{slug}/package-settings` | chủ, quản lý, lễ tân | 200 | | BR-106.3 |
| 5 | `PUT /v1/tenants/{slug}/package-settings` | chủ | 200 | | BR-106.3 |
| 6 | `POST /v1/tenants/{slug}/package-sales` | chủ, quản lý, lễ tân | 201 (200 khi gửi lại) | `PACKAGE_NOT_SELLABLE`, `PACKAGE_PRICE_CHANGED`, `BRANCH_ARCHIVED`, `IDEMPOTENCY_KEY_REUSED` | BR-106.5 đến BR-106.8, BR-106.11 |
| 7 | `GET /v1/tenants/{slug}/package-sales/{id}` | chủ, quản lý, lễ tân | 200 | | BR-106.7 |
| 8 | `POST /v1/tenants/{slug}/package-sales/{id}/cancel` | chủ, quản lý, lễ tân | 200 | `PACKAGE_SALE_NOT_PENDING` | BR-106.10 |
| 9 | `POST /v1/tenants/{slug}/package-sales/{id}/simulate` | chủ, quản lý, lễ tân | 202 | `PAYMENT_ALREADY_PAID` | BR-106.7 |
| 10 | `GET /v1/tenants/{slug}/customers/{customerId}/packages` | chủ, quản lý, lễ tân | 200 | | BR-106.24, BR-106.35 |
| 11 | `GET /v1/tenants/{slug}/customers/{customerId}/packages/{id}` | chủ, quản lý, lễ tân | 200 | | BR-106.35 |
| 12 | `POST /v1/tenants/{slug}/customers/{customerId}/packages/{id}/extensions` | chủ, quản lý, lễ tân | 200 | `PACKAGE_STALE`, `PACKAGE_NOT_EXTENDABLE` | BR-106.25 |
| 13 | `POST /v1/tenants/{slug}/customers/{customerId}/packages/{id}/refunds` | chủ, quản lý | 201 (200 khi gửi lại) | `PACKAGE_NOT_REFUNDABLE`, `PACKAGE_HAS_HELD_SESSIONS`, `PACKAGE_REFUND_CHANGED`, `IDEMPOTENCY_KEY_REUSED` | BR-106.26 đến BR-106.29 |

#1, #4, #7, #10 và #11 chỉ đọc: không ghi gì, không tạo tài khoản sổ cái; chúng tính vào hạn mức đọc. #9 chỉ đăng ký route khi `PAYMENT_SIMULATOR=true`. Phần mở rộng của nhóm khác ở cuối trang. Chọn buổi gói cho dòng hóa đơn có `@RequiresFeature('packages_wallet')` ở Hóa đơn #12 trừ khi bỏ chọn (`customerPackageId = null`).

## Thứ tự chung

Với #1 đến #13:

1. Guard theo cơ sở và vai trò ([Quy ước API](./index.md#quyền-theo-cơ-sở-và-vai-trò)): 401 `UNAUTHENTICATED`, 403 `EMAIL_NOT_VERIFIED`, 404 `NOT_FOUND`, 403 `FORBIDDEN` (kỹ thuật viên ở mọi endpoint; lễ tân ở #13; quản lý và lễ tân ở #2, #3, #5), 403 `TENANT_LOCKED`, 402 `SUBSCRIPTION_EXPIRED` (BR-106.32). Với #2, #3, #5, #6, #8, #9, #12: 403 `PLAN_FEATURE_REQUIRED`.
2. Tham số hoặc thân sai schema: 400 `VALIDATION_FAILED`. Schema không nhận trường lạ: trường thừa báo `INVALID_VALUE` ở chính trường đó.
3. Gói, lần bán, khách, gói của khách, chi nhánh: tìm theo `tenant_id` (RLS, T-07); không có hay của cơ sở khác: 404 `NOT_FOUND` như id không có (BR-68.5). Gói của khách phải thuộc `customerId` ở đường dẫn, không thì 404. `branchId` của #1 và #6 phải trong phạm vi người gọi (404 nếu ngoài); của #6 còn phải chưa ngừng dùng (409 `BRANCH_ARCHIVED`).
4. Thao tác ghi, trong một transaction qua `withTenant()`: khóa lần bán rồi khoản (#8, #9), hay dòng `customer_packages` (#12, #13), theo BR-106.30; gửi lại cùng `idempotencyKey` (#6, #13) được xét sau khi khóa. `40P01` trả 409 `DESK_RETRY` ([Lịch lễ tân](./front-desk.md#mã-lỗi-của-nhóm-này)).
5. Ghi xong trong cùng transaction: bút toán ([Sổ cái](../features/ledger.md)) và nhật ký của endpoint.

## Giới hạn theo phiên

Cùng hạn mức với [Chi nhánh và tài nguyên](./branch-settings.md#giới-hạn-theo-phiên): 300 yêu cầu đọc và 60 yêu cầu ghi mỗi phút theo phiên, `RATE_LIMITED` kèm `Retry-After`. MH-30 hỏi #7 mỗi 3 giây khi chờ tiền về (20 lần mỗi phút).

## Mã lỗi của nhóm này

| Status | `code` | Trường thêm | Khi nào |
|---|---|---|---|
| 409 | `PACKAGE_LIMIT` | `max` (100) | Tạo gói thứ 101 (BR-106.1). `detail`: "Cơ sở đã đủ số gói tối đa." |
| 409 | `PACKAGE_NOT_SELLABLE` | `reason` (`stopped`, `variant_removed`) | Bán gói ngừng bán hay gói có biến thể đã xóa (BR-106.5). `detail`: "Gói này không còn bán." |
| 409 | `PACKAGE_PRICE_CHANGED` | `currentPriceVnd` | `priceVnd` của #6 khác giá hiện tại của gói (BR-106.5). `detail`: "Giá gói vừa đổi." |
| 409 | `PACKAGE_SALE_NOT_PENDING` | `saleStatus` | Hủy lần bán không còn `pending` (BR-106.10). `detail`: "Lần bán này không còn chờ tiền." |
| 409 | `PACKAGE_NEEDS_CUSTOMER` | | Chọn buổi cho hóa đơn không có hồ sơ khách (BR-106.15). `detail`: "Hóa đơn của khách lẻ không dùng buổi gói được." |
| 409 | `PACKAGE_NOT_USABLE` | `reason` (`refunded`, `expired`, `no_sessions`, `wrong_service`, `wrong_customer`), `sessionsLeft`, `sessionsHeld` | Gói không dùng được cho dòng, ở [Hóa đơn #12](./invoices.md#12-chọn-buổi-gói-cho-dòng) hay lúc thu ([Hóa đơn #9](./invoices.md#9-thu-tiền)) (BR-106.15, BR-106.18). `detail`: "Gói này không dùng được cho dòng này." |
| 409 | `PACKAGE_STALE` | `currentExpiresOn` | `expiresOn` gửi lên khác hạn hiện tại của gói (BR-106.25). `detail`: "Hạn của gói vừa được đổi. Đã tải lại." |
| 409 | `PACKAGE_NOT_EXTENDABLE` | `reason` (`refunded`, `used_up`) | Gia hạn gói đã hoàn hay hết buổi (BR-106.25). `detail`: "Gói này không gia hạn được." |
| 409 | `PACKAGE_NOT_REFUNDABLE` | `reason` (`already_refunded`, `no_sessions_left`) | Hoàn gói đã hoàn hay không còn buổi chưa dùng (BR-106.26). `detail`: "Gói này không hoàn được." |
| 409 | `PACKAGE_HAS_HELD_SESSIONS` | `sessionsHeld` | Hoàn gói đang giữ buổi cho lần thu chờ chuyển khoản (BR-106.26). `detail`: "Gói đang giữ buổi cho hóa đơn chờ tiền về." |
| 409 | `PACKAGE_REFUND_CHANGED` | `currentAmountVnd`, `currentForfeitedVnd` | `expectedAmountVnd` của #13 khác số hoàn hệ thống tính lại dưới khóa (BR-106.28). `detail`: "Số hoàn vừa đổi." |

Dùng lại: `NAME_TAKEN` ([Chi nhánh và tài nguyên](./branch-settings.md#mã-lỗi-của-nhóm-này)), `IDEMPOTENCY_KEY_REUSED` ([Hóa đơn](./invoices.md#mã-lỗi-của-nhóm-này)), `PAYMENT_ALREADY_PAID`, `PAYMENT_AMOUNT_MISMATCH`, `PAYMENT_NOT_FOUND`, `WEBHOOK_SIGNATURE_INVALID` ([Thanh toán cọc](./payments.md#mã-lỗi-của-nhóm-này)), `DESK_RETRY`, `BRANCH_ARCHIVED`, `PLAN_FEATURE_REQUIRED`.

## Hình dạng dùng chung

Một gói bán (`package`, trả ở #1, #2, #3):

```json
{
  "id": "019f…",
  "name": "Gói 10 lần gội sấy",
  "variant": { "id": "0193…", "name": "Tiêu chuẩn", "archived": false, "service": { "id": "0192…", "name": "Gội sấy" } },
  "sessions": 10,
  "priceVnd": 700000,
  "validDays": 180,
  "selling": true,
  "unitVnd": 70000,
  "retailVnd": 80000,
  "soldCount": 12,
  "updatedAt": "2026-11-01T02:00:00.000Z"
}
```

`unitVnd` là `⌊priceVnd / sessions⌋`; `retailVnd` là giá lẻ của biến thể: giá gốc, hay giá riêng của chi nhánh khi #1 có `branchId` (BR-106.6); `soldCount` là số gói của khách đã bán từ gói này. `variant.archived` là `true` khi biến thể đã xóa: gói không bán được.

Phí hủy gói (`packageSettings`, trả ở #4, #5):

```json
{ "cancelFeeVnd": 50000, "updatedAt": "2026-11-01T02:00:00.000Z" }
```

`updatedAt` là `null` khi chưa ai sửa (mặc định `cancelFeeVnd` 0).

Một lần bán (`sale`, trả ở #6, #7, #8):

```json
{
  "id": "019d…",
  "customer": { "id": "0197…", "name": "Lê Thu Hà" },
  "branch": { "id": "0193…", "name": "Tóc Mây Quận 3" },
  "package": { "id": "019f…", "name": "Gói 10 lần gội sấy" },
  "method": "transfer",
  "status": "pending",
  "priceVnd": 700000,
  "sessions": 10,
  "validDays": 180,
  "cancelFeeVnd": 50000,
  "unitPriceVnd": 80000,
  "tenderedVnd": null,
  "changeVnd": null,
  "createdAt": "2026-11-07T03:45:00.000Z",
  "createdBy": { "id": "0192…", "name": "Thu" },
  "completedAt": null,
  "cancelledAt": null,
  "customerPackageId": null,
  "transfer": {
    "provider": "mock",
    "providerRef": "6TQ8M",
    "transferContent": "SP 6TQ8M",
    "payeeName": "SAPIO PAY · TOC MAY",
    "qrPayload": "00020101021238…6304ABCD"
  },
  "simulator": true
}
```

`status` thuộc `pending`, `succeeded`, `cancelled`. Các giá trị từ `priceVnd` đến `unitPriceVnd` là giá trị chốt lúc bán (BR-106.6). `customerPackageId` có khi `succeeded`. `transfer` chỉ có ở `method = 'transfer'` (khi `succeeded` hay `cancelled` vẫn trả mã); `tenderedVnd` và `changeVnd` chỉ ở `cash`. `simulator` là `PAYMENT_SIMULATOR`.

Một gói của khách (`customerPackage`, trả ở #6, #10, #11, #12, #13):

```json
{
  "id": "019e…",
  "name": "Gói 10 lần gội sấy",
  "variant": { "id": "0193…", "name": "Tiêu chuẩn", "service": { "id": "0192…", "name": "Gội sấy" } },
  "branch": { "id": "0193…", "name": "Tóc Mây Quận 3" },
  "state": "active",
  "usable": true,
  "sessionsTotal": 10,
  "sessionsUsed": 2,
  "usedSessionNos": [1, 2],
  "sessionsHeld": 0,
  "sessionsLeft": 8,
  "priceVnd": 700000,
  "unitPriceVnd": 80000,
  "cancelFeeVnd": 50000,
  "purchasedAt": "2026-11-07T03:45:00.000Z",
  "expiresOn": "2027-05-06",
  "deferredVnd": 560000,
  "refundPreview": { "amountVnd": 490000, "forfeitedVnd": 70000, "usedSessions": 2 },
  "refund": null
}
```

- `state` thuộc `active`, `used_up`, `expired`, `refunded`, suy ra khi đọc theo thứ tự ưu tiên `refunded`, `used_up`, `expired`, `active` (BR-106.24). `usable` là `state = active` và `sessionsLeft − sessionsHeld ≥ 1`.
- `sessionsUsed` chỉ đếm buổi chưa trả lại (BR-107.18). `usedSessionNos` là số thứ tự của các buổi chưa trả, tăng dần, độ dài bằng `sessionsUsed`; buổi dùng tiếp lấy các số nhỏ nhất không nằm trong đó (hàm thuần `nextSessionNos` ở `packages/shared`, BR-106.17), nên màn không tự tính "số đã dùng cộng vị trí". `sessionsLeft` là `sessionsTotal − sessionsUsed` (0 khi đã hoàn); `sessionsHeld` là số dòng chọn gói này ở hóa đơn có lần thu `pending` (BR-106.20).
- `expiresOn` là ngày `YYYY-MM-DD`, dùng được hết ngày đó theo giờ chi nhánh bán (BR-106.8). `deferredVnd` là giá gói trừ doanh thu các buổi chưa trả (theo `usedSessionNos`), 0 khi đã hoàn.
- `refundPreview` theo BR-106.27, `null` khi đã hoàn hay hết buổi (khi đang giữ buổi vẫn có số, nhưng hoàn bị từ chối). `refund` là `null` hay `{ "amountVnd", "forfeitedVnd", "reason", "at", "by": { "id", "name" } }` khi đã hoàn.

Ở #11, gói có thêm `usages`, mới nhất trước:

```json
{
  "usages": [
    {
      "id": "01a0…",
      "sessionNo": 2,
      "usedAt": "2026-11-20T04:10:00.000Z",
      "revenueVnd": 70000,
      "reversedAt": null,
      "invoice": { "id": "0195…", "number": "HĐ-0190" }
    }
  ]
}
```

`reversedAt` là `null` hay giờ duyệt trả lại buổi (BR-107.18); buổi đã trả vẫn nằm trong `usages` nhưng không tính vào `sessionsUsed`.

## 1. Danh sách gói bán

Tham chiếu: [Danh sách gói bán](./reference/packages/packageCatalogList.mdx)

`GET /v1/tenants/{slug}/packages?selling=&branchId=`

`selling=true` chỉ lấy gói đang bán (MH-30); bỏ trống là mọi gói (MH-51); giá trị khác: 400 `INVALID_VALUE`. `branchId` tùy chọn và phải trong phạm vi người gọi (BR-95.5), không thì 404 `NOT_FOUND`; chi nhánh đã ngừng dùng vẫn đọc được. Có `branchId` thì `retailVnd` của mỗi gói là giá riêng của biến thể ở chi nhánh đó, không thì giá gốc; không gồm phụ thu theo cấp nhân viên. Trả 200:

```json
{ "items": [ { "id": "019f…", "name": "Gói 10 lần gội sấy", "sessions": 10, "priceVnd": 700000, "selling": true } ] }
```

`items` là hình dạng `package` đầy đủ (rút gọn ở ví dụ), gói đang bán trước rồi theo tên. Không phân trang: một cơ sở có tối đa 100 gói (BR-106.1).

## 2. Tạo gói

Tham chiếu: [Tạo gói](./reference/packages/packageCatalogCreate.mdx)

`POST /v1/tenants/{slug}/packages`

```json
{
  "name": "Gói 10 lần gội sấy",
  "variantId": "0193…",
  "sessions": 10,
  "priceVnd": 700000,
  "validDays": 180,
  "selling": true
}
```

Sau các bước chung:

1. Schema (BR-106.1): `name` 1 đến 100 ký tự sau khi cắt khoảng trắng (`REQUIRED`, `TOO_LONG`); `sessions` nguyên từ 2 đến 100; `priceVnd` nguyên từ 10.000 đến 50.000.000, bội của 1.000; `validDays` nguyên từ 1 đến 1.095; `selling` boolean, tùy chọn (mặc định `true`). Không nguyên hay sai bội: `INVALID_VALUE`, xét trước; ngoài khoảng: `OUT_OF_RANGE`; thiếu: `REQUIRED`. Mỗi lần chỉ báo một lỗi.
2. `variantId` là biến thể của cơ sở và chưa xóa, không thì 404 `NOT_FOUND`. Gói thứ 101: 409 `PACKAGE_LIMIT` kèm `max`. Tên trùng gói đang bán khác (không phân biệt hoa thường): 409 `NAME_TAKEN`; lúc hai yêu cầu cùng lúc, vi phạm chỉ mục báo `NAME_TAKEN`, không báo 500.
3. Ghi gói và `package.created` (`data` gồm `name`, `variant`, `sessions`, `priceVnd`, `validDays`, `selling`) cùng transaction.

Trả 201 `{ "package": { … } }`.

## 3. Sửa gói

Tham chiếu: [Sửa gói](./reference/packages/packageCatalogUpdate.mdx)

`PUT /v1/tenants/{slug}/packages/{id}`

Thân như #2; thay toàn bộ, `selling` bắt buộc ở đây. Sau các bước chung, cùng các bước 1 và 2 của #2 (tên trùng không tính chính gói này; biến thể đã xóa chỉ nhận khi là biến thể gói đang có). Đổi chỉ áp cho gói bán sau (BR-106.2): gói của khách và lần bán đang chờ giữ giá trị đã chốt. Ghi `package.updated` kèm `data` là các trường đổi dạng trước → sau; không trường nào đổi thì 200 và không ghi gì. Trả 200 `{ "package": { … } }`. Không có route xóa gói.

## 4. Đọc phí hủy gói

Tham chiếu: [Đọc phí hủy gói](./reference/packages/packageCatalogSettings.mdx)

`GET /v1/tenants/{slug}/package-settings`

Trả 200 `packageSettings`. Cơ sở mới và cơ sở có sẵn có dòng mặc định (`cancelFeeVnd` 0, BR-106.3).

## 5. Đặt phí hủy gói

Tham chiếu: [Đặt phí hủy gói](./reference/packages/packageCatalogUpdateSettings.mdx)

`PUT /v1/tenants/{slug}/package-settings`

```json
{ "cancelFeeVnd": 50000 }
```

Sau các bước chung: `cancelFeeVnd` nguyên từ 0 đến 5.000.000, bội của 1.000 (`INVALID_VALUE` xét trước; ngoài khoảng `OUT_OF_RANGE`; thiếu `REQUIRED`). Một transaction: ghi mức và `updated_at`, ghi `package.fee_updated` kèm `data` dạng trước → sau. Đặt y nguyên thì không ghi gì. Trả 200 như #4. Lần bán và gói đã chốt giữ phí cũ.

## 6. Bán gói

Tham chiếu: [Bán gói](./reference/packages/packageSaleCreate.mdx)

`POST /v1/tenants/{slug}/package-sales`

```json
{
  "customerId": "0197…",
  "branchId": "0193…",
  "packageId": "019f…",
  "priceVnd": 700000,
  "method": "cash",
  "tenderedVnd": 1000000,
  "idempotencyKey": "0195c8a2-3e1b-7d4a-9f20-6a1c5b0d9e66"
}
```

`method` thuộc `cash`, `card`, `transfer`. `priceVnd` là giá gói mà màn bán đang hiện. `tenderedVnd` chỉ ở `cash`, không nhỏ hơn `priceVnd` (bỏ trống là đưa đúng giá). `idempotencyKey` 8 đến 100 ký tự `A-Z a-z 0-9 _ -`. Sau các bước chung:

1. Schema (BR-106.5): `customerId`, `branchId`, `packageId`, `priceVnd`, `method`, `idempotencyKey` bắt buộc (`REQUIRED`); `priceVnd` cùng luật với giá gói ở #2 (không nguyên hay sai bội: `INVALID_VALUE`; ngoài khoảng: `OUT_OF_RANGE`); `method` ngoài ba giá trị (kể cả `wallet`, `gateway`): `INVALID_VALUE`; `tenderedVnd` nhỏ hơn `priceVnd`: `OUT_OF_RANGE` ở `tenderedVnd`; `tenderedVnd` kèm `card` hay `transfer`: `INVALID_VALUE`.
2. Gửi lại cùng `idempotencyKey` và cùng nội dung: 200 trả lần bán và gói ở trạng thái hiện tại, không ghi thêm; cùng khóa khác nội dung (khách, chi nhánh, gói, phương thức, `priceVnd`, tiền khách đưa): 409 `IDEMPOTENCY_KEY_REUSED`, không trả dữ liệu của lần bán kia (BR-106.11).
3. Gói phải đang bán và biến thể chưa xóa: không thì 409 `PACKAGE_NOT_SELLABLE` kèm `reason`.
4. `priceVnd` phải bằng giá hiện tại của gói: không thì 409 `PACKAGE_PRICE_CHANGED` kèm `currentPriceVnd`, không ghi gì (BR-106.5).
5. Chốt giá trị: giá, số buổi, hạn, phí hủy hiện hành và giá lẻ của biến thể ở chi nhánh bán, không gồm phụ thu cấp (BR-106.6).
6. `cash`, `card`: lần bán và khoản `succeeded`, tạo gói của khách (`expiresOn` theo BR-106.8), bút toán `package_sold`, nhật ký `package.sold` (BR-106.7). `transfer`: lần bán và khoản `pending`, `provider.createPayment` cho mã chuyển khoản; chưa có gói, chưa ghi sổ.

Trả 201:

```json
{
  "sale": { "id": "019d…", "status": "succeeded", "method": "cash", "priceVnd": 700000, "tenderedVnd": 1000000, "changeVnd": 300000, "transfer": null },
  "customerPackage": { "id": "019e…", "state": "active", "sessionsTotal": 10, "sessionsLeft": 10, "expiresOn": "2027-05-06" }
}
```

`sale` và `customerPackage` là hình dạng đầy đủ, rút gọn ở ví dụ. Lần bán `transfer` trả `status = 'pending'`, `transfer` đủ bốn trường và `customerPackage` là `null`.

## 7. Một lần bán

Tham chiếu: [Một lần bán](./reference/packages/packageSaleGet.mdx)

`GET /v1/tenants/{slug}/package-sales/{id}`

Trả 200 `{ "sale": { … } }`. MH-30 hỏi mỗi 3 giây khi lần bán `pending`, tạm dừng khi thẻ trình duyệt ẩn (BR-106.7). Lần bán của cơ sở khác hay chi nhánh ngoài phạm vi của người gọi: 404 `NOT_FOUND`.

## 8. Hủy lần bán

Tham chiếu: [Hủy lần bán](./reference/packages/packageSaleCancel.mdx)

`POST /v1/tenants/{slug}/package-sales/{id}/cancel`

Thân rỗng `{}`. Sau các bước chung, khóa lần bán rồi khoản:

1. Lần bán không `pending`: 409 `PACKAGE_SALE_NOT_PENDING` kèm `saleStatus`.
2. Lần bán và khoản thành `cancelled` (`cancelled_at`, `cancelled_by`); sổ không đổi; không ghi nhật ký (BR-106.10).

Trả 200 `{ "sale": { … } }`. Tiền chuyển khoản về sau khi đã hủy được ghi rồi hoàn đủ ([Thanh toán cọc #3](./payments.md#3-webhook-thanh-toán), BR-106.9).

## 9. Giả lập chuyển khoản

Tham chiếu: [Giả lập chuyển khoản bán gói](./reference/packages/packageSimulateSimulate.mdx)

`POST /v1/tenants/{slug}/package-sales/{id}/simulate`

Chỉ khi `PAYMENT_SIMULATOR=true`; tắt thì 404 `NOT_FOUND` như route không tồn tại. Thân `{ "repeat": 1 }` (`repeat` nguyên từ 1 đến 10, mặc định 1; ngoài khoảng `OUT_OF_RANGE`). Lần bán `pending` hay `cancelled` (để thử tiền về muộn) đưa `repeat` việc `payment-webhook` vào hàng đợi như [Hóa đơn #11](./invoices.md#11-giả-lập-chuyển-khoản); khoản đã `succeeded`: 409 `PAYMENT_ALREADY_PAID`. Trả 202 `{ "queued": 1 }`.

## 10. Gói của một khách

Tham chiếu: [Gói của một khách](./reference/packages/customerPackagesList.mdx)

`GET /v1/tenants/{slug}/customers/{customerId}/packages`

Trả 200 `{ "items": [ … ] }`, mỗi phần tử là `customerPackage`, mới nhất trước (`purchasedAt` giảm dần, rồi `id`). Không phân trang. Khách chưa có gói: `items` rỗng. Khách của cơ sở khác hay không có: 404 `NOT_FOUND`. Đọc `sessionsUsed` và `sessionsHeld` trong một câu lệnh (BR-106.30).

## 11. Một gói của khách

Tham chiếu: [Một gói của khách](./reference/packages/customerPackagesDetail.mdx)

`GET /v1/tenants/{slug}/customers/{customerId}/packages/{id}`

Trả 200 `{ "package": { … } }` là `customerPackage` kèm `usages`.

## 12. Gia hạn

Tham chiếu: [Gia hạn gói](./reference/packages/packageExtendExtend.mdx)

`POST /v1/tenants/{slug}/customers/{customerId}/packages/{id}/extensions`

```json
{ "days": 30, "reason": "Khách đi công tác", "expiresOn": "2027-02-05" }
```

Sau các bước chung, khóa dòng gói (BR-106.30):

1. Schema (BR-106.25): `days` nguyên từ 1 đến 90 (`OUT_OF_RANGE`; không nguyên `INVALID_VALUE`); `reason` 1 đến 200 ký tự sau khi cắt khoảng trắng (`REQUIRED`, `TOO_LONG`); `expiresOn` là ngày `YYYY-MM-DD` (`REQUIRED`, `INVALID_VALUE`).
2. Gói đã hoàn hay hết buổi: 409 `PACKAGE_NOT_EXTENDABLE` kèm `reason`.
3. `expiresOn` khác hạn hiện tại: 409 `PACKAGE_STALE` kèm `currentExpiresOn`, không ghi gì.
4. Hạn mới: gói còn hạn thì hạn cũ cộng `days`; gói đã hết hạn thì hôm nay của gói (theo múi giờ chi nhánh bán) cộng `days`. `Clock.now()` lấy sau khóa. Ghi `package.extended` (`days`, `reason`, hạn cũ và mới) cùng transaction; không bút toán.

Trả 200 `{ "package": { … } }`.

## 13. Hoàn gói

Tham chiếu: [Hoàn gói](./reference/packages/packageRefundRefund.mdx)

`POST /v1/tenants/{slug}/customers/{customerId}/packages/{id}/refunds`

```json
{ "reason": "Khách chuyển đi nơi khác", "expectedAmountVnd": 490000, "idempotencyKey": "0195c8a2-3e1b-7d4a-9f20-6a1c5b0d9e55" }
```

Sau các bước chung:

1. Schema (BR-106.26): `reason` 1 đến 200 ký tự sau khi cắt khoảng trắng (`REQUIRED`, `TOO_LONG`); `expectedAmountVnd` nguyên không âm, số hoàn mà người dùng đang thấy ở `refundPreview.amountVnd` (`REQUIRED`, `INVALID_VALUE`, `OUT_OF_RANGE`); `idempotencyKey` như #6.
2. Khóa dòng gói (BR-106.30). Các bước sau, và giờ của `Clock`, chỉ xét khi đã giữ khóa.
3. Gửi lại cùng khóa và cùng nội dung (gói, lý do đã cắt khoảng trắng; `expectedAmountVnd` không so lại): 200 trả thân của lần đầu; khác nội dung: 409 `IDEMPOTENCY_KEY_REUSED`, kể cả khi hai yêu cầu cùng lúc.
4. Gói đã hoàn hay không còn buổi chưa dùng: 409 `PACKAGE_NOT_REFUNDABLE` kèm `reason`. Gói đang giữ buổi: 409 `PACKAGE_HAS_HELD_SESSIONS` kèm `sessionsHeld`. Không ghi gì ở các lỗi này.
5. Tính số hoàn và phần giữ (BR-106.27). `expectedAmountVnd` khác số vừa tính: 409 `PACKAGE_REFUND_CHANGED` kèm `currentAmountVnd` và `currentForfeitedVnd`, không ghi gì; màn đọc lại gói và không tự gửi lại (BR-106.28).
6. Ghi `package_refunds`, đặt gói `refunded`, bút toán `package_refunded`, nhật ký `package.refunded`, cùng một transaction (BR-106.28).

Trả 201:

```json
{
  "refund": { "id": "01a1…", "amountVnd": 490000, "forfeitedVnd": 70000, "usedSessions": 2, "reason": "Khách chuyển đi nơi khác", "createdAt": "2026-11-21T03:00:00.000Z", "createdBy": { "id": "0191…", "name": "Hùng" } },
  "package": { "id": "019e…", "state": "refunded", "sessionsUsed": 2, "deferredVnd": 0 }
}
```

`package` là hình dạng `customerPackage` đầy đủ, rút gọn ở ví dụ.

## Phần mở rộng của các nhóm khác

| Nhóm | Thay đổi | Quy tắc |
|---|---|---|
| [Hóa đơn](./invoices.md) #12 (mới) | `PUT` dòng `…/lines/{lineId}/package` chọn hay bỏ chọn buổi gói cho dòng dịch vụ; thêm `PACKAGE_NEEDS_CUSTOMER`, `PACKAGE_NOT_USABLE`, `PLAN_FEATURE_REQUIRED` | BR-106.15 |
| [Hóa đơn](./invoices.md) #3 và `invoice` | Dòng có `variantId` và `package`; `totals` thêm `packageVnd` | BR-106.16, BR-106.23 |
| [Hóa đơn](./invoices.md) #9 | Kiểm lại gói, trừ buổi, giữ buổi khi có chuyển khoản; thêm `PACKAGE_NOT_USABLE`, `PLAN_FEATURE_REQUIRED` | BR-106.18 đến BR-106.20 |
| [Hóa đơn](./invoices.md) #5 đến #8 | Tạm tính gồm dòng dùng buổi; giảm giá tính trên tạm tính trừ buổi gói | BR-106.16 |
| [Thanh toán cọc](./payments.md#3-webhook-thanh-toán) #3 | Khoản chuyển khoản của lần bán dùng chung webhook và mã chuyển khoản; `result` là `collected` (lần bán `pending`) hay `refunded` (lần bán đã `cancelled`) | BR-106.9 |
| [Nhật ký thao tác](./audit-log.md) | Tám mã mới: `package.created`, `package.updated`, `package.fee_updated`, `package.sold`, `package.sale_refunded`, `package.session_used`, `package.extended`, `package.refunded` | BR-106.34 |
| [Hoàn tiền](./refunds.md) #5 | Trả lại buổi gói (`kind = 'session'`) cho dòng dùng buổi của hóa đơn đã thu; buổi đã trả không tính vào `sessionsUsed`; thêm `reversedAt` ở `usages` | BR-107.16 đến BR-107.19 |

## Công việc nền

| Hàng đợi (BullMQ) | Ghi khi | Việc làm |
|---|---|---|
| `payment-webhook` | #9 | Ký và gửi `repeat` webhook tới [#3 của Thanh toán cọc](./payments.md#3-webhook-thanh-toán); chỉ khi `PAYMENT_SIMULATOR=true` |
| `refund-pay` | Outbox `refund.approved` sau commit | Hoàn đủ khoản chuyển khoản của lần bán đã hủy, như hoàn cọc (BR-102.37) |

## Sự kiện outbox của nhóm này

| Sự kiện | Ghi khi | Xử lý |
|---|---|---|
| `payment.succeeded` | Webhook của lần bán đã `cancelled` (nhánh `refunded`) | Mang `paymentId`, `amountVnd`, `paidAt`, `purpose = 'package_sale'`, `packageSaleId`, không có `appointmentId`; không ghi sổ từ sự kiện (BR-104.2) |
| `refund.approved`, `refund.done` | Khoản hoàn tự động của lần bán đã hủy | Như [Thanh toán cọc](./payments.md#sự-kiện-outbox-của-nhóm-này) |
| `invoice.paid` | Thu xong hóa đơn có dòng dùng buổi | Mang thêm `totals.packageVnd` và `packageUse` ở dòng dùng buổi (BR-106.23) |

Bán gói, gia hạn và hoàn gói thành công không ghi sự kiện: sổ ghi cùng transaction và nhật ký là bản ghi của việc đó.

## Thử trong Scalar

Dữ liệu mẫu ở `scripts/seed.ts` (id cố định): `toc-may` có ba gói ("Gói 10 lần gội sấy" 700.000 ₫ 180 ngày, "Gói 5 lần gội sấy" 380.000 ₫ 90 ngày, "Gói 3 lần nhuộm phủ bạc" 1.350.000 ₫ 365 ngày đang ngừng bán), phí hủy gói 50.000 ₫, và chị Lê Thu Hà đã mua một "Gói 10 lần gội sấy" bằng tiền mặt hai mươi ngày trước, dựng như nghiệp vụ ghi: lần bán, khoản, gói của khách, bút toán `package_sold` (tiền vào `cash`, vào `deferred_revenue` của gói, không vào `revenue`). Chị Quyên (`quyen@example.com`) chưa có gói. Mọi tài khoản nhân sự mẫu có mật khẩu `123456`: Chính (`chinh@tocmay.vn`, chủ), Hùng (`hung@tocmay.vn`, quản lý Quận 3), Thu (`linh.pham@email.vn`, lễ tân Quận 3). Các ca đổi dữ liệu; `db:seed -- --reset` đưa về như ban đầu. #9 chỉ có khi `PAYMENT_SIMULATOR=true`; tiền về qua hàng đợi nên kết quả thấy ở #7 sau vài giây.

| Ca | Gọi bằng | Thân | Kết quả |
|---|---|---|---|
| Đọc gói | `linh.pham@email.vn` | #1 | 200, hai gói đang bán trước, gói ngừng bán sau |
| Giá lẻ ở chi nhánh | `linh.pham@email.vn` | #1 `?branchId=` chi nhánh Quận 3 | 200, `retailVnd` là giá của biến thể ở chi nhánh đó |
| Tạo gói | `chinh@tocmay.vn` | #2 "Gói 12 lần gội sấy" | 201, `unitVnd` 66.666; nhật ký `package.created` |
| Giá sai bội | `chinh@tocmay.vn` | #2 `priceVnd` 700.500 | 400 `INVALID_VALUE` ở `priceVnd` |
| Trùng tên | `chinh@tocmay.vn` | #2 tên gói đang bán viết hoa | 409 `NAME_TAKEN` |
| Sửa phí hủy | `chinh@tocmay.vn` | #5 `cancelFeeVnd` 100.000 | 200; nhật ký `package.fee_updated` |
| Lễ tân sửa phí | `linh.pham@email.vn` | #5 | 403 `FORBIDDEN` |
| Bán tiền mặt | `linh.pham@email.vn` | #6 chị Quyên, "Gói 10 lần gội sấy", `tenderedVnd` 1.000.000 | 201, `changeVnd` 300.000, gói `active` 10 buổi; sổ: `cash` +700.000, `deferred_revenue` của gói −700.000 |
| Bán bằng thẻ | `linh.pham@email.vn` | #6 chị Quyên, "Gói 5 lần gội sấy", `card` | 201, không `tenderedVnd` |
| Bán chuyển khoản | `linh.pham@email.vn` | #6 chị Quyên, "Gói 10 lần gội sấy", `method` `transfer` (ví dụ `chuyen-khoan`) | 201, `sale.status` `pending`, `transfer` có `providerRef`, `transferContent` "SP {mã}" và `qrPayload`; `customerPackage` `null`; sổ và nhật ký không đổi |
| Tiền về | `linh.pham@email.vn` | #9 của lần bán vừa tạo, rồi #7 | 202 `{ "queued": 1 }`; #7 `succeeded` có `customerPackageId`; gói `active` 10 buổi, hạn tính từ ngày tiền về; sổ `package_sold`; nhật ký `package.sold` của lễ tân |
| Tiền về nhiều lần | `linh.pham@email.vn` | #9 của một lần bán `pending`, `{ "repeat": 10 }` | 202 `{ "queued": 10 }`; một webhook `collected`, chín `duplicate`; một gói |
| Hủy lần bán | `linh.pham@email.vn` | #8 của một lần bán `pending` | 200, `status` `cancelled`, `cancelledAt`; không gói, sổ và nhật ký không đổi |
| Hủy lần bán đã xong | `linh.pham@email.vn` | #8 của lần bán tiền mặt hay đã có tiền về | 409 `PACKAGE_SALE_NOT_PENDING` kèm `saleStatus` `succeeded` |
| Tiền về muộn | `linh.pham@email.vn` | #9 của lần bán đã hủy | 202; webhook `refunded`: một khoản hoàn 100% "Tiền mua gói về muộn, hoàn 100%", không gói, không thư; nhật ký `package.sale_refunded` của "Hệ thống" |
| Giả lập khi tiền đã về | `linh.pham@email.vn` | #9 của lần bán đã `succeeded` | 409 `PAYMENT_ALREADY_PAID` |
| `repeat` sai | `linh.pham@email.vn` | #9 `{ "repeat": 11 }` | 400 `OUT_OF_RANGE` ở `repeat` |
| Giá đã đổi | `linh.pham@email.vn` | #6 `priceVnd` 650.000 | 409 `PACKAGE_PRICE_CHANGED` kèm `currentPriceVnd` 700.000, không ghi gì |
| Gói ngừng bán | `linh.pham@email.vn` | #6 "Gói 3 lần nhuộm phủ bạc" | 409 `PACKAGE_NOT_SELLABLE` `reason` `stopped` |
| Gửi lại | `linh.pham@email.vn` | #6 hai lần cùng `idempotencyKey` | 201 rồi 200 cùng lần bán |
| Gói của khách | `linh.pham@email.vn` | #10 của Lê Thu Hà | 200, một gói `active`, `deferredVnd` 700.000, `refundPreview` 650.000 hoàn và 50.000 giữ |
| Khách chưa có gói | `linh.pham@email.vn` | #10 của chị Quyên | 200, `items` rỗng |
| Gia hạn | `linh.pham@email.vn` | #12 gói của chị Hà, `days` 30, `expiresOn` là hạn đọc ở #10 | 200, `expiresOn` cộng 30 ngày, `state` `active`; nhật ký `package.extended`; sổ không đổi |
| Hạn đã đọc đã cũ | `linh.pham@email.vn` | #12 `expiresOn` khác hạn hiện tại của gói | 409 `PACKAGE_STALE` kèm `currentExpiresOn`, không ghi gì; gửi lại với hạn đó thì 200 |
| Gia hạn quá 90 ngày | `linh.pham@email.vn` | #12 `days` 91 | 400 `OUT_OF_RANGE` ở `days` |
| Lễ tân hoàn gói | `linh.pham@email.vn` | #13 | 403 `FORBIDDEN` |
| Lý do rỗng | `hung@tocmay.vn` | #13 `reason` là một dấu cách | 400 `REQUIRED` ở `reason` |
| Số hoàn đã đổi | `hung@tocmay.vn` | #13 gói của chị Hà, `expectedAmountVnd` 1 ₫, ví dụ `so-hoan-da-doi` | 409 `PACKAGE_REFUND_CHANGED` kèm `currentAmountVnd` 650.000 và `currentForfeitedVnd` 50.000, không ghi gì |
| Hoàn gói | `hung@tocmay.vn` | #13 gói của chị Hà, chưa dùng buổi nào, `expectedAmountVnd` 650.000, ví dụ `hoan-goi` | 201, hoàn 650.000 ₫ và giữ 50.000 ₫; `package.state` `refunded`, `deferredVnd` 0; sổ: `deferred_revenue` của gói +700.000, `cash` −650.000, `package_forfeited` −50.000; nhật ký `package.refunded` của Hùng |
| Hoàn gửi lại | `hung@tocmay.vn` | #13 cùng `idempotencyKey` và cùng lý do | 200 cùng thân, không ghi thêm |
| Hoàn lần hai | `hung@tocmay.vn` | #13 khóa khác, `expectedAmountVnd` 650.000 | 409 `PACKAGE_NOT_REFUNDABLE` `reason` `already_refunded` |
| Thiếu số hoàn | `hung@tocmay.vn` | #13 không có `expectedAmountVnd` | 400 `REQUIRED` ở `expectedAmountVnd` |
| Gia hạn gói đã hoàn | `linh.pham@email.vn` | #12 gói vừa hoàn | 409 `PACKAGE_NOT_EXTENDABLE` `reason` `refunded` |
