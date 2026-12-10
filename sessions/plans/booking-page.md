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
| Đ3b | `datn-saas`, `feat/site-web-b`; `datn-docs`, `docs/booking-page-d3b` | Web: MH-12 bốn bước, MH-13, MH-14, đồng hồ giữ chỗ, các lỗi mã, 409 kèm `suggestions`, điền sẵn từ #10 | AC-399 |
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

## Đ3b. Web: luồng đặt lịch

- MH-12 bốn bước, MH-13 (nhiều dịch vụ), MH-14 (đặt nhóm) theo `content/docs/screens/booking.md`, nối API #1 đến #4, #7 đến #10; dùng lại chỗ đọc lỗi chung của Đ3a.
- Test thành phần bằng Testing Library và MSW cho: đồng hồ giữ chỗ và "Giữ lại giờ này", lỗi mã (`OTP_INVALID`, `OTP_EXPIRED`, `OTP_ATTEMPTS_EXCEEDED`), 409 kèm `suggestions`, điền sẵn từ #10.

### Xong khi

- [ ] `pnpm lint && pnpm format:check && pnpm typecheck && pnpm test` xanh.
- [ ] AC-399 có test.
- [ ] Từng màn so với bản vẽ ở 390×844 và 1440×900: bố cục, khoảng cách, màu, chữ bị cắt; chỗ cố ý khác bản vẽ ghi ở "Tự quyết".
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

## Đ4. Playwright và axe

- Playwright chạy cả luồng với API và web thật, Postgres và Redis bằng Testcontainers, Mailpit; đọc mã qua API của Mailpit.
- axe trên MH-11 và bốn bước MH-12 ở 390×844 và 1440×900.

### Xong khi

- [ ] `pnpm test:e2e` xanh.
- [ ] AC-395 đến 398 có test.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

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
