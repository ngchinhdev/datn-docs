---
title: Nhật ký thao tác
description: Danh sách dòng nhật ký có lọc và phân trang theo con trỏ, danh sách người cho ô lọc, xuất CSV. Chỉ chủ cơ sở gọi được.
---

Nghiệp vụ ở [Nhật ký thao tác](../features/audit-log.md). Quy ước chung (cookie, lỗi, `Origin`, guard theo cơ sở và vai trò) ở [Quy ước API](./index.md). Nhóm này chỉ đọc: dòng nhật ký được ghi bởi các thao tác của [Nhân sự](./staff.md) và [Dịch vụ](./services.md), không có endpoint ghi.

## Danh sách

Mọi endpoint có `{slug}` trong đường dẫn (`/v1/tenants/{slug}/...`) và chỉ **chủ cơ sở** (`owner`) gọi được (BR-63.11).

| # | Endpoint | Thành công | Lỗi nghiệp vụ | Quy tắc |
|---|---|---|---|---|
| 1 | `GET /v1/tenants/{slug}/audit-log` | 200 | | BR-63.13, 63.14 |
| 2 | `GET /v1/tenants/{slug}/audit-log/actors` | 200 | | BR-63.15 |
| 3 | `GET /v1/tenants/{slug}/audit-log.csv` | 200 | `AUDIT_EXPORT_TOO_LARGE` | BR-63.16 |

`audit-log.csv` là đường dẫn riêng, không phải `audit-log` kèm `Accept`, để link tải về và `Content-Disposition` rõ ràng.

## Thứ tự chung của mọi endpoint

1. Guard theo cơ sở và vai trò với `@Roles('owner')` ([Quy ước API](./index.md#quyền-theo-cơ-sở-và-vai-trò)): 401 `UNAUTHENTICATED`, 403 `EMAIL_NOT_VERIFIED`, 404 `NOT_FOUND`, 403 `FORBIDDEN`, 403 `TENANT_LOCKED`, 402 `SUBSCRIPTION_EXPIRED`.
2. Tham số sai schema: 400 `VALIDATION_FAILED`. Schema không nhận tham số lạ: tham số thừa báo `INVALID_VALUE` ở chính tham số đó.
3. Đọc trong `withTenant()`; mọi truy vấn có điều kiện `tenant_id` (BR-68.12). Không endpoint nào ghi `audit_logs` (BR-63.16).

## Giới hạn theo phiên

Cùng hạn mức với [Chi nhánh và tài nguyên](./branch-settings.md#giới-hạn-theo-phiên): 300 `GET` mỗi phút, `RATE_LIMITED` kèm `Retry-After`. Cả ba endpoint là `GET`.

## Mã lỗi của nhóm này

| Status | `code` | Trường thêm | Khi nào |
|---|---|---|---|
| 409 | `AUDIT_EXPORT_TOO_LARGE` | `max` | Bộ lọc của #3 khớp hơn 10.000 dòng (BR-63.16). `detail`: "Có quá nhiều dòng để xuất. Thu hẹp khoảng ngày hoặc bộ lọc." |

## Tham số lọc

Dùng chung ở #1 và #3; schema `AuditLogQuerySchema` (#1, thêm `cursor`) và `AuditLogExportQuerySchema` (#3) ở `packages/shared`.

| Tham số | Kiểu | Bắt buộc | Ghi chú |
|---|---|---|---|
| `actor` | uuid hoặc `system` | Không | Một tài khoản, hoặc `system` là dòng do Hệ thống làm (không có người). Bỏ trống là mọi người. Id của cơ sở khác hay không tồn tại trả danh sách rỗng |
| `action` | mã thao tác, lặp được | Không | `?action=invitation.sent&action=member.disabled`: khớp một trong các mã. Chỉ nhận mã trong `AUDIT_ACTIONS` (mã giữ chỗ chưa làm, như `payment.collected`, là `INVALID_VALUE`). Bỏ trống là mọi mã |
| `from` | `YYYY-MM-DD` | Không | Ngày đầu, gồm cả ngày đó |
| `to` | `YYYY-MM-DD` | Không | Ngày cuối, gồm cả ngày đó. Sau `from` hoặc bằng `from`, không thì `INVALID_VALUE` ở `to` |
| `cursor` | string | Không | Chỉ ở #1. Giá trị `nextCursor` của trang trước; chuỗi đục, không đoán, không tự dựng |

Ngày là ngày theo múi giờ của chi nhánh đầu tiên của cơ sở (theo ngày tạo), như hạn mời mỗi ngày (BR-95.32). Mặc định và quy tắc 12 tháng ở BR-63.13, BR-63.14: không có `from`, `to` thì 7 ngày tính đến hôm nay; chỉ có `from` thì đến hôm nay; chỉ có `to` thì 7 ngày kết thúc ở `to`; dòng cũ hơn 12 tháng không bao giờ trả về.

## Hình dạng dùng chung

Một dòng nhật ký:

```json
{
  "id": "0193…",
  "at": "2026-12-10T03:15:00.000Z",
  "actor": { "id": "0193…", "name": "Nguyễn Ngọc Chính", "role": "owner" },
  "action": "service.price_changed",
  "target": { "type": "service", "id": "0193…", "label": "Nhuộm tóc" },
  "data": {
    "variants": [
      {
        "variantId": "0193…",
        "name": "Tóc ngắn",
        "base": { "from": 500000, "to": 520000 },
        "levels": [{ "level": 2, "name": "Thợ chính", "from": 50000, "to": 60000 }]
      }
    ]
  },
  "requestId": "0193a5c2-7e4b-7d2a-9c1e-5b8f3a6d2e10"
}
```

- `at` là UTC (quy ước thời gian của [Quy ước API](./index.md#thời-gian-tiền-id)); giao diện đổi sang giờ chi nhánh.
- `actor` là `null` khi do Hệ thống làm. `actor.name` và `actor.role` là giá trị chụp lúc làm (BR-63.4), không phải tên và vai trò hiện tại. `role` là `owner`, `manager`, `receptionist` hoặc `technician`.
- `target.id` là `null` khi đối tượng không có id; `target.label` là nhãn chụp lúc làm (BR-63.5). `target.type` là `invitation`, `member` hoặc `service`.
- `data` theo schema của từng mã (BR-63.6); hình dạng hai mã đổi giá trị ở [Nội dung một dòng](../features/audit-log.md#nội-dung-một-dòng-br-633-đến-br-636).
- `requestId` là `null` khi thao tác không đến từ request.
- API không trả câu "Chi tiết" đã ghép; client dùng `auditActionLabel` và `auditDetail` của `packages/shared` (BR-63.17).

## 1. Danh sách

`GET /v1/tenants/{slug}/audit-log?actor=&action=&from=&to=&cursor=`

Xử lý, sau các bước chung:

1. Tính khoảng ngày (BR-63.13) và giới hạn 12 tháng (BR-63.14): `at` không trước `Clock.now()` trừ 12 tháng.
2. `cursor` có thì giải ra `(at, id)`; sai dạng: **400** `VALIDATION_FAILED` ở `cursor`. Lấy dòng thỏa bộ lọc, sắp `at` rồi `id` giảm dần, có `(at, id)` nhỏ hơn con trỏ, 51 dòng. Có dòng thứ 51 thì `nextCursor` là `(at, id)` của dòng thứ 50 và dòng thứ 51 bị bỏ.

Trả về 200:

```json
{
  "items": [ /* tối đa 50 dòng như trên */ ],
  "nextCursor": "MDE5M2E1…",
  "range": { "from": "2026-12-06", "to": "2026-12-12", "timeZone": "Asia/Ho_Chi_Minh" }
}
```

`nextCursor` là `null` ở trang cuối. `range` là khoảng ngày đã dùng, kể cả khi lấy mặc định, để giao diện hiện đúng khoảng và đặt lại `from`, `to` khi người dùng chọn "7 ngày" hay "30 ngày".

## 2. Danh sách người

`GET /v1/tenants/{slug}/audit-log/actors`

Không có tham số. Trả về 200:

```json
{
  "items": [
    { "id": "0193…", "name": "Nguyễn Ngọc Chính", "role": "owner", "removed": false },
    { "id": "0194…", "name": "Lan", "role": "technician", "removed": true }
  ],
  "hasSystem": false
}
```

- `items` là mọi tài khoản có ít nhất một dòng trong 12 tháng gần nhất (BR-63.15), mỗi người một lần, sắp theo `name` rồi `id`. `name` và `role` là của dòng mới nhất của người đó.
- `removed` là `true` khi tài khoản không còn là thành viên đang làm của cơ sở (đã gỡ, BR-95.7).
- `hasSystem` là `true` khi có ít nhất một dòng không có người (trong 12 tháng); giao diện chỉ hiện "Hệ thống" ở ô lọc khi đó.

## 3. Xuất CSV

`GET /v1/tenants/{slug}/audit-log.csv?actor=&action=&from=&to=`

Cùng tham số lọc như #1, không có `cursor`.

1. Tính khoảng ngày và 12 tháng như #1.
2. Đếm tối đa 10.001 dòng khớp. Hơn 10.000: **409** `AUDIT_EXPORT_TOO_LARGE` kèm `max = 10000`, chưa gửi byte nào của file.
3. Gửi file theo BR-63.16, sắp `at` rồi `id` giảm dần.

Trả về 200 với:

| Header | Giá trị |
|---|---|
| `Content-Type` | `text/csv; charset=utf-8` |
| `Content-Disposition` | `attachment; filename="nhat-ky-{slug}-{from}-{to}.csv"` (`from`, `to` của khoảng đã dùng) |

Thân bắt đầu bằng BOM UTF-8, rồi dòng tiêu đề `Giờ,Người,Thao tác,Đối tượng,Chi tiết`, rồi mỗi dòng nhật ký một dòng CSV, ngăn bằng CRLF:

```text
Giờ,Người,Thao tác,Đối tượng,Chi tiết
10/12/2026 10:15,Nguyễn Ngọc Chính (Chủ cơ sở),Đổi giá dịch vụ,Nhuộm tóc,Tóc ngắn: giá 500.000 ₫ → 520.000 ₫; phụ thu Thợ chính: 50.000 ₫ → 60.000 ₫
```

Giờ theo múi giờ của chi nhánh đầu tiên, dạng `dd/MM/yyyy HH:mm`; "Hệ thống" ở cột Người không kèm vai trò. Ô bắt đầu bằng `=`, `+`, `-`, `@` hay tab thêm `'` ở đầu.

| Status | `code` | Câu hiển thị (MH-57) |
|---|---|---|
| 409 | `AUDIT_EXPORT_TOO_LARGE` | Hộp thông báo: "Có hơn {max} dòng. Thu hẹp khoảng ngày hoặc bộ lọc rồi xuất lại." |

## Thử trong Scalar

Mọi tài khoản mẫu có mật khẩu `123456`. Dữ liệu mẫu có `toc-may` và `la-sen` như ở [Nhân sự](./staff.md#thử-trong-scalar); mỗi cơ sở mẫu có 60 dòng nhật ký trải trong 10 tháng, gồm đủ sáu mã ghi ngay. Danh sách ca nằm ở `apps/api/src/openapi/examples/audit-log.ts`, và một test chạy từng ca trên dữ liệu mẫu để kiểm kết quả ghi dưới đây. Nhóm này chỉ đọc nên chạy ca nào cũng không đổi dữ liệu.

| Ca | Endpoint | Đăng nhập là | Đầu vào | Kết quả |
|---|---|---|---|---|
| Mặc định | #1 | `chinh@tocmay.vn` | `slug = toc-may` | 200, dòng của 7 ngày gần nhất, mới nhất trước; `range` có `timeZone` `Asia/Ho_Chi_Minh` |
| Lọc nhiều mã | #1 | `chinh@tocmay.vn` | `action = invitation.sent` và `action = invitation.revoked` | 200, chỉ hai mã đó |
| Lọc người | #1 | `chinh@tocmay.vn` | `actor` là id của chủ cơ sở, `from` mười tháng trước | 200, chỉ dòng của chủ cơ sở |
| Trang kế | #1 | `chinh@tocmay.vn` | `from` mười tháng trước; rồi thêm `cursor` là `nextCursor` của lần gọi đó | 200 với 50 dòng và `nextCursor`; rồi 200 với 10 dòng còn lại và `nextCursor` là `null` |
| Mã chưa làm | #1 | `chinh@tocmay.vn` | `action = payment.collected` | 400 `VALIDATION_FAILED`, `action` |
| Ngày ngược | #1 | `chinh@tocmay.vn` | `from = 2026-12-10`, `to = 2026-12-01` | 400 `VALIDATION_FAILED`, `to` |
| Danh sách người | #2 | `chinh@tocmay.vn` | `slug = toc-may` | 200, mỗi người có dòng một lần, `removed` đúng |
| Xuất CSV | #3 | `chinh@tocmay.vn` | `from` mười tháng trước | 200, file có BOM và dòng tiêu đề |
| Quản lý | #1 | `hung@tocmay.vn` | `slug = toc-may` | 403 `FORBIDDEN` |
| Lễ tân | #3 | `linh.pham@email.vn` | `slug = toc-may` | 403 `FORBIDDEN` |
| Không thuộc cơ sở | #1 | `ha.le@lasen.vn` | `slug = toc-may` | 404 `NOT_FOUND` |
