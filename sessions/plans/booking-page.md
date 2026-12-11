# Kế hoạch: trang đặt lịch công khai và xác nhận lịch

Đặc tả chính thức:

- Nghiệp vụ, quy tắc BR-98.1 đến 98.39, tiêu chí AC-350 đến AC-399: `content/docs/features/booking-confirm.md`; dùng thử ở `content/docs/features/booking.md` (BR-97.1, AC-345, AC-346)
- API #5 đến #10: `content/docs/api/booking.md`; quy ước chung `content/docs/api/index.md`
- Màn hình MH-11 đến MH-14: `content/docs/screens/booking.md`
- Bảng: `content/docs/architecture/erd.md` mục 6, 7
- Quyết định: D-17 (`decisions/d17-customer-identity-by-email.md`), T-24 (`t24-customer-otp-and-session.md`), T-23, T-16, T-20, D-13, D-14, D-12
- Mock: `app/mock/(site)/[tenant]/*`; bản vẽ `design/screens/Khach*.dc.html`

Kế hoạch này chỉ chia việc. Trang nào ở trên nói khác kế hoạch thì làm theo trang đó, và báo lại.

## Chia bước

| Bước | Repo, nhánh | Nội dung | AC |
| ---- | ----------- | -------- | -- |
| Đ0 | `datn-docs`, `docs/booking-page-d0` | Tài liệu: trang tính năng, API #5 đến #10, màn hình, D-17, T-24, ERD, kế hoạch này | |
| Đ1 | `datn-saas`, `feat/site-catalog`; `datn-docs`, `docs/booking-page-d1` | API #5 đến #7, `currentSlug` ở 404, dùng thử (R) | AC-345, AC-346 (#3, #4), AC-350 đến 362, AC-372 (#5 đến #7) |
| Đ2a | `datn-saas`, `feat/site-otp`; `datn-docs`, `docs/booking-page-d2a` | Bảng khách, `mode`, mã xác nhận (#8), email mã, đọc phiên khách (#10) | AC-346 (#8), AC-363 đến 366, AC-370, AC-371, AC-372 (#8, #10), AC-390, AC-391 (#10), AC-392 (#10) |
| Đ2b | `datn-saas`, `feat/site-confirm`; `datn-docs`, `docs/booking-page-d2b` | Xác nhận lịch (#9), hồ sơ khách, tạo phiên, outbox, email đã đặt lịch | AC-346 (#9), AC-367 đến 369, AC-372 (#9), AC-373 đến 389, AC-391 (xác nhận), AC-392 (xác nhận) |
| Đ3a | `datn-saas`, `feat/site-web-a`; `datn-docs`, `docs/booking-page-d3a` | Web: tên miền con, MH-10, MH-11, dùng thử, xem thử | AC-393, 394 |
| Đ3b | `datn-saas`, `feat/site-web-b`; `datn-docs`, `docs/booking-page-d3b` | Web: MH-12 bốn bước cho một người, một dịch vụ; đồng hồ giữ chỗ, các lỗi mã, 409 kèm `suggestions`, điền sẵn từ #10; seed cơ sở dùng thử | AC-399 |
| Đ3c | `datn-saas`, `feat/site-web-c`; `datn-docs`, `docs/booking-page-d3c` | Web: MH-13 chuỗi, MH-14 nhóm, `staggered`, chọn thợ riêng từng dịch vụ, `guests` | |
| Đ4 | `datn-saas`, `feat/site-e2e`; `datn-docs`, `docs/booking-page-d4` | Playwright cả luồng (đọc mã qua Mailpit) và axe | AC-395 đến 398 |

Các bước nối tiếp: mỗi bước tách từ `main` sau khi bước trước đã merge.

Chưa làm: đặt cọc và MH-15, đăng nhập khách và Lịch của tôi (MH-16 đến MH-21), email nhắc, đổi và hủy, trợ lý MH-22, mô tả cơ sở và ảnh, mục nhân viên ở MH-11 (xem "Để sau" của trang tính năng).

## Đ1. API danh mục và dùng thử

- `SiteGuard`: bước 4 của T-23 (dùng thử và `POST` có `@SiteBooking()` thì 403 `BOOKING_NOT_OPEN`); 404 của slug cũ còn trong 90 ngày kèm `currentSlug` (BR-98.9).
- Schema Zod của #5 đến #7 ở `packages/shared/src/booking.ts`. Hàm thuần dựng giá "từ" và giá theo cấp dùng lại `anyonePrice`, `priceFrom`, `priceRange` của `shared`.
- #5 đọc `tenants`, `tenant_profiles`, chi nhánh đang dùng, giờ mở cửa, ngày đặc biệt, `booking_policies`, gói. #6 đọc dịch vụ theo nhóm, chỉ những dịch vụ có người đủ điều kiện. #7 dựng đầu vào một lần (`BookingRepository.read`) rồi gọi `findSlots` cho từng người và cho "Bất kỳ ai".
- Giới hạn theo IP của #5 đến #7: một bộ đếm chung, 120 mỗi phút.
- Check route `/v1/sites` (K3) cập nhật: route có `@SiteBooking()` là #1, #2, #7 (và #8, #9 ở Đ2a, Đ2b).
- `pnpm sync:openapi` ở `datn-docs`: trang tham chiếu của nhóm có #5 đến #7; thêm link "Tham chiếu" vào `api/booking.md`.

### Xong khi

- [ ] `pnpm lint && pnpm format:check && pnpm typecheck && pnpm test`, `pnpm test:integration` xanh.
- [ ] AC-345, AC-346 (phần #3, #4), AC-350 đến 362, AC-372 (#5 đến #7) có test; AC-357 kiểm chuỗi thân không chứa họ tên đầy đủ, mã nhân viên, số điện thoại.
- [ ] Check route `/v1/sites` xanh.
- [ ] Trang tham chiếu API có #5 đến #7.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

## Đ2a. Bảng, mã xác nhận (#8), đọc phiên khách (#10)

- Migration: `customers`, `customer_sessions`, `otp_requests` (RLS ENABLE và FORCE, khóa ngoại kèm `tenant_id`, `check (email = lower(email))`, chỉ mục `otp_requests (tenant_id, email, created_at desc)`); `appointments` thêm `mode` (mặc định `chain`; điền cho các giữ chỗ đang có), `contact_name`, `contact_phone_e164`, khóa ngoại `customer_id`; `booking_policies` thêm `otp_ttl_minutes` (10), `otp_max_attempts` (5).
- #2 và #3 trả thêm `mode`. Sửa schema `shared`.
- `OtpChannel` với bản email; mẫu email mã (MH-23) qua hàng đợi mail.
- #8: giữ chỗ hiện tại, mã 6 số, gửi lại 60 giây, 5 mã mỗi giờ, giới hạn theo IP.
- Guard đọc phiên khách (cookie `__Host-sapio_customer`, `tenant_id` phải khớp) và #10. Test #10 tạo phiên bằng dữ liệu mẫu, chưa qua #9.
- `pnpm sync:openapi`.

### Xong khi

- [ ] Như Đ1, cộng `pnpm test:e2e` của API.
- [ ] AC-346 (#8), AC-363 đến 366, AC-370, AC-371, AC-372 (#8, #10), AC-390, AC-391 (#10), AC-392 (#10) có test; không mock DB.
- [ ] Email mã đọc qua Mailpit trong test tích hợp.
- [ ] Trang tham chiếu API có #8 và #10.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

## Đ2b. Xác nhận lịch (#9), hồ sơ khách, phiên, outbox, email đã đặt lịch

- Domain thuần: chọn hồ sơ khách (BR-98.27 đến 98.29), kiểm mã (BR-98.21), kế hoạch xác nhận. Không import Nest hay Drizzle.
- #9 trong một transaction (BR-98.22); số lần sai của mã ghi ở transaction riêng, commit trước phần còn lại (BR-98.21).
- Tạo phiên khách, đặt cookie, xóa cookie giữ chỗ (BR-98.33, BR-98.34).
- Outbox: bảng sự kiện, ghi trong transaction của #9, worker chuyển sang hàng đợi mail (T-09).
- Email đã đặt lịch (MH-23) kèm `.ics`, một email cho cả nhóm.
- `pnpm sync:openapi`.

### Xong khi

- [ ] Như Đ2a.
- [ ] AC-346 (#9), AC-367 đến 369, AC-372 (#9), AC-373 đến 389, AC-391 và AC-392 (phần xác nhận) có test; AC-374 chèn lỗi ghi outbox; AC-387 hai xác nhận song song; không mock DB.
- [ ] Email đã đặt lịch đọc qua Mailpit trong test tích hợp.
- [ ] Trang tham chiếu API có #9.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

## Đ3a. Web: tên miền con, MH-10, MH-11, dùng thử và xem thử

- `proxy.ts`: rewrite `{slug}.<domain>` (dev: `{slug}.localhost:3000`) vào route nhóm của trang khách; host gốc và các đường dẫn khác giữ nguyên (T-16). Tên miền gốc lấy từ biến môi trường.
- Tải #5 ở server một lần cho mỗi request: slug cũ chuyển hướng 308 theo `currentSlug` (AC-394); slug lạ, cơ sở bị khóa, gói hết hạn, dùng thử theo MH-10 và BR-98.39 (AC-393); `noindex` khi cơ sở không nhận đặt lịch.
- MH-11 theo `content/docs/screens/booking.md`, dùng Sapio (`tokens.css`, `components.css`), TanStack Query, schema Zod của `shared`. `/book` chỉ là trang khung "Bước 1/4".
- Trang xem thử `/app/[slug]/preview`: cùng component MH-11, chỉ nhân sự đăng nhập của cơ sở vào được; `noindex`.
- Lỗi chung của các lệnh gọi ở một chỗ; Đ3b dùng lại.
- Test thành phần bằng Testing Library và MSW; hàm thuần quyết định hiển thị có test đơn vị.

### Xong khi

- [ ] `pnpm lint && pnpm format:check && pnpm typecheck && pnpm test` xanh.
- [ ] AC-393, 394 có test.
- [ ] Ảnh `pnpm shot` đã so với bản vẽ ở 390×844 và 1440×900: bố cục, khoảng cách, màu, chữ bị cắt; chỗ cố ý khác bản vẽ ghi ở "Tự quyết".
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

## Đ3b. Web: luồng đặt lịch một dịch vụ

- MH-12 bốn bước cho một người, một dịch vụ theo `content/docs/screens/booking.md`, nối API #1 đến #4, #7 đến #10; dùng lại chỗ đọc lỗi chung của Đ3a. Lựa chọn lưu dạng `mode` và danh sách `items` như #1 và #2 nhận.
- Màn "Đã đặt" có nút tải `.ics`; hàm dựng `.ics` dùng chung ở `packages/shared`.
- Seed thêm một cơ sở đang dùng thử, không đổi các cơ sở có sẵn.
- Test thành phần bằng Testing Library và MSW cho: đồng hồ giữ chỗ và "Giữ lại giờ này", lỗi mã (`OTP_INVALID`, `OTP_EXPIRED`, `OTP_ATTEMPTS_EXCEEDED`), 409 kèm `suggestions`, điền sẵn từ #10, mỗi dòng bảng xử lý của bước 2, 3, 4.

### Xong khi

- [ ] `pnpm lint && pnpm format:check && pnpm typecheck && pnpm test` xanh; `pnpm test:e2e` xanh vì seed đổi.
- [ ] AC-399 có test; phần xem thử của AC-393 có test ở bước 2.
- [ ] Từng màn so với bản vẽ ở 390×844 và 1440×900: bố cục, khoảng cách, màu, chữ bị cắt; chỗ cố ý khác bản vẽ ghi ở "Tự quyết".
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

## Đ3c. Web: nhiều dịch vụ và đặt nhóm

- MH-13 (giỏ tối đa 4 dịch vụ, chuỗi) và MH-14 (2 đến 4 người, `group`, `staggered`) theo `content/docs/screens/booking.md`, trên khung và lựa chọn `mode`, `items` của Đ3b.
- Chọn thợ riêng từng dịch vụ (bảng trượt "Thợ cho từng dịch vụ"), khối "Lịch của bạn", tên người đi cùng gửi ở `guests` của #9.

### Xong khi

- [ ] `pnpm lint && pnpm format:check && pnpm typecheck && pnpm test` xanh.
- [ ] Từng màn so với bản vẽ `KhachNhieuDichVu`, `KhachDatNhom` ở 390×844 và 1440×900.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

## Đ4. Playwright và axe

- Playwright chạy cả luồng với API và web thật, Postgres và Redis bằng Testcontainers, Mailpit; đọc mã qua API của Mailpit.
- axe trên MH-11 và bốn bước MH-12 ở 390×844 và 1440×900.

### Xong khi

- [x] `pnpm test:e2e` xanh.
- [x] AC-393 đến 398 có test.
- [x] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

## Prompt Đ0

Quyết định U của prompt dưới đây đã đổi: không ghép hồ sơ theo số điện thoại (D-17, BR-98.27); bước Đ2 tách thành Đ2a và Đ2b ở bảng trên.

````text
# Prompt Đ0: tài liệu trang đặt lịch và xác nhận lịch

## Đọc trước

- `content/docs/features/booking.md`, `api/booking.md`, `decisions/t23-customer-site-api.md`, `t16-tenant-subdomains.md`, `t20-same-origin-api.md`, `d13-customer-otp-by-email.md`, `d14-confirm-and-free-slot-patterns.md`, `d12-first-screens-direction.md`.
- `features/business-rules.md`: BR-03, BR-06, BR-07, BR-12 đến BR-19, BR-29, BR-61, BR-64, BR-81, BR-82.
- `architecture/erd.md`: `customers`, `customer_sessions`, `otp_requests`, `appointments`, `booking_policies`.
- Mock: `app/mock/(site)/[tenant]/page.tsx` (MH-11), `book/*` (MH-12), `emails/*` (MH-23). Bản vẽ trong `design/screens/` (`KhachTrangCoSo*`, `KhachMotTrang`, `KhachChonTho`, `KhachNhieuDichVu`, `KhachDatNhom`, `KhachThongTin`, `KhachDesktop`, `KhachEmail`).
- Mẫu viết: `screens/shifts.md` (đặc tả màn, bảng "Mock và web"), `features/booking.md` (BR, AC), `sessions/plans/holds.md` (kế hoạch, prompt).

## Nhánh

`datn-docs`: `docs/booking-page-d0` từ `main`. Mở PR, không tự merge. Bước này không sửa `datn-saas`.

## Quyết định đã chốt (R–X)

- **R. Dùng thử (BR-81):** API vẫn trả danh mục và giờ trống. Tạo giữ chỗ trả 403 `BOOKING_NOT_OPEN`. Web chỉ cho người đã đăng nhập của cơ sở mở trang khách, kèm `noindex`. Đây là chỗ K3 bỏ sót: `SiteGuard` hiện chỉ chặn gói hết hạn.
- **S. Thứ tự xác nhận:** giữ giờ → bước Thông tin → gửi mã về email → nhập mã → lịch `confirmed`.
  - Bước Thông tin gồm họ tên, số điện thoại, email, đồng ý xử lý dữ liệu (BR-64, bắt buộc), nhận quảng cáo (mặc định tắt). Đặt nhóm thì thêm tên người đi cùng (BR-19).
  - Không cộng thêm thời gian giữ chỗ (giống BR-29).
  - Nhập mã khi giữ chỗ đã hết hạn: 409 `HOLD_EXPIRED`; web có nút "Giữ lại giờ này" (gọi lại tạo giữ chỗ).
  - Khách đã có phiên và đặt bằng đúng email của phiên: không cần mã, thông tin điền sẵn.
- **T. OTP:**
  - 6 số, chỉ lưu mã băm.
  - Hết hạn sau `otp_ttl_minutes` (10). Sai `otp_max_attempts` (5) lần thì mã bị hủy, phải xin mã mới.
  - Gửi lại sau 60 giây. Mỗi email tối đa 5 mã mỗi giờ ở mỗi cơ sở. Kèm giới hạn theo IP như BR-97.18.
  - Gửi qua `OtpChannel` (D-13), bên dưới là hàng đợi mail.
- **U. Hồ sơ khách (quyết định mới, D-17):** email là danh tính.
  1. Tìm hồ sơ theo email.
  2. Không có thì tìm theo số điện thoại đã chuẩn hóa (BR-61) trong các hồ sơ chưa có email, và gắn email vào hồ sơ đó.
  3. Không có nữa thì tạo mới.
  - Hồ sơ cũ chỉ được điền chỗ còn trống, không ghi đè.
  - Số điện thoại đã thuộc hồ sơ khác thì hồ sơ mới không lưu số đó.
  - Lịch hẹn luôn lưu bản chụp `contact_name`, `contact_phone`.
  - `email_verified_at`, `data_consent_at` ghi lúc xác nhận; `marketing_consent_at` chỉ ghi khi khách chọn.
- **V. Phiên khách (T-24 mới, gộp với OTP):**
  - Xác nhận xong thì tạo `customer_sessions` và đặt cookie `__Host-sapio_customer`: `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, không có `Domain`, hạn 30 ngày. Cookie thuộc tên miền của đúng cơ sở nên phiên gắn với một cơ sở (BR-17). Token mờ; DB chỉ lưu SHA-256.
  - Xóa cookie giữ chỗ.
- **W. Tên miền:** `{slug}.localhost:3000` khi dev, `{slug}.sapio.vn` khi chạy thật (T-16). Proxy của web rewrite sang nhóm route `(site)`. Slug cũ chuyển sang slug mới 90 ngày (BR-65).
- **X. Email:** chỉ hai mẫu của MH-23, mã OTP và xác nhận lịch. Gửi qua hàng đợi mail đang có.

## Viết gì

### 1. `features/booking-confirm.md` (trang mới): "Danh mục công khai, xác nhận lịch và hồ sơ khách"

Quy tắc BR-98.1 trở đi, AC-350 đến AC-399. Viết như mô tả sản phẩm đang có. Gồm:

- **Danh mục công khai:**
  - thông tin cơ sở và chi nhánh;
  - dịch vụ nhận đặt online theo nhóm, biến thể (BR-13), giá "từ" theo BR-97.14 với cấp thấp nhất;
  - danh sách người làm cho một biến thể và một ngày:
    - "Bất kỳ ai" đứng đầu, chỉ người nhận đặt online và có kỹ năng (BR-14);
    - hồ sơ công khai (BR-15);
    - `fullyBooked` ("Hết giờ ngày này");
    - giờ trống sớm nhất trong ngày;
    - giá theo cấp của người đó.
- **Gửi mã và xác nhận** theo S, T, kể cả nhóm (tên người đi cùng vào `appointment_items.guest_name`).
- **Xác nhận** chạy trong một transaction:
  - `appointments` thành `confirmed`, `customer_id` gắn vào, `hold_expires_at` và `hold_token_hash` thành rỗng, ghi `contact_*`;
  - `resource_bookings` thành `active`, `expires_at` rỗng;
  - ghi `otp_requests.consumed_at`;
  - email xác nhận đưa vào hàng đợi.
- **Hồ sơ khách** theo U, **phiên** theo V.
- **Dùng thử** theo R. Đây là điểm sửa vào BR-97.1: sửa ở `booking.md` (chỉ thêm 403 cho #2), thêm AC-345 và AC-346 ở đó.
- AC dùng dữ liệu Salon Tóc Mây và Spa Lá Sen như `booking.md`. Phải có:
  - đủ các nhánh lỗi của mã (sai, hết hạn, quá số lần, gửi lại quá sớm, quá 5 mã mỗi giờ);
  - giữ chỗ hết hạn lúc nhập mã;
  - khách có phiên không cần mã;
  - ba nhánh tìm hồ sơ của U;
  - số điện thoại trùng hồ sơ khác;
  - cookie phiên của cơ sở này không dùng được ở cơ sở khác;
  - đặt nhóm có tên người đi cùng;
  - trang danh mục không lộ họ tên đầy đủ, số điện thoại hay mã nhân viên (BR-15).

### 2. `api/booking.md`: thêm endpoint #5 đến #10, cùng `SiteGuard`, cùng "Thứ tự chung"

| # | Endpoint | `@SiteBooking()` |
|---|---|---|
| 5 | `GET /v1/sites/{slug}` (cơ sở, thương hiệu, chi nhánh, giờ mở cửa, `minLeadMinutes`, `maxDaysAhead`, `holdMinutes`) | Không |
| 6 | `GET /v1/sites/{slug}/branches/{branchId}/services` | Không |
| 7 | `GET /v1/sites/{slug}/branches/{branchId}/staff?variantId=&date=` | Có |
| 8 | `POST /v1/sites/{slug}/holds/current/otp` body `{ email }` → 202 `{ expiresAt, resendAfter }` | Có |
| 9 | `POST /v1/sites/{slug}/holds/current/confirm` body `{ name, phone, email, dataConsent, marketingConsent, guests[], code? }` → 200 lịch hẹn đã xác nhận, `Set-Cookie` phiên, xóa cookie giữ chỗ | Có |
| 10 | `GET /v1/sites/{slug}/me` → hồ sơ để điền sẵn; không có phiên thì 401 `UNAUTHENTICATED` | Không |

- Giới hạn theo IP cho #5 đến #10.
- Mã lỗi mới: `BOOKING_NOT_OPEN` 403, `HOLD_EXPIRED` 409, `OTP_INVALID`, `OTP_EXPIRED`, `OTP_ATTEMPTS_EXCEEDED`, `OTP_RESEND_TOO_SOON` 429 kèm `Retry-After`. Status cho các mã OTP thì bạn tự chọn cho khớp `api/index.md`, ghi vào "Tự quyết".
- `code` bắt buộc trừ khi phiên khách có email bằng `email` của body.
- Body `.strict()`. Ví dụ JSON như các mục #1, #2.

### 3. `screens/booking.md` (mới): MH-11 và MH-12, gồm MH-13 và MH-14

- Bảng đầu theo mẫu `shifts.md`. Route trên tên miền con theo W.
- Các bước Dịch vụ → Thợ và giờ → Thông tin → Xác nhận → Đã đặt. Bước nhập mã nằm trong bước Xác nhận hoặc là bước con, theo mock.
- Mỗi bước ghi rõ:
  - endpoint nào được gọi;
  - trạng thái tải, rỗng, lỗi;
  - xử lý 409 kèm `suggestions` (BR-97.13);
  - đồng hồ đếm ngược giữ chỗ;
  - "Giữ lại giờ này";
  - dùng thử theo R.
- Giờ trống theo buổi (D-14). Chọn thợ trên điện thoại là bảng trượt (D-12).
- Bảng "Mock và web": phần nào có ở mock mà web chưa làm, như trả cọc MH-15 và đăng nhập MH-16.
- Cập nhật dòng MH-11 và MH-12 ở `screens/index.md` để trỏ tới trang này.

### 4. Quyết định

- `decisions/d17-customer-identity-by-email.md` (U).
- `decisions/t24-customer-otp-and-session.md` (T, V).
- Sửa `t23-customer-site-api.md`: thứ tự `SiteGuard` thêm bước dùng thử của R.
- Sửa `t16-tenant-subdomains.md` nếu W chưa có ở đó.
- Thêm cả vào `decisions/index.md`.

### 5. ERD (`architecture/erd.md`)

- `appointments` thêm `contact_name`, `contact_phone_e164`.
- `otp_requests` thêm `appointment_id` (đã có), `last_sent_at` hoặc cách khác để tính 60 giây và 5 mã mỗi giờ (bạn chọn, ghi rõ).
- `booking_policies` giữ `otp_ttl_minutes` (10), `otp_max_attempts` (5).

### 6. Kế hoạch `sessions/plans/booking-page.md` (mới, theo mẫu `holds.md`)

| Bước | Nội dung |
|---|---|
| Đ0 | Tài liệu (bước này) |
| Đ1 | API #5 đến #7, sửa dùng thử R |
| Đ2 | Bảng, OTP, xác nhận, phiên, hai email |
| Đ3 | Web: tên miền con, MH-11, MH-12 nối API |
| Đ4 | Playwright cả luồng (đọc mã qua Mailpit) và axe |

Mỗi bước có mục "Xong khi" và các AC thuộc bước đó. Dán prompt này vào mục "Prompt Đ0". Thêm một mục tiến độ vào `sessions/progress/2026-12.md`.

## Xong khi

- [ ] `pnpm check:availability`, `pnpm typecheck`, `pnpm build`, `prettier --check` xanh.
- [ ] Mọi BR mới có ít nhất một AC; mọi AC ghi rõ thuộc bước Đ1, Đ2, Đ3 hay Đ4.
- [ ] Link giữa các trang theo quy ước `.md` của `CLAUDE.md`.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ bạn tự chọn.
````

## Prompt Đ1

````text
# Prompt Đ1: API danh mục công khai và chặn dùng thử

## Đọc trước

- `datn-docs/sessions/plans/booking-page.md`, mục Đ1 và "Xong khi".
- `datn-docs/content/docs/features/booking-confirm.md`: BR-98.1 đến 98.9, BR-98.15, AC-350 đến 362, AC-372.
- `datn-docs/content/docs/features/booking.md`: BR-97.1, AC-345, AC-346.
- `datn-docs/content/docs/api/booking.md`: #5, #6, #7, "Thứ tự chung", giới hạn theo IP.
- `datn-docs/content/docs/decisions/t23-customer-site-api.md`: thứ tự `SiteGuard`, bước 4.
- Code K3: `apps/api/src/site/*`, `apps/api/src/booking/*` (`BookingRepository.read`, `buildMultiRequest`, `hold-price.ts`), `packages/shared/src/booking.ts`.

## Nhánh

- `datn-saas`: `feat/site-catalog` từ `main`.
- `datn-docs`: `docs/booking-page-d1` từ `main`.

Mở PR, không tự merge.

## Làm

1. **`SiteGuard`:**
   - Bước 4: gói đang dùng thử (`entitlements(...).mode === 'trial'`) và route `@SiteBooking()` có phương thức `POST` → 403 `BOOKING_NOT_OPEN`. Thêm mã lỗi vào `packages/shared/src/errors.ts`.
   - Tìm giờ (#1), #5, #6, #7 vẫn chạy khi đang dùng thử. Xem và trả giữ chỗ (#3, #4) cũng vậy (AC-346).
   - 404 của slug cũ còn trong 90 ngày kèm `currentSlug` (BR-98.9). Đọc từ nơi đang lưu lịch sử slug (BR-72); chưa có thì báo lại trước khi thêm bảng.
2. **Schema Zod** của #5 đến #7 ở `packages/shared/src/booking.ts`. Không có trường nào ngoài đặc tả. #7 không bao giờ có `fullName`, `employeeCode`, số điện thoại, email, cấp (BR-98.6).
3. **#5, #6** đọc qua `withTenant()` của cơ sở trong `SiteGuard`. Riêng `tenants` thì đọc trực tiếp vì bảng này không có RLS.
   - Giá "từ" và giá cao nhất (BR-98.4) dùng lại các hàm giá của `shared` và `hold-price.ts`, không viết công thức thứ hai.
   - Dịch vụ không có người đủ điều kiện thì không hiện (BR-98.3).
4. **#7** đọc một lần bằng `BookingRepository.read` cho biến thể và ngày.
   - Gọi lõi cho "Bất kỳ ai" và cho từng người (một mục, `staffId` cố định).
   - Lấy giờ sớm nhất, `fullyBooked` theo BR-98.7. Ngày ngoài khoảng đặt được thì mọi `fullyBooked` là `true`, không gọi lõi.
   - Phần chọn người, giá theo cấp và `earliest` là hàm thuần ở `domain/`, có test đơn vị.
5. **Giới hạn theo IP:** thêm `SiteLimit('catalog')` 120 mỗi phút, đếm chung cho #5, #6, #7. Đây là bộ đếm riêng, không chung với tìm giờ (#1).
6. **Check route `/v1/sites`:**
   - `@SiteBooking()` là #1, #2, #7;
   - #5, #6 không có;
   - mọi route mới đều có `SiteGuard` và guard giới hạn.
7. **Test:**
   - **Integration** (`test/integration/site-catalog-api.int-spec.ts`): AC-350 đến 362, AC-372 phần #5 đến #7.
   - **Integration, file holds:** AC-345 và AC-346 phần #3, #4 thêm vào `holds-api.int-spec.ts`.
   - **AC-357:** kiểm trên chuỗi JSON của thân, không chỉ kiểm schema.
   - Tên test bắt đầu bằng mã BR. Không mock DB.

## datn-docs

- `pnpm sync:openapi`. Thêm link "Tham chiếu" của #5 đến #7 vào `api/booking.md`.
- Chỉ sửa trang tính năng hay trang API khi code buộc phải khác; mỗi chỗ ghi vào "Tự quyết".
- Thêm "Prompt Đ1" (dán prompt này) vào `sessions/plans/booking-page.md`, và một mục vào `sessions/progress/2026-12.md`.

## Xong khi

Theo mục "Xong khi" của Đ1 trong kế hoạch, cộng:

- [ ] AC-345: tạo giữ chỗ khi đang dùng thử không ghi dòng nào và không có `Set-Cookie`.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ bạn tự chọn.
````

## Prompt Đ2a

````text
# Prompt Đ2a: bảng khách, mã xác nhận (#8), đọc phiên khách (#10)

## Đọc trước

- `datn-docs/sessions/plans/booking-page.md`, mục Đ2a và "Xong khi".
- `datn-docs/content/docs/features/booking-confirm.md`: các BR-98.x mà AC của Đ2a dẫn tới (cột "Bước" = Đ2a), đặc biệt BR-98.10 đến 98.21, 98.15, 98.35 trở đi.
- `datn-docs/content/docs/api/booking.md`: #2, #3 (thêm `mode`), #8, #10, giới hạn theo IP.
- `datn-docs/content/docs/decisions/t24-customer-otp-and-session.md`, `d17-customer-identity-by-email.md`.
- `datn-docs/content/docs/architecture/erd.md`: `customers`, `customer_sessions`, `otp_requests`, cột mới của `appointments` và `booking_policies`.
- Code Đ1 và K3: `apps/api/src/site/*`, `apps/api/src/booking/*`, hàng đợi mail đang có.

## Nhánh

- `datn-saas`: `feat/site-otp` từ `main`.
- `datn-docs`: `docs/booking-page-d2a` từ `main`.

Mở PR, không tự merge.

## Làm

1. **Migration** (viết mới, không sửa migration cũ), làm đúng mục Đ2a của kế hoạch:
   - Bảng `customers`, `customer_sessions`, `otp_requests`: RLS ENABLE và FORCE, khóa ngoại kèm `tenant_id`, `check (email = lower(email))`, chỉ mục `otp_requests (tenant_id, email, created_at desc)`.
   - `appointments` thêm `mode` (mặc định `chain`, điền cho dòng cũ), `contact_name`, `contact_phone_e164` và khóa ngoại `customer_id`.
   - `booking_policies` thêm `otp_ttl_minutes` (10) và `otp_max_attempts` (5).
   - Giữ chỗ tạo ở #2 ghi `mode` theo body.
2. **#2 và #3** trả thêm `mode`; sửa schema `shared`.
   - Cùng lúc sửa comment của `priceMaxVnd` thành "the dearest price among the levels of the people who can do it" cho khớp BR-98.4.
3. **`OtpChannel`** là interface, có bản email.
   - Mã 6 số; chỉ lưu bản băm HMAC với khóa lấy từ env, theo T-24. Thêm khóa vào `.env.example`. Production thiếu khóa thì không khởi động.
   - Email mã (MH-23) đi qua hàng đợi mail. Mã không bao giờ xuất hiện trong log hay thân response.
4. **#8 Gửi mã:**
   - Cần giữ chỗ hiện tại còn hạn. Lỗi theo `api/booking.md`.
   - Gửi lại sau 60 giây; tối đa 5 mã mỗi giờ cho một email.
   - Giới hạn theo IP như đặc tả.
   - Có `@SiteBooking()` (là `POST`, nên khi dùng thử trả `BOOKING_NOT_OPEN`, AC-346). Thêm vào `BOOKING_ROUTES` của check route.
   - Phần quyết định (được gửi chưa, còn chờ bao lâu, mã còn hạn không) là hàm thuần ở `domain/`, có test đơn vị, dùng `Clock`.
5. **Phiên khách:**
   - Guard đọc cookie `__Host-sapio_customer` (khi dev là `sapio_customer`, như cookie giữ chỗ).
   - Băm SHA-256 rồi tra; `tenant_id` của phiên phải khớp cơ sở của `SiteGuard`. Phiên hết hạn hoặc của cơ sở khác thì coi như không có phiên.
   - #10 trả hồ sơ theo đặc tả, không thêm trường.
   - Test #10 tạo phiên bằng dữ liệu mẫu, chưa đi qua #9.
6. **Test:**
   - **Integration** (`test/integration/site-otp-api.int-spec.ts`): AC-346 (#8), AC-363 đến 366, AC-370, AC-371, AC-372 (#8, #10), AC-390, AC-391 (#10), AC-392 (#10).
   - Email mã đọc qua Mailpit, không mock kênh gửi trong integration.
   - Có test chứng minh RLS của ba bảng mới: cơ sở A không đọc được dòng của cơ sở B.
   - Tên test bắt đầu bằng mã BR. Không mock DB.

## datn-docs

- `pnpm sync:openapi`; thêm link "Tham chiếu" của #8 và #10 vào `api/booking.md`.
- Chỉ sửa đặc tả khi code buộc phải khác; mỗi chỗ ghi vào "Tự quyết".
- Thêm "Prompt Đ2a" (dán prompt này) vào `sessions/plans/booking-page.md`, và một mục vào `sessions/progress/2026-12.md`.

## Xong khi

Theo mục "Xong khi" của Đ2a trong kế hoạch, cộng:

- [ ] `pnpm test:e2e` của API xanh: test e2e cũ không gãy vì có cột `mode`.
- [ ] Không chỗ nào ghi mã thô vào DB, log hay response.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ bạn tự chọn.
````

## Prompt Đ2b

````text
# Prompt Đ2b: xác nhận lịch (#9), hồ sơ khách, phiên, outbox, email đã đặt lịch

## Đọc trước

- `datn-docs/sessions/plans/booking-page.md`, mục Đ2b và "Xong khi".
- `datn-docs/content/docs/features/booking-confirm.md`: BR-98.17 đến 98.34 và các AC có cột "Bước" = Đ2b.
- `datn-docs/content/docs/api/booking.md`: #9, "Thứ tự chung".
- `datn-docs/content/docs/decisions/`: D-17 (hồ sơ theo email, không ghép theo số), T-24 (mã và phiên), T-09 (outbox).
- `datn-docs/content/docs/screens/booking.md` và MH-23: email đã đặt lịch.
- Code Đ2a: `apps/api/src/customer/*` (`otpStatus`, `otpCodeHash`, `OtpRepository`), `apps/api/src/mail/*`, `HoldsService.pending`.

## Nhánh

- `datn-saas`: `feat/site-confirm` từ `main`.
- `datn-docs`: `docs/booking-page-d2b` từ `main`.

Mở PR, không tự merge.

## Làm

1. **Domain thuần** (không import Nest hay Drizzle, có test đơn vị):
   - Chọn hồ sơ khách theo BR-98.27 đến 98.29: tìm theo email, không có thì tạo mới; số điện thoại đã thuộc hồ sơ khác thì hồ sơ mới để trống số. Không bao giờ chọn hồ sơ theo số.
   - Kiểm mã theo BR-98.21, dùng `otpStatus` của Đ2a.
   - Kế hoạch xác nhận: giữ chỗ chuyển sang lịch hẹn, ghi `contact_name` và `contact_phone_e164`, sự kiện outbox.
2. **#9:**
   - Có `@SiteBooking()`. Thêm vào `BOOKING_ROUTES` của check route.
   - Bộ đếm IP `confirm` 20 lần mỗi 10 phút (BR-98.15).
   - Phiên khách có cùng email thì bỏ qua mã (quyết định S, BR liên quan).
   - Số lần nhập sai ghi ở transaction riêng và commit trước (BR-98.21); phần còn lại nằm trong một transaction (BR-98.22).
   - Thêm ba mã lỗi `OTP_*` theo đặc tả.
   - Giữ chỗ đã quá hạn thì 409 `HOLD_EXPIRED`.
3. **Đụng khóa:**
   - Hai xác nhận cùng email tạo hồ sơ cùng lúc thì đụng khóa email (BR-98.32). Bắt 23505 rồi đọc lại hồ sơ, không trả 500.
   - Unique `(tenant_id, phone_e164)` cũng có thể đụng khi chạy song song. Khi đó ghi hồ sơ không có số, theo D-17, và ghi vào "Tự quyết".
4. **Phiên:**
   - Tạo phiên khách 30 ngày; token ngẫu nhiên, chỉ lưu SHA-256.
   - Đặt cookie `__Host-sapio_customer` và xóa cookie giữ chỗ (BR-98.33, BR-98.34).
5. **Outbox (T-09):**
   - Bảng sự kiện có RLS, ghi trong transaction của #9.
   - Worker chuyển sự kiện sang hàng đợi mail, an toàn khi chạy lại (không gửi trùng).
   - AC-374 chèn lỗi khi ghi outbox: lịch hẹn không được tạo.
6. **Email đã đặt lịch (MH-23):**
   - Có `.ics` đính kèm; nhóm chỉ nhận một email.
   - Giờ hiển thị theo giờ chi nhánh; `.ics` dùng UTC.
7. **Sửa còn lại từ review Đ2a:**
   - Job email mã đặt `removeOnFail: true`, để mã thô không nằm lại trong Redis.
   - Người gửi của cả hai email có tên hiển thị là tên cơ sở, địa chỉ vẫn là `SMTP_FROM`.
   - Sửa đặc tả BR-66 và BR-98.16 thành "thử lại 5 lần" cho khớp hàng đợi.
8. **Test:**
   - **Integration** (`test/integration/site-confirm-api.int-spec.ts`): AC-346 (#9), AC-367 đến 369, AC-372 (#9), AC-373 đến 389, AC-391, AC-392 (phần xác nhận).
   - AC-387 chạy hai xác nhận song song thật.
   - Email đọc qua Mailpit, có kiểm tệp `.ics`.
   - Tên test bắt đầu bằng mã BR. Không mock DB.

## datn-docs

- `pnpm sync:openapi`; thêm link "Tham chiếu" của #9 vào `api/booking.md`.
- Sửa BR-66 và BR-98.16 (mục 7). Chỗ nào code buộc khác đặc tả thì ghi vào "Tự quyết".
- Thêm "Prompt Đ2b" (dán prompt này) vào `sessions/plans/booking-page.md`, và một mục vào `sessions/progress/2026-12.md`.

## Xong khi

Theo mục "Xong khi" của Đ2b trong kế hoạch, cộng:

- [ ] `pnpm test:e2e` của API xanh.
- [ ] Không chỗ nào ghi mã thô hay token phiên thô vào DB, log hay response.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ bạn tự chọn.
````

## Prompt Đ3a

````text
# Prompt Đ3a: web tên miền con, MH-10, MH-11, dùng thử và xem thử

## Đọc trước

- `apps/web/AGENTS.md`, rồi tài liệu Next 16 trong `apps/web/node_modules/next/dist/docs/` về `proxy.ts`, rewrite, redirect, metadata `robots`.
- `datn-docs/sessions/plans/booking-page.md`, mục Đ3.
- `datn-docs/content/docs/screens/booking.md`: "Mock và web", "Lỗi chung của các lệnh gọi", MH-11, "Dùng thử (BR-81)", "Điện thoại và máy tính".
- `datn-docs/content/docs/features/booking-confirm.md`: BR-98.1 đến 98.9, BR-98.39, AC-393, AC-394.
- `datn-docs/content/docs/decisions/t16-tenant-subdomains.md`.
- `datn-docs/content/docs/api/booking.md` #5 và #6. Schema trong `packages/shared/src/booking.ts`.
- Bản vẽ: `design/screens/KhachTrangCoSo.dc.html`, `KhachTrangCoSoDesktop.dc.html`, `CoSoBiKhoaKhach.dc.html`. Mock: `app/mock/(site)/[tenant]/*`.
- Code có sẵn: `apps/web/src/proxy.ts` và `proxy.test.ts`, `components/sapio/*`, cách gọi API và cách test trong `features/auth`.

## Nhánh

- `datn-saas`: `feat/site-web-a` từ `main`.
- `datn-docs`: `docs/booking-page-d3a` từ `main`.

Mở PR, không tự merge.

## Làm

1. **Proxy (T-16):**
   - `{slug}.<domain>` (dev: `{slug}.localhost:3000`) rewrite vào route nhóm của trang khách. Tên thư mục route do bạn chọn, theo cách `app/` đang tổ chức.
   - Host gốc và các đường dẫn khác giữ nguyên như hiện nay; `proxy.test.ts` cũ vẫn xanh.
   - Tên miền gốc lấy từ biến môi trường, không viết cứng.
2. **Tải cơ sở (#5) ở server**, một lần cho mỗi request (dùng `cache()` của React hoặc cách tương đương của Next 16):
   - 404 có `currentSlug` thì 308 sang tên miền con mới, giữ đường dẫn và query (AC-394).
   - 404 không có `currentSlug` thì trang "Không tìm thấy cơ sở".
   - 403 `TENANT_LOCKED`, 402, hoặc `bookingStatus = closed` thì trang tạm ngưng không nói lý do, theo `CoSoBiKhoaKhach`.
   - `bookingStatus = trial`: cả `/` và `/book` hiện trang "{tên} chưa nhận đặt lịch online." kèm số chi nhánh đầu, không có danh mục (AC-393).
   - Mọi trang của tên miền con có `noindex` khi không `open`. Các trang lỗi luôn `noindex`.
3. **MH-11** theo bảng "Mock và web": danh mục từ #6, chi nhánh, dòng "Đang mở · hôm nay …" tính ở trình duyệt theo múi giờ chi nhánh (hàm thuần, có test), chính sách đặt trước, màu thương hiệu, skeleton khi tải.
   - Không có mục nhân viên, mô tả cơ sở, đăng nhập khách.
   - Nút đặt lịch dẫn tới `/book`, `?service=` thì về đúng dịch vụ. Trong bước này `/book` chỉ cần là trang khung có tiêu đề "Bước 1/4", luồng làm ở Đ3b.
4. **Xem thử** `/app/[slug]/preview`: cùng component MH-11, chỉ nhân sự đăng nhập của cơ sở vào được, giống khu nội bộ. Có dải "Cơ sở chưa nhận đặt lịch online. Bạn đang xem thử." và `noindex`.
   - Hai trang dùng chung một component MH-11, chỉ khác cách tạo link (tên miền con hay `/app/[slug]/preview/book`).
5. **Lỗi chung** (bảng "Lỗi chung của các lệnh gọi"): một chỗ đọc Problem Details. Có 429 theo `Retry-After`, 503, 5xx kèm `requestId` và nút "Thử lại". Đ3b dùng lại chỗ này.
6. **Test** (Vitest, Testing Library, MSW; tên test bắt đầu bằng mã BR):
   - `proxy`: rewrite tên miền con, host gốc không đổi.
   - Quyết định 308, không tìm thấy, tạm ngưng, dùng thử từ kết quả #5: viết thành hàm thuần rồi test.
   - MH-11: render danh mục, dòng giờ mở cửa, AC-393 (dùng thử và xem thử), AC-394 (308 giữ query).
7. **So với bản vẽ:** `pnpm dev`, rồi `pnpm shot` cho `toc-may.localhost:3000/`, trang dùng thử, trang tạm ngưng, trang không tìm thấy, ở 1440×900 và `--phone`. Sửa chỗ lệch; chỗ cố ý khác ghi vào "Tự quyết".

## datn-docs

- **Sửa chữ:** BR-66 và BR-98.16 từ "lỗi thì thử lại 5 lần" thành "gửi tối đa 5 lần (lần đầu và 4 lần thử lại)", vì `attempts: 5` của BullMQ là tổng số lần.
- **Kế hoạch:** tách Đ3 trong `sessions/plans/booking-page.md` thành hai dòng:
  - **Đ3a** (`feat/site-web-a`): proxy, MH-10, MH-11, dùng thử, xem thử; AC-393, AC-394.
  - **Đ3b** (`feat/site-web-b`): MH-12 bốn bước, MH-13, MH-14, đồng hồ giữ chỗ, các lỗi mã, 409 kèm `suggestions`, điền sẵn từ #10; AC-399.
  - Sửa cột "Bước" của AC-393 và AC-394 thành Đ3a, AC-399 thành Đ3b. Sửa cả câu giải thích cột "Bước" ở trang tính năng.
- **Ghi lại:** thêm "Prompt Đ3a" (dán prompt này) vào kế hoạch và một mục vào `sessions/progress/2026-12.md`.

## Xong khi

- [ ] `pnpm lint && pnpm format:check && pnpm typecheck && pnpm test` xanh.
- [ ] AC-393 và AC-394 có test.
- [ ] Ảnh `pnpm shot` đã so với bản vẽ ở 390×844 và 1440×900.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ bạn tự chọn, kể cả tên thư mục route và biến môi trường mới.
````

## Prompt Đ3b

````text
# Prompt Đ3b: luồng đặt lịch một dịch vụ (MH-12)

## Đọc trước

- `apps/web/AGENTS.md`, rồi tài liệu Next 16 trong `apps/web/node_modules/next/dist/docs/` khi cần.
- `datn-docs/sessions/plans/booking-page.md`, mục Đ3b.
- `datn-docs/content/docs/screens/booking.md`: "Mock và web", "Lỗi chung của các lệnh gọi", MH-12 cả bốn bước, "Màn Đã đặt", "Đồng hồ giữ chỗ", "Dùng thử", "Điện thoại và máy tính".
- `features/booking.md` (giữ chỗ, gợi ý 409) và `features/booking-confirm.md` (BR-98.10 đến 98.25, BR-98.36, AC-399).
- `api/booking.md` #1 đến #4, #7 đến #10; schema trong `packages/shared/src/booking.ts`.
- Bản vẽ: `design/screens/KhachMotTrang.dc.html`, `KhachChonTho.dc.html`, `KhachDesktop.dc.html`. Mock: `app/mock/(site)/[tenant]/book/booking-flow.tsx`.
- Code của Đ3a: `apps/web/src/features/site/*` (`BookFrame`, `SiteProblemNotice`, `siteApi`, `TAP_44`, `links`).

## Nhánh

- `datn-saas`: `feat/site-web-b` từ `main`.
- `datn-docs`: `docs/booking-page-d3b` từ `main`.

Mở PR, không tự merge.

## Phạm vi

- Đ3b chỉ làm luồng **một người, một dịch vụ**.
- Giỏ nhiều dịch vụ (MH-13), "Đặt cho nhiều người" (MH-14), `staggered`, `guests` để sang Đ3c.
- Tuy vậy, lựa chọn phải lưu dạng `mode` và danh sách `items`, như #1 và #2 nhận, để Đ3c chỉ cần thêm.

## Làm

### 1. Khung và trạng thái

- `/book?step=service|datetime|info|confirm` trên tên miền con và `/app/{slug}/preview/book`: cùng một component, chỉ khác `links`.
- Lựa chọn giữ trong bộ nhớ, ở một provider của `/book`.
- Chuyển bước bằng `router.push`, để nút Back của trình duyệt về bước trước.
- Tải lại trang, hoặc mở link tới bước còn thiếu lựa chọn: về bước Dịch vụ bằng `router.replace`.
- Mỗi bước có đúng một `h1`; chuyển bước thì tiêu điểm về `h1`.
- Điện thoại: thanh dưới cố định có giá, giờ và "Tiếp tục".
- Từ 900px: hai cột, tối đa 1040px. Cột trái là tóm tắt dính, có "Tiếp tục" ở cuối.
- Hai quyết định "được vào bước nào" và "Tiếp tục khóa hay mở" viết thành hàm thuần, có test.

### 2. Bước Dịch vụ

- Có từ hai chi nhánh: ô chọn chi nhánh, lưu ở `?branch=`. Đổi chi nhánh thì xóa lựa chọn.
- Danh mục #6 theo nhóm, rồi dịch vụ, rồi biến thể.
- `?service=` chọn sẵn biến thể đầu của dịch vụ đó.
- Dịch vụ có thời gian chờ thì có dòng ghi chú như đặc tả.
- Khung xám khi tải, hộp lỗi và trạng thái rỗng theo đặc tả.
- Quay lại bước này khi đang có giữ chỗ mà đổi lựa chọn: gọi #4 trước.

### 3. Bước Thợ và giờ

- **Người làm (#7):**
  - "Bất kỳ ai" đứng đầu và được chọn sẵn.
  - Người `fullyBooked` làm mờ, ghi "Hết giờ ngày này".
  - Điện thoại: dòng "Bất kỳ ai · Đổi" mở bảng trượt từ dưới lên. Bảng đóng bằng "Đóng", phím Esc hoặc bấm ra ngoài; tiêu điểm về lại dòng đó.
  - Máy tính: danh sách dọc ở cột trái.
- **Ngày:**
  - Dải 7 ngày từ hôm nay, không quá `maxDaysAhead`.
  - Ngày đóng cửa làm mờ và không gọi API.
- **Buổi:**
  - Sáng trước 12:00, Chiều 12:00–17:00, Tối từ 17:00, mỗi buổi kèm số giờ trống.
  - Mặc định là buổi sớm nhất còn giờ.
- **Lưới giờ (#1):**
  - Gọi #1 với `mode=chain` và một mục.
  - Đang tải giờ mới thì không hiện ô giờ cũ.
  - Ngày hết giờ: hiện "Ngày gần nhất còn trống" theo đặc tả.
- **"Tiếp tục":**
  - Gọi #2.
  - 201: lưu giữ chỗ.
  - 409 `SLOT_UNAVAILABLE` hoặc `SLOT_TAKEN`: hiện tối đa 3 gợi ý. Bấm một gợi ý thì chỉ chọn giờ đó, chưa giữ chỗ; lưới giờ tải lại.
- **Xem thử:** "Tiếp tục" khóa và không gọi #2.
- Cuối bước có dòng "Giờ theo giờ Việt Nam."

### 4. Đồng hồ giữ chỗ (bước Thông tin và Xác nhận)

- Tính từ `expiresAt`, có trừ độ lệch giữa giờ máy khách và header `Date` của #2 (hàm thuần, có test).
- Dưới 1 phút đổi sang màu cảnh báo; `aria-live="polite"` đọc một lần ở mốc 1 phút.
- Hộp "Giữ chỗ đã hết hạn" hiện khi đồng hồ chạy hết, hoặc khi API trả 404 `HOLD_NOT_FOUND` hay 409 `HOLD_EXPIRED`. Hộp có hai nút:
  - **"Giữ lại giờ này":** gọi #2 với lựa chọn cũ, về đúng bước đang đứng, thông tin và mã đã nhập còn nguyên. 409 thì hiện gợi ý như bước Thợ và giờ.
  - **"Chọn giờ khác":** về bước Thợ và giờ.

### 5. Bước Thông tin

- Các ô và thông báo lỗi theo bảng của đặc tả; dùng react-hook-form với schema Zod từ `shared`.
- **Gửi mã (#8):**
  - Đếm "Gửi lại mã sau m:ss" theo `resendAfter`, hoặc theo `Retry-After` khi gặp 429 `OTP_RESEND_TOO_SOON`.
  - Đổi email thì ô mã về trạng thái chưa gửi.
- **Khách đã có phiên (#10):**
  - Điền sẵn thông tin.
  - Email trùng email của phiên thì ẩn ô mã.
  - `dataConsentAt` có giá trị thì ẩn ô đồng ý.
- "Tiếp tục" không gọi API.

### 6. Bước Xác nhận và màn Đã đặt

- Bảng chi tiết theo đặc tả.
- #9 chỉ gửi một lần; bấm lần hai không gửi thêm.
- Xử lý mọi dòng trong bảng "Xử lý #9":
  - về bước Thông tin, báo lỗi đúng ô;
  - `attemptsLeft` của `OTP_INVALID`;
  - mất mạng hoặc 5xx: câu "Chưa chắc lịch đã được đặt…".
- Màn "Đã đặt" theo đặc tả, có nút tải `.ics`.
- Nếu `apps/api/src/mail/ics.ts` là hàm thuần thì chuyển vào `packages/shared` để API và web dùng chung.

### 7. Seed

- Thêm một cơ sở mới đang dùng thử. Không đổi các cơ sở có sẵn.
- Cơ sở này dùng để chụp ảnh và cho Đ4. Không sửa DB dev bằng tay.

### 8. Test

Dùng Vitest, Testing Library, MSW. Tên test bắt đầu bằng mã BR hoặc AC.

- **Hàm thuần:** điều hướng bước, chia buổi, ngày đặt được, đồng hồ có độ lệch giờ.
- **AC-399:** ở 390px, dòng "Bất kỳ ai · Đổi" mở bảng trượt, người hết giờ làm mờ, có ba buổi kèm số giờ.
- **Bảng xử lý:** mỗi dòng ở bước 2, 3, 4 có ít nhất một test. Có test giữ chỗ hết giờ, bấm "Giữ lại giờ này" mà thông tin đã nhập còn nguyên.
- **Xem thử (AC-393):** "Tiếp tục" ở bước Thợ và giờ khóa và không gọi #2.

### 9. So với bản vẽ

- Mở rộng `e2e/site-shots.spec.ts` cho bốn bước, màn Đã đặt và bảng trượt, ở 1440×900 và 390×844. Đọc mã qua Mailpit nếu cần.
- So với `KhachMotTrang`, `KhachChonTho`, `KhachDesktop`. Chỗ cố ý khác bản vẽ ghi vào "Tự quyết".

## datn-docs

- **Kế hoạch:** tách Đ3b trong `sessions/plans/booking-page.md` thành hai dòng:
  - **Đ3b** (`feat/site-web-b`): nội dung trên; AC-399.
  - **Đ3c** (`feat/site-web-c`): MH-13 chuỗi, MH-14 nhóm, `staggered`, chọn thợ riêng từng dịch vụ, `guests`.
  - Sửa câu giải thích cột "Bước" ở trang tính năng.
- **`screens/booking.md`, bước 2 mục 5:** ghi ranh giới buổi (Sáng trước 12:00, Chiều 12:00–17:00, Tối từ 17:00).
- **AC-393:** sửa "nút 'Xác nhận' của MH-12 khóa" thành "nút 'Tiếp tục' ở bước Thợ và giờ khóa, không gọi #2", cho khớp `screens/booking.md`.
- **Ghi lại:** thêm "Prompt Đ3b" vào kế hoạch và một mục vào `sessions/progress/2026-12.md`.

## Xong khi

- [ ] `pnpm lint && pnpm format:check && pnpm typecheck && pnpm test` xanh. Seed có đổi nên chạy thêm `pnpm test:e2e`.
- [ ] AC-399 có test; phần xem thử của AC-393 có test ở bước 2.
- [ ] Ảnh đã so với bản vẽ ở 390×844 và 1440×900.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ bạn tự chọn.
````

## Prompt Đ3c

````text
# Prompt Đ3c: nhiều dịch vụ (MH-13) và đặt nhóm (MH-14)

## Đọc trước

- `apps/web/AGENTS.md`.
- `datn-docs/sessions/plans/booking-page.md`, mục Đ3c.
- `datn-docs/content/docs/screens/booking.md`: MH-12 bước 1 (giỏ, "Đặt nhóm"), bước 2 (mục 3, 7, 8 và dòng "Nhiều mục" trong bảng xử lý), bước 4 (khối "Lịch của bạn"), mục "Nhiều dịch vụ (MH-13) và đặt nhóm (MH-14)".
- `features/booking.md`: BR-18, BR-19, chế độ `chain`, `group`, `staggered`. `features/booking-confirm.md`: BR-98.19 (`guests`).
- `api/booking.md` #1, #2, #9.
- Bản vẽ: `design/screens/KhachNhieuDichVu.dc.html`, `KhachDatNhom.dc.html`. Mock: `app/mock/(site)/[tenant]/book/booking-flow.tsx`.
- Code của Đ3b: `apps/web/src/features/site/book/*`.

## Nhánh

- `datn-saas`: `feat/site-web-c` từ `main`.
- `datn-docs`: `docs/booking-page-d3c` từ `main`.

Mở PR, không tự merge.

## Làm

### 1. Chuỗi dịch vụ (MH-13)

- **Bước Dịch vụ:**
  - Chọn được nhiều dịch vụ, tối đa 4 (BR-18). Chọn biến thể khác của cùng dịch vụ thì thay; bấm lại biến thể đang chọn thì bỏ.
  - Giỏ có nút lên, xuống, bỏ, và dòng chú "Dịch vụ sau bắt đầu ngay khi dịch vụ trước xong. Tổng {thời lượng}."
- **Bước Thợ và giờ:**
  - Danh sách người làm là giao các kết quả #7 của từng mục. Giá là tổng. Giờ sớm nhất của mỗi người lấy bằng #1 với chuỗi của người đó.
  - Link "Chọn thợ riêng từng dịch vụ" mở bảng trượt "Thợ cho từng dịch vụ".
  - Khối "Lịch của bạn": giờ, dịch vụ, người làm của từng mục, và thời gian chờ giữa hai mục.
  - #1 và #2 gọi với `mode=chain` và `items` theo thứ tự trong giỏ.

### 2. Đặt nhóm (MH-14)

- **"Đặt cho nhiều người"** mở bước "Đi mấy người?":
  - Số người từ 2 đến 4 (BR-19), mỗi người một dịch vụ.
  - "Bạn" là người đặt. Mỗi người đi cùng có ô "Tên người đi cùng", từ 1 đến 60 ký tự, kèm gợi ý "Để thợ gọi tên. Không cần số điện thoại."
  - Có dòng chú theo đặc tả và nút "Chỉ mình tôi" để quay về đặt một người.
  - Còn người thiếu tên thì "Tiếp tục" khóa.
- **Bước Thợ và giờ:**
  - Lưới giờ theo nhãn "{n} người cùng giờ", gọi #1 với `mode=group`.
  - Không có giờ chung: hiện mục "Giờ lệch nhau", tối đa 3 lựa chọn mỗi buổi. Mỗi dòng dạng "Bạn 10:00 · Hà 10:30", có dòng nhỏ "Xong lúc {giờ}".
  - Chọn một dòng giờ lệch thì gọi #2 với `mode=staggered` và `items[].start`.
- **Bước Thông tin:** danh sách người đi cùng dạng "{tên}: {dịch vụ}", không sửa được.
- **Gửi #9:** `guests` theo thứ tự các mục.

### 3. Hai ghi chú từ review Đ3b

- Mọi lần gọi #1 và #2, kể cả "Giữ lại giờ này" trong hộp hết hạn, lấy `mode` từ lựa chọn (hoặc từ `suggestionMode`), không viết cứng `'chain'`.
- `dropHold` giữ lại promise của lần #4 đang chạy. Lần #2 kế tiếp phải chờ promise đó xong, để #4 không xóa giữ chỗ mới. Có test cho trường hợp này.

### 4. Test

Dùng Vitest, Testing Library, MSW. Tên test bắt đầu bằng mã BR hoặc AC.

- **Hàm thuần:** giao danh sách người làm, tổng giá và tổng thời lượng, thứ tự trong giỏ, giới hạn 4 dịch vụ và 2 đến 4 người, dựng `items` và `guests`.
- **MH-13:** chọn 2 dịch vụ, đổi thứ tự rồi giữ chỗ, kiểm thân #2.
- **MH-14:**
  - Nhóm có giờ chung.
  - Nhóm không có giờ chung, chọn giờ lệch, kiểm `mode=staggered`.
  - Thiếu tên người đi cùng thì "Tiếp tục" khóa.
  - Thân #9 có `guests`.

### 5. So với bản vẽ

- Mở rộng `e2e/site-shots.spec.ts` cho giỏ, bảng trượt thợ từng dịch vụ, "Đi mấy người?", giờ lệch nhau. Chụp ở 1440×900 và 390×844.
- So với `KhachNhieuDichVu` và `KhachDatNhom`. Chỗ cố ý khác bản vẽ ghi vào "Tự quyết".

## datn-docs

- Ghi "Prompt Đ3c" vào kế hoạch và một mục vào `sessions/progress/2026-12.md`.
- Chỗ nào làm khác đặc tả thì sửa `screens/booking.md` cho khớp.

## Xong khi

- [ ] `pnpm lint && pnpm format:check && pnpm typecheck && pnpm test` xanh.
- [ ] Mỗi mục ở phần 4 có test.
- [ ] Ảnh đã so với bản vẽ ở 390×844 và 1440×900.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ bạn tự chọn.
````

## Prompt Đ4

````text
# Prompt Đ4: Playwright và axe cho trang đặt lịch

## Đọc trước

- `datn-docs/sessions/plans/booking-page.md`, mục Đ4.
- `datn-docs/content/docs/features/booking-confirm.md`: AC-393 đến AC-398.
- `content/docs/architecture/testing.md`: phần e2e.
- Code e2e có sẵn: `apps/web/e2e/*` (`support.ts`, `staff.spec.ts`, `site-shots.spec.ts`), `apps/web/scripts/e2e.ts`, cách đọc Mailpit nếu đã có.

## Nhánh

- `datn-saas`: `feat/site-e2e` từ `main`.
- `datn-docs`: `docs/booking-page-d4` từ `main`.

Mở PR, không tự merge.

## Làm

Tạo `apps/web/e2e/booking.spec.ts`. Tên test bắt đầu bằng mã AC. Đi qua tên miền con của web e2e (`{slug}.localhost:3200`).

### AC-395, `toc-may`

- Đặt Cắt ngắn với "Bất kỳ ai" ở giờ đầu tiên. Đọc mã qua API Mailpit.
- Kết quả:
  - Trang tới "Đã đặt lịch".
  - Mailpit có hai thư: thư mã và thư đã đặt lịch, thư sau có đính kèm `.ics`.
  - Lịch hẹn là `confirmed`: kiểm qua API nội bộ hoặc màn lịch của chủ cơ sở. Không truy vấn DB trực tiếp từ Playwright nếu đã có đường qua API.

### AC-396, `la-sen`

- **Ca 1:**
  - Đặt nhóm hai người, có tên người đi cùng.
  - Nhập sai mã một lần: thấy "Mã chưa đúng. Còn 4 lần thử.". Sau đó nhập mã đúng và đặt được.
  - Kiểm tên người đi cùng có trong lịch hẹn: hiện ở màn nội bộ hoặc ở thư đã đặt lịch.
- **Ca 2:**
  - Đưa đồng hồ giữ chỗ tới lúc hết ở bước Xác nhận bằng `page.clock`.
  - Thấy hộp "Giữ chỗ đã hết hạn". Bấm "Giữ lại giờ này", rồi xác nhận được với cùng mã.
  - Nếu phải đổi thời hạn giữ chỗ phía máy chủ thì làm qua biến môi trường của e2e, ghi vào "Tự quyết".

### AC-397

- Đặt lần hai ở cùng `context`: bước Thông tin đã điền sẵn, không có ô mã, xác nhận được.
- Mở một `context` mới với cùng email: phải nhập mã.

### AC-398, axe

- Chạy `@axe-core/playwright` cho MH-11 và bốn bước của MH-12, ở 390×844 và 1440×900.
- Không được có lỗi mức `critical` hay `serious`.
- Mỗi bước có đúng một `h1`.
- Ít nhất một lỗi của ô nhập hiện bằng `role="alert"`.

### AC-393 và AC-394 ở e2e

- **AC-393:** `toc-suong` có trang dùng thử và `noindex`. Chủ cơ sở mở được `/app/toc-suong/preview`; ở bước Thợ và giờ, "Tiếp tục" khóa.
- **AC-394:** slug cũ trả 308 (dùng `request` của Playwright, không theo chuyển hướng). Nếu seed chưa có slug cũ thì thêm vào seed, không sửa DB bằng tay.

### Dữ liệu và độ ổn định

- Mỗi test tự tạo dữ liệu nó cần. Email khách mỗi test một địa chỉ riêng, để chạy lại không đụng thư cũ trong Mailpit.
- Không dùng `waitForTimeout`.
- Nếu hai test hay tự trượt (AC-271 trong `shifts-screen.test.tsx`, MH-47 trong `staff.spec.ts`) tìm được nguyên nhân thì sửa trong một commit riêng. Không tìm được thì ghi lại.

## datn-docs

- `screens/booking.md`: thêm dòng về bảng trượt "Thợ cho từng người" khi đặt nhóm (Tự quyết của Đ3c).
- Đánh dấu Đ4 xong trong kế hoạch. Thêm "Prompt Đ4" vào kế hoạch và một mục vào `sessions/progress/2026-12.md`.
- Nếu khi chạy e2e phát hiện chỗ đặc tả sai thì sửa đặc tả cho khớp và ghi lý do vào PR.

## Xong khi

- [ ] `pnpm lint && pnpm format:check && pnpm typecheck && pnpm test` xanh.
- [ ] `pnpm test:e2e` xanh, chạy ổn định hai lần liên tiếp.
- [ ] AC-393 đến AC-398 đều có test e2e.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ bạn tự chọn.
````
