# Kế hoạch: nghỉ phép (BR-11, BR-34, BR-99; MH-36, MH-39, MH-40, MH-64)

Đặc tả chính thức:

- Quy tắc BR-99.1 đến 99.41, tiêu chí AC-471 đến AC-548: `content/docs/features/leave.md`
- API: `content/docs/api/leave.md`; phần đổi ở `content/docs/api/shifts.md` (#1, trường `leave` của ô)
- Màn hình: `content/docs/screens/leave.md` (MH-36, MH-39, MH-40, MH-64; bản vẽ `design/screens/KtvXinNghi.dc.html`, `NghiPhepDanhSach.dc.html`, `NghiPhepXuLy.dc.html`)
- Bảng, ràng buộc, vòng đời: `content/docs/architecture/erd.md` (`leave_requests`, `leave_handlings`, mục 10 và 11); giờ trống: `content/docs/architecture/availability-algorithm.md` mục 2.3
- Quy tắc gốc: BR-11, BR-24, BR-31 đến BR-35, BR-57 trong `content/docs/features/business-rules.md`; nhật ký: `content/docs/features/audit-log.md`
- Cách viết test, định nghĩa hoàn thành: `content/docs/architecture/testing.md`; cô lập giữa các cơ sở: `content/docs/architecture/tenant-isolation.md`

Kế hoạch này chỉ chia việc. Trang nào ở trên nói khác kế hoạch thì làm theo trang đó, và báo lại.

## Chia bước

| Bước | Repo, nhánh | Nội dung | AC |
| ---- | ----------- | -------- | -- |
| L0 | `datn-docs`, `docs/leave-l0` | Đặc tả: trang tính năng, API, màn hình MH-36, MH-39, MH-40, MH-64; sửa ERD, thuật toán giờ trống, các trang liên quan; kế hoạch này | |
| L1 | `datn-saas`, `feat/leave-requests-api`; `datn-docs`, `docs/leave-l1` | API đơn nghỉ: migration `leave_requests` (RLS, FORCE), gửi, rút, đọc; tính lịch bị ảnh hưởng; trừ và chặn khoảng nghỉ trong giờ trống (`subtractLeave`); trường `leave` của Xếp ca #1; gỡ và ngừng nhận khách rút đơn chờ; dữ liệu mẫu có lịch hẹn và đơn; bảng ca cô lập | AC-471 đến AC-491 |
| L2 | `datn-saas`, `feat/leave-handling-api`; `datn-docs`, `docs/leave-l2` | API xử lý: migration `leave_handlings`, lưu cách xử lý, gợi ý người hoặc giờ, hỏi ý khách (email, link ký, trang trả lời, ghi nhận), duyệt và từ chối kèm kiểm lại, module thao tác đổi lịch, thư, nhật ký | AC-492 đến AC-530 |
| L3 | `datn-saas`, `feat/leave-web-review`; `datn-docs`, `docs/leave-l3` | Web: MH-39 và MH-40 theo bản vẽ, mục "Nghỉ phép" ở menu đếm số đơn chờ, ô "Nghỉ phép" của MH-38, Playwright với axe | AC-531 đến AC-539, AC-547, AC-548 |
| L4 | `datn-saas`, `feat/leave-web-staff`; `datn-docs`, `docs/leave-l4` | Web: MH-36 cho kỹ thuật viên và người có cột lịch, trang khách trả lời MH-64, Playwright với axe; số điện thoại khách ở #7 (`customer.phone`) và nút "Gọi khách" của MH-40 | AC-540 đến AC-546, AC-549, AC-550 |

Các bước nối tiếp: mỗi bước tách từ `main` sau khi bước trước đã merge. Mỗi bước mở hai PR (mỗi repo một PR), không tự merge. Bước thêm hay đổi API thì chạy `pnpm sync:openapi` ở `datn-docs`, thêm link "Tham chiếu" vào `api/leave.md` cho các endpoint của bước, commit cùng PR.

## L0. Đặc tả

### Việc

- Viết `features/leave.md`, `api/leave.md`, `screens/leave.md`; sửa `erd.md`, `business-rules.md`, `booking.md`, `shifts.md` (và `screens/shifts.md`, `api/shifts.md`), `audit-log.md`, `availability-algorithm.md`, `staff.md` (và `api/staff.md`), `screens/index.md`, `mock/screens.ts`, `glossary.md`, các `meta.json` và `api/index.md`.
- Kế hoạch này; mục tiến độ; mục nghỉ phép ở giai đoạn 3 của `roadmap.md`.

### Xong khi

- [ ] `pnpm build` và `prettier --check` xanh; link giữa các trang đúng quy ước `.md`.
- [ ] Mọi BR-99.x có ít nhất một dòng AC; mọi quyết định của BA nằm trong đặc tả.
- [ ] Chỗ đặc tả cũ mâu thuẫn với quyết định mới được ghi ở mục "Tự quyết" của PR.
- [ ] PR có mục "Tự quyết", không tự merge.

### Tự quyết (ghi vào PR)

- Mã MH-64 cho trang khách trả lời, bước, mã lỗi, tên route công khai (`/reply/[token]`, `/v1/sites/{slug}/replies/{token}`).
- Mọi chỗ đặc tả cũ mâu thuẫn hay thiếu so với quyết định.

## L1. API đơn nghỉ

### Việc

- Migration mới (không sửa migration cũ): bảng `leave_requests` theo ERD mục 4 và 10: cột, `check` (khoảng, độ dài lý do, trạng thái, bước 15 phút của vài giờ, `reject_reason`, người quyết), exclusion constraint `leave_requests_no_overlap` (`where status in ('pending','approved')`), chỉ mục, khóa ngoại kèm `tenant_id` sang `resources`, trigger tài nguyên loại `is_staff`, RLS ENABLE và FORCE sinh từ `schema.ts` (BR-68.6).
- `packages/shared`: schema Zod (strict) của #1 đến #7, kiểu phản hồi, mã lỗi `LEAVE_*` (`api/leave.md`), hàm thuần đổi (`firstDate`, `lastDate`, `from`, `to`, múi giờ) sang khoảng UTC và ngược lại, hàm `status` kể cả `expired` tính theo `Clock`, `lastAllowedDate` dùng lại `editableRange` của Xếp ca. Không import Nest hay Drizzle, không gọi `Date.now()`.
- Module `apps/api/src/leave/` (controller, service, repository qua `ofTenant`): #1 đến #7 đúng thứ tự xử lý của `api/leave.md`. Quyền: #1 đến #4 cho mọi vai trò rồi kiểm cột lịch; #5 đến #7 `@Roles('owner', 'manager')`, quản lý lọc theo phạm vi ở repository (BR-95.3), không ở controller. #7 trả `request`, `canDecide`, `appointments` với `handling` và `suggestion` là `null` (L2 điền).
- Hàm thuần ở `domain` (không import Nest hay Drizzle): lịch bị ảnh hưởng theo BR-99.17 từ các đặt chỗ và khoảng nghỉ (khoảng nửa mở); ghép `status`; thứ tự danh sách. Truy vấn lịch bị ảnh hưởng đọc `resource_bookings` của người đó trong khoảng, chỉ mục `resource_bookings (tenant_id, resource_id, starts_at)`.
- Giờ trống: `AvailabilityData` thêm khoảng nghỉ của từng nhân viên trong ngày (đơn `pending` và `approved`), `subtractLeave(avail, leaveIntervals)` thay hàm rỗng ở `booking/domain/leave.ts` (xóa `TODO`), cập nhật `availability-input.spec.ts`. Xếp ca #1 trả `leave` ở mỗi ô; `uncoveredOpenHours` trừ đơn `approved`, không trừ `pending` (BR-99.14, BR-99.39).
- Nhân sự #3 (ngừng nhận khách) và #4 (gỡ): đặt `withdrawn` cho đơn `pending` của tài nguyên trong cùng transaction (BR-99.16).
- Dữ liệu mẫu (`scripts/seed.ts`, id cố định): lịch hẹn của Lan, Hùng và khách (có Chị Quyên có email, Chị My không email) và bốn đơn mẫu theo bảng đầu mục "Thử trong Scalar" của `api/leave.md`, ngày tính theo ngày chạy seed. Ví dụ Scalar `examples/leave.ts` cho các ca của #1 đến #7; test chạy từng ca với `Clock` giả cùng mốc với seed.
- `test/support/isolation-world.ts`: thêm đơn của A và B (mọi cột chữ của B mang `MARK_B`); `test/support/isolation-routes.ts`: #1 đến #7 vào `ROUTES` (slug và id của B), không vào `EXEMPT`.
- `export-module.ts` và `document.spec.ts` liệt kê tay controller và route: thêm bảy route. `pnpm sync:openapi` ở `datn-docs`, link "Tham chiếu" ở `api/leave.md` cho #1 đến #7.
- Test AC-471 đến AC-491, tên test bắt đầu bằng mã BR, trên PostgreSQL thật (Testcontainers), không mock database. AC-476 (hai yêu cầu cùng lúc) là integration; AC-491 ghi thẳng SQL bằng `app_user`. Phần `approve`, `reject` của AC-488 là `todo` tới L2.

### Xong khi

- [x] `pnpm lint && pnpm format:check && pnpm typecheck && pnpm test`, `pnpm test:integration` xanh; không đổi kỳ vọng của test cũ ngoài các test dựng đầu vào giờ trống (thêm khoảng nghỉ) và AC-403, AC-406 đến AC-409 (thêm bảng).
- [x] AC-471 đến AC-491 có test; thêm route mà không có ca cô lập làm AC-417 đỏ.
- [x] Scalar chạy được các ca #1 đến #7 của `api/leave.md` theo thứ tự và cho đúng kết quả.
- [x] `GET /v1/sites/toc-may/availability` cho ngày của `nghi-lan` không còn giờ của Lan; đơn rút thì giờ mở lại.
- [x] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

### Tự quyết (ghi vào PR)

- Tên file và tên hàm của module, của hàm thuần; cách `AvailabilityData` mang khoảng nghỉ (đọc theo ngày hay theo khoảng).
- Cách đếm lịch bị ảnh hưởng cho danh sách (một truy vấn gộp hay từng đơn).
- Chỗ đặt và id của dữ liệu mẫu; chi tiết cách nhận danh sách phân trang (`page`, `total`).

## L2. API xử lý đơn

### Việc

- Migration `leave_handlings` theo ERD mục 4 (cột, `check`, khóa ngoại kèm `tenant_id`, trigger nhân viên, RLS ENABLE và FORCE).
- Hàm thuần: hạn trả lời `min(askedAt + 24h, startsAt − 2h)` và trạng thái quá hạn (BR-99.26); ký và kiểm link `{handlingId}.{HMAC}` (BR-99.27); trạng thái của một lịch (`unhandled`, `waiting`, `overdue`, `declined`, `done`); gợi ý đổi người theo BR-57 và dời giờ gần nhất (BR-99.21, BR-99.22) bằng `checkStart` của `scheduling-core` trên lịch sau các cách đã chọn; điều kiện duyệt (BR-99.29).
- Module thao tác đổi lịch (BR-99.38): đổi người, dời giờ, hủy do cơ sở; chạy trong `tx` của người gọi; trả kết quả hoặc lỗi có kiểu `NOT_FREE`, `UNSKILLED`; không thư, không nhật ký; test riêng, không phụ thuộc đơn nghỉ.
- Endpoint #7 (điền `handling`, `suggestion`), #8 đến #12 và #13, #14 đúng thứ tự của `api/leave.md`. #11 một transaction: khóa đơn, tính lại lịch, savepoint từng cách, lùi và xóa cách hỏng, commit rồi trả 409 `LEAVE_HANDLING_FAILED`; hợp lệ thì áp, ghi nhật ký và sự kiện outbox. #13, #14 dưới `/v1/sites/{slug}` qua `SiteGuard`, không `@SiteBooking()`, 60 yêu cầu mỗi phút theo IP.
- Khóa HMAC riêng của link (biến môi trường mới, ít nhất 32 ký tự, bắt buộc ở production như `CUSTOMER_OTP_HMAC_KEY`); ghi vào `.env.example`, `env.ts` và README của `apps/api`.
- Thư qua outbox và `MailQueue` (BR-99.36): sáu thư, sự kiện `leave.consent_requested`, `leave.approved`, `leave.rejected`, `leave.withdrawn`; mỗi thư tên việc theo sự kiện; thư hỏi ý là `secret`. #4 (rút) ghi `leave.withdrawn` kèm các lịch đã hỏi ý; Nhân sự #3, #4 cũng ghi sự kiện đó khi rút đơn (BR-99.16).
- Nhật ký (BR-99.37): thêm `leave.approved`, `leave.rejected` vào `AUDIT_ACTIONS`, schema `data`, nhãn và `auditDetail`, `target.type = 'leave_request'`; ghi cùng transaction. Đổi `features/audit-log.md` (hai mã sang bảng "Mã ghi ngay", BR-63.1) và `api/audit-log.md` (`target.type`) ở `datn-docs`; AC-449, AC-458 theo hai mã mới.
- Dữ liệu mẫu: không thêm; ví dụ Scalar `examples/leave.ts` cho các ca của #8 đến #14, test chạy theo thứ tự.
- Bảng ca cô lập: #8 đến #14 (route công khai thử bằng slug của B và token của A). `export-module.ts`, `document.spec.ts`: thêm route. `pnpm sync:openapi`, link "Tham chiếu" cho #8 đến #14.
- Test AC-492 đến AC-530; đồng thời (AC-508, AC-517) là integration; AC-515 làm hỏng cách xử lý bằng ghi trực tiếp một lịch mới bằng SQL, không bằng mock.

### Xong khi

- [x] Như L1.
- [x] AC-492 đến AC-530 có test, gồm phần `approve`, `reject` của AC-488.
- [x] Scalar chạy được các ca của #8 đến #14 theo thứ tự; thư hỏi ý có trong Mailpit, link mở được #13 và trả lời được bằng #14.
- [x] Duyệt `nghi-lan` đủ bốn cách xử lý: lịch thật đổi như AC-514, giá và `reschedule_count` không đổi, một dòng nhật ký.
- [x] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

### Tự quyết (ghi vào PR)

- Tên module thao tác đổi lịch, tên hàm, cách trả lỗi có kiểu.
- Tên biến môi trường của khóa HMAC; dạng mã hóa phần chữ ký của link (base64url).
- Cách đọc lịch phát sinh sau khi lập kế hoạch lúc duyệt; thứ tự áp khi hai cách tranh một chỗ.
- Cách chọn lại tài nguyên cùng loại (ghế, giường) khi đổi người hay dời giờ.

## L3. Web: danh sách và xử lý

### Việc

- MH-39 ở `/app/[slug]/time-off` và MH-40 ở `/app/[slug]/time-off/[id]` theo `screens/leave.md` và bản vẽ `NghiPhepDanhSach.dc.html`, `NghiPhepXuLy.dc.html`, dùng Sapio (`tokens.css`, `components.css`), TanStack Query, schema Zod của `shared`. `AffectedList`, `DataTable`, `ConfirmDialog`, chip lọc chuyển từ mock sang `components/sapio` nếu chưa có. Bộ lọc của MH-39 ở `?status=&upcoming=&staff=`.
- MH-40: sáu trạng thái của một lịch, thanh tiến độ, thanh duyệt, năm hộp thoại ("Hủy lịch", "Cách khác", "Hỏi ý khách", "Ghi nhận khách đồng ý", "Từ chối đơn"), mã lỗi 409 của #8 đến #12 theo bảng "Kết quả duyệt và lỗi". Chữ ở `apps/web/messages/*.json` (T-21).
- Menu: mục "Nghỉ phép" ở nhóm Nhân sự cho chủ cơ sở và quản lý, số đơn chờ từ API #6 (làm mới sau khi duyệt, từ chối); lễ tân, kỹ thuật viên mở thẳng thì 403 trong khung.
- MH-38: ô "Nghỉ phép", nhãn "Chờ duyệt", "Nghỉ {từ}–{đến}" đọc `leave` của Xếp ca #1 (AC-547).
- Playwright với `@axe-core/playwright` (AC-539): có dữ liệu, rỗng, lỗi tải; 1440×900 và 390×844; sáng và tối. e2e trên cơ sở tạo mới bằng đăng ký, dữ liệu riêng, gồm duyệt đơn đủ bốn kiểu xử lý và từ chối. Test thành phần bằng Testing Library và MSW.
- **So với bản vẽ:** `e2e/leave-shots.spec.ts` (danh sách, chi tiết đủ trạng thái, năm hộp thoại; 1440×900 và 390×844, sáng và tối; ảnh ở `apps/web/.shots/`, không commit). Mở từng ảnh, so với `NghiPhepDanhSach.dc.html`, `NghiPhepXuLy.dc.html`: bố cục, khoảng cách, màu chữ, chữ bị cắt, phần tử chồng nhau. Chỗ khác bản vẽ do đặc tả (bảng "Bản vẽ và đặc tả") không phải lỗi; chỗ khác ngoài bảng đó thì sửa hoặc ghi vào "Tự quyết".

### Xong khi

- [x] `pnpm lint && pnpm format:check && pnpm typecheck && pnpm test && pnpm test:e2e` xanh.
- [x] AC-531 đến AC-539, AC-547 và AC-548 có test.
- [x] Ảnh của `leave-shots` đã so với bản vẽ ở 390×844 và 1440×900.
- [x] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn, nhất là chỗ khác bản vẽ.

### Tự quyết (ghi vào PR)

- Cách hộp "Cách khác" gom ba lựa chọn (tab, nhóm radio); cách tải lại danh sách sau lỗi 409.
- Cách làm mới số đơn chờ ở menu.
- Mọi chỗ khác bản vẽ ngoài bảng "Bản vẽ và đặc tả" của trang màn hình.

## L4. Web: xin nghỉ và trang khách trả lời

### Việc

- MH-36 ở `/app/[slug]/my/time-off` theo `screens/leave.md` và `KtvXinNghi.dc.html`: dải ngày kèm "Ngày khác", cả ngày và vài giờ, lý do có bộ đếm, khối xem trước (API #2), "Gửi đơn", "Đơn của bạn" với "Rút đơn". Hàm đổi ngày giờ lấy từ `@datn/shared`. Mục "Xin nghỉ" ở menu cho thành viên có cột lịch (thanh tab dưới của kỹ thuật viên); thành viên không có cột lịch thấy 403.
- MH-64 ở `app/(site)/site/[tenant]/reply/[token]` (`proxy.ts` rewrite từ tên miền con), ngoài khung `(storefront)` của trang đặt lịch để cơ sở dùng thử hay hết gói vẫn trả lời được; gọi API #13, #14 qua `/api/*` cùng origin, `noindex` và `referrer` là `no-referrer` (thẻ meta và header), các trạng thái của bảng "Trạng thái", không đăng nhập.
- Số điện thoại khách: #7 trả `customer.phone` (hồ sơ, rồi số khách ghi lúc đặt, hay `null`); MH-40 có liên kết `tel:` "Gọi khách" khi có số. Test API và test thành phần; `api/leave.md` #7.
- Playwright với axe (AC-546): MH-36 (form, lỗi, danh sách đơn) và MH-64 (mọi trạng thái) ở 1440×900 và 390×844, sáng và tối. e2e lấy link hỏi ý từ API test hoặc Mailpit, không từ log.
- **So với bản vẽ:** `e2e/leave-staff-shots.spec.ts` chụp MH-36 ở 390×844, so với `KtvXinNghi.dc.html`; MH-64 không có bản vẽ nên chỉ kiểm bố cục, khoảng cách, chữ bị cắt.

### Xong khi

- [x] `pnpm lint && pnpm format:check && pnpm typecheck && pnpm test && pnpm test:e2e` xanh.
- [x] AC-540 đến AC-546 có test.
- [x] Đi hết MH-36 và MH-64 ở 390×844 và 1440×900, hai theme, hai ngôn ngữ.
- [x] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

### Tự quyết (ghi vào PR)

- Hộp "Ngày khác": popover hay bảng trượt, cách kiểm khoảng quá 14 ngày ở web.
- Cách MH-64 lấy thông tin chi nhánh khi link sai (không có `branch`).
- Mọi chỗ khác bản vẽ ngoài bảng "Bản vẽ và đặc tả" của trang màn hình.

## Prompt L1

```text
# Bước L1: API đơn nghỉ (AC-471 đến AC-491)

Nhánh: `feat/leave-requests-api` (datn-saas), `docs/leave-l1` (datn-docs). Tách từ `main` sau khi #65 đã merge.

Làm đúng mục **L1** của `sessions/plans/leave.md`. Căn cứ là `features/leave.md`, `api/leave.md` và ERD. Chỗ nào kế hoạch nói khác đặc tả thì làm theo đặc tả và báo lại trong PR.

## Chú ý thêm
- **Hai đầu của khoảng nghỉ:**
  - Exclusion constraint `leave_requests_no_overlap` dùng `tstzrange(starts_at, ends_at, '[)')`, nên hai khoảng nối liền nhau vẫn hợp lệ (BR-99.9).
  - Lịch bị ảnh hưởng cũng tính theo khoảng nửa mở như vậy (BR-99.17).
  - Viết test riêng cho trường hợp chạm đúng đầu hoặc cuối khoảng.
- **Múi giờ (BR-99.7):** cả ngày là từ 00:00 ngày đầu đến 00:00 sau ngày cuối, theo giờ chi nhánh có cột lịch của người nghỉ. Viết test cho đơn nhiều ngày và cho `to = 24:00`.
- **Giữ chỗ lập trước đơn, AC-483(b):** bước xác nhận (#9) không được thêm phép kiểm nghỉ phép. Test phải chứng minh xác nhận thành công và số lịch bị ảnh hưởng tăng 1.
- **Đơn hết hạn, BR-99.12:** `expired` chỉ là trạng thái tính lúc đọc bằng `Clock`, không ghi vào DB. Đơn hết hạn không chặn giờ trống, kể cả khi DB vẫn ghi `pending`.
- **Gỡ thành viên hoặc ngừng nhận khách, BR-99.16:** đơn chờ duyệt của người đó phải thành `withdrawn` trong cùng transaction với thao tác gỡ hoặc ngừng. Thư "lịch giữ nguyên" chưa cần ở bước này vì chưa có `leave_handlings` (L2). Ghi `todo` cho phần đó.
- **Cô lập:**
  - Mọi truy vấn đi qua `ofTenant`.
  - Bảng mới có RLS ENABLE và FORCE.
  - Thêm ca vào bảng ca cô lập; AC-417 phải đỏ nếu thiếu ca.
  - Chạy lại bộ kiểm điều kiện AC-427 cho các route mới.
- Không đổi kỳ vọng của test cũ, trừ các test kế hoạch đã nêu (đầu vào giờ trống, và AC-403, AC-406 đến AC-409 vì có bảng mới).

## Docs (`docs/leave-l1`)
- Dán prompt này vào mục "Prompt" của L1 trong `plans/leave.md` và tích "Xong khi".
- Chạy `pnpm sync:openapi`. Thêm link "Tham chiếu" cho #1 đến #7 ở `api/leave.md`.
- Thêm một mục vào `sessions/progress/2026-12.md`.

## Xong khi
Theo mục "Xong khi" của L1 trong kế hoạch. Mở hai PR kèm mục "Tự quyết", không tự merge.
```

## Prompt L2

```text
# Bước L2: API xử lý đơn nghỉ (AC-492 đến AC-530)

Nhánh: `feat/leave-handling-api` (datn-saas), `docs/leave-l2` (datn-docs). Tách từ `main` sau khi #40 và #66 đã merge.

Làm đúng mục **L2** của `sessions/plans/leave.md`. Căn cứ là `features/leave.md`, `api/leave.md` và ERD. Chỗ nào kế hoạch nói khác đặc tả thì làm theo đặc tả và báo lại trong PR.

## Chú ý thêm
- **Duyệt, #11 (BR-99.30):**
  - Khóa đơn bằng `FOR UPDATE` trước. Sau đó khóa các tài nguyên liên quan theo thứ tự `id` để hai lần duyệt chạy cùng lúc không chờ chéo nhau.
  - Tính lại danh sách lịch bị ảnh hưởng ngay trong transaction đó, kể cả lịch phát sinh sau khi người duyệt lập kế hoạch.
  - Mỗi cách xử lý chạy trong một savepoint riêng. Nếu có cách hỏng: lùi về savepoint, xóa các cách hỏng, commit phần xóa đó, rồi trả 409 `LEAVE_HANDLING_FAILED`. Lúc này lịch thật không đổi gì.
  - Viết test chứng minh phần lịch thật không đổi khi trả 409.
- **Module đổi lịch (BR-99.38):**
  - Không import gì từ `leave/`. Test riêng của module chỉ dùng lịch hẹn và tài nguyên, không cần đơn nghỉ.
  - Giữ nguyên giá (BR-12).
  - Đổi người hay dời giờ phải chuyển cả các đặt chỗ `prep`, `work` và tài nguyên đi kèm (ghế, giường) cho khớp.
  - Exclusion constraint của `resource_bookings` là chốt chặn cuối cùng. Lỗi `23P01` đổi thành `NOT_FREE`.
- **Link trả lời (BR-99.27):**
  - So chữ ký bằng `timingSafeEqual`.
  - Link sai, hết hạn hoặc đã trả lời thì #13 và #14 trả đúng các trạng thái `api/leave.md` ghi, không để lộ thông tin của cơ sở khác.
  - Khóa HMAC thiếu hoặc ngắn ở production thì API không khởi động được.
- **Thư:** mọi thư đi qua outbox trong cùng transaction với thay đổi. Không gửi thư trực tiếp từ service.
- **Hạn chế:** ghi vào `features/leave.md` rằng đơn chờ duyệt đã hết hạn vẫn giữ chỗ trong exclusion constraint (BR-99.9), nên xin lại đúng khung giờ đã qua trong hôm nay sẽ bị 409.
- **Sửa nhỏ:** comment ở `booking/domain/leave.ts` đang nhắc `liveLeave`, sửa thành `holdsAt`.
- **Cô lập:** mọi truy vấn qua `ofTenant`. Bảng mới có RLS ENABLE và FORCE. Thêm #8 đến #14 vào bảng ca cô lập. Chạy bộ kiểm AC-427.

## Docs (`docs/leave-l2`)
- Dán prompt này vào mục "Prompt" của L2 trong `plans/leave.md` và tích "Xong khi".
- Chạy `pnpm sync:openapi`. Thêm link "Tham chiếu" cho #8 đến #14.
- Sửa `features/audit-log.md` và `api/audit-log.md` theo kế hoạch. Thêm mục "Hạn chế" ở `features/leave.md`.
- Thêm một mục vào `sessions/progress/2026-12.md`.

## Xong khi
Theo mục "Xong khi" của L2 trong kế hoạch, cộng thêm: chạy `pnpm test:e2e` trên máy và ghi kết quả vào PR. Mở hai PR kèm mục "Tự quyết", không tự merge.
```

## Prompt L3

```text
# Bước L3: Web danh sách và xử lý đơn nghỉ (MH-39, MH-40, AC-531 đến AC-539, AC-547)

Nhánh: `feat/leave-web-review` (datn-saas), `docs/leave-l3` (datn-docs). Tách từ `main` sau khi #41 và #67 đã merge.

Làm đúng mục **L3** của `sessions/plans/leave.md`. Căn cứ là `screens/leave.md`, `features/leave.md`, `api/leave.md`, và bản vẽ `NghiPhepDanhSach.dc.html`, `NghiPhepXuLy.dc.html`. Đọc `apps/web/AGENTS.md` trước khi sửa `apps/web`. Chỗ nào kế hoạch nói khác đặc tả thì làm theo đặc tả và báo lại trong PR.

## Chú ý thêm
- **Dữ liệu:**
  - Dùng schema và kiểu của `packages/shared` (`leave.ts`, `leave-handling.ts`), không tự khai lại kiểu ở web.
  - Mọi chữ hiện ra đặt trong `messages/*.json`. Giờ hiển thị theo múi giờ của chi nhánh.
- **Lỗi khi duyệt (#11):**
  - `LEAVE_NOT_READY`: đánh dấu các lịch còn thiếu cách xử lý.
  - `LEAVE_HANDLING_FAILED`: hiện lý do cho từng lịch hỏng. Server đã xóa cách xử lý của các lịch này, nên tải lại chi tiết để chúng hiện là "chưa xử lý".
  - Mã nào cũng phải có chữ riêng, không gom vào một câu "Có lỗi".
  - Kiểm bằng test MSW.
- **Sau khi đổi dữ liệu:** duyệt, từ chối, lưu cách xử lý hay ghi nhận khách đồng ý xong thì làm mới chi tiết, danh sách và số đơn chờ ở menu (bằng `invalidateQueries`, không tải lại trang).
- **Quyền:** lễ tân và kỹ thuật viên mở thẳng URL thì thấy 403 trong khung. Quản lý xem được đơn của chính mình nhưng không có thanh duyệt.
- **e2e:** tạo cơ sở mới bằng đăng ký, có dữ liệu riêng và không dùng dữ liệu mẫu chung. Chạy đủ bốn kiểu xử lý (đổi người, dời giờ, hủy, hỏi ý khách qua link), sau đó duyệt một đơn và từ chối một đơn.
- **So với bản vẽ:** chạy `leave-shots` ở 1440×900 và 390×844, cả sáng lẫn tối. Mở từng ảnh để so, sửa hết chỗ lệch trước khi báo xong.
- **Sửa nhỏ ở API:**
  - Trong `approve`, lỗi `40P01` (deadlock) đổi thành 409 với một mã có sẵn hoặc mã mới để người dùng "thử lại". Thêm test, hoặc giải thích trong PR vì sao không cần.
  - Đồng thời ghi vào mục "Hạn chế" của `features/leave.md`.

## Docs (`docs/leave-l3`)
- Dán prompt này vào mục "Prompt" của L3 trong `plans/leave.md` và tích "Xong khi".
- Đổi trạng thái MH-39 và MH-40 sang "đã làm" ở `screens/index.md`, nếu trang có cột trạng thái.
- Thêm một mục vào `sessions/progress/2026-12.md`.

## Xong khi
Làm đủ mục "Xong khi" của L3 trong kế hoạch, trong đó có `pnpm test:e2e` chạy trên máy và ghi kết quả vào PR. Mở hai PR kèm mục "Tự quyết", không tự merge.
```

## Prompt L4

```text
# Bước L4: Web xin nghỉ và trang khách trả lời (MH-36, MH-64, AC-540 đến AC-546)

Nhánh: `feat/leave-web-staff` (datn-saas), `docs/leave-l4` (datn-docs). Tách từ `main` sau khi #42 và #68 đã merge.

Làm đúng mục **L4** của `sessions/plans/leave.md`. Căn cứ là `screens/leave.md`, `features/leave.md`, `api/leave.md` và bản vẽ `KtvXinNghi.dc.html`. Đọc `apps/web/AGENTS.md` trước khi sửa `apps/web`. Chỗ nào kế hoạch nói khác đặc tả thì làm theo đặc tả và báo lại trong PR.

## Chú ý thêm
- **Số điện thoại khách ở #7 (quyết định BA):**
  - Thêm `customer.phone` (có thể `null`) vào mỗi lịch hẹn trong câu trả lời của #7. Chỉ chủ cơ sở và quản lý gọi được #7, nên không cần quyền mới.
  - Ở MH-40, nút "Gọi khách" là link `tel:` và chỉ hiện khi có số.
  - Viết test API (có số, không có số) và test thành phần của MH-40.
  - Docs: cập nhật `api/leave.md` #7 và chạy `pnpm sync:openapi`. Xóa dòng "Gọi khách" ở mục "Hạn chế" của `features/leave.md`.
- **MH-36:**
  - Đổi ngày giờ bằng hàm của `@datn/shared`, không tự tính múi giờ ở web.
  - Kiểm trước ở web theo đúng schema của API #1: cả ngày tối đa 14 ngày, vài giờ thì bước 15 phút, ngày đầu không quá 12 tuần tới. Lỗi 409 từ server, như `LEAVE_OVERLAP`, vẫn phải có câu riêng.
  - Khối xem trước gọi API #2 có debounce và hủy request cũ bằng `signal`.
- **MH-64 (trang khách):**
  - Trang công khai, `noindex`, không cần đăng nhập. Gọi #13 và #14 qua `/api/*` cùng origin, theo cách các trang khách khác đang làm.
  - Token chỉ nằm trong đường dẫn: không ghi vào log, không gửi sang analytics, không để lộ qua `Referer` (đặt `referrer` là `no-referrer`).
  - Đủ bảy trạng thái của bảng "Trạng thái". Khi bấm "Đồng ý" mà nhận 409 (đã trả lời ở tab khác) thì tải lại và hiện trạng thái mới, không báo lỗi chung chung.
- **e2e:** lấy link hỏi ý từ Mailpit hoặc API test, không lấy từ log. Chạy cả hai câu trả lời "Đồng ý" và "Không đồng ý", cộng một link sai.
- **So với bản vẽ:** chạy `leave-staff-shots` ở 390×844 và 1440×900, cả sáng lẫn tối. Mở từng ảnh để so, sửa hết chỗ lệch trước khi báo xong.

## Docs (`docs/leave-l4`)
- Dán prompt này vào mục "Prompt" của L4 trong `plans/leave.md` và tích "Xong khi".
- Cập nhật `api/leave.md` #7 và mục "Hạn chế" như trên. Chạy `pnpm build` trước khi mở PR.
- Thêm một mục vào `sessions/progress/2026-12.md`. Nếu L4 là bước cuối thì ghi cả việc đóng tính năng nghỉ phép.

## Xong khi
Làm đủ mục "Xong khi" của L4 trong kế hoạch, trong đó có `pnpm test:e2e` chạy trên máy và ghi kết quả vào PR. Mở hai PR kèm mục "Tự quyết", không tự merge.
```

## Việc ngoài kế hoạch, chờ quyết định

- Sửa mock cho khớp đặc tả: nút "Không đồng ý" thay "Chọn lại giờ" ở thư hỏi ý (`mock/emails.ts`), dời giờ phải hỏi ý, bỏ hai kiểu `rescheduled` và `customer_cancelled`, một đơn nhiều ngày thay mỗi ngày một đơn (`mock/leave.ts`, `time-off`, `my/time-off`), trang MH-64.
- Hủy một kỳ nghỉ đã duyệt (người gửi hoặc người duyệt): cần quy tắc trả lại giờ và hoàn các lịch đã đổi.
- Danh sách "Cần xếp lại" (bớt ca BR-96.16, giờ mở cửa BR-93.15, tạm ngưng BR-93.26 và BR-37, bỏ kỹ năng BR-95.24): dùng lại MH-40 và module thao tác đổi lịch; làm sau [lịch lễ tân](./front-desk.md).
- Hoàn cọc 100% khi hủy vì nghỉ phép (BR-24): làm ở giai đoạn 4, đọc `appointments.cancelled_by = 'tenant'`.
- Kéo thả đổi người và đổi giờ ở màn Lịch (BR-32): dùng module của L2; kế hoạch ở [lịch lễ tân](./front-desk.md).
