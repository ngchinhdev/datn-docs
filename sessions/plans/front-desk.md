# Kế hoạch: lịch lễ tân realtime (BR-30 đến BR-33, BR-100; MH-24, MH-26, MH-27, MH-28)

Đặc tả chính thức:

- Quy tắc BR-100.1 đến 100.67, tiêu chí AC-551 đến AC-649: `content/docs/features/front-desk.md`
- API: `content/docs/api/front-desk.md`; phần mở rộng #13, #14 ở `content/docs/api/leave.md`
- Màn hình: `content/docs/screens/front-desk.md` (MH-24, MH-26, MH-27, MH-28; bản vẽ `design/screens/LeTanChiTiet.dc.html`, `LeTanTablet.dc.html`, `LeTanDienThoai.dc.html`, `LeTanTaiNguyen.dc.html`, `LichTaoMoi.dc.html`, `LichKeoTha.dc.html`, `LichDoiNguoi.dc.html`, `LichChiTietDienThoai.dc.html`); MH-64 ở `content/docs/screens/leave.md`
- Bảng, ràng buộc, vòng đời: `content/docs/architecture/erd.md` (`appointments.version`, `appointment_questions`, mục 11); giờ trống: `content/docs/architecture/availability-algorithm.md` (`checkStart`, `checkChainStart`)
- Quy tắc gốc: BR-30 đến BR-33, BR-01, BR-12, BR-24, BR-57, BR-58, BR-61 trong `content/docs/features/business-rules.md`; quyết định: D-12, D-14, T-09
- Cách viết test, định nghĩa hoàn thành: `content/docs/architecture/testing.md`; cô lập giữa các cơ sở: `content/docs/architecture/tenant-isolation.md`

Kế hoạch này chỉ chia việc. Trang nào ở trên nói khác kế hoạch thì làm theo trang đó, và báo lại.

## Chia bước

| Bước | Repo, nhánh                                                                    | Nội dung                                                                                                                                                                                                                                                                                                                                                                    | AC                                                                                                |
| ---- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| F0   | `datn-docs`, `docs/front-desk-f0`                                              | Đặc tả: trang tính năng, API, màn hình MH-24, MH-26, MH-27, MH-28 và MH-64 cho câu hỏi đổi người; sửa ERD, quy tắc BR-30 đến BR-33, danh sách màn hình, thuật ngữ; kế hoạch này                                                                                                                                                                                             |                                                                                                   |
| F1   | `datn-saas`, `feat/front-desk-read-api`; `datn-docs`, `docs/front-desk-f1`     | API đọc lịch: cột `appointments.version`; #1 đọc lịch theo ngày, #2 chi tiết; khoảng mờ; Socket.IO, sự kiện `appointment.changed` qua outbox ở mọi chỗ ghi lịch hẹn hiện có; dữ liệu mẫu có lịch hẹn của ngày                                                                                                                                                               | AC-551 đến AC-568, AC-615; phần đọc của AC-558, AC-618, AC-619                                    |
| F2   | `datn-saas`, `feat/front-desk-write-api`; `datn-docs`, `docs/front-desk-f2`    | API ghi: bảng `appointment_questions`; #3 tìm khách, #4 và #5 kiểm và tạo lịch, #6 khoảng thả hợp lệ, #7 dời giờ và đổi người kèm câu hỏi, #8 ghi nhận khách đồng ý, #9 đến #12 check-in, bỏ check-in, không đến, hủy; mở rộng #13 và #14 của nghỉ phép; cột `notified_starts_at`; bốn thư (đã đặt lịch, hỏi ý đổi người, đổi giờ, hủy); sự kiện realtime của mọi đường ghi | AC-569 đến AC-614, AC-616, AC-617, AC-620, AC-643 đến AC-649; phần ghi của AC-558, AC-618, AC-619 |
| F3   | `datn-saas`, `feat/front-desk-web-calendar`; `datn-docs`, `docs/front-desk-f3` | Web: MH-24 (hai kiểu xem, khoảng mờ, khối), bảng chi tiết và MH-28, check-in, không đến, hủy, realtime ở web, Playwright với axe                                                                                                                                                                                                                                            | AC-621 đến AC-631; phần MH-24, MH-28 của AC-641                                                   |
| F4   | `datn-saas`, `feat/front-desk-web-create`; `datn-docs`, `docs/front-desk-f4`   | API #15 đọc dịch vụ, biến thể và người cho hộp tạo lịch (BR-100.68); web: MH-26 tạo lịch, MH-27 kéo thả và nút "Đổi giờ, đổi người", hộp đổi người đích danh, ghi nhận khách đồng ý, MH-64 cho câu hỏi của lịch lễ tân, e2e có hai trình duyệt, Playwright với axe                                                                                                          | AC-632 đến AC-640, AC-642; AC-650, AC-651; phần còn lại của AC-641                                |

Các bước nối tiếp: mỗi bước tách từ `main` sau khi bước trước đã merge. Mỗi bước mở hai PR (mỗi repo một PR), không tự merge. Bước thêm hay đổi API thì chạy `pnpm sync:openapi` ở `datn-docs`, thêm link "Tham chiếu" vào `api/front-desk.md` cho các endpoint của bước, commit cùng PR.

## F0. Đặc tả

### Việc

- Viết `features/front-desk.md`, `api/front-desk.md`, `screens/front-desk.md`; sửa `erd.md`, `business-rules.md`, `screens/leave.md` (MH-64), `api/leave.md` (#13, #14), `features/leave.md`, `screens/index.md`, `mock/screens.ts`, `glossary.md`, `api/index.md`, các `meta.json`.
- Kế hoạch này; mục tiến độ; liên kết ở dòng "Lịch lễ tân realtime" của `roadmap.md`.

### Xong khi

- [x] `pnpm build` và `prettier --check` xanh; link giữa các trang đúng quy ước `.md`.
- [x] Mọi BR-100.x có ít nhất một dòng AC; mọi quyết định của BA nằm trong đặc tả.
- [x] Chỗ đặc tả cũ hay bản vẽ mâu thuẫn với quyết định mới được sửa, ghi ở mục "Tự quyết" của PR; chỗ bản vẽ khác đặc tả nằm ở bảng "Bản vẽ và đặc tả".
- [ ] PR có mục "Tự quyết", không tự merge.

### Tự quyết (ghi vào PR)

- Số BR, tên endpoint, mã lỗi, tên sự kiện socket.
- Cách lưu câu hỏi đổi người; có đổi tên khóa HMAC hay không.
- Hình dạng dữ liệu "khoảng thả hợp lệ".
- Mọi chỗ đặc tả cũ thiếu hoặc mâu thuẫn.

## F1. API đọc lịch và realtime

### Việc

- Migration mới (không sửa migration cũ): `appointments.version integer not null default 1` kèm `check (version >= 1)`, theo ERD mục 7.
- `packages/shared`: schema Zod (strict) của #1 và #2, kiểu khối, khoảng mờ, `can`, `marks`, thân sự kiện `appointment.changed` và các bước của `subscribe`. Không import Nest hay Drizzle, không gọi `Date.now()`.
- Module `apps/api/src/front-desk/` (controller, service, repository qua `ofTenant`): #1, #2 đúng thứ tự xử lý của `api/front-desk.md`, `@Roles('owner', 'manager', 'receptionist')`, lọc chi nhánh theo phạm vi vào ở repository (BR-95.5), không ở controller.
- Hàm thuần ở `domain` (không import Nest hay Drizzle): dựng khối từ các đặt chỗ của mục cho cả hai kiểu xem (BR-100.7), khoảng mờ (BR-100.9) dùng lại `staffHours`, `openingWindowsOn` của `shared` và khoảng nghỉ của giờ trống (BR-99.13), thuộc tính `can` (BR-100.13), thứ tự cột và khối.
- Realtime (`apps/api/src/realtime/` hay tên khác): cổng Socket.IO theo T-09; bắt tay xác thực bằng cookie phiên nhân sự và kiểm `Origin`; `subscribe` dùng lại các bước của `TenantGuard` (không viết lại luật); phòng `tenant:{tenantId}:branch:{branchId}`; ack; kiểm lại phiên và quyền mỗi 60 giây theo `Clock`; `OutboxRelay` phát `appointment.changed` sau commit.
- Mọi chỗ ghi `appointments`, `appointment_items` hay `resource_bookings` hiện có (tạo, bỏ và dọn giữ chỗ, xác nhận, module thao tác đổi lịch của nghỉ phép) tăng `version` và ghi sự kiện outbox qua **một** hàm dùng chung. Thêm test quét mã nguồn theo kiểu AC-405: file ghi các bảng đó mà không gọi hàm thì đỏ.
- Một test tích hợp chạy qua mọi đường ghi lịch hẹn hiện có (tạo giữ chỗ, bỏ giữ chỗ, xác nhận, job dọn giữ chỗ hết hạn, duyệt nghỉ phép, trả lời link) và kiểm mỗi đường: `version` tăng đúng 1 và có đúng một dòng outbox `appointment.changed`. F2 thêm các đường ghi của lễ tân vào cùng test đó.
- Dữ liệu mẫu (`scripts/seed.ts`, id cố định): lịch mẫu của bảng ở "Thử trong Scalar" của `api/front-desk.md`, ngày tính theo ngày chạy seed; ví dụ Scalar `examples/front-desk.ts` cho #1 và #2; test chạy từng ca với `Clock` giả cùng mốc với seed.
- `test/support/isolation-world.ts`: thêm lịch hẹn của A và B (tên khách của B mang `MARK_B`); `test/support/isolation-routes.ts`: #1, #2 vào `ROUTES`, không vào `EXEMPT`.
- `export-module.ts` và `document.spec.ts` liệt kê tay controller và route: thêm hai route. `pnpm sync:openapi` ở `datn-docs`, link "Tham chiếu" ở `api/front-desk.md` cho #1, #2.
- Test AC-551 đến AC-568 và AC-615, tên test bắt đầu bằng mã BR, trên PostgreSQL thật (Testcontainers), không mock database. Realtime: hai đến ba socket thật nối vào API trong test.

### Xong khi

- [x] `pnpm lint && pnpm format:check && pnpm typecheck && pnpm test`, `pnpm test:integration` xanh; không đổi kỳ vọng của test cũ ngoài các test dựng dữ liệu cần thêm `version` và AC-403, AC-406 đến AC-409 (thêm cột và bảng).
- [x] AC-551 đến AC-568, AC-615 có test; thêm route mà không có ca cô lập làm AC-417 đỏ.
- [x] Scalar chạy được các ca #1 và #2 của `api/front-desk.md`.
- [x] Mở hai tab kết nối Socket.IO tới API đang chạy và gọi một đường ghi có sẵn (giữ chỗ): tab của cùng chi nhánh nhận đúng một sự kiện.
- [x] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

### Tự quyết (ghi vào PR)

- Tên module, file, hàm; tên hàm ghi sự kiện dùng chung và cách test quét mã.
- Đường dẫn và transport của socket: nếu `rewrites` của Next không chuyển được WebSocket thì đề xuất (chỉ dùng polling, hay cổng riêng) kèm lý do, chờ đồng ý, ghi vào T-09 (quy tắc 10). Có cần adapter Redis hay không khi chạy nhiều bản API.
- Cách một truy vấn dựng cả ngày (khối và khoảng mờ) cho nhiều cột; chỉ mục thêm cho `appointments`, `resource_bookings`.
- Chữ ký của hàm thuần; tên gói `socket.io` ghim bản (vào `catalog`).

## F2. API ghi

### Việc

- Migration `appointment_questions` theo ERD mục 7 và 10 (cột, `check`, khóa ngoại kèm `tenant_id`, chỉ mục duy nhất một phần, trigger nhân viên, RLS ENABLE và FORCE sinh từ `schema.ts`, BR-68.6).
- Migration cột `appointments.notified_starts_at` (rỗng được); lịch có sẵn đặt bằng `starts_at`. Chỗ gửi thư đặt lịch của trang khách (BR-98.24) và thư "Lịch đã đổi" của nghỉ phép (BR-99.36) đặt cột khi gửi thư báo giờ; test của hai tính năng đó chỉ thêm kiểm cột, không đổi kỳ vọng cũ.
- `packages/shared`: schema Zod (strict) của #3 đến #12, kiểu `question`, mã lỗi `DESK_*`, hàm thuần hạn trả lời (dùng lại công thức của nghỉ phép, BR-100.39).
- Module thao tác đổi lịch (BR-99.38): thêm cách đổi người theo `itemId` thay vì theo người, để kéo sang cột khác chỉ đổi mục được kéo (BR-100.28); hàm quét khoảng thả hợp lệ (BR-100.31); `AppointmentChanges` vẫn không import từ `leave/` và dùng hàm ghi sự kiện chung của F1.
- Module `front-desk/`: #3 đến #12 đúng thứ tự của `api/front-desk.md`. Một transaction mỗi thao tác ghi: khóa lịch (`FOR UPDATE`), kiểm `version`, khóa tài nguyên theo `id`, ghi, tăng `version`, ghi `appointment.changed` và các sự kiện thư. `40P01` thành 409 `DESK_RETRY`.
- Mở rộng #13 và #14 của nghỉ phép: tìm `{id}` ở `leave_handlings` rồi `appointment_questions`; `source`, `previous`, câu trả lời `reschedule`; chữ ký tiền tố `desk-reply|`; dùng lại cùng khóa. Hợp nhất phần dùng chung của `LeaveReplyService` mà không đổi hành vi nghỉ phép; test của nghỉ phép giữ nguyên.
- Khóa HMAC: đề xuất đổi tên `LEAVE_REPLY_HMAC_KEY` thành `REPLY_LINK_HMAC_KEY`; `env.ts` đọc tên mới và rơi về tên cũ khi thiếu, giá trị khóa giữ nguyên nên link đã gửi còn hiệu lực; cập nhật `.env.example`, README của `apps/api`; bản sau bỏ tên cũ. Không đổi tên thì giữ `LEAVE_REPLY_HMAC_KEY` và ghi lý do.
- Thư qua outbox và `MailQueue` (BR-100.64 đến BR-100.67): `desk.appointment_created` dùng mẫu "Đã đặt lịch"; `desk.swap_asked` (`secret`), `desk.time_changed` (`available_at` sau 60 giây, đọc lại lịch trong `withTenant()` lúc xử lý) và thư báo hủy là mẫu mới; mỗi thư có tên việc riêng (thư đổi giờ theo lịch hẹn và `version`). Thư hủy không đưa `cancel_reason`. Cập nhật `mock/emails.ts` ở `datn-docs`: mẫu "Hỏi ý đổi người" (hai nút "Đồng ý" và "Chọn lại giờ"), "Đã đổi giờ" và "Đã hủy".
- Sự kiện `appointment.cancelled` cho thư báo hủy và cho giai đoạn 4 (BR-100.51, BR-100.67).
- Dữ liệu mẫu: không thêm (sáu lịch mẫu đã có từ F1); ví dụ Scalar `examples/front-desk.ts` cho #3 đến #12 và #13, #14 của nguồn `desk`, test chạy theo thứ tự của bảng.
- Bảng ca cô lập: #3 đến #12 (và route công khai thử bằng slug của B và token của A); `export-module.ts`, `document.spec.ts`: thêm route. `pnpm sync:openapi`, link "Tham chiếu" cho #3 đến #12.
- Test AC-569 đến AC-614, AC-616, AC-617, AC-620, AC-643 đến AC-649; đồng thời (AC-578, AC-597, AC-603, AC-617) là integration; AC-617 ép khóa chéo bằng điểm dừng trong test, không bằng mock.

### Xong khi

- [x] Như F1.
- [x] AC-569 đến AC-614, AC-616, AC-617, AC-620, AC-643 đến AC-649 có test; test cũ của nghỉ phép (#13, #14, AC-499 đến AC-512) không đổi kỳ vọng.
- [x] Scalar chạy được các ca #3 đến #12 và hai ca #13, #14 của nguồn `desk` theo thứ tự; thư hỏi ý có trong Mailpit, link mở được #13 và trả lời được bằng #14.
- [x] Hai lần kéo vào cùng một chỗ chạy ở hai yêu cầu cùng lúc: một 200, một 409 `DESK_NOT_FREE`.
- [x] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

### Tự quyết (ghi vào PR)

- Tên khóa HMAC và cách chuyển; cách tách phần dùng chung của hai nguồn câu trả lời.
- Tên hàm của module đổi lịch (đổi theo mục, quét khoảng thả); cách quét (từng phút hay theo khoảng) và thời gian đo được của #6.
- Tên mẫu thư và nội dung `.ics` cho lịch tạo ở quầy.
- Cách đếm `appointmentCount`, cách tính `can` khi `Clock` ở gần nửa đêm.
- Mọi chỗ code buộc khác đặc tả: sửa đặc tả và ghi vào PR.

## F3. Web: lịch và chi tiết

### Việc

- MH-24 ở `/app/[slug]/calendar` theo `screens/front-desk.md` và bản vẽ `LeTanChiTiet`, `LeTanTablet`, `LeTanDienThoai`, `LeTanTaiNguyen`, dùng Sapio (`tokens.css`, `components.css`), TanStack Query, schema Zod của `shared`. `ResourceCalendar`, `SidePanel`, `ConfirmDialog`, `Toast`, `Banner` chuyển từ mock sang `components/sapio` nếu chưa có. Trạng thái trên URL `?view=&date=&branch=`.
- Bảng chi tiết (cột phải, ngăn trượt) và MH-28 ở `/app/[slug]/appointments/[id]`: một thành phần dùng cho cả hai.
- Nút "Check-in" kèm "Hoàn tác" 5 giây, "Bỏ check-in", "Không đến", "Hủy lịch"; chữ của từng mã lỗi theo bảng "Chữ của các mã lỗi" ở `messages/*.json` (T-21); `DESK_STALE` tải lại.
- Realtime ở web: `socket.io-client` ghim bản; một kết nối cho mỗi tab, `subscribe` khi vào lịch, `invalidateQueries` theo `dates`; dải mất kết nối; nối lại thì tải lại ngày.
- Menu: mục "Lịch" cho chủ cơ sở, quản lý, lễ tân; kỹ thuật viên mở thẳng thì 403 trong khung; dùng thử thì danh sách việc cần chuẩn bị.
- Playwright với `@axe-core/playwright` (AC-641 phần MH-24, MH-28): có dữ liệu, ngày trống, lỗi tải; 1440×900, 1024×768 và 390×844; sáng và tối. e2e trên cơ sở tạo mới bằng đăng ký, dữ liệu riêng, gồm hai trình duyệt cùng xem một ngày. Test thành phần bằng Testing Library và MSW (mã lỗi, `DESK_STALE`, sự kiện đến hai lần).
- **So với bản vẽ:** `e2e/front-desk-shots.spec.ts` (hai kiểu xem, khoảng mờ, bảng chi tiết, ngăn trượt iPad, MH-28; 1440×900, 1024×768, 390×844, sáng và tối; ảnh ở `apps/web/.shots/`, không commit). Mở từng ảnh, so với `LeTanChiTiet.dc.html`, `LeTanTablet.dc.html`, `LeTanDienThoai.dc.html`, `LeTanTaiNguyen.dc.html`, `LichChiTietDienThoai.dc.html`: bố cục, khoảng cách, màu chữ, chữ bị cắt, phần tử chồng nhau. Chỗ khác bản vẽ do đặc tả (bảng "Bản vẽ và đặc tả") không phải lỗi; chỗ khác ngoài bảng đó thì sửa hoặc ghi vào "Tự quyết".

### Xong khi

- [x] `pnpm lint && pnpm format:check && pnpm typecheck && pnpm test && pnpm test:e2e` xanh.
- [x] AC-621 đến AC-631 và phần MH-24, MH-28 của AC-641 có test.
- [x] Ảnh của `front-desk-shots` đã so với bản vẽ ở ba khổ.
- [x] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn, nhất là chỗ khác bản vẽ.

### Tự quyết (ghi vào PR)

- Cách dựng lưới (CSS grid, ảo hóa hàng hay không) và cách xếp hai làn khi khối nằm trong đoạn Chờ của khối khác.
- Điểm gãy chính xác giữa cột phải, ngăn trượt và MH-28.
- Cách giữ một kết nối socket qua các trang và đóng khi rời lịch.
- Mọi chỗ khác bản vẽ ngoài bảng "Bản vẽ và đặc tả" của trang màn hình.

## F4. Web: tạo lịch, kéo thả, trả lời của khách

### Việc

- API #15 `GET /appointments/catalog?branchId=`: dịch vụ đang dùng kèm biến thể và người có kỹ năng, không lọc theo "Nhận đặt online" (BR-100.68); hộp tạo lịch cần danh sách này mà `GET /services` chỉ cho chủ cơ sở và danh mục công khai chỉ có dịch vụ nhận đặt online.
- MH-26: ngăn trượt trên MH-24 và trang `/app/[slug]/appointments/new?date=&time=&staff=&branch=` theo `screens/front-desk.md` và `LichTaoMoi`: tìm khách (#3), khách mới, khách lẻ, 1 đến 4 dịch vụ (đọc từ #15), tick đích danh, giờ lệch lưới, kênh, kiểm trước (#4, debounce, hủy request cũ bằng `signal`), tạo (#5), mọi mã lỗi có chữ riêng. Bấm ô trống điền sẵn giờ và cột.
- MH-27: kéo thả (chuột, ngón tay nhấn giữ), gọi #6 lúc bắt đầu kéo, ô không hợp lệ `danger-soft`, thả gọi #7, toast "Hoàn tác" 5 giây, hộp "Đổi người đích danh", Esc hủy, vùng `role="status"`; nút và hộp "Đổi giờ, đổi người" làm được đủ việc không cần kéo; hộp "Ghi nhận khách đồng ý".
- MH-64 ở `app/(site)/site/[tenant]/reply/[token]`: nguồn `desk` (đổi người, "Đồng ý", "Chọn lại giờ", số điện thoại chi nhánh, các trạng thái) theo `screens/leave.md`; token không vào log, `noindex`, `referrer` như L4.
- Playwright với axe (AC-641 phần còn lại): MH-26, MH-27 (hộp thoại), MH-64 nguồn `desk` ở các khổ và theme. e2e: tạo lịch, kéo thả đích danh, lấy link từ Mailpit, "Chọn lại giờ", ghi nhận, check-in, không đến, hủy; hai trình duyệt kéo hai khối vào cùng một chỗ (AC-642). Test thành phần bằng Testing Library và MSW.
- **So với bản vẽ:** `e2e/front-desk-create-shots.spec.ts` (hộp tạo lịch ở ô trống, kéo thả giữa chừng, hộp đổi người; 1440×900, 1024×768, 390×844, sáng và tối), so với `LichTaoMoi.dc.html`, `LichKeoTha.dc.html`, `LichDoiNguoi.dc.html`; MH-64 nguồn `desk` không có bản vẽ nên chỉ kiểm bố cục, khoảng cách, chữ bị cắt.

### Xong khi

- [x] `pnpm lint && pnpm format:check && pnpm typecheck && pnpm test && pnpm test:e2e` xanh.
- [x] AC-632 đến AC-640, AC-642 và phần còn lại của AC-641 có test.
- [x] Đi hết MH-26, MH-27 và MH-64 ở 390×844, 1024×768 và 1440×900, hai theme, hai ngôn ngữ.
- [x] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

### Tự quyết (ghi vào PR)

- Dùng lại hook kéo của mock hay `dnd-kit` (roadmap): nếu đổi sang thư viện mới thì đề xuất và chờ đồng ý (quy tắc 10).
- Cách đọc khoảng thả hợp lệ ở hộp "Đổi giờ, đổi người" (một lần mỗi mục hay mỗi lần đổi người).
- Cách MH-64 chọn nội dung theo `source`; mọi chỗ khác bản vẽ ngoài bảng "Bản vẽ và đặc tả" của trang màn hình.

## Prompt F0

```text
# Bước F0: Đặc tả lịch lễ tân (MH-24, MH-26, MH-27, MH-28)

Repo `datn-docs`, nhánh `docs/front-desk-f0`, tách từ `main`. Bước này chỉ viết tài liệu, không sửa `datn-saas`.

## Đọc trước
- `sessions/plans/leave.md`: dùng làm mẫu cho cách chia bước, mục "Việc", "Xong khi" và "Tự quyết".
- `features/leave.md`, `api/leave.md`, `screens/leave.md`: dùng làm mẫu cho văn phong, bảng BR, bảng AC và mục "Thử trong Scalar".
- `features/business-rules.md`: BR-01 đến BR-09, BR-12, BR-18, BR-24, BR-30 đến BR-35, BR-50 đến BR-58, BR-61.
- `decisions/d12-first-screens-direction.md`, `decisions/d14-confirm-and-free-slot-patterns.md`.
- `architecture/erd.md` (`appointments`, `resource_bookings`, mục 11 "Vòng đời trạng thái"), `availability-algorithm.md`, `tenant-isolation.md`, `testing.md`.
- `screens/index.md`, các dòng MH-24 đến MH-28.
- Bản vẽ: `LeTanChiTiet`, `LeTanTablet`, `LeTanDienThoai`, `LeTanTaiNguyen`, `LichKeoTha`, `LichDoiNguoi`, `LichTaoMoi`, `LichChiTietDienThoai` (`design/screens/*.dc.html`). Không dùng `LichTaoPawpaw`, vì bản này thuộc phạm vi cũ trước D-16.
- Code hiện có ở `datn-saas` để đặc tả khớp với cái đã làm: module `apps/api/src/appointment-changes/` (đổi người, dời giờ, hủy; lỗi `NOT_FREE`, `UNSKILLED`, `GONE`), `scheduling-core` (`checkStart`), link ký và trang trả lời của nghỉ phép (`leave/domain/reply-link.ts`, MH-64).

## Phạm vi (quyết định BA)
**Có:**
- **MH-24 Lịch** (`/app/[slug]/calendar?view=staff|resources&date=&branch=`):
  - Hai kiểu xem không trộn nhau, theo D-12. Kiểu "Nhân viên" là mặc định.
  - Bấm một lịch thì mở bảng chi tiết bên phải. Trên iPad ngang, bảng này là ngăn trượt.
  - Trên điện thoại, xem từng nhân viên, đổi người bằng tab.
  - Các khoảng không xếp được hiện mờ: ngoài giờ mở cửa, ngoài ca, và đơn nghỉ `pending` hoặc `approved` (đọc giống Xếp ca).
  - Người xem được: lễ tân, quản lý (trong phạm vi chi nhánh), chủ cơ sở. Kỹ thuật viên mở thẳng thì thấy 403 trong khung (họ dùng MH-35).
- **MH-26 Tạo lịch** (ngăn trượt trên MH-24; trên điện thoại là `/app/[slug]/appointments/new`):
  - Tìm khách theo số điện thoại đã chuẩn hóa (BR-61). Không thấy thì tạo hồ sơ mới. Khách vãng lai ghi "Khách lẻ", không cần số.
  - Một khách, 1 đến 4 dịch vụ làm nối tiếp (BR-18). Đặt nhóm không làm ở quầy.
  - Mặc định là "Bất kỳ ai". Có ô tick "Khách yêu cầu đích danh" (BR-31).
  - Được đặt giờ lệch lưới (BR-58). Không giữ chỗ, xác nhận ngay. Không áp BR-06 (BR-30).
  - Bấm vào ô trống trên lịch thì điền sẵn giờ và cột.
  - Khách có email thì gửi thư xác nhận qua outbox, dùng lại mẫu thư "đã đặt lịch".
- **MH-27 Kéo thả** (chỉ máy tính và tablet; điện thoại dùng nút "Đổi giờ, đổi người" ở MH-28):
  - Lúc bắt đầu kéo, web gọi một endpoint đọc. Endpoint trả về, cho từng cột của ngày, các khoảng giờ bắt đầu hợp lệ của lịch đang kéo, tính bằng `checkStart` và loại trừ chính lịch đó. Ô không hợp lệ tô `danger-soft`.
  - Khi thả, server kiểm lại. Trả 409 `NOT_FREE` hoặc `UNSKILLED` nếu không hợp lệ.
  - Kéo dọc thì dời cả lịch, các mục giữ nguyên khoảng cách với nhau. Kéo sang cột khác thì chỉ đổi người của mục đó.
  - Tài nguyên khác (ghế, giường) đổi theo BR-32: tài nguyên cũ bận ở giờ mới thì chọn tài nguyên khác cùng loại.
  - Lịch "Bất kỳ ai" đổi ngay và có "Hoàn tác" 5 giây (D-14 mức 2). Hoàn tác là một lần dời ngược lại, có kiểm lại; nếu chỗ cũ đã có người lấy thì báo lỗi bằng toast.
  - Lịch đích danh kéo sang người khác thì hỏi lại bằng `ConfirmDialog` (BR-32). Đồng ý thì lịch đổi ngay và mang dấu "Chưa xác nhận đổi người".
  - Khách có email thì nhận thư báo có link ký, kèm hai nút "Đồng ý" và "Chọn lại giờ". Hạn trả lời theo BR-33.
  - Khách bấm "Đồng ý" thì dấu mất. Khách bấm "Chọn lại giờ" thì lịch mang dấu "Khách muốn đổi giờ", và trang trả lời hiện số điện thoại chi nhánh (khách tự chọn lại giờ sẽ làm cùng tài khoản khách sau này).
  - Khách không có email thì lễ tân gọi điện, rồi bấm "Ghi nhận khách đồng ý" giống BR-99.25.
  - Giá giữ nguyên (BR-12). Lịch của cơ sở dời không tăng `reschedule_count`.
- **Dùng lại, không làm thêm cơ chế mới:** link ký `{id}.{HMAC}`, khóa `LEAVE_REPLY_HMAC_KEY` (đổi tên cho chung thì ghi vào "Tự quyết" kèm cách chuyển), và trang MH-64 có thêm loại câu hỏi "đổi người". Cách lưu câu hỏi (bảng chung hay bảng riêng) để CC đề xuất trong ERD.
- **Bảng chi tiết (MH-24) và MH-28 trên điện thoại:**
  - Có: giờ, các mục (dịch vụ, người, tài nguyên), khách, số điện thoại, ghi chú, kênh đặt, dấu đích danh, các dấu chờ khách trả lời.
  - Thao tác:
    - "Check-in", có Hoàn tác 5 giây.
    - "Không đến": hỏi lại theo D-14 mức 1, và chỉ bấm được sau giờ hẹn.
    - "Hủy lịch": hỏi lại, lý do bắt buộc, `cancelled_by = tenant`.
    - "Đổi giờ, đổi người".
  - Khi cơ sở hủy, ghi sự kiện outbox có cờ hoàn cọc 100% (BR-24) cho giai đoạn 4. Lúc này chưa ghi gì vào sổ cái; ghi rõ ở mục "Hạn chế".
  - Mọi thao tác ghi dùng `version` của lịch hẹn. Bản cũ thì trả 409 và web tải lại, giống `staleAfter` của nghỉ phép.
- **Realtime (Socket.IO):**
  - Kết nối xác thực bằng cookie phiên của nhân viên.
  - Phòng theo tenant và chi nhánh, có kiểm phạm vi của quản lý.
  - Sự kiện chỉ mang id và ngày, không có tên hay số điện thoại.
  - Phát sau khi commit, qua outbox, để transaction bị lùi thì không phát gì. Mọi chỗ ghi lịch hẹn đều phát: lễ tân, trang khách, nghỉ phép khi duyệt.
  - Web nhận sự kiện thì `invalidateQueries` ngày đó.
  - Phải có AC: socket của cơ sở B không nhận sự kiện của cơ sở A.

**Để sau (ghi vào mục "Để sau" của trang tính năng):**
- MH-25 "Hôm nay".
- Job tự đánh dấu không đến (BR-09).
- Khách tự đổi hoặc hủy theo chính sách (BR-08).
- "Bắt đầu" và "Xong" (MH-35, MH-29).
- Hoàn cọc và hóa đơn thật.

## Việc
- Viết `features/front-desk.md`:
  - Khái niệm, các luồng.
  - Quy tắc BR-xx.y, dùng số BR tiếp theo chưa có. BR-30 đến BR-33 ở `business-rules.md` trỏ sang đây.
  - Bảng "Hạn chế" và mục "Để sau".
  - AC đánh số từ AC-551. Phải có AC cho: đồng thời (hai lễ tân thả vào cùng một chỗ thì chỉ một người được), cô lập giữa cơ sở (cả HTTP lẫn socket), axe.
- Viết `api/front-desk.md`, theo cách viết của `api/leave.md`:
  - Đủ các endpoint: đọc lịch theo ngày (cột, khối của hai kiểu xem, khoảng mờ), chi tiết một lịch, tìm khách, tạo lịch, khoảng thả hợp lệ, dời hoặc đổi người, ghi nhận khách đồng ý, check-in và bỏ check-in, không đến, hủy.
  - Mỗi endpoint ghi quyền, thứ tự kiểm và mã lỗi.
  - Có mục "Thử trong Scalar".
  - Có thêm phần mở rộng #13, #14 của nghỉ phép (hoặc route chung) cho câu hỏi đổi người.
- Viết `screens/front-desk.md` cho MH-24, MH-26, MH-27, MH-28:
  - Bảng các phần tử, các trạng thái, chữ của từng mã lỗi, bàn phím và trình đọc màn hình cho kéo thả.
  - Kéo thả phải có cách làm tương đương không cần kéo: nút "Đổi giờ, đổi người" trong bảng chi tiết.
  - Bảng "Bản vẽ và đặc tả".
  - Sửa `screens/leave.md` (MH-64) cho loại câu hỏi mới.
- Sửa `erd.md`:
  - Cột `version`.
  - Cách lưu câu hỏi đổi người.
  - Các dấu "Chưa xác nhận đổi người" và "Khách muốn đổi giờ".
  - Thêm các chuyển trạng thái `checked_in → confirmed` (bỏ check-in) và `confirmed → no_show` (làm tay) vào mục 11.
- Sửa `screens/index.md` (trạng thái của MH-24 đến MH-28), `glossary.md`, `api/index.md`, các `meta.json`.
- Viết `sessions/plans/front-desk.md`, chia bước theo mẫu của `leave.md`, gợi ý như sau:
  - F0: đặc tả.
  - F1: API đọc lịch và realtime.
  - F2: API ghi (tạo, dời, đổi người kèm hỏi ý, check-in, không đến, hủy).
  - F3: web MH-24 và MH-28 (đọc lịch, bảng chi tiết, thao tác).
  - F4: web MH-26 và MH-27.
  - Mỗi bước có "Việc", "Xong khi" và "Tự quyết". Bước có giao diện thì có thêm phần "So với bản vẽ" chạy `*-shots.spec.ts`.
- Dán prompt này vào mục "Prompt" của F0.
- Thêm mục tiến độ vào `sessions/progress/2026-12.md`.
- Thêm link kế hoạch vào dòng "Lịch lễ tân realtime" của `roadmap.md`.

## Xong khi
- [ ] `pnpm build` và `prettier --check` xanh; link giữa các trang theo quy ước `.md`.
- [ ] Mọi BR mới có ít nhất một dòng AC; mọi quyết định BA ở trên nằm trong đặc tả.
- [ ] Chỗ nào đặc tả hay bản vẽ cũ mâu thuẫn với quyết định ở trên thì sửa đặc tả và ghi vào "Tự quyết". Chỗ bản vẽ khác đặc tả thì ghi vào bảng "Bản vẽ và đặc tả".
- [ ] Mở PR kèm mục "Tự quyết", không tự merge.

## Tự quyết (ghi vào PR)
- Số BR, tên endpoint, mã lỗi, tên sự kiện socket.
- Cách lưu câu hỏi đổi người; có đổi tên khóa HMAC hay không.
- Hình dạng dữ liệu "khoảng thả hợp lệ" (theo cột, theo khoảng phút).
- Mọi chỗ đặc tả cũ thiếu hoặc mâu thuẫn.
```

## Prompt F1

```text
# Bước F1: API đọc lịch và realtime (AC-551 đến AC-568, AC-615)

Nhánh: `feat/front-desk-read-api` (datn-saas), `docs/front-desk-f1` (datn-docs). Tách từ `main` sau khi #70 đã merge.

Làm đúng mục **F1** của `sessions/plans/front-desk.md`. Căn cứ là `features/front-desk.md`, `api/front-desk.md` (#1, #2, Realtime) và `erd.md`. Chỗ nào kế hoạch nói khác đặc tả thì làm theo đặc tả và báo lại trong PR.

## Chú ý thêm
- **Đường đi của WebSocket (quy tắc 10):**
  - Việc đầu tiên: thử nghiệm nhỏ xem `rewrites` của Next 16 (`/api/*`, T-20) có chuyển được kết nối nâng cấp WebSocket của Socket.IO không, ở cả `next dev` và `next start`.
  - Nếu không được: **dừng, đừng tự chọn.** Viết vào PR các cách có thể (chỉ dùng long-polling qua rewrite; cổng hay subdomain riêng cho socket, kèm cookie và CORS; hay cách khác), ưu nhược điểm của từng cách và cách bạn đề xuất. Chờ tôi đồng ý rồi mới ghi vào T-09.
  - Nếu được: ghi cách kiểm vào PR.
- **Thư viện:**
  - `socket.io` (và `@nestjs/platform-socket.io`, `@nestjs/websockets` nếu dùng) ghim bản chính xác, đưa vào `catalog` nếu web cũng dùng `socket.io-client`.
  - Không thêm adapter Redis ở bước này. Nếu cần, ghi vào "Tự quyết" kèm lý do.
- **Hàm dùng chung tăng `version` và ghi outbox:**
  - Chạy trong `tx` của người gọi, nhận danh sách lịch hẹn kèm ngày bị ảnh hưởng.
  - Ngày phải là ngày theo giờ chi nhánh, tính bằng hàm của `@datn/shared`. Dời giờ thì gồm cả ngày cũ lẫn ngày mới.
  - Module `appointment-changes` gọi hàm này. Duyệt nghỉ phép đi qua module đó, nên không phải gọi lặp lại ở `leave/`.
- **Socket:**
  - Bắt tay đọc cookie phiên, kiểm `Origin` giống request ghi.
  - `subscribe` gọi đúng logic của `TenantGuard`, không chép lại.
  - Test có ít nhất ba socket thật: cùng chi nhánh; khác chi nhánh với quản lý một chi nhánh; cơ sở B.
  - Kiểm lại mỗi 60 giây chạy theo `Clock` giả trong test, không `sleep`.
- **#1 trên chi nhánh đông:** ghi vào PR thời gian `GET` lịch một ngày với khoảng 10 cột và 60 lịch của dữ liệu mẫu, kèm số truy vấn. Không dựng N+1 theo cột.

## Docs (`docs/front-desk-f1`)
- Dán prompt này vào mục "Prompt" của F1 trong `plans/front-desk.md` và tích "Xong khi".
- `pnpm sync:openapi`, thêm link "Tham chiếu" cho #1, #2 ở `api/front-desk.md`. Chạy `pnpm build`.
- Sửa T-09 nếu cách đi của WebSocket đã được tôi đồng ý.
- Thêm một mục vào `sessions/progress/2026-12.md`.

## Xong khi
Làm đủ mục "Xong khi" của F1 trong kế hoạch. Mở hai PR kèm mục "Tự quyết", không tự merge.
```

## Prompt F2

```text
# Bước F2: API ghi của lịch lễ tân (AC-569 đến AC-614, AC-616, AC-617, AC-620, AC-643 đến AC-649)

Nhánh: `feat/front-desk-write-api` (datn-saas), `docs/front-desk-f2` (datn-docs). Tách từ `main` sau khi #44 và #71 đã merge.

Làm đúng mục **F2** của `sessions/plans/front-desk.md`. Căn cứ là `features/front-desk.md`, `api/front-desk.md` (#3 đến #12, phần mở rộng #13 và #14), `api/leave.md` và `erd.md`. Chỗ nào kế hoạch nói khác đặc tả thì làm theo đặc tả và báo lại trong PR.

## Chú ý thêm
- **Realtime cho mọi đường ghi mới:**
  - Mọi thao tác ghi từ #5 đến #12, cùng việc khách trả lời câu hỏi đổi người ở #14, đều gọi `recordAppointmentChanged` trong transaction và nudge sau commit, giống cách giữ chỗ đang làm.
  - Thêm các đường này vào test chạy qua từng đường ghi (`version` tăng đúng 1, đúng một sự kiện) và vào `front-desk-nudge.int-spec.ts` (socket nhận sự kiện trong 2 giây).
- **Module `appointment-changes`:**
  - Thêm cách gọi theo `itemId`: chỉ đổi người của mục đó, còn giờ thì dời cả lịch (BR-100.28).
  - Không đổi hành vi đang dùng cho nghỉ phép. Test cũ của nghỉ phép giữ nguyên kỳ vọng.
  - Module vẫn không gửi thư, không ghi nhật ký, không import gì từ `leave/` hay `front-desk/`.
- **Khóa và phiên bản (BR-100.55):**
  - Thứ tự khóa: dòng lịch hẹn (`FOR UPDATE`), kiểm `version`, rồi tài nguyên theo `id`.
  - `40P01` trả 409 `DESK_RETRY`: dùng lại `isDeadlock` của `database/deadlock.ts`.
  - AC-617 tạo khóa chéo thật bằng điểm dừng trong test, không bằng mock.
- **Câu hỏi đổi người và link:**
  - Đổi tên khóa thành `REPLY_LINK_HMAC_KEY` và vẫn đọc tên cũ `LEAVE_REPLY_HMAC_KEY` khi thiếu tên mới. Production thiếu cả hai thì không khởi động.
  - Có test: link nghỉ phép đã gửi trước khi đổi tên vẫn kiểm đúng.
  - Chữ ký của câu hỏi lễ tân có tiền tố riêng (`desk-reply|`), để link của loại này không dùng được cho loại kia. Có test cho điều này.
  - #13 và #14 phân biệt loại câu hỏi theo `source`. Test cũ AC-499 đến AC-512 không đổi kỳ vọng.
- **Thư (BR-100.64 đến BR-100.67):**
  - Thư đổi giờ dùng `available_at` trễ 60 giây và đọc lại lịch lúc gửi. Test chạy bằng `Clock` giả, không `sleep`.
  - Thư hủy không chứa `cancel_reason`. AC-647 kiểm bằng chuỗi đánh dấu.
  - Thư hỏi ý là việc `secret`.
  - Migration `notified_starts_at`: lịch có sẵn lấy bằng `starts_at`. Đặt cột ở thư đặt lịch và thư của nghỉ phép theo BR-100.66; test của hai tính năng đó chỉ thêm kiểm cột.
  - Cập nhật `mock/emails.ts` ở `datn-docs` với ba mẫu mới.
- **Tìm khách (#3):**
  - Tìm theo số điện thoại đã chuẩn hóa, hoặc theo tên không phân biệt hoa thường. Dùng chỉ mục, không quét cả bảng. Ghi `EXPLAIN` vào PR.
  - Kết quả không trả email hay ghi chú nội bộ khi không cần.
- **Không gọi `Date.now()`:** "hôm nay" và "đã qua giờ hẹn" đều theo `Clock` và giờ chi nhánh, dùng hàm của `@datn/shared`.
- **Cô lập:** #3 đến #12 vào `isolation-routes.ts`. Bảng `appointment_questions` vào `isolation-world.ts`, với cột chữ của B mang `MARK_B`.

## Docs (`docs/front-desk-f2`)
- Dán prompt này vào mục "Prompt" của F2 trong `plans/front-desk.md` và tích "Xong khi".
- `pnpm sync:openapi`, thêm link "Tham chiếu" cho #3 đến #12 ở `api/front-desk.md`. Chạy `pnpm build`.
- Cập nhật `mock/emails.ts`. Nếu khóa HMAC đổi tên thì sửa tên biến môi trường ở mọi trang có nhắc tới.
- Thêm một mục vào `sessions/progress/2026-12.md`.

## Xong khi
Làm đủ mục "Xong khi" của F2 trong kế hoạch. Ghi vào PR: thời gian #7 của lịch hai mục, số truy vấn của #6 (khoảng thả hợp lệ) với 10 cột. Mở hai PR kèm mục "Tự quyết", không tự merge.
```

## Prompt F3

```text
# Bước F3: Web lịch và chi tiết (MH-24, MH-28; AC-621 đến AC-631)

Nhánh: `feat/front-desk-web-calendar` (datn-saas), `docs/front-desk-f3` (datn-docs). Tách từ `main` sau khi #45 và #72 đã merge.

Làm đúng mục **F3** của `sessions/plans/front-desk.md`. Căn cứ là `screens/front-desk.md`, `features/front-desk.md`, `api/front-desk.md` (#1, #2, #9 đến #12, Realtime) và các bản vẽ `LeTanChiTiet`, `LeTanTablet`, `LeTanDienThoai`, `LeTanTaiNguyen`, `LichChiTietDienThoai`. Đọc `apps/web/AGENTS.md` trước khi sửa `apps/web`. Chỗ nào kế hoạch nói khác đặc tả thì làm theo đặc tả và báo lại trong PR.

## Chú ý thêm
- **Lưới lịch:**
  - Vị trí và chiều cao khối tính từ phút trong ngày theo giờ chi nhánh, bằng hàm của `@datn/shared` hoặc `lib/zone-time.ts`. Không dùng `new Date()` để lấy "bây giờ": đường "bây giờ" lấy `now` của #1 (BR-100.11).
  - `style` tính vị trí (top, height) là chỗ duy nhất được dùng inline. Màu chỉ lấy từ token và class Sapio.
  - Đoạn Chờ: kiểu Nhân viên vẽ vạch chéo, kiểu Tài nguyên vẽ liền khối (BR-100.7). Khoảng mờ có nhãn theo `reason`.
  - Lưới dài theo chiều dọc: cuộn tới giờ hiện tại khi mở hôm nay. Cột đầu (giờ) và hàng tên cột dính khi cuộn.
- **Truy cập không cần chuột:**
  - Khối là phần tử bấm được, có tên đọc được (giờ, khách, dịch vụ, trạng thái).
  - Lưới đi được bằng Tab và mũi tên theo đặc tả.
  - Bảng chi tiết mở ra thì tiêu điểm vào bảng, đóng bằng Esc thì trả tiêu điểm về khối.
- **Thao tác (#9 đến #12):**
  - Check-in chạy ngay, có toast "Hoàn tác" 5 giây gọi #10.
  - "Không đến" và "Hủy lịch" dùng `ConfirmDialog`. Hủy có ô lý do và câu về thư báo hủy (AC-628).
  - Bật hay khóa nút theo `can` của #2, không tự suy từ trạng thái.
  - Mọi thao tác gửi `version`. 409 `DESK_STALE` thì tải lại chi tiết và lịch, kèm câu riêng. Mỗi mã `DESK_*` có câu riêng trong `messages/*.json`.
- **Realtime:**
  - Một kết nối Socket.IO cho cả trang, `path: '/api/socket.io'`, `addTrailingSlash: false`. `subscribe` theo chi nhánh đang xem, `unsubscribe` khi đổi chi nhánh.
  - Có sự kiện với ngày đang xem thì `invalidateQueries` lịch và chi tiết đang mở.
  - Mất kết nối thì hiện dải báo (BR-100.63). Nối lại thì tải lại ngày đang xem.
  - `socket.io-client` lấy từ `catalog`.
- **Điện thoại (390×844):** xem từng nhân viên, đổi bằng tab, có thẻ "tiếp theo". Bấm khối mở MH-28 `/app/[slug]/appointments/[id]`, không mở ngăn trượt.
- **iPad ngang (1024×768):** bảng chi tiết là ngăn trượt đè lên lịch (D-12).
- **Quyền:** kỹ thuật viên mở thẳng `/calendar` hay MH-28 thì thấy 403 trong khung. Menu chỉ hiện "Lịch" cho lễ tân, quản lý, chủ cơ sở.
- **e2e:**
  - Cơ sở tạo mới bằng đăng ký, dữ liệu riêng như e2e của nghỉ phép. Nếu cần lịch hẹn thì tạo qua API #5 của lễ tân, không ghi SQL, vì F2 đã có.
  - Có một ca **hai trình duyệt**: lễ tân A check-in thì màn của lễ tân B đổi trạng thái mà không cần tải lại.
  - Có axe ở 1440×900, 1024×768 và 390×844, cả sáng lẫn tối.
- **So với bản vẽ:** `e2e/front-desk-shots.spec.ts` chụp hai kiểu xem, bảng chi tiết đủ trạng thái, ba hộp thoại, MH-28 và dải mất kết nối ở ba khổ, cả sáng lẫn tối. Mở từng ảnh so với bản vẽ, sửa hết chỗ lệch. Chỗ khác do đặc tả thì xem bảng "Bản vẽ và đặc tả".

## Docs (`docs/front-desk-f3`)
- Dán prompt này vào mục "Prompt" của F3 trong `plans/front-desk.md` và tích "Xong khi".
- Đổi trạng thái MH-24 và MH-28 ở `screens/index.md` nếu đặc tả quy định vậy.
- Thêm một mục vào `sessions/progress/2026-12.md`.

## Xong khi
Làm đủ mục "Xong khi" của F3 trong kế hoạch, trong đó có `pnpm test:e2e` chạy trên máy và ghi kết quả vào PR. Mở hai PR kèm mục "Tự quyết", không tự merge.
```

## Prompt F4

```text
# Bước F4: Tạo lịch, kéo thả, trả lời của khách (MH-26, MH-27, MH-64 nguồn `desk`), kèm phần còn treo của F3

Nhánh: `feat/front-desk-web-create` (datn-saas), `docs/front-desk-f4` (datn-docs). Tách từ `main` hiện tại.

## Phần A: sửa F3 trước (commit riêng, đầu tiên)
`main` đang đỏ e2e: 4 test chờ `data-testid="user-name"` và `user-role` ở `/calendar`, mà hai `testid` này chỉ có trong `WorkspacePlaceholder`, nay đã bị lịch thay thế. Các test hỏng:
- `login.spec.ts`: AC-01, AC-23, "a visitor sent from /app/... returns there".
- `password-reset.spec.ts`: AC-15 và AC-20.

Cách sửa:
- Kiểm tên và vai trò ở chỗ khung workspace luôn hiện, như menu tài khoản hay chân sidebar. Đặt `testid` ở đó, không đặt trong lịch.
- Không xóa điều test kiểm. AC-01 vẫn phải thấy đúng tên, AC-23 vẫn phải thấy đúng vai trò.
- Grep cả `apps/web/e2e` để không còn test nào chờ nội dung của placeholder ở `/calendar`.
- `login.spec.ts:36` chờ vai trò "Kỹ thuật viên" ở trang nào? Kiểm lại cho khớp với việc kỹ thuật viên không vào được lịch.
- Đẩy nhánh sớm để CI chạy e2e cả bộ, xanh rồi mới làm tiếp phần B.

Phần còn treo của F3:
- Chạy `e2e/front-desk-shots.spec.ts`, mở từng ảnh so với `LeTanChiTiet`, `LeTanTablet`, `LeTanDienThoai`, `LeTanTaiNguyen`, `LichChiTietDienThoai`. Sửa hết chỗ lệch, ghi vào PR. Tích "Xong khi" của F3 trong kế hoạch.
- Thêm một ca e2e mất kết nối (BR-100.63): chặn kết nối socket (`page.route` cho `/api/socket.io/**`, hoặc ngắt kết nối từ phía server test), dải báo hiện ra, mở lại thì dải mất và lịch được tải lại.
- Ghi chú thích ở `e2e-desk-world.ts`: vì sao ghi thẳng `subscriptions` (chưa route nào bật gói, BR-81).

## Phần B: F4
Làm đúng mục **F4** của `sessions/plans/front-desk.md`. Căn cứ là `screens/front-desk.md` (MH-26, MH-27), `screens/leave.md` (MH-64), `api/front-desk.md` (#3 đến #8, #13, #14) và các bản vẽ `LichTaoMoi`, `LichKeoTha`, `LichDoiNguoi`. Đọc `apps/web/AGENTS.md` trước khi sửa `apps/web`.

### Chú ý thêm
- **Thư viện kéo (quy tắc 10):** trước khi viết, xem hook kéo của mock ở `datn-docs` và `dnd-kit`. Nếu muốn thêm `dnd-kit` hay bất kỳ thư viện nào, **dừng và đề xuất trong PR** (lý do, kích thước, bàn phím, cảm ứng), chờ tôi đồng ý rồi mới cài. Tự viết bằng Pointer Events thì không cần hỏi.
- **Kéo thả:**
  - #6 gọi một lần lúc bắt đầu kéo, không gọi lại mỗi lần chuột di chuyển.
  - Tính ô đích bằng phút trong ngày và cột, khớp với cách #6 trả khoảng.
  - Khi đang kéo, socket báo lịch đổi thì không hủy cú kéo. Thả rồi mới tải lại; nếu #7 trả 409 thì có câu riêng.
  - Esc hủy kéo, khối về chỗ cũ. Có `role="status"` báo giờ và cột đang trỏ.
- **Hoàn tác** là một lần #7 ngược lại với `version` mới. Lỗi thì toast có câu riêng, không im lặng.
- **MH-26:**
  - Tìm khách (#3) có debounce và hủy request cũ bằng `signal`.
  - Kiểm trước (#4) cũng vậy.
  - Số điện thoại chuẩn hóa bằng hàm của `@datn/shared`.
  - Ở cơ sở dùng thử, nút tạo vẫn khóa như F3.
- **MH-64 nguồn `desk`:**
  - Token chỉ nằm trong đường dẫn, không vào khóa query, log hay analytics.
  - `noindex`, `referrer` là `no-referrer`.
  - 409 thì tải lại và hiện trạng thái mới.
  - Test cũ của nguồn `leave` không đổi kỳ vọng.
- **e2e:**
  - Link lấy từ Mailpit.
  - Hai trình duyệt kéo hai khối vào cùng một chỗ (AC-642): một người được, người kia nhận 409 với câu riêng, và cả hai màn cuối cùng giống nhau.
  - Lịch hẹn tạo qua #5, không ghi SQL.
- **Quy tắc máy:** không tạo file ngoài workspace (kể cả `/tmp`). Cần file tạm thì dùng thư mục đã có trong `.gitignore` của repo.

## Docs (`docs/front-desk-f4`)
- Dán prompt này vào mục "Prompt" của F4 trong `plans/front-desk.md`, tích "Xong khi" của F3 (khi phần A xong) và F4.
- Cập nhật `screens/index.md` cho MH-26, MH-27 nếu đặc tả quy định.
- Nếu F4 là bước cuối thì ghi việc đóng tính năng lịch lễ tân vào `sessions/progress/2026-12.md`.

## Xong khi
- [ ] `pnpm lint && pnpm format:check && pnpm typecheck && pnpm test && pnpm test:e2e` **cả bộ** xanh trên máy, và ghi số ca qua, hỏng, bỏ qua vào PR. Không chỉ chạy file của bước này.
- [ ] Làm đủ mục "Xong khi" của F4 trong kế hoạch.
- [ ] Mở hai PR kèm mục "Tự quyết", không tự merge.
```

## Việc ngoài kế hoạch, chờ quyết định

- Dời lịch sang ngày khác và thêm dịch vụ vào lịch có sẵn.
- Ghi nhật ký thao tác cho hủy lịch và không đến (BR-63).
- Hoàn tác "Không đến" nhầm.
- Hàng chờ "Hôm nay" (MH-25).
- Danh sách "Cần xếp lại" dùng lại MH-40 và module đổi lịch (xem [nghỉ phép](./leave.md)).
- Kỹ thuật viên xem chi tiết lịch của mình ở MH-35 (số điện thoại khách ẩn, BR-36).
