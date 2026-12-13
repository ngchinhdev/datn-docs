# Kế hoạch: nhật ký thao tác nhạy cảm (BR-63, MH-57)

Đặc tả chính thức:

- Quy tắc BR-63.1 đến 63.17, tiêu chí AC-431 đến AC-470: `content/docs/features/audit-log.md`
- API: `content/docs/api/audit-log.md`; màn hình: `content/docs/screens/audit-log.md` (MH-57, bản vẽ `design/screens/NhatKy.dc.html`)
- Bảng, trigger, quyền: `content/docs/architecture/erd.md` (`audit_logs`, `platform_audit_logs`, mục 10); cô lập giữa các cơ sở: `content/docs/architecture/tenant-isolation.md`
- Cách viết test, định nghĩa hoàn thành: `content/docs/architecture/testing.md`

Kế hoạch này chỉ chia việc. Trang nào ở trên nói khác kế hoạch thì làm theo trang đó, và báo lại.

## Chia bước

| Bước | Repo, nhánh | Nội dung | AC |
| ---- | ----------- | -------- | -- |
| N0 (xong) | `datn-docs`, `docs/audit-log-n0` | Đặc tả: trang tính năng, API, màn hình MH-57, sửa ERD và các trang liên quan, kế hoạch này | |
| N1 (xong) | `datn-saas`, `feat/audit-log-write`; `datn-docs`, `docs/audit-log-n1` | Migration `audit_logs` (RLS, quyền, trigger), dịch vụ ghi nhật ký, gắn vào sáu thao tác, script dọn | AC-431 đến AC-447 |
| N2 (xong) | `datn-saas`, `feat/audit-log-read`; `datn-docs`, `docs/audit-log-n2` | API đọc và CSV, hàm câu "Chi tiết" ở `packages/shared`, dữ liệu mẫu, bảng ca cô lập | AC-448 đến AC-462 |
| N3 (xong) | `datn-saas`, `feat/audit-log-screen`; `datn-docs`, `docs/audit-log-n3` | MH-57 ở `apps/web` theo `NhatKy.dc.html`, Playwright với axe | AC-463 đến AC-470 |

Các bước nối tiếp: mỗi bước tách từ `main` sau khi bước trước đã merge. Mỗi bước mở hai PR (mỗi repo một PR), không tự merge. Bước thêm hay đổi API thì chạy `pnpm sync:openapi` ở `datn-docs`, commit cùng PR.

## N1. Ghi nhật ký

- Migration `audit_logs`: bảng, `check` của người và của `data`, ba chỉ mục, `ENABLE` và policy `FOR ALL` theo BR-68.6 sinh từ `schema.ts` (`audit_logs_tables`); `FORCE ROW LEVEL SECURITY`, `REVOKE UPDATE, DELETE, TRUNCATE ON audit_logs FROM app_user` (migration mặc định cấp bốn quyền cho bảng mới bằng `ALTER DEFAULT PRIVILEGES`) và hai trigger `audit_logs_no_update` (SQLSTATE `UA001`), `audit_logs_purge_only` (`UA002`) viết tay (`audit_logs_constraints`, T-06). Bảng không có khóa ngoại: một khóa sẽ chặn `db:seed` xóa cơ sở và tài khoản mẫu.
- `packages/shared`: `AUDIT_ACTIONS` (sáu mã), `AuditActor`, `AuditTarget`, `AuditLogEntry`, schema Zod của `data` từng mã (BR-63.6, `parseAuditData`). Chưa có hàm câu "Chi tiết" (N2).
- Module `apps/api/src/platform/audit/` (T-04 đặt nhật ký ở `platform`): `AuditLogService.record(tx, tenantId, entry)` nhận `tx` của `withTenant()`, lấy `at` từ `Clock`, `request_id` từ `RequestContextInterceptor` (`platform/http/request-context.ts`, `AsyncLocalStorage` bọc handler), đọc tên và vai trò của người từ `users` và `memberships` trong `tx`, kiểm `data` bằng schema Zod trước khi ghi. Phần so trước và sau là hàm thuần ở domain, không import Nest hay Drizzle: `memberChanges` (`staff/domain`), `priceChanges` (`services/domain`); trả `data` hoặc `null` khi không đổi (BR-63.7).
- Gắn `record` vào đúng sáu thao tác ở BR-63.1, trong transaction đã có của từng thao tác: gửi, thu hồi lời mời; nhận lời mời bằng link và từ Chọn cơ sở; `PUT` thành viên; gỡ thành viên; `PUT` dịch vụ. Không gắn vào thao tác khác.
- Script `apps/api/scripts/audit-purge.ts`, lệnh `pnpm --filter @datn/api audit:purge`, đọc `DATABASE_OWNER_URL`, mốc `now() - interval '12 months'` của DB (BR-63.10; AC-445 và AC-446 dựng dữ liệu theo `now()` của DB); ghi chú dùng trong README của `apps/api`.
- `test/support/isolation-world.ts`: thêm dòng nhật ký cho A và B (mọi cột chữ của B mang `MARK_B`), vì AC-409 và kiểm cột chữ của C2 đòi ngay khi bảng có. Bộ cô lập tầng DB (AC-406 đến AC-408) chịu bảng thiếu quyền `UPDATE`, `DELETE` (đọc `has_table_privilege`) và có đối chứng của AC-447.
- Test chạy trên PostgreSQL thật (Testcontainers), không mock database. AC-442 làm `INSERT` lỗi bằng một trigger tạm của `datn_owner`, không bằng mock.

### Xong khi

- [x] `pnpm lint && pnpm format:check && pnpm typecheck && pnpm test`, `pnpm test:integration` xanh; không đổi kỳ vọng của test cũ ngoài AC-403, AC-406 đến AC-408 (thêm bảng thiếu quyền).
- [x] AC-431 đến AC-447 có test.
- [x] `pnpm --filter @datn/api audit:purge` chạy được trên DB dev.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

Chạy lại E5 ở bước này không bắt buộc.

### Tự quyết (ghi vào PR)

- Tên file và tên hàm của module, của hàm so trước và sau; chỗ đặt hàm lấy `requestId`.
- Mã lỗi, SQLSTATE của trigger khi từ chối `UPDATE`, `DELETE`.
- Cách `record` biết vai trò của người làm ở `invitation.accepted` (vai trò của lời mời) và ở thao tác của quản lý.
- Chỗ đặt dữ liệu mẫu của `db:seed` (N2 hoàn tất 60 dòng mỗi cơ sở).
- Đường khác dẫn tới cùng một thay đổi mà BR-63.1 chưa nêu (nếu có), kèm cách xử lý.

## N2. Đọc và xuất

- `GET .../audit-log`, `.../audit-log/actors`, `.../audit-log.csv` theo `api/audit-log.md`; `@Roles('owner')`; mọi truy vấn qua `ofTenant` (BR-68.12). Con trỏ `(at, id)` là so sánh bộ hai cột (keyset), không `offset`.
- Khoảng ngày theo múi giờ của chi nhánh đầu tiên: dùng lại hàm tính "hôm nay" của giới hạn lời mời (BR-95.32), không viết lần hai.
- CSV: BOM, CRLF, RFC 4180, thêm `'` cho ô bắt đầu bằng `=`, `+`, `-`, `@`, tab; đếm tối đa 10.001 dòng trước khi gửi byte đầu; `Content-Disposition` theo `api/audit-log.md`.
- `packages/shared`: `auditLogQuerySchema`, `auditLogExportQuerySchema`, schema phản hồi, `auditActionLabel`, `auditDetail` và test ví dụ từng mã (AC-458). Hàm không đọc `Clock`.
- `export-module.ts` và `document.spec.ts` liệt kê tay controller và route: thêm ba route. Ví dụ Scalar ở `apps/api/src/openapi/examples/audit-log.ts`. `pnpm sync:openapi` và link "Tham chiếu" ở `api/audit-log.md` (bước N2 của `datn-docs`).
- `db:seed`: 60 dòng nhật ký mỗi cơ sở mẫu trải trong 10 tháng, đủ sáu mã (số dòng khớp bảng "Thử trong Scalar").
- `test/support/isolation-routes.ts`: ba route vào bảng `ROUTES` (slug của B ở AC-412, tham số `actor` là id tài khoản của B), không vào `EXEMPT`.

### Xong khi

- [x] Như N1.
- [x] AC-448 đến AC-462 có test; thêm route mà không có ca cô lập làm AC-417 đỏ.
- [x] Ca Scalar của `api/audit-log.md` chạy đúng bằng test.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

### Tự quyết (ghi vào PR)

- Dạng mã hóa của con trỏ (chuỗi đục) và cách giải khi sai.
- Cách đếm 10.001 dòng (truy vấn riêng hay `limit`), cách gửi CSV (dựng cả file hay luồng).
- Dạng viết câu "Chi tiết" khi `data` thiếu một trường (trả chuỗi rỗng, BR-63.17) và chỗ dùng lại hàm định dạng tiền có sẵn.
- Số dòng, ngày của dữ liệu mẫu.

## N3. Màn hình

- MH-57 ở `apps/web` theo `content/docs/screens/audit-log.md` và `design/screens/NhatKy.dc.html`, dùng Sapio (`tokens.css`, `components.css`), TanStack Query (`useInfiniteQuery` theo `nextCursor`), schema Zod của `shared`, `auditActionLabel` và `auditDetail`.
- Bộ lọc lưu ở URL (`?actor=&action=&from=&to=`); chip khoảng ngày có hộp "Chọn ngày"; chip Thao tác chọn nhiều; trạng thái rỗng, đang tải, lỗi theo bảng "Trạng thái".
- Mục "Nhật ký thao tác" trong menu Cài đặt chỉ hiện với chủ cơ sở; chủ cơ sở thấy, vai trò khác thấy 403 trong khung.
- Playwright với `@axe-core/playwright` (AC-470): dữ liệu, rỗng, lỗi tải; 1440×900 và 390×844; sáng và tối. Test thành phần bằng Testing Library và MSW.
- **So với bản vẽ:** chạy `SHOTS_DIR=.shots pnpm --filter @datn/web test:e2e -- audit-log-shots` (`e2e/audit-log-shots.spec.ts`: danh sách, menu, hộp ngày, rỗng do lọc; 1440×900 và 390×844, sáng và tối; ảnh ở `apps/web/.shots/`, không commit). Mở từng ảnh, so với `NhatKy.dc.html`: bố cục, khoảng cách, màu chữ, chữ bị cắt, phần tử chồng nhau. Chỗ khác bản vẽ do đặc tả (bảng "Bản vẽ và đặc tả") không phải lỗi; chỗ khác ngoài bảng đó thì sửa hoặc ghi vào "Tự quyết".

### Xong khi

- [ ] `pnpm lint && pnpm format:check && pnpm typecheck && pnpm test` xanh; Playwright của MH-57 xanh.
- [ ] AC-463 đến AC-470 có test.
- [ ] Ảnh của `audit-log-shots` đã so với bản vẽ ở 390×844 và 1440×900: bố cục, khoảng cách, màu, chữ bị cắt.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn, nhất là chỗ khác bản vẽ.

### Tự quyết (ghi vào PR)

- Hộp "Chọn ngày": dạng popover hay bảng trượt, cách kiểm `từ` sau `đến` ở phía web.
- Cách tải file CSV (liên kết tải thẳng hay lấy blob để bắt lỗi 409).
- Mọi chỗ khác bản vẽ ngoài bảng "Bản vẽ và đặc tả" của trang màn hình.

## Việc ngoài kế hoạch, chờ quyết định

- `platform_audit_logs` (BR-75): làm cùng quản trị nền tảng; khi tạo bảng, đưa vào danh sách bảng toàn cục kèm lý do và thêm AC-402.
- Mỗi tính năng ở mục "Để sau" của `features/audit-log.md` ghi nhật ký trong cùng bước làm ra thao tác đó (thêm mã, ghi cùng transaction, thêm câu "Chi tiết", thêm dòng AC).
- Lịch chạy script dọn trong môi trường triển khai (T-13): chưa có.
