# Kế hoạch: xếp ca

Đặc tả chính thức:

- Nghiệp vụ và tiêu chí chấp nhận: `content/docs/features/shifts.md` (BR-96.1 đến BR-96.18, AC-236 đến AC-299)
- API: `content/docs/api/shifts.md`; phần đổi ở `content/docs/api/staff.md` (#3, #4)
- Màn hình: `content/docs/screens/shifts.md` (MH-38)
- Bảng và thuật toán: `content/docs/architecture/erd.md` mục 4 và 10 (`shifts`), `content/docs/architecture/availability-algorithm.md` mục 2.3
- Quy tắc gốc: BR-02, BR-11, BR-34, BR-35, BR-47, BR-54, BR-93, BR-95 trong `content/docs/features/business-rules.md`
- Quyết định: T-05, T-07, D-16

Kế hoạch này chỉ chia việc. Trang nào ở trên nói khác kế hoạch thì làm theo trang đó, và báo lại.

Nghỉ phép (MH-39, MH-40, xin nghỉ của kỹ thuật viên), danh sách "Cần xếp lại" và số lịch bị ảnh hưởng khi bớt ca nằm ngoài kế hoạch này (mục "Để sau" của `features/shifts.md`); API trả `affectedAppointments` bằng 0.

## Chia PR

| Bước | Repo, nhánh | Nội dung |
|---|---|---|
| S0 | `datn-docs`, `docs/shifts` | Đặc tả, sửa ERD, thuật toán giờ trống, Nhân sự; sửa mock MH-38 |
| S1 | `datn-saas`, `feat/shifts-api` | Bảng `shifts` và `rota_days`, hàm thuần ở `packages/shared`, endpoint #1 và #2, xóa ca ở Nhân sự #3 và #4, dữ liệu mẫu, test |
| S2 | `datn-saas`, `feat/shifts-web` | MH-38 ở web, menu, e2e, axe |

S1 trước S2: web gọi API thật. Hàm thuần của S1 là nơi web và API cùng lấy, nên S2 không viết lại.

## S0. Đặc tả và mock

- Viết `features/shifts.md`, `api/shifts.md`, `screens/shifts.md`; sửa `erd.md` (`shifts`, exclusion constraint), `business-rules.md` (BR-35, BR-96, tình huống), `glossary.md`, `screens/index.md` (MH-38), `availability-algorithm.md` (mục 2.3), `features/staff.md` và `api/staff.md` (xóa ca chưa bắt đầu).
- Mock khớp đặc tả: bộ chọn chi nhánh khi có từ hai chi nhánh; quản lý chỉ thấy chi nhánh của mình; hàng là nhân viên đang nhận khách của chi nhánh; ngày đã qua và ngày đóng cửa không bấm được; ô "Giờ mở cửa" ở ngày chưa xếp ca và bảng bên bắt đầu từ giờ mở cửa; ngày chỉ sửa tới 12 tuần sau; "Áp cho mọi Thứ X trong n tuần"; bản nháp "Chép tuần trước" và "Lưu ca tuần"; dải báo ngày chưa xếp ca; ngày đã xếp ca lưu ở `rota_days`. Hàm thuần ở `mock/shift-rules.ts`, có kiểm ở `pnpm check:shop`. MH-38 đổi thành "Đã chốt".

### Xong khi

- [ ] `pnpm typecheck`, `pnpm build`, `prettier --check` qua; `pnpm check:availability`, `pnpm check:shop`, `pnpm check:account`, `pnpm check:money`, `pnpm check:reports`, `pnpm check:platform`, `pnpm check:assistant`, `pnpm check:flow` qua.
- [ ] `/mock/app/toc-may/shifts`: hôm nay 07/11; 02/11 đến 06/11 là chữ, không bấm được; Chủ Nhật 08/11 chưa xếp ca nên cả ba người ghi "Giờ mở cửa"; tuần 09/11 có Thứ Hai đóng cửa.
- [ ] Bấm ô "Giờ mở cửa" của Mai ngày 08/11: bảng bên có khung 09:00–20:00 và dải "chưa xếp ca"; lưu thì Lan và Hùng thành "Nghỉ".
- [ ] Bảng bên: gõ `10:03`, `15:00` đến `10:00`, hai khung chồng nhau thì báo lỗi dưới ô; hai khung liền nhau lưu thành một; tick "Áp cho mọi Thứ" thì ô số tuần là 4 và dòng tóm tắt nêu các ngày.
- [ ] "Chép tuần trước" ở tuần 16/11: dải bản nháp, "Lưu ca tuần" mở, đổi tuần thì hỏi bỏ bản nháp.
- [ ] `?role=manager`: không có bộ chọn chi nhánh khi chỉ có một chi nhánh; `?role=receptionist` và `?role=technician`: trang 403.
- [ ] Mỗi quy tắc BR-96.x của `features/shifts.md` có ít nhất một dòng AC.
- [ ] PR có mục "Tự quyết".

## S1. API xếp ca

Đầu việc:

- Migration mới (không sửa migration cũ): bảng `shifts` và `rota_days` theo ERD mục 4 và 10. `shifts`: `check (starts_at < ends_at)` và hai thời điểm tròn 5 phút, exclusion constraint `shifts_no_overlap`, chỉ mục `(tenant_id, resource_id, starts_at)`, khóa ngoại kèm `tenant_id` sang `resources`, trigger tài nguyên loại `is_staff`. `rota_days`: PK `(branch_id, date)`, khóa ngoại kèm `tenant_id` sang `branches`. Cả hai bảng có RLS (ENABLE và FORCE). Chưa có dòng nào nên không cần điền dữ liệu cũ.
- Hàm thuần ở `packages/shared` (BR-96.17): `normalizeDayBlocks`, `hasRota` (đọc `days[].rota`), `staffHours`, `uncoveredOpenHours`, `weekMinutes`, `repeatDates`, `editableRange`, `weekOf`, kèm hàm tuần có thể xem. Bản mock ở `mock/shift-rules.ts` và các ví dụ của `scripts/check-shop.ts` là hình mẫu. Test thuộc tính cho `normalizeDayBlocks` (AC-280). Không import Nest hay Drizzle, không gọi `Date.now()`.
- Giờ mở cửa của một ngày: `openingWindowsOn(date, openingHours, specialDays)` ở `packages/shared/src/opening-hours.ts` (BR-02), cho API xếp ca và thuật toán giờ trống.
- Endpoint #1 và #2 của `api/shifts.md` đúng thứ tự xử lý. #2 khóa `resources` theo `id`, thay khung theo ô trong một transaction, chỉ ghi ô đã đổi, và thêm `rota_days` cho mọi ngày có ô gửi lên (BR-96.8); mọi vi phạm ràng buộc chuyển thành mã nghiệp vụ, không lọt 500. Quyền: `@Roles('owner', 'manager')`, quản lý lọc theo phạm vi ở repository (BR-95.3), không ở controller.
- Nhân sự: #3 (ngừng nhận khách, đổi chi nhánh có cột lịch) và #4 (gỡ) xóa các dòng `shifts` của tài nguyên có `starts_at` sau `Clock.now()`, trong cùng transaction với việc ghi cột lịch (BR-96.18). Sửa test của Nhân sự nếu cần.
- Mục "áp dụng khi có lịch hẹn" (BR-96.16, `affectedAppointments`, AC-278): luôn 0, ghi `TODO` kèm mã quy tắc.
- Schema Zod (strict) và mã lỗi `SHIFT_DATE_PAST`, `SHIFT_DATE_TOO_FAR`, `SHIFT_DAY_CLOSED`, `SHIFT_STAFF_NOT_IN_BRANCH` ở `packages/shared`.
- Dữ liệu mẫu (`scripts/seed.ts`, id cố định): ca của Tóc Mây và Lá Sen theo `mock/fixtures` ở tuần của ngày chạy seed và tuần sau; mỗi ngày có ca mẫu có dòng `rota_days`, trừ Thứ Tư tuần sau của Tóc Mây (chưa xếp ca). Ví dụ OpenAPI ở `openapi/examples/shifts.ts` theo mục "Thử trong Scalar" của `api/shifts.md`. Seed chạy lại vẫn ra cùng dữ liệu theo ngày chạy.
- Xuất `openapi.json`, chạy `pnpm sync:openapi` ở `datn-docs`, thêm link "Tham chiếu" vào `api/shifts.md`.
- Test AC-236 đến AC-288 và AC-297 đến AC-299, tên test bắt đầu bằng mã BR. Đồng thời (AC-276, AC-277) là integration với Testcontainers, không mock DB; AC-248, AC-249, AC-299 ghi thẳng SQL bằng `app_user`. AC-278 là `todo` vì cần lịch hẹn.

### Xong khi

- [ ] `pnpm lint && pnpm typecheck && pnpm test && pnpm test:integration` qua.
- [ ] Scalar chạy được các ca của `api/shifts.md` theo thứ tự và cho đúng kết quả.
- [ ] `GET /v1/tenants/toc-may/shifts` bằng `chinh@tocmay.vn` có hàng Mai, Lan, Hùng và `rota` là `false` ở Thứ Tư tuần sau; `hung@tocmay.vn` cùng lời gọi chỉ thấy Quận 3; `linh.pham@email.vn`: 403.
- [ ] Ghi thẳng hai khung chồng nhau của một người bằng SQL với role `app_user`: bị exclusion constraint chặn.
- [ ] Gỡ Hùng (Nhân sự #4): ca chưa bắt đầu của Hùng mất, ca đã qua còn, các ngày đã xếp ca vẫn `rota` là `true`.
- [ ] PR có mục "Tự quyết".

## S2. Web xếp ca

Đầu việc:

- `/app/[slug]/shifts` theo `screens/shifts.md`: lưới tuần, bảng bên, bộ chọn chi nhánh, bản nháp "Chép tuần trước", "Lưu ca tuần", hàng "Mở cửa". `?branch=` và `?week=` trên URL. Chữ ở `apps/web/messages/*.json` (T-21); mã lỗi API xử lý theo bảng ở `api/shifts.md` #2. Hàm thuần lấy từ `@datn/shared`, không viết lại ở web.
- Menu: chủ cơ sở và quản lý có mục "Xếp ca" ở nhóm Nhân sự của thanh bên; lễ tân, kỹ thuật viên mở thẳng thì thấy trang 403 trong khung.
- Chưa làm: ô "Nghỉ phép", dải "Cần xếp lại", cảnh báo lịch bị ảnh hưởng. Không hiện chỗ trống.
- e2e: chủ cơ sở sửa một ô, thêm khung thứ hai, lưu; áp cho 4 tuần; chép tuần trước rồi lưu cả tuần; ngày chưa xếp ca rồi xếp cho một người và thấy người khác nghỉ; ngày đã qua và ngày đóng cửa không bấm được; nhiều chi nhánh thì có bộ chọn, quản lý một chi nhánh không có; lễ tân mở thẳng thì 403. axe cho trang, bảng bên, hai theme. Test tạo dữ liệu riêng hoặc chạy trên cơ sở không bị test khác đếm.
- Tự so với bản vẽ: `e2e/shifts-shots.spec.ts` theo khuôn `staff-shots.spec.ts`, chụp 1440 và 390, hai theme; so với `design/screens/XepCa.dc.html`; chỗ cố ý khác bản vẽ ghi "Tự quyết". Không commit ảnh.

### Xong khi

- [ ] `pnpm lint && pnpm typecheck && pnpm test && pnpm test:e2e` qua.
- [ ] Đi hết MH-38 ở 1440px và 390px, hai theme, hai ngôn ngữ.
- [ ] PR có mục "Tự quyết".

## Prompt S1

```text
Làm trong datn-saas: git checkout main && git pull && git checkout -b feat/shifts-api.
datn-docs: git checkout main && git pull && git checkout -b docs/shifts-s1.
Trước khi bắt đầu, kiểm CI của main ở cả hai repo đã xanh (sau merge datn-docs #37); chưa xanh thì dừng báo.

Đọc: datn-docs/CLAUDE.md, datn-saas/CLAUDE.md, mục mới nhất của sessions/progress/,
sessions/plans/shifts.md (mục S1 là danh sách việc), features/shifts.md (cả file, kể cả "Hàm thuần
dùng chung" và mọi AC), api/shifts.md, api/staff.md (#3, #4), api/index.md, erd.md (shifts, rota_days,
mục 10), availability-algorithm.md mục 2.3, T-05, T-07. Hình mẫu hàm thuần: datn-docs/mock/shift-rules.ts
và scripts/check-shop.ts. Làm theo khuôn đã có ở apps/api/src/{staff,branch-settings,services}/*,
test/integration, openapi/examples, scripts/seed.ts.

Việc (chỗ plan và đặc tả khác nhau thì theo đặc tả):
1. Mọi đầu việc của mục S1 trong sessions/plans/shifts.md.
2. Giờ mở cửa của một ngày (giờ thường lệ, ngày đặc biệt thay thế, BR-02): nếu đã có hàm dùng chung từ
   Chi nhánh và tài nguyên thì dùng lại, không viết lần hai; chưa có thì đặt ở packages/shared để S2 và
   thuật toán giờ trống (BT1) cùng dùng.
3. Việc nhỏ còn từ S2 Nhân sự: apps/web/src/features/services/draft.ts có ceilingOf tính lại giá trần
   giống surchargeOverflows của @datn/shared. Cho shared xuất hàm giá trần (hoặc để surchargeOverflows
   trả kèm giá trần), draft.ts dùng hàm đó; sửa test theo. Một commit riêng.
4. Seed tính ngày theo ngày chạy: test Scalar dùng Clock giả cùng mốc với seed, để ca "Ngày đã qua",
   "Quá 12 tuần" không phụ thuộc ngày chạy CI.

Xong datn-saas: pnpm lint && pnpm typecheck && pnpm test && pnpm test:integration && pnpm test:e2e qua.
Mở PR feat/shifts-api, mục "Tự quyết", không merge.

datn-docs, nhánh docs/shifts-s1: pnpm sync:openapi, link "Tham chiếu" ở api/shifts.md; ghi prompt này
vào mục "Prompt S1" của sessions/plans/shifts.md; chỗ code buộc phải khác đặc tả thì sửa đặc tả và ghi
lý do trong PR; thêm mục tiến độ. pnpm build, prettier --check, pnpm audit --audit-level=high. Mở PR,
không merge.
Chỗ đặc tả mâu thuẫn hoặc không làm được thì dừng lại hỏi mình.
```

## Prompt S2

```text
Làm trong datn-saas: git checkout main && git pull && git checkout -b feat/shifts-web.
datn-docs: git checkout main && git pull && git checkout -b docs/shifts-s2.
Trước khi bắt đầu, kiểm CI của main ở cả hai repo đã xanh (sau merge datn-saas #18 và datn-docs #38);
chưa xanh thì dừng báo.

Đọc: datn-docs/CLAUDE.md, datn-saas/CLAUDE.md, apps/web/AGENTS.md, mục mới nhất của sessions/progress/,
sessions/plans/shifts.md (mục S2 là danh sách việc), screens/shifts.md (cả file, kể cả "Xử lý",
"Kiểm trên máy", "Điện thoại"), features/shifts.md (AC giao diện: AC-266, AC-269 đến AC-272, AC-289
đến AC-296), api/shifts.md, T-21. Bản vẽ design/screens/XepCa.dc.html; chỗ bản vẽ khác đặc tả (bản
vẽ còn "từ nay", chưa có bộ chọn chi nhánh, chưa có bản nháp) thì theo đặc tả và mock
datn-docs/app/mock/app/[tenant]/shifts/*, components/sapio/shift-grid.tsx.
Làm theo khuôn đã có: apps/web/src/features/{staff,services,branch-settings}/*, app/app/[slug]/**,
permissions.ts, nav.ts, messages/{vi,en}.json, e2e/{staff,staff-shots,a11y,support}.ts.
Hàm thuần (normalizeDayBlocks, hasRota, staffHours, uncoveredOpenHours, weekMinutes, repeatDates,
editableRange, weekOf, openingWindowsOn) lấy từ @datn/shared, không viết lại ở web.

Việc (chỗ plan và đặc tả khác nhau thì theo đặc tả):
1. Mọi đầu việc của mục S2 trong sessions/plans/shifts.md.
2. Bản nháp "Chép tuần trước" và bảng bên đang sửa: rời trang hoặc đổi tuần, đổi chi nhánh khi còn bản
   nháp thì hỏi lại như AC-271.
3. Lỗi 409 của #2 (SHIFT_DATE_PAST, SHIFT_DATE_TOO_FAR, SHIFT_DAY_CLOSED, SHIFT_STAFF_NOT_IN_BRANCH,
   BRANCH_ARCHIVED) hiện câu theo bảng của api/shifts.md rồi tải lại lưới; 400 về đúng ô Từ, Đến của
   khung khi bảng bên đang mở.
4. e2e chạy với giờ thật nên ngày phải tính theo hôm nay (tuần sau, Thứ X tuần sau), không ghi cứng
   ngày; các luồng đổi dữ liệu chạy trên cơ sở tạo mới bằng đăng ký như e2e Nhân sự.
5. Chưa làm: ô "Nghỉ phép", dải "Cần xếp lại", cảnh báo số lịch bị ảnh hưởng (ghi TODO kèm mã quy
   tắc BR-96.16).

Xong datn-saas: pnpm lint && pnpm typecheck && pnpm test && pnpm test:integration && pnpm test:e2e qua.
Mở PR feat/shifts-web, mục "Tự quyết", không merge.

datn-docs, nhánh docs/shifts-s2: ghi prompt này vào mục "Prompt S2" của sessions/plans/shifts.md; chỗ
web buộc phải khác đặc tả màn thì sửa đặc tả và ghi lý do trong PR; thêm mục tiến độ. pnpm build,
prettier --check, pnpm audit --audit-level=high. Mở PR, không merge.
Chỗ đặc tả mâu thuẫn hoặc không làm được thì dừng lại hỏi mình.
```
