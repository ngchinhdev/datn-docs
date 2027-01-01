---
title: Quy ước API
description: Địa chỉ, xác thực, định dạng lỗi và cách đọc các trang API.
---

## Nguồn của tài liệu API

- **Schema** (tham số, body, kiểu trả về) sinh từ code: NestJS cùng schema Zod trong `packages/shared`, xuất ra `openapi.json`. Không viết tay schema ở đây.
- Khi chạy `apps/api`, giao diện **Scalar** ở `http://localhost:4000/docs` cho gọi thử từng endpoint (T-19).
- Các trang trong mục API này viết phần code không tự nói ra được: quyền, lỗi nghiệp vụ, quy tắc nghiệp vụ, thứ tự xử lý. Bảng tham chiếu đầy đủ từng endpoint (đường dẫn, tham số, thân yêu cầu, phản hồi) nằm ở nhóm [Tham chiếu](./reference/index.md), sinh từ `openapi.json` (T-19).

## Địa chỉ

| Môi trường | Trình duyệt gọi | API thật |
|---|---|---|
| Dev | `http://localhost:3000/api/v1/...` | `http://localhost:4000/v1/...` |
| Triển khai | `https://sapio.vn/api/v1/...`, `https://admin.sapio.vn/api/v1/...` | `api.sapio.vn/v1/...` |

Trình duyệt chỉ gọi `/api/*` **cùng origin** với trang. Next.js chuyển tiếp sang API (T-20), nên cookie phiên thuộc về tên miền của trang và không cần CORS.

## Xác thực

| Ai | Cách | Cookie |
|---|---|---|
| Nhân sự | Phiên, sau `POST /v1/auth/login` hoặc `POST /v1/signup/account` | `__Host-sapio_session`: `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, không có `Domain` |
| Quản trị nền tảng | Phiên, sau `POST /v1/platform/auth/login` | `__Host-sapio_admin`: như trên nhưng `SameSite=Strict` |
| Khách của cơ sở | Phiên tạo khi xác nhận lịch hoặc đăng nhập bằng mã email (BR-16, BR-101.4, [T-24](../decisions/t24-customer-otp-and-session.md)) | `__Host-sapio_customer`: `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, không có `Domain`, 30 ngày; chỉ trên tên miền con của cơ sở |
| Khách chưa đăng nhập | Không cần phiên; route `/v1/sites/{slug}/...` qua `SiteGuard` ([T-23](../decisions/t23-customer-site-api.md)) | `__Host-sapio_hold` khi đang giữ chỗ |
| Provider thanh toán | Không phiên, không cookie: chữ ký HMAC-SHA256 của thân thô trong header `X-Sapio-Signature` ([Thanh toán cọc](./payments.md#3-webhook-thanh-toán)); gọi từ máy chủ nên không có `Origin` | Không |
| Nhân sự, kênh realtime | Socket.IO cùng origin; bắt tay gửi cookie phiên nhân sự, kiểm `Origin` như request ghi ([Lịch lễ tân](./front-desk.md#realtime)) | `__Host-sapio_session` |

- Token phiên là 32 byte ngẫu nhiên. Máy chủ chỉ lưu SHA-256 của token (T-08).
- Request đổi dữ liệu (`POST`, `PUT`, `PATCH`, `DELETE`) được kiểm nguồn gốc theo thứ tự:
  1. Có `Sec-Fetch-Site`: nhận `same-origin` và `none`, từ chối giá trị khác.
  2. Không có `Sec-Fetch-Site`, có `Origin`: nhận khi `Origin` cùng host với request hoặc thuộc danh sách tin cậy; không thì từ chối.
  3. Không có cả hai header: **cho qua**.
  Từ chối trả 403 `ORIGIN_NOT_ALLOWED`. Trình duyệt luôn gửi ít nhất một trong hai header khi trang web gọi tới, nên request thiếu cả hai đến từ client không phải trình duyệt (Server Component, curl, Scalar, test), không phải từ trang của kẻ tấn công.
- Route của một cơ sở có slug trong đường dẫn (`/v1/tenants/{slug}/...`). Máy chủ kiểm membership rồi mới đặt `app.tenant_id` cho RLS (T-07, T-15). Chi tiết ở mục "Quyền theo cơ sở và vai trò".

## Lỗi

Mọi lỗi theo Problem Details (RFC 9457), `Content-Type: application/problem+json`. Thân lỗi không có `type`, `title` và `instance`:

```json
{
  "status": 400,
  "code": "VALIDATION_FAILED",
  "detail": "Thông tin chưa hợp lệ.",
  "errors": [{ "field": "password", "code": "REQUIRED", "message": "Nhập mật khẩu." }],
  "requestId": "0193a5c2-7e4b-7d2a-9c1e-5b8f3a6d2e10"
}
```

| Trường | Có khi | Nghĩa |
|---|---|---|
| `status` | Luôn | Mã HTTP, từ 400 đến 599 |
| `code` | Luôn, kể cả lỗi 500 | Mã lỗi nghiệp vụ, viết `UPPER_SNAKE_CASE`, **không đổi** sau khi đã dùng. Giao diện chọn cách xử lý theo `code` |
| `detail` | Luôn | Một câu tiếng Việt cố định theo `code`, giao diện hiện thẳng được. Không chứa giá trị thay đổi: giá trị đó nằm ở trường thêm |
| `errors` | Chỉ với 400 `VALIDATION_FAILED` | Mỗi lỗi một trường, xem dưới |
| `requestId` | Luôn | UUIDv7 của request, bằng header `X-Request-Id`. Giao diện hiện nó làm mã tra cứu khi gặp lỗi máy chủ (BR-79) |
| Trường thêm | Tùy `code` | Như `remainingAttempts`, `lockedUntil`; ghi trong trang của từng endpoint |

Mỗi phần tử của `errors`:

| Trường | Nghĩa |
|---|---|
| `field` | Tên trường, nối bằng dấu chấm: `email`, `items.0.serviceId`. Lỗi của cả body có `field` là `body` |
| `code` | Mã theo trường, bảng dưới |
| `message` | Câu tiếng Việt cho trường đó, giao diện hiện dưới ô nhập |

Mã theo trường:

| `code` | Khi |
|---|---|
| `REQUIRED` | Thiếu trường, giá trị `null`, hoặc chuỗi rỗng ở trường bắt buộc có giá trị |
| `INVALID_EMAIL` | Sai định dạng email |
| `TOO_SHORT` | Ngắn hơn mức tối thiểu (trừ trường hợp `REQUIRED`) |
| `TOO_LONG` | Dài hơn mức tối đa |
| `TOO_COMMON` | Mật khẩu nằm trong danh sách mật khẩu phổ biến (BR-73.3) |
| `OUT_OF_RANGE` | Số ngoài khoảng cho phép của trường (BR-101.44); số trong khoảng nhưng sai bội số là `INVALID_VALUE` |
| `INVALID_VALUE` | Mọi lỗi còn lại: sai kiểu, sai dạng, ngoài danh sách cho phép |

Câu `detail` của từng `code` và câu `message` của từng mã theo trường (kể cả câu riêng của trường `email`, `password`) nằm ở `packages/shared/src/errors.ts`. API và web dùng chung file đó.

Header `X-Request-Id` có ở mọi phản hồi, kể cả 2xx. Máy chủ tự sinh cho mỗi request và bỏ qua giá trị client gửi. Log lỗi 5xx ghi kèm `requestId`.

Lỗi dùng chung:

| Status | `code` | Khi nào |
|---|---|---|
| 400 | `VALIDATION_FAILED` | Body hoặc tham số sai schema, hoặc body không đọc được |
| 401 | `UNAUTHENTICATED` | Không có phiên, hoặc phiên đã hết hạn hay bị thu hồi |
| 402 | `SUBSCRIPTION_EXPIRED` | Gói của cơ sở đã hết hạn (BR-82); chỉ nhóm Gói Sapio còn dùng được |
| 403 | `FORBIDDEN` | Có phiên và là thành viên của cơ sở, nhưng vai trò không nằm trong danh sách của route |
| 403 | `ORIGIN_NOT_ALLOWED` | Header `Origin` không thuộc danh sách tin cậy |
| 403 | `EMAIL_NOT_VERIFIED` | Phiên của tài khoản chưa xác thực email gọi endpoint ngoài bước xác thực ([Đăng ký cơ sở](./signup.md)) |
| 403 | `TENANT_LOCKED` | Cơ sở bị quản trị nền tảng khóa (BR-75) |
| 403 | `PLAN_FEATURE_REQUIRED` | Gói của cơ sở không có tính năng của route (BR-87). Trường thêm `feature`: một trong `multi_branch`, `packages_wallet`, `commission`, `full_reports`, `chatbot` |
| 403 | `PLAN_LIMIT_REACHED` | Việc làm vượt giới hạn của gói, như số chi nhánh. Trường thêm `limit` (tên giới hạn, `branches`) và `max` |
| 404 | `NOT_FOUND` | Không có tài nguyên, không thuộc cơ sở của phiên, hoặc tài khoản không phải thành viên của cơ sở trong đường dẫn |
| 410 | `RESET_LINK_INVALID` | Link đặt lại mật khẩu đã dùng, hết hạn, đã bị thay hoặc không có. Câu `detail`: "Link không còn dùng được." |
| 429 | `RATE_LIMITED` | Gọi quá nhiều lần. Có header `Retry-After` (giây) |
| 500 | `INTERNAL_ERROR` | Lỗi máy chủ. Thân lỗi không chứa chi tiết nào của lỗi |
| 503 | `SERVICE_BUSY` | Không có kết nối tới cơ sở dữ liệu trong thời gian chờ (2 giây), thường do nhiều yêu cầu đến cùng lúc. Yêu cầu chưa ghi gì. Có header `Retry-After` (giây). Câu `detail`: "Hệ thống đang bận. Thử lại sau giây lát." |

## Quyền theo cơ sở và vai trò

Mọi route có `{slug}` (`/v1/tenants/{slug}/...`) đi qua một guard dùng chung, `TenantGuard`. Mỗi route khai báo vai trò được gọi bằng decorator `@Roles('owner')` hay `@Roles('owner', 'manager')`; route có `{slug}` mà thiếu `@Roles` làm API không khởi động, để không route nào quên kiểm vai trò. Guard làm các bước dưới đây theo thứ tự và dừng ở bước đầu tiên không qua:

| Bước | Kiểm | Không qua |
|---|---|---|
| 1 | Có phiên cửa `staff` còn hiệu lực | 401 `UNAUTHENTICATED` |
| 2 | Email của phiên đã xác thực | 403 `EMAIL_NOT_VERIFIED` |
| 3 | `slug` là slug hiện tại của một cơ sở, và tài khoản có membership chưa gỡ ở cơ sở đó | 404 `NOT_FOUND`, giống nhau cho slug không có và slug không thuộc tài khoản, để không lộ slug có tồn tại |
| 4 | `role` của membership nằm trong `@Roles(...)` của route | 403 `FORBIDDEN` |
| 5 | Cơ sở không bị khóa (BR-75) | 403 `TENANT_LOCKED` |
| 6 | Gói còn hạn, tính từ `Clock.now()` (BR-82, T-17) | 402 `SUBSCRIPTION_EXPIRED` |
| 7 | Route có `@RequiresFeature('...')`: gói có tính năng đó | 403 `PLAN_FEATURE_REQUIRED` |

- Qua bước 4, guard đặt `app.tenant_id` cho RLS (T-07) và đưa `{ user, tenant, role }` vào ngữ cảnh request. Mọi truy vấn nghiệp vụ sau đó đi qua `withTenant()`.
- Bước 5 và 6 không áp cho nhóm Gói Sapio, vì đó là đường duy nhất còn dùng được khi gói hết hạn (BR-82).
- Giới hạn định lượng của gói (số chi nhánh) không nằm ở guard: dịch vụ ứng dụng kiểm trong transaction đã khóa `subscriptions`, để hai yêu cầu cùng lúc không vượt giới hạn, và trả 403 `PLAN_LIMIT_REACHED`.
- Phiên của quản trị nền tảng (cookie `__Host-sapio_admin`) không dùng được ở các route này: guard không thấy phiên cửa `staff` nên dừng ở bước 1 (BR-89).
- Một tài khoản có đúng một vai trò ở mỗi cơ sở (BR-78), nên bước 4 so một giá trị.

## Thời gian, tiền, ID

- Thời gian là chuỗi ISO 8601 UTC, ví dụ `2026-11-24T03:15:00.000Z`. Giao diện đổi sang giờ của chi nhánh.
- Tiền là số nguyên VND.
- ID là UUIDv7.

## Các nhóm API

| Nhóm | Trang |
|---|---|
| Xác thực nhân sự và quản trị nền tảng | [Xác thực](./auth.md) |
| Đăng ký cơ sở, xác thực email, tạo cơ sở dùng thử | [Đăng ký cơ sở](./signup.md) |
| Chi nhánh, giờ mở cửa, ngày đặc biệt, loại tài nguyên, tài nguyên | [Chi nhánh và tài nguyên](./branch-settings.md) |
| Nhóm dịch vụ, dịch vụ, biến thể, đoạn, dọn dẹp, giá chi nhánh, phụ thu theo cấp | [Dịch vụ](./services.md) |
| Thành viên, lời mời, cấp nhân viên, hồ sơ và kỹ năng | [Nhân sự](./staff.md) |
| Lưới ca tuần của chi nhánh, lưu ca theo ô (nhân viên, ngày) | [Xếp ca](./shifts.md) |
| Đơn nghỉ: gửi, rút, danh sách, cách xử lý từng lịch bị ảnh hưởng, duyệt, từ chối; trang khách trả lời đề nghị | [Nghỉ phép](./leave.md) |
| Lịch lễ tân: đọc lịch theo ngày, chi tiết lịch hẹn, tìm khách, tạo lịch, khoảng thả hợp lệ, dời giờ và đổi người, ghi nhận khách đồng ý, check-in, không đến, hủy; kênh realtime Socket.IO | [Lịch lễ tân](./front-desk.md) |
| Nhật ký thao tác: danh sách có lọc, danh sách người, xuất CSV | [Nhật ký thao tác](./audit-log.md) |
| Trang khách: danh mục công khai, tìm giờ, giữ chỗ, gửi mã và xác nhận lịch, hồ sơ để điền sẵn | [Đặt lịch (trang khách)](./booking.md) |
| Khách tự đổi, hủy và không đến: đăng nhập và đăng xuất khách, lịch của tôi, giờ trống để đổi, đổi giờ, hủy, đọc và sửa chính sách đặt lịch (hạn X, số lần N, số phút M, K, cọc bắt buộc, mức hoàn cọc), job đánh dấu không đến | [Khách tự đổi, hủy và không đến](./customer-changes.md) |
| Thanh toán cọc: đọc trạng thái khoản cọc của một lịch, giả lập chuyển khoản, webhook thanh toán có chữ ký HMAC, hoàn cọc tự động | [Thanh toán cọc](./payments.md) |
| Hóa đơn: hoàn thành lịch tạo hóa đơn nháp, danh sách và chi tiết, dòng bán lẻ, giảm giá, thu tiền, hủy lần thu, giả lập chuyển khoản | [Hóa đơn](./invoices.md) |
| Ví: mức tặng, số dư và sổ ví của khách, nạp ví, hủy lần nạp, giả lập chuyển khoản, rút tiền thật | [Ví](./wallet.md) |
| Gói liệu trình: cấu hình gói và phí hủy, bán gói, hủy lần bán, giả lập chuyển khoản, gói của khách, gia hạn, hoàn gói; chọn buổi gói ở [Hóa đơn #12](./invoices.md#12-chọn-buổi-gói-cho-dòng) | [Gói liệu trình](./packages.md) |
| Hoàn tiền: danh sách, chi tiết và số chờ duyệt, khoản hoàn của một hóa đơn, tạo yêu cầu hoàn tiền hay trả lại buổi gói, duyệt, từ chối, thử lại khoản bị kẹt | [Hoàn tiền](./refunds.md) |
