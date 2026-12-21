# Kế hoạch: khách tự đổi, hủy và không đến (BR-08, BR-09, BR-101; MH-16, MH-17, MH-18, MH-49)

Đặc tả chính thức:

- Quy tắc BR-101.1 đến 101.60, tiêu chí AC-652 đến AC-715: `content/docs/features/customer-changes.md`
- API: `content/docs/api/customer-changes.md`; phần mở rộng #13, #14 ở `content/docs/api/leave.md`; #5 ở `content/docs/api/booking.md`
- Màn hình: `content/docs/screens/customer-changes.md` (MH-16, MH-17, MH-18, MH-49; bản vẽ `design/screens/KhachDangNhap.dc.html`, `KhachLichCuaToi.dc.html`, `KhachChiTietLich.dc.html`, `KhachLichThang.dc.html`, `ChinhSach.dc.html`); MH-64 ở `content/docs/screens/leave.md`; MH-11, MH-12 ở `content/docs/screens/booking.md`
- Bảng, ràng buộc, vòng đời: `content/docs/architecture/erd.md` (`booking_policies`, `appointments.change_cutoff_minutes`, `appointment_questions`, mục 11)
- Quy tắc gốc: BR-06 đến BR-09, BR-12, BR-16, BR-17, BR-19, BR-23, BR-33, BR-38, BR-62, BR-63, BR-66, BR-68, BR-82 trong `content/docs/features/business-rules.md`; quyết định: D-13, D-17, T-09, T-24
- Cách viết test, định nghĩa hoàn thành: `content/docs/architecture/testing.md`; cô lập giữa các cơ sở: `content/docs/architecture/tenant-isolation.md`

Kế hoạch này chỉ chia việc. Trang nào ở trên nói khác kế hoạch thì làm theo trang đó, và báo lại.

## Chia bước

| Bước | Repo, nhánh                                                                       | Nội dung                                                                                                                                                                                                                                                                         | AC                                                                                                       |
| ---- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| P0   | `datn-docs`, `docs/customer-changes-p0`                                           | Đặc tả: trang tính năng, API, màn hình MH-16, MH-17, MH-18, MH-49 và nút "Chọn giờ mới" của MH-64; sửa ERD, quy tắc BR-08, BR-09, BR-16, BR-38, danh sách màn hình, thuật ngữ; kế hoạch này; roadmap                                                                             |                                                                                                          |
| P1   | `datn-saas`, `feat/customer-policy-api`; `datn-docs`, `docs/customer-changes-p1`  | Migration cột chính sách và điều khoản chốt trên lịch; API chính sách #9, #10 kèm nhật ký `policy.updated`; #5 của trang đặt lịch trả X, N; chốt X, N lúc xác nhận và lúc lễ tân tạo lịch; đăng nhập khách #1 đến #3; job `no-show-sweep`; dữ liệu mẫu và ví dụ Scalar           | AC-652 đến AC-658; AC-669 (phần chốt điều khoản); AC-691 đến AC-701, AC-703; phần job của AC-702, AC-704 |
| P2   | `datn-saas`, `feat/customer-changes-api`; `datn-docs`, `docs/customer-changes-p2` | Module đổi lịch: đổi sang ngày khác, kênh `online`, hủy do khách; API lịch của tôi #4 đến #8; sự kiện `customer.time_changed`, thư "Đã đổi giờ" ngay và "Bạn đã hủy lịch"; `rescheduled` của câu hỏi đổi người; #13, #14 trả `appointmentId`, `canReschedule`; cô lập, đồng thời | AC-660 đến AC-668, AC-669 (phần đổi giờ), AC-670 đến AC-690, AC-714; phần khách của AC-702, AC-704       |
| P3   | `datn-saas`, `feat/customer-changes-web`; `datn-docs`, `docs/customer-changes-p3` | Web: MH-16, MH-17, MH-18 (đổi giờ, hủy, câu giải thích khi hết hạn), MH-49, nút "Chọn giờ mới" ở MH-64, câu chính sách ở MH-11, "Đặt lại" vào MH-12, liên kết "Đăng nhập" và "Lịch của tôi" ở trang cơ sở; Playwright với axe; e2e có hai trình duyệt                            | AC-659, AC-705 đến AC-713, AC-715; phần MH-18 của AC-690                                                 |

Các bước nối tiếp: mỗi bước tách từ `main` sau khi bước trước đã merge. Mỗi bước mở hai PR (mỗi repo một PR), không tự merge; P0 chỉ có PR của `datn-docs`. Bước thêm hay đổi API thì chạy `pnpm sync:openapi` ở `datn-docs`, thêm link "Tham chiếu" vào `api/customer-changes.md` cho các endpoint của bước, commit cùng PR.

## P0. Đặc tả

### Việc

- Viết `features/customer-changes.md`, `api/customer-changes.md`, `screens/customer-changes.md`.
- Sửa `erd.md`, `business-rules.md` (BR-08, BR-09, BR-16, BR-38, dòng BR-101, các tình huống), `features/front-desk.md` (BR-100.42, BR-100.45, mục "Để sau"), `features/booking-confirm.md` (BR-98.1), `features/audit-log.md` (`policy.updated`), `api/leave.md` (#13, #14), `api/booking.md` (#5, #9), `api/front-desk.md` (#5, phần mở rộng), `screens/leave.md` (MH-64), `screens/booking.md`, `screens/index.md`, `mock/screens.ts`, `glossary.md`, `api/index.md`, các `meta.json`.
- Kế hoạch này; mục tiến độ; liên kết ở dòng "Đổi/hủy theo chính sách" của `roadmap.md`; các mục đã xong của giai đoạn 2 và 3 ở `roadmap.md` được tích kèm liên kết kế hoạch.

### Xong khi

- [x] `pnpm build` và `prettier --check` xanh; link giữa các trang đúng quy ước `.md`.
- [x] Mọi BR-101.x có ít nhất một dòng AC; mọi quyết định của BA nằm trong đặc tả.
- [x] Chỗ đặc tả cũ hay bản vẽ mâu thuẫn với quyết định mới được sửa, ghi ở mục "Tự quyết" của PR; chỗ bản vẽ khác đặc tả nằm ở bảng "Bản vẽ và đặc tả".
- [ ] PR có mục "Tự quyết", không tự merge.

### Tự quyết (ghi vào PR)

- Số BR (BR-101), tên endpoint (#1 đến #10), mã lỗi (`CHANGE_*`), tên job (`no-show-sweep`), tên sự kiện (`customer.time_changed`).
- Lịch nhóm: hủy cả nhóm, đổi giờ qua cơ sở (`CHANGE_GROUP`), theo `mode` của lịch hẹn.
- `awaiting_deposit` không bị job đánh dấu, theo vòng đời ở ERD mục 11.
- Chốt X và N lên từng lịch (hai cột mới ở `appointments`) để giữ BR-38; M đọc lúc job chạy.
- Câu hỏi đổi người thêm trạng thái `rescheduled` và `answered_via = 'web'`; máy chủ tự nhận lần đổi miễn hạn, không có cờ từ client.
- Mọi chỗ đặc tả cũ thiếu hoặc mâu thuẫn (xem PR).

## P1. API chính sách, job không đến, đăng nhập khách

### Việc

- Migration mới (không sửa migration cũ): `booking_policies` thêm `change_cutoff_minutes` (1440), `max_reschedules` (2), `no_show_after_minutes` (15) kèm `check` theo ERD mục 3; `appointments` thêm `change_cutoff_minutes?`, `max_reschedules?` kèm `check` không âm, điền giá trị của cơ sở cho lịch có sẵn; chỉ mục `appointments (tenant_id, starts_at) where status = 'confirmed'` và `(tenant_id, customer_id, starts_at desc)`; cơ sở mới đăng ký nhận dòng mặc định như cũ.
- `packages/shared`: schema Zod (strict) của #1 đến #3, #9, #10, mã `OUT_OF_RANGE`; hàm thuần `changeDeadline`, `noShowDue`; `policy.updated` vào `AUDIT_ACTIONS` kèm `auditDetail` và nhãn. Không import Nest hay Drizzle, không gọi `Date.now()`.
- Chốt X và N: chỗ xác nhận lịch của trang khách (BR-98.22) và #5 của lễ tân ghi `change_cutoff_minutes`, `max_reschedules` từ `booking_policies` trong cùng transaction (BR-101.15). #5 của trang đặt lịch trả thêm hai chính sách.
- Module `booking-policies/` (controller, service, repository qua `ofTenant`): #9, #10, `@Roles('owner')`; ghi `policy.updated` cùng transaction, chỉ khi có trường đổi.
- `apps/api/src/customer/`: #1 dùng lại `OtpService` và `OtpRepository` cho mã không có giữ chỗ (`appointment_id` rỗng); email chưa có hồ sơ vẫn ghi mã nhưng không gửi thư (BR-101.2); #2 kiểm mã như BR-98.21, tạo phiên và thu hồi phiên cũ; #3 đăng xuất. Hạn mức theo IP (BR-101.3). Sửa `OtpRepository.check` theo mục đích của mã: đăng nhập chỉ nhận mã mới nhất có `appointment_id` rỗng, #9 của trang đặt lịch chỉ nhận mã có `appointment_id`; mã của luồng kia xử lý như mã sai (`OTP_INVALID`, tính lần sai, không dùng mã), và hồ sơ không còn lúc đăng nhập cũng là `OTP_INVALID` (BR-101.4, BR-98.21). Thêm test cho cả hai chiều (AC-656).
- Job `no-show-sweep` (queue, processor, scheduler như `hold-sweep`, biến môi trường `NO_SHOW_SWEEP`): trong `withTenant()` từng cơ sở, chọn `FOR UPDATE SKIP LOCKED` rồi kiểm lại điều kiện, `no_show`, đặt chỗ `released`, đóng câu hỏi mở, gọi `recordAppointmentChanged`, nudge sau commit (BR-101.49 đến BR-101.55).
- Dữ liệu mẫu (`scripts/seed.ts`, id cố định): khách và lịch mẫu ở bảng "Thử trong Scalar" của `api/customer-changes.md`, ngày tính theo ngày chạy seed; ví dụ Scalar `examples/customer-changes.ts` cho #1 đến #3, #9, #10; test chạy từng ca với `Clock` giả cùng mốc với seed.
- `test/support/isolation-routes.ts`: #1 đến #3 (route công khai thử bằng slug của B), #9, #10 vào `ROUTES`; `export-module.ts` và `document.spec.ts` liệt kê tay controller và route: thêm route. `pnpm sync:openapi` ở `datn-docs`, link "Tham chiếu" cho #1 đến #3, #9, #10.
- Test AC-652 đến AC-658, AC-669 (chốt điều khoản), AC-691 đến AC-701, AC-703 và các phần job của AC-702, AC-704; tên test bắt đầu bằng mã BR, trên PostgreSQL thật (Testcontainers), không mock database. Đồng thời (AC-701, AC-702) là integration.

### Xong khi

- [ ] `pnpm lint && pnpm format:check && pnpm typecheck && pnpm test && pnpm test:integration && pnpm test:e2e` **cả bộ** xanh trên máy, và ghi số ca qua, hỏng, bỏ qua vào PR. Không đổi kỳ vọng của test cũ ngoài các test dựng lịch hẹn cần thêm hai cột mới.
- [x] AC của bước có test; thêm route mà không có ca cô lập làm AC-417 đỏ.
- [ ] Scalar chạy được các ca của #1 đến #3, #9, #10 theo bảng; thư mã có trong Mailpit với email có hồ sơ và không có với email chưa có hồ sơ.
- [x] Chạy job hai lần liền cho một lịch quá giờ hẹn M phút: một lần chuyển, `version` tăng 1.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

### Tự quyết (ghi vào PR)

- Tên module, file, hàm; tên biến môi trường của job; cách đếm hạn mức IP của #1 và #2.
- Mẫu thư mã đăng nhập: dùng lại mẫu mã xác nhận hay mẫu riêng (BR-101.2).
- Cách giữ thời gian trả lời của #1 không phụ thuộc email có hồ sơ (BR-101.8).
- Cách chọn lô lịch của job và thời gian đo được với một cơ sở có 1.000 lịch `confirmed` đã qua giờ.
- Mọi chỗ code buộc khác đặc tả: sửa đặc tả và ghi vào PR.

## P2. API lịch của tôi, đổi giờ, hủy, "Chọn lại giờ"

### Việc

- Migration: `appointment_questions` thêm `rescheduled` vào `status` và `web` vào `answered_via`, kèm `check` của `rescheduled` (ERD mục 7).
- Module `AppointmentChanges`: thêm đổi giờ cả lịch sang ngày bất kỳ (tải ngày đích), kênh `online`, xếp lại người cho mục `any` theo BR-57 và BR-18, và hủy do khách (`cancelled_by`). Dùng `checkChainStart`. Vẫn không import từ `leave/`, `front-desk/` hay `customer/`; hành vi đang dùng cho nghỉ phép và lễ tân không đổi, test cũ giữ nguyên kỳ vọng.
- `packages/shared`: schema Zod (strict) của #4 đến #8, mã `CHANGE_*`, hàm thuần `rescheduleBlock`, `cancelBlock`, `refundPercentOf` (BR-23 mặc định), điều kiện miễn hạn.
- Module `customer-appointments/` (hay tên khác): #4 đến #8 đúng thứ tự của `api/customer-changes.md`; guard `CustomerSessionGuard`; điều kiện `customer_id` ở repository, không ở controller (BR-101.58); `@SiteBooking()` đúng cột của bảng danh sách. #6 dùng `findChainSlots` kênh `online` trên ngày đã bỏ đặt chỗ của chính lịch.
- Thư: sự kiện `customer.time_changed` (không trễ) dùng `timeChangedMail`; `appointment.cancelled` thêm `by`, mẫu "Bạn đã hủy lịch" (không có `cancel_reason`, BR-101.34); cập nhật `mock/emails.ts` ở `datn-docs` với mẫu mới.
- Câu hỏi đổi người: lần đổi miễn hạn (BR-101.39: mục của câu hỏi xếp với `from_staff_resource_id`, #6 và #7 tính cùng một cách) và `rescheduled` (BR-101.40) trong cùng transaction; #13, #14 trả `appointmentId`, `canReschedule` và `answer = 'rescheduled'`. Test cũ của nghỉ phép (AC-499 đến AC-512) và của lịch lễ tân (AC-599 đến AC-608) chỉ thêm kiểm trường mới.
- Mọi đường ghi gọi `recordAppointmentChanged` trong transaction và nudge sau commit; thêm vào test quét mã (BR-100.60) và vào `front-desk-nudge.int-spec.ts`.
- Cô lập: #4 đến #8 vào `ROUTES` của bảng ca cô lập; `isolation-world.ts` thêm khách và lịch của A và B (`MARK_B`) và hai khách cùng một cơ sở; test AC-663, AC-664.
- Đồng thời (AC-677, AC-678, AC-684) là integration trên PostgreSQL thật, ép bằng điểm dừng trong test, không bằng mock.
- Dữ liệu mẫu: lịch của bảng "Thử trong Scalar"; ví dụ Scalar `examples/customer-changes.ts` cho #4 đến #8; link "Tham chiếu" cho #4 đến #8 sau `pnpm sync:openapi`.

### Xong khi

- [ ] `pnpm lint && pnpm format:check && pnpm typecheck && pnpm test && pnpm test:integration && pnpm test:e2e` **cả bộ** xanh trên máy, và ghi số ca qua, hỏng, bỏ qua vào PR.
- [x] AC của bước có test; test cũ của nghỉ phép và lịch lễ tân không đổi kỳ vọng.
- [x] Các ca Scalar #4 đến #8 và ca "Câu hỏi đổi người rồi Chọn lại giờ" chạy đúng thứ tự của bảng trong test (chưa bấm tay trong Scalar): và ca "Câu hỏi đổi người rồi Chọn lại giờ" theo thứ tự của bảng; thư "Đã đổi giờ" và "Bạn đã hủy lịch" có trong Mailpit ngay.
- [x] Khách đổi giờ và lễ tân dời cùng một lịch ở hai yêu cầu cùng lúc: một 200, một 409, không 500.
- [x] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

### Tự quyết (ghi vào PR)

- Tên hàm của module đổi lịch (đổi sang ngày khác, kênh `online`, xếp lại người); cách một lần đổi giờ dựng lại cả chuỗi.
- Thời gian đo được của #6 và #7 với lịch hai mục; số truy vấn của #6.
- Tên mẫu thư "Bạn đã hủy lịch"; nội dung `.ics` nếu thư đổi giờ đính kèm.
- Cách tính `cancelPreview` khi `Clock` ở gần nửa đêm.
- Mọi chỗ code buộc khác đặc tả: sửa đặc tả và ghi vào PR.

## P3. Web: đăng nhập, lịch của tôi, chi tiết, chính sách

### Việc

- MH-16 ở `/login` của trang cơ sở theo `screens/customer-changes.md` và bản vẽ `KhachDangNhap`, dùng Sapio (`tokens.css`, `components.css`), TanStack Query, schema Zod của `shared`, `input-otp` đã có; `?next=` an toàn (BR-101.7).
- MH-17 ở `/me` (bản vẽ `KhachLichCuaToi`) và MH-18 ở `/me/appointments/[id]` (bản vẽ `KhachChiTietLich`): thẻ lịch, đổi giờ ngay trong trang (dải 7 ngày như MH-12, lưới giờ ba buổi, `?reschedule=1`), hộp hủy, câu giải thích khi hết hạn, đủ N, lịch nhóm, dải câu hỏi đổi người; chữ của từng mã `CHANGE_*` ở `messages/*.json` (T-21).
- Thanh đầu của MH-11 và MH-12: "Đăng nhập" khi chưa có phiên, "Lịch của tôi" khi có (đọc #10 của trang đặt lịch). MH-11 hiện câu chính sách đổi và hủy từ #5. MH-12 nhận `?variant=` cho "Đặt lại".
- MH-49 ở `/app/[slug]/settings/policies` (bản vẽ `ChinhSach`, ba nhóm của BR-101.43), mục "Chính sách" ở nhóm Cài đặt cho chủ cơ sở; ví dụ theo giá trị gõ, thanh "Chưa lưu", hộp hỏi khi rời trang.
- MH-64 nguồn `desk`: nút "Chọn giờ mới" theo `canReschedule`; trạng thái "Bạn đã chọn lại giờ" (`screens/leave.md`).
- Playwright với `@axe-core/playwright` (AC-712): MH-16, MH-17, MH-18 (chi tiết, đổi giờ, hộp hủy, quá hạn, nhóm), MH-49, MH-64 nguồn `desk`; 1440×900 và 390×844, sáng và tối. e2e (AC-713) trên cơ sở tạo mới bằng đăng ký, dữ liệu riêng, có hai trình duyệt (khách và lễ tân), mã đăng nhập và link lấy từ Mailpit. Test thành phần bằng Testing Library và MSW (mọi mã `CHANGE_*`, `OTP_*`).
- **So với bản vẽ:** `e2e/customer-changes-shots.spec.ts` chụp MH-16 (hai bước), MH-17, MH-18 (còn hạn, quá hạn, đủ N, nhóm, có câu hỏi mở, chế độ đổi giờ, hộp hủy), MH-49; 1440×900 và 390×844, sáng và tối; ảnh ở `apps/web/.shots/`, không commit. Mở từng ảnh, so với `KhachDangNhap.dc.html`, `KhachLichCuaToi.dc.html`, `KhachChiTietLich.dc.html`, `KhachLichThang.dc.html` (chỉ phần lưới giờ), `ChinhSach.dc.html`: bố cục, khoảng cách, màu chữ, chữ bị cắt, phần tử chồng nhau. Chỗ khác bản vẽ do đặc tả (bảng "Bản vẽ và đặc tả") không phải lỗi; chỗ khác ngoài bảng đó thì sửa hoặc ghi vào "Tự quyết".

### Xong khi

- [ ] `pnpm lint && pnpm format:check && pnpm typecheck && pnpm test && pnpm test:e2e` **cả bộ** xanh trên máy, và ghi số ca qua, hỏng, bỏ qua vào PR. Không chỉ chạy file của bước này.
- [ ] AC-659, AC-705 đến AC-713, AC-715 và phần MH-18 của AC-690 có test.
- [ ] Ảnh của `customer-changes-shots` đã so với bản vẽ ở hai khổ, hai theme.
- [ ] Đi hết MH-16, MH-17, MH-18 và MH-49 ở 390×844 và 1440×900, hai theme, hai ngôn ngữ.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn, nhất là chỗ khác bản vẽ.

### Tự quyết (ghi vào PR)

- Cách giữ trạng thái của chế độ đổi giờ (`?reschedule=1`, ngày đã chọn) khi tải lại trang.
- Cách MH-49 làm tròn giờ hiển thị khi giá trị trong DB không phải bội của 60.
- Có hiện "Lịch của tôi" ở thanh đầu của mọi trang cơ sở hay chỉ MH-11, MH-12.
- Mọi chỗ khác bản vẽ ngoài bảng "Bản vẽ và đặc tả" của trang màn hình.

## Prompt P0

```text
# Bước P0: Đặc tả khách tự đổi/hủy và tự đánh dấu không đến

Repo `datn-docs`, nhánh `docs/customer-changes-p0`, tách từ `main`. Bước này chỉ viết tài liệu, không sửa `datn-saas`.

## Đọc trước
- `sessions/plans/front-desk.md`: dùng làm mẫu cho cách chia bước, "Việc", "Xong khi", "Tự quyết". `features/front-desk.md`, `api/front-desk.md`, `screens/front-desk.md`: mẫu văn phong và bảng BR, AC.
- `features/business-rules.md`: BR-06 đến BR-09, BR-12, BR-16, BR-18, BR-19, BR-23, BR-24, BR-32, BR-33, BR-62, BR-63, BR-66, BR-68.
- `features/booking.md` (luồng đặt và OTP), `features/front-desk.md` (BR-100.26 đến 100.49 về dời, hủy, không đến; BR-100.53 đến 100.67 về `version`, realtime, thư), `features/leave.md` (MH-64).
- `screens/index.md`: MH-11, MH-16, MH-17, MH-18, MH-23, MH-49, MH-64. Bản vẽ: `KhachDangNhap`, `KhachLichCuaToi`, `KhachChiTietLich`, `KhachLichThang`, `KhachEmail`.
- Code ở `datn-saas`: `apps/api/src/customer/` (phiên khách, OTP), `booking_policies` trong `schema.ts`, `appointment-changes/`, `outbox/appointment-changed.ts`, `front-desk/desk-mailer.ts` (thư đổi giờ, thư hủy, `notified_starts_at`), trang `(site)/site/[tenant]/reply/[token]`.

## Phạm vi (quyết định BA)
**Có:**
- **MH-16 Đăng nhập khách** (`/login` trên trang cơ sở):
  - Email, rồi mã 6 số. Dùng lại OTP và phiên khách đang có của luồng đặt lịch (BR-16), không làm cơ chế thứ hai.
  - Phiên gắn với một cơ sở.
  - Email chưa có hồ sơ ở cơ sở thì vẫn trả lời như email có hồ sơ, để không lộ ai là khách của cơ sở. Câu chữ ghi trong đặc tả.
  - Có hạn mức gửi mã theo email và IP.
- **MH-17 Lịch của tôi** (`/me`): hai nhóm "Sắp tới" và "Đã qua", chỉ lịch của khách đang đăng nhập ở cơ sở đó. "Đặt lại" mở MH-12 với cùng dịch vụ.
- **MH-18 Chi tiết** (`/me/appointments/[id]`): giờ, chi nhánh, các mục, người làm, giá đã chốt (BR-12). Không bao giờ hiện ghi chú nội bộ (BR-62).
  - **Đổi giờ (BR-08):**
    - Đổi cả lịch: giữ nguyên dịch vụ, biến thể và giá.
    - Lịch đích danh giữ đúng người; lịch "Bất kỳ ai" thì xếp lại người theo luật hiện có.
    - Chọn giờ bằng cùng thuật toán và lưới g phút của trang đặt lịch, có áp BR-06 cho giờ mới.
    - Lưu bằng một transaction qua `appointment-changes`, không qua giữ chỗ. Có kiểm `version`.
    - Tăng `reschedule_count`.
    - Thư "đổi giờ" gửi ngay, không trễ 60 giây (khách tự đổi thì không có Hoàn tác), và đặt `notified_starts_at`.
  - **Hủy:**
    - Có hộp hỏi lại. `cancelled_by = customer`. Thư hủy gửi ngay.
    - Câu về tiền cọc hiện theo chính sách nhưng chưa hoàn thật (ghi "Hạn chế").
  - **Hạn:**
    - Quá hạn X giờ, hoặc đã đổi đủ N lần, thì ẩn nút. Thay bằng câu giải thích và số điện thoại chi nhánh.
    - Server kiểm lại và trả mã lỗi riêng cho từng trường hợp.
  - **Lịch nhóm (BR-19):** người đặt hủy được cả nhóm; đổi giờ nhóm thì qua cơ sở (ghi "Hạn chế"). CC đọc mô hình hiện có rồi đặc tả cho khớp.
  - Lịch đang `held`, `checked_in` hay đã kết thúc thì không đổi, không hủy được.
- **"Chọn lại giờ" từ câu hỏi đổi người (MH-64, BR-08, BR-33):**
  - Nút dẫn tới MH-18 ở chế độ đổi giờ. Chưa đăng nhập thì qua MH-16 rồi quay lại. Email đăng nhập phải là email của lịch.
  - Lần đổi này không tính vào N và không áp hạn X, nhưng giờ mới vẫn theo BR-06.
  - Đổi xong thì câu hỏi đóng (`answered` với cách trả lời "đã chọn lại giờ") và dấu "Khách muốn đổi giờ" mất.
  - Hết hạn trả lời thì vẫn đổi được theo luật thường (X, N).
- **MH-49 Chính sách (phần X, N, M):**
  - Chủ cơ sở sửa X (giờ tối thiểu trước giờ hẹn để tự đổi hay hủy), N (số lần tự đổi tối đa), M (số phút quá giờ thì đánh dấu không đến). Mặc định lần lượt là 24, 2, 15.
  - Thêm cột vào `booking_policies`.
  - Ghi nhật ký `policy.updated` (BR-63).
  - Trang chỉ có các trường này và các trường đã có của BR-06, BR-07. Mức hoàn cọc để giai đoạn tiền.
- **Job không đến (BR-09):**
  - BullMQ chạy mỗi phút. Lịch `confirmed` (và `awaiting_deposit` nếu đặc tả hiện có cho phép) có giờ bắt đầu cộng M phút đã qua mà chưa check-in thì chuyển `no_show`.
  - Nhả tài nguyên giống "Không đến" làm tay (BR-100.49).
  - Đi qua `recordAppointmentChanged` và nudge sau commit.
  - Chạy theo từng cơ sở trong `withTenant()`, không có đường tắt bỏ qua RLS.
  - Chạy lại không đổi lịch hai lần.
  - Không gửi thư.
- **MH-11:** khối "Chính sách hủy" đọc X, N từ `booking_policies` thay cho chữ cố định, nếu hiện đang là chữ cố định.
- **Realtime và cô lập:** mọi đường ghi mới tăng `version`, ghi sự kiện, nudge. Có AC: khách của cơ sở A không đọc hay sửa được lịch của cơ sở B, và khách không xem được lịch của khách khác trong cùng cơ sở.

**Để sau (ghi vào mục "Để sau"):**
- Mức hoàn cọc theo thời điểm hủy (BR-23) và hoàn tiền thật.
- Khách đổi dịch vụ, bỏ một mục hay một người trong nhóm (BR-08 ghi rõ là qua cơ sở).
- MH-20, MH-21.
- Thư nhắc 24 giờ và 2 giờ.

## Việc
- Viết `features/customer-changes.md`:
  - Dùng số BR tiếp theo chưa có. BR-08 và BR-09 ở `business-rules.md` trỏ sang đây.
  - Có bảng "Hạn chế", "Để sau". AC đánh số tiếp từ số lớn nhất hiện có.
  - Phải có AC cho: đồng thời (khách đổi giờ cùng lúc lễ tân kéo lịch đó), job chạy hai lần, cô lập (cả giữa hai khách cùng cơ sở), axe.
- Viết `api/customer-changes.md` theo mẫu `api/front-desk.md`:
  - Đăng nhập, đăng xuất, lịch của tôi, chi tiết, giờ trống để đổi, đổi giờ, hủy, đọc và sửa chính sách.
  - Mỗi endpoint ghi quyền, thứ tự kiểm, mã lỗi.
  - Có mục "Thử trong Scalar".
  - Sửa #13, #14 ở `api/leave.md` cho nút "Chọn lại giờ".
- Viết `screens/customer-changes.md` cho MH-16, MH-17, MH-18, MH-49, kèm bảng "Bản vẽ và đặc tả". Sửa `screens/leave.md` (MH-64).
- Sửa `erd.md`:
  - Cột mới của `booking_policies`.
  - `cancelled_by`.
  - Cách trả lời "đã chọn lại giờ" của `appointment_questions`.
  - Chuyển trạng thái do job.
- Sửa `screens/index.md`, `glossary.md`, `api/index.md`, các `meta.json`.
- Viết `sessions/plans/customer-changes.md`, gợi ý chia bước:
  - P0: đặc tả.
  - P1: API chính sách, job không đến, đăng nhập khách.
  - P2: API lịch của tôi, đổi giờ, hủy, "Chọn lại giờ".
  - P3: web MH-16, MH-17, MH-18, MH-49 và nút ở MH-64.
  - Mỗi bước có "Việc", "Xong khi", "Tự quyết". Bước có giao diện thì có phần "So với bản vẽ".
  - "Xong khi" của mọi bước có `pnpm test:e2e` **cả bộ**.
- **Roadmap:** tích các mục đã xong, mỗi mục kèm link kế hoạch: guard, CRUD, BT1, BT2, trang đặt lịch, lịch lễ tân, nghỉ phép. Thêm link kế hoạch mới vào dòng "Đổi/hủy theo chính sách".
- Dán prompt này vào mục "Prompt" của P0. Thêm mục vào `sessions/progress/2026-12.md`.

## Xong khi
- [ ] `pnpm build` và `prettier --check` xanh; link theo quy ước `.md`.
- [ ] Mọi BR mới có ít nhất một dòng AC; mọi quyết định BA ở trên nằm trong đặc tả.
- [ ] Chỗ đặc tả cũ hay bản vẽ mâu thuẫn với quyết định ở trên thì sửa đặc tả và ghi "Tự quyết". Chỗ bản vẽ khác đặc tả thì ghi vào bảng "Bản vẽ và đặc tả".
- [ ] Mở PR kèm mục "Tự quyết", không tự merge.

## Tự quyết (ghi vào PR)
- Số BR, tên endpoint, mã lỗi, tên job.
- Cách xử lý lịch nhóm, sau khi đọc mô hình hiện có.
- Lịch `awaiting_deposit` có bị job đánh dấu không đến hay không, theo vòng đời ở `erd.md`.
- Mọi chỗ đặc tả cũ thiếu hoặc mâu thuẫn.
```

## Việc ngoài kế hoạch, chờ quyết định

- Mở lại lịch đã bị job đánh dấu "không đến" khi khách đến muộn hơn M phút; hiện lễ tân tạo lịch mới.
- Hoàn cọc thật theo mức BR-23 và sửa mức hoàn ở MH-49 (giai đoạn 4).
- Giai đoạn tiền: thư và `refundPercent` khi khách hủy lịch `awaiting_deposit` chỉ tính cọc đã trả.
- Khách đổi giờ lịch đặt nhóm; khách đổi dịch vụ, bỏ một mục hay một người trong nhóm.
- MH-20 (gói và ví), MH-21 (thông tin cá nhân, đổi email).
- Thư nhắc 24 giờ và 2 giờ; nút "Xem lịch hẹn" trong thư "Đã đặt lịch".
- Trả lời "Đồng ý" ngay ở MH-18 cho câu hỏi đổi người, không cần link trong thư.
