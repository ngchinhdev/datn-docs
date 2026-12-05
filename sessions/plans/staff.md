# Kế hoạch: nhân sự

Đặc tả chính thức:

- Nghiệp vụ và tiêu chí chấp nhận: `content/docs/features/staff.md` (BR-95.1 đến BR-95.40, AC-157 đến AC-235)
- API: `content/docs/api/staff.md`; phần đổi ở `content/docs/api/services.md` (#6, #8, #9) và `content/docs/api/auth.md` (#4, #5)
- Màn hình: `content/docs/screens/staff.md` (MH-47, MH-48, MH-05, MH-06, phần của MH-44 và MH-45); `content/docs/screens/services.md`, `content/docs/screens/select-workspace.md`
- Bảng: `content/docs/architecture/erd.md` mục 2, 4, 5 và 10
- Quy tắc gốc: BR-03, BR-15, BR-56, BR-57, BR-78, BR-79 trong `content/docs/features/business-rules.md`
- Quyết định: T-07, T-22, D-16

Kế hoạch này chỉ chia việc. Trang nào ở trên nói khác kế hoạch thì làm theo trang đó, và báo lại.

Xếp ca (MH-38), nghỉ phép (MH-39, MH-40), nhân viên không đăng nhập và một người có cột lịch ở nhiều chi nhánh nằm ngoài kế hoạch này (mục "Để sau" của `features/staff.md`).

## Chia PR

| Bước | Repo, nhánh | Nội dung |
|---|---|---|
| S0 | `datn-docs`, `docs/staff` | Đặc tả, sửa ERD và mock năm màn |
| S1a | `datn-saas`, `feat/staff-members-api` | Thành viên và lời mời: bảng, endpoint #1 đến #8 và #13 đến #18, thư mời, dữ liệu mẫu, test |
| S1b | `datn-saas`, `feat/staff-profiles-api` | Hồ sơ, kỹ năng, cấp, phụ thu theo cấp: bảng, endpoint #9 đến #12, phần hồ sơ của #3, phần đổi của Dịch vụ, test |
| S2 | `datn-saas`, `feat/staff-web` | Năm màn ở web, e2e, axe |

S1a trước S1b: S1b ghi lên thành viên và hồ sơ mà S1a tạo. S2 sau cả hai.

## S0. Đặc tả và mock

- Viết `features/staff.md`, `api/staff.md`, `screens/staff.md`; sửa `erd.md` (`memberships`, `invitations`, `staff_levels`, `staff_profiles`, `staff_skills`, `service_prices` chỉ còn giá chi nhánh, bảng `service_level_surcharges`), `business-rules.md` (BR-02, BR-03, BR-56, BR-78, BR-95), `screens/index.md`, `features/services.md`, `api/services.md`, `screens/services.md`, `screens/select-workspace.md`, `api/auth.md`, thuật ngữ.
- Mock khớp đặc tả: danh sách thành viên với bộ lọc Đang làm, Đã gỡ; gỡ thành viên; hộp "Mời nhân viên" theo phạm vi, nhận khách, chi nhánh có cột lịch; bảng bên "Cấp nhân viên"; hồ sơ có vai trò, chi nhánh, công tắc nhận khách; phụ thu theo cấp và "Ai làm được" ở MH-45; "Giá từ", "Người làm" ở MH-44; trang nhận lời mời bỏ trạng thái "đã có lời mời mới hơn"; lời mời ở Chọn cơ sở. MH-05, MH-06, MH-47, MH-48 đổi thành "Đã chốt".

### Xong khi

- [ ] `pnpm typecheck`, `pnpm build`, `prettier --check` qua; `pnpm check:account`, `pnpm check:shop`, `pnpm check:availability` qua.
- [ ] `/mock/app/toc-may/settings/staff`: "Cấp nhân viên" thêm, đổi tên, xóa cấp cuối (khóa khi còn người hoặc phụ thu); "Gỡ" một lễ tân thì dòng sang "Đã gỡ", "Mời lại" mở hộp mời với email điền sẵn; hộp mời của kỹ thuật viên có "Nhận khách" tick và khóa, không có "Tất cả chi nhánh".
- [ ] `?role=manager`: không có "Cấp nhân viên", "Sửa", "Gỡ"; chỉ thấy thành viên và lời mời của chi nhánh mình.
- [ ] `/mock/app/toc-may/settings/staff/acc-chinh`: bật "Nhận khách trên lịch" cho chủ cơ sở, chọn chi nhánh có cột lịch, điền hồ sơ, lưu thì chủ cơ sở có cột trên lịch. Kỹ thuật viên: công tắc khóa.
- [ ] `/mock/app/la-sen/settings/staff/acc-thao`: một cấp thì không có ô "Cấp". `/mock/app/toc-may/settings/services/may-dye`: có bảng "Phụ thu theo cấp", đổi phụ thu thì "Khách thấy" đổi; `la-sen` không có bảng đó.
- [ ] `/mock/invite/moi-thao`, `/mock/invite/moi-nam`, `/mock/select-workspace`: nhận, từ chối; link đã thay bằng lần gửi lại báo "Không tìm thấy lời mời".
- [ ] Mỗi quy tắc BR-95.x của `features/staff.md` có ít nhất một dòng AC.
- [ ] PR có mục "Tự quyết".

## S1a. API thành viên và lời mời

Đầu việc:

- Migration mới (không sửa migration cũ): `memberships` thêm `branch_id`, `staff_resource_id`, `disabled_at` với khóa ngoại kèm `tenant_id`, `check` vai trò kỹ thuật viên có `staff_resource_id`, chủ cơ sở có `branch_id` rỗng, chỉ mục duy nhất `staff_resource_id` và một chủ cơ sở mỗi cơ sở; bảng `invitations`, `staff_levels`, `staff_profiles` theo ERD mục 2 và 4, kèm RLS (ENABLE và FORCE). Policy đọc `invitations` theo token (`withInvitation`) và theo email của tài khoản (`withUser`). Điền dòng "Cấp 1" cho cơ sở có sẵn; bước tạo cơ sở ở đăng ký tạo luôn dòng này. Trigger kiểm tài nguyên của `staff_profiles` và `staff_resource_id` thuộc loại nhân viên.
- Guard theo cơ sở: bước 3 bỏ thành viên đã gỡ; `@Roles('owner', 'manager')` cho #1, #5 đến #8, kèm lọc theo phạm vi của quản lý (BR-95.3). `GET /v1/auth/workspaces` bỏ thành viên đã gỡ và trả `branch`.
- Domain (hàm thuần): kiểm phạm vi và chi nhánh có cột lịch, đặt tên tài nguyên không trùng (thêm số), trạng thái lời mời suy từ `Clock`, quyền mời theo vai trò và phạm vi. Test thuộc tính cho kiểm phạm vi.
- Endpoint #1 đến #8 và #13 đến #18 của `api/staff.md`. #3 xử lý vai trò, phạm vi, nhận khách trên lịch, tạo hồ sơ trống; phần `profile`, `level`, `serviceIds` của #3 để S1b. #2 trả `profile` và `level`; `serviceIds` rỗng cho tới S1b. Nhận lời mời (#14, #17): một transaction, mở lại thành viên đã gỡ, ghi đè tài khoản chưa xác thực, đếm sai mật khẩu chung với đăng nhập. Giới hạn: gửi lại 60 giây, 20 lời mời mới mỗi ngày, 50 lời mời chờ, 20 lần mỗi phút theo IP cho #13 đến #15.
- Thư mời qua `MailQueue` và `renderMail` (tên cơ sở, vai trò, chi nhánh, người mời, hạn, nút "Xem lời mời"); test bằng bản ghi `MailQueue` của test, không gửi thật. Ghi nhật ký (BR-63) khi có `audit_logs`: để `TODO` kèm mã quy tắc.
- Mục "áp dụng khi có lịch hẹn" (`STAFF_HAS_UPCOMING_APPOINTMENTS`, `upcomingAppointments`): không có lịch nên luôn qua, `upcomingAppointments` là 0; ghi `TODO` kèm mã quy tắc, làm ở giai đoạn 3.
- Schema Zod (strict), mã lỗi ở `packages/shared`; kiểm phạm vi dùng chung với web.
- Dữ liệu mẫu (`scripts/seed.ts`, id cố định) theo mục "Thử trong Scalar" của `api/staff.md`: tài khoản `thao@lasen.vn`, `ngan@lasen.vn`, `khoa@lasen.vn` (cùng mật khẩu mẫu); thành viên của `toc-may` và `la-sen` gắn tài nguyên nhân viên có sẵn (Mai, Lan, Hùng, Thảo, Ngân) kèm hồ sơ và phạm vi; `toc-may` có ba cấp Thợ, Thợ chính, Thợ cả (Mai cấp 2, Lan cấp 1, Hùng cấp 2), `la-sen` một cấp; lời mời mẫu với token cố định hạn một năm. Hai tài khoản `sapkhoa@tocmay.vn`, `dakhoa@tocmay.vn` hiện là kỹ thuật viên không có tài nguyên: đổi thành lễ tân. Ví dụ OpenAPI ở `openapi/examples/staff.ts`.
- Xuất `openapi.json`, chạy `pnpm sync:openapi` ở `datn-docs`, thêm link "Tham chiếu" vào `api/staff.md`.
- Test AC-157 đến AC-184, AC-212 đến AC-231, AC-234. Các ca chạy đồng thời (AC-215, AC-227) là integration test với Testcontainers, không mock DB; AC-177 ghi thẳng SQL bằng `app_user`.

### Xong khi

- [ ] `pnpm lint && pnpm typecheck && pnpm test && pnpm test:integration` qua.
- [ ] Scalar chạy được các ca của `api/staff.md` thuộc #1 đến #8 và #13 đến #18 và cho đúng kết quả.
- [ ] Đăng nhập `chinh@tocmay.vn`, `GET /v1/tenants/toc-may/members` có chủ cơ sở, Hùng, Linh, Lan, Mai; `hung@tocmay.vn` cùng lời gọi: không có chủ cơ sở; `linh.pham@email.vn`: 403.
- [ ] Ghi thẳng một thành viên `technician` không có `staff_resource_id` bằng SQL với role `app_user`: bị `check` chặn.
- [ ] Mời một email mới, lấy link từ Mailpit, nhận lời mời bằng `POST /v1/invitations/accept`: có tài khoản, thành viên, tài nguyên và hồ sơ trống.
- [ ] PR có mục "Tự quyết".

## S1b. API hồ sơ, kỹ năng, cấp, phụ thu

Đầu việc:

- Migration mới: bảng `staff_skills`, `service_level_surcharges`; `service_prices` bỏ cột `level`, đặt `branch_id` không rỗng, chỉ mục duy nhất `(variant_id, branch_id)` (chưa có dòng nào dùng `level`). RLS, khóa ngoại kèm `tenant_id`, `check` của phụ thu theo ERD mục 5.
- Domain (hàm thuần, ở `packages/shared` khi web dùng): `priceAt(variant, branch, level)`, giá của "Bất kỳ ai" theo BR-95.28 (`anyonePrice`), `priceFrom` và khoảng giá của biến thể, kiểm tổng giá cộng phụ thu không quá 100.000.000 (BR-95.26), kiểm cấp cuối khi xóa. Test thuộc tính cho `priceFrom` đối chiếu với một bản vét cạn trên mọi cặp (chi nhánh, người).
- Endpoint #9 đến #12; phần `profile`, `level`, `serviceIds` của #3 (tên hiển thị trùng, thay cả tập kỹ năng, khóa dịch vụ trước tài nguyên sau); xóa cấp (#12) chặn khi còn nhân viên của thành viên đang làm hoặc phụ thu của biến thể đang dùng, rồi trong cùng transaction đưa hồ sơ của thành viên đã gỡ về cấp 1 và xóa phụ thu của biến thể đã xóa (BR-95.17).
- Dịch vụ: #6 thêm `staffCount`, `priceFromVnd` theo BR-95.28; #8 thêm `levelSurcharges`, `levels`, `staff`; #9 nhận `levelSurcharges` và `staffIds` (không bắt buộc, thiếu thì giữ nguyên), kiểm tổng giá, thay `staff_skills` phía dịch vụ. Sửa test của Dịch vụ cho `priceFromVnd`, `service_prices`.
- Mục "áp dụng khi có lịch hẹn" (BR-95.24, `affectedAppointments`, AC-201, AC-211): luôn 0 hoặc bỏ trường, ghi `TODO` kèm mã quy tắc.
- Schema Zod và mã lỗi mới ở `packages/shared`.
- Dữ liệu mẫu: kỹ năng của nhân viên Tóc Mây và Lá Sen theo `mock/fixtures`; phụ thu của hai biến thể Nhuộm tóc (cấp 2 cộng 50.000 và 70.000, cấp 3 cộng 100.000 và 140.000); ca "Thử trong Scalar" của `api/staff.md` (#3, #9 đến #12) và của `api/services.md` (phụ thu, `staffIds`).
- Xuất `openapi.json`, `pnpm sync:openapi`, link "Tham chiếu".
- Test AC-185 đến AC-211, AC-232, AC-233. Đồng thời (AC-188, AC-192, AC-203) là integration với Testcontainers; AC-208 đến AC-210 là unit test.

### Xong khi

- [ ] `pnpm lint && pnpm typecheck && pnpm test && pnpm test:integration` qua.
- [ ] Scalar chạy được các ca của `api/staff.md` thuộc #9 đến #12 và phần #3, và ca phụ thu, `staffIds` của `api/services.md`.
- [ ] `GET /v1/tenants/toc-may/services` có `staffCount` và `priceFromVnd` 500.000 cho Nhuộm tóc; `GET` chi tiết có `levels`, `staff`, `levelSurcharges`.
- [ ] PR có mục "Tự quyết".

## S2. Web nhân sự

Đầu việc:

- Năm màn theo `screens/staff.md`: `/app/[slug]/settings/staff`, `.../staff/[id]`, `/invite/[token]`, thẻ "Lời mời đang chờ" ở `/select-workspace`, và phần của MH-44, MH-45. Chữ ở `apps/web/messages/*.json` (T-21); mã lỗi API xử lý theo các bảng "Xử lý".
- Menu: chủ cơ sở có mục Nhân sự trong Cài đặt; quản lý có mục "Nhân viên" ở nhóm Nhân sự của thanh bên; vai trò khác mở thẳng thì thấy trang 403 trong khung; quản lý mở MH-48 thì 403.
- MH-45: bảng "Phụ thu theo cấp" và thẻ "Ai làm được" trong cùng bản nháp và thanh lưu; "Khách thấy", "Giá từ" dùng hàm của `packages/shared`.
- Chưa làm: nút "Xem lịch", ảnh đại diện, nhân viên không đăng nhập. Không hiện chỗ trống.
- Chuyển hai chuỗi tạo sẵn ở `apps/web/src/features/services/draft.ts` (`'Biến thể mới'` ở dòng 210 và `' (bản sao)'` ở dòng 229) sang `messages/{vi,en}.json`, truyền vào hàm tạo biến thể và nhân bản; sửa `draft.test.ts` và `service-detail.test.tsx` theo.
- e2e: mời một nhân viên rồi nhận lời mời bằng link ở Mailpit (tài khoản mới và tài khoản có sẵn); gửi lại, thu hồi; từ chối; nhận từ Chọn cơ sở; thêm cấp rồi đặt phụ thu và thấy "Khách thấy" đổi; bật nhận khách cho chủ cơ sở; đổi vai trò; gỡ rồi mời lại; quản lý chỉ mời và chỉ thấy chi nhánh của mình, mở hồ sơ bị 403; một cấp thì không có ô "Cấp". axe cho các trang, hộp, bảng bên, hai theme.

### Xong khi

- [ ] `pnpm lint && pnpm typecheck && pnpm test && pnpm test:e2e` qua.
- [ ] Đi hết các màn ở 1440px và 390px, hai theme, hai ngôn ngữ.
- [ ] Hai chuỗi của `draft.ts` đã ở `messages/{vi,en}.json`.
- [ ] PR có mục "Tự quyết".

## Prompt S1a

```text
Làm trong datn-saas: git checkout main && git pull && git checkout -b feat/staff-members-api.
datn-docs: git checkout main && git pull (PR docs/staff đã merge).

Đọc: datn-docs/CLAUDE.md, datn-saas/CLAUDE.md, mục mới nhất của sessions/progress/,
sessions/plans/staff.md (mục S1a là danh sách việc), features/staff.md (BR-95.1 đến 95.14, 95.30 đến
95.39), api/staff.md (#1 đến #8, #13 đến #18), api/auth.md, features/auth.md (BR-73, BR-76), erd.md mục
2 và 4, T-07, T-22. Làm theo khuôn đã có: apps/api/src/{branch-settings,services}/* (controller →
service → domain + repository), auth/* (phiên, đếm sai mật khẩu, workspaces), mail/* (MailQueue,
renderMail), database/constraint-violation.ts, tenant-scope.ts, openapi/examples/*, test/support/*,
packages/shared/src/{auth,branch-settings,services}.ts.

Việc (chi tiết ở plan S1a; chỗ nào plan và đặc tả khác nhau thì theo đặc tả):
1. Migration mới, không sửa migration cũ: memberships thêm branch_id, staff_resource_id, disabled_at
   (khóa ngoại kèm tenant_id, check kỹ thuật viên có staff_resource_id, chủ cơ sở branch_id rỗng, U
   staff_resource_id, một chủ mỗi cơ sở); trigger staff_resource_id phải là loại is_staff. Bảng
   invitations (chỉ mục duy nhất một phần pending theo (tenant_id, email), U token_hash),
   staff_levels, staff_profiles, kèm RLS ENABLE + FORCE. Policy đọc invitations theo token và theo
   email tài khoản, như memberships có withUser. Điền "Cấp 1" cho mọi cơ sở có sẵn; đăng ký cơ sở mới
   tạo "Cấp 1" trong cùng transaction.
2. Guard: thành viên đã gỡ coi như không thuộc cơ sở (404); GET /v1/auth/workspaces bỏ cơ sở đã gỡ,
   trả branch. Lọc theo phạm vi của quản lý ở repository, không ở controller.
3. Domain thuần: kiểm phạm vi và chi nhánh có cột lịch (BR-95.5, 95.12, 95.13), tên tài nguyên không
   trùng thêm " 2", " 3" (BR-95.11), trạng thái lời mời suy từ Clock, quyền mời theo vai trò và phạm
   vi. fast-check cho kiểm phạm vi.
4. Endpoint #1 đến #8, #13 đến #18 đúng thứ tự xử lý của api/staff.md. #3 ở bước này chỉ xử lý vai
   trò, phạm vi, nhận khách (tạo tài nguyên và hồ sơ trống, ngừng, nhận lại, đổi chi nhánh); phần
   profile, level, serviceIds để S1b (gửi lên thì 400 hoặc bỏ qua: chọn một, ghi "Tự quyết"). Nhận lời
   mời một transaction: tạo hoặc ghi đè tài khoản chưa xác thực, mở lại thành viên đã gỡ, nhận khách
   lại tài nguyên cũ, đánh dấu accepted; hai lần nhận cùng link chỉ một lần thành công. Đếm sai mật
   khẩu dùng chung bộ đếm của đăng nhập. Mọi vi phạm chỉ mục, khóa ngoại, check chuyển thành mã nghiệp
   vụ theo tên constraint, không lọt 500.
5. Giới hạn: gửi lại 60 giây (429 kèm Retry-After), 20 lời mời mới mỗi ngày theo giờ chi nhánh đầu
   tiên, 50 lời mời chờ (409 INVITATION_LIMIT), 20 lần mỗi phút theo IP cho #13 đến #15, giới hạn theo
   phiên như các nhóm khác.
6. Thư mời qua MailQueue và renderMail. Test kiểm bản ghi của MailQueue, không gửi thật.
7. "Áp dụng khi có lịch hẹn": luôn qua, ghi TODO kèm mã quy tắc. Nhật ký (BR-63): TODO.
8. Schema Zod strict, mã lỗi mới ở packages/shared; kiểm phạm vi dùng chung với web.
9. Seed id cố định như plan: tài khoản và thành viên của toc-may, la-sen nối với tài nguyên nhân viên
   có sẵn, hồ sơ, ba cấp của toc-may, một cấp của la-sen, lời mời mẫu token cố định hạn một năm. Ví dụ
   Scalar ở openapi/examples/staff.ts theo mục "Thử trong Scalar" của api/staff.md (#1 đến #8, #13 đến
   #18).
10. Test AC-157 đến AC-184, AC-212 đến AC-231, AC-234, tên test bắt đầu bằng mã BR. Đồng thời (AC-215,
   AC-227) là integration với Testcontainers, không mock DB; AC-177 ghi thẳng SQL bằng app_user; có ca
   RLS: id của la-sen trả 404. Test cũ của auth, signup, branch-settings, services vẫn qua.

Xong datn-saas: pnpm lint && pnpm typecheck && pnpm test && pnpm test:integration qua. Mở PR
feat/staff-members-api, mục "Tự quyết", không merge.

datn-docs, nhánh docs/staff-s1a: pnpm sync:openapi với openapi.json mới; link "Tham chiếu" cho các
endpoint đã làm ở api/staff.md; ghi prompt này vào mục "Prompt S1a" của sessions/plans/staff.md; chỗ
code buộc phải khác đặc tả thì sửa đặc tả và ghi lý do trong PR; thêm mục tiến độ. pnpm build,
prettier --check. Mở PR, không merge.
Chỗ đặc tả mâu thuẫn hoặc không làm được thì dừng lại hỏi mình.
```

## Prompt S1b

```text
Làm trong datn-saas: git checkout main && git pull && git checkout -b feat/staff-profiles-api.
datn-docs: git checkout main && git pull && git checkout -b docs/staff-s1b.

Bước 0, sửa CI của hai PR S1a đã merge (mỗi repo một commit riêng, làm trước mọi việc khác):
a. datn-saas, e2e fail vì seed S1a cho linh.pham@email.vn thêm thành viên ở la-sen (lời mời mẫu
   moi-linh-da-nhan), nên Linh có 3 cơ sở. Đặc tả cố ý như vậy: sửa test, không sửa seed.
   apps/web/e2e/login.spec.ts AC-23: toHaveCount(3), đổi tên test cho khớp ("an account of several
   workspaces..."). apps/web/e2e/language.spec.ts: "works at 3 businesses". Tìm thêm chỗ nào trong e2e
   còn giả định Linh có 2 cơ sở. Chạy pnpm test:e2e (hoặc ít nhất login.spec và language.spec) cho qua.
   Commit: test(web): Linh works at three businesses since the staff seed.
b. Cả hai repo: pnpm audit --audit-level=high báo critical cross-spawn <7.1.0 (GHSA-ghv9-86vm-4v8m,
   qua shadcn > execa). Thêm vào pnpm-workspace.yaml:
     overrides:
       cross-spawn: ^7.1.0
   kèm một dòng chú thích lý do, pnpm install, pnpm audit --audit-level=high qua. Nếu minimumReleaseAge
   chặn bản vá thì dừng lại báo mình, không hạ minimumReleaseAge. Commit: chore(deps): override
   cross-spawn to 7.1 for GHSA-ghv9-86vm-4v8m. Ở datn-saas commit này vào feat/staff-profiles-api, ở
   datn-docs vào docs/staff-s1b.

Đọc: datn-docs/CLAUDE.md, datn-saas/CLAUDE.md, mục mới nhất của sessions/progress/,
sessions/plans/staff.md (mục S1b là danh sách việc), features/staff.md (BR-95.15 đến 95.29, 95.40;
AC-185 đến AC-211, AC-232, AC-233), api/staff.md (#2, #3, #9 đến #12, "Thử trong Scalar"),
features/services.md và api/services.md (#6, #8, #9, BR-94.29), erd.md mục 4, 5 và 10, T-07. Làm theo
khuôn S1a đã merge: apps/api/src/staff/*, services/*, packages/shared/src/{staff,services}.ts,
openapi/examples/{staff,sample-staff}.ts, scripts/seed.ts, test/support/*.

Việc (chi tiết ở plan S1b; chỗ nào plan và đặc tả khác nhau thì theo đặc tả):
1. Migration mới, không sửa migration cũ: bảng staff_skills, service_level_surcharges (RLS ENABLE +
   FORCE, khóa ngoại kèm tenant_id, check phụ thu 0 < x ≤ 100.000.000 và bội 1.000, mỗi (biến thể, cấp)
   một dòng, khóa ngoại tới staff_levels theo (tenant_id, level)); service_prices bỏ cột level,
   branch_id not null, U (variant_id, branch_id). Kiểm trước trong migration là không có dòng nào dùng
   level hoặc branch_id rỗng; có thì dừng báo mình.
2. Domain thuần ở packages/shared (web dùng lại): priceAt(variant, branch, level?) mở rộng hàm của
   BR-94.29, anyonePrice (BR-95.28), priceFrom và khoảng giá của dịch vụ, kiểm tổng giá cộng phụ thu
   ≤ 100.000.000 ở mọi chi nhánh đang dùng (BR-95.26), kiểm xóa cấp (cuối, cấp 1 duy nhất, còn dùng).
   fast-check: priceFrom đối chiếu bản vét cạn trên mọi cặp (chi nhánh, người).
3. #9 đến #12 đúng thứ tự xử lý của api/staff.md. Thêm cấp: tối đa 5, tên không trùng (không phân biệt
   hoa thường), hai lần thêm cùng lúc không ra hai cấp cùng số. Xóa cấp (#12): 409 STAFF_LEVEL_NOT_LAST,
   STAFF_LEVEL_PROTECTED, STAFF_LEVEL_IN_USE kèm staffCount, surchargeCount; cùng transaction đưa hồ sơ
   của thành viên đã gỡ về cấp 1 và xóa phụ thu của biến thể đã xóa (BR-95.17).
4. #3 thêm profile, level, serviceIds (schema strict của S1a đang không có các trường này): tên hiển
   thị trùng trong chi nhánh 409 NAME_TAKEN (không tự thêm số khi sửa tay), level phải có trong
   staff_levels, serviceIds thay cả tập (id lạ 404, dịch vụ đã ngừng dùng 409 SERVICE_ARCHIVED, dòng cũ
   của dịch vụ đã ngừng dùng giữ nguyên). Khóa dịch vụ trước, tài nguyên sau, cùng thứ tự với #9 của
   Dịch vụ để hai lần lưu chạm cùng dòng xếp hàng, không deadlock. #2 trả serviceIds thật; bỏ TODO ở
   members.service.ts.
5. Dịch vụ: #6 thêm staffCount (BR-95.40) và priceFromVnd (BR-95.28); #8 thêm levelSurcharges, levels,
   staff; #9 nhận levelSurcharges và staffIds (thiếu thì giữ nguyên), kiểm tổng giá, thay phía dịch vụ
   của staff_skills (chỉ nhân viên đang nhận khách). Sửa test cũ của Dịch vụ theo service_prices mới.
6. "Áp dụng khi có lịch hẹn" (BR-95.24, BR-95.29, affectedAppointments, AC-201, AC-211): luôn 0 hoặc
   bỏ trường theo đặc tả, ghi TODO kèm mã quy tắc.
7. Schema Zod strict, mã lỗi mới ở packages/shared.
8. Seed id cố định: kỹ năng của nhân viên Tóc Mây và Lá Sen theo datn-docs/mock/fixtures; phụ thu hai
   biến thể Nhuộm tóc (cấp 2 +50.000 và +70.000, cấp 3 +100.000 và +140.000). Ví dụ Scalar cho #3, #9
   đến #12 của api/staff.md và ca phụ thu, staffIds của api/services.md. Seed chạy lại nhiều lần vẫn ra
   cùng dữ liệu.
9. Test AC-185 đến AC-211, AC-232, AC-233, tên test bắt đầu bằng mã BR. Đồng thời (AC-188, AC-192,
   AC-203) là integration với Testcontainers, không mock DB; AC-208 đến AC-210 là unit. Có ca RLS: id
   cấp, dịch vụ của la-sen trả 404. Test cũ của staff, services, auth vẫn qua.

Xong datn-saas: pnpm lint && pnpm typecheck && pnpm test && pnpm test:integration && pnpm test:e2e
qua (e2e vì #6, #8 đổi hình dạng mà web Dịch vụ đang dùng). Mở PR feat/staff-profiles-api, mục "Tự
quyết", ghi rõ bước 0 trong mô tả, không merge.

datn-docs, nhánh docs/staff-s1b: pnpm sync:openapi với openapi.json mới; link "Tham chiếu" cho #9 đến
#12 ở api/staff.md và các endpoint đổi ở api/services.md; ghi prompt này vào mục "Prompt S1b" của
sessions/plans/staff.md; chỗ code buộc phải khác đặc tả thì sửa đặc tả và ghi lý do trong PR; thêm mục
tiến độ (ghi cả việc sửa CI của S1a). pnpm build, prettier --check, pnpm audit --audit-level=high.
Mở PR, không merge.
Chỗ đặc tả mâu thuẫn hoặc không làm được thì dừng lại hỏi mình.
```

## Prompt S2

```text
Làm trong datn-saas: git checkout main && git pull && git checkout -b feat/staff-web.
datn-docs: git checkout main && git pull && git checkout -b docs/staff-s2.
Trước khi bắt đầu, kiểm CI của main ở cả hai repo đã xanh (sau merge #16 và #35); chưa xanh thì dừng báo.

Đọc: datn-docs/CLAUDE.md, datn-saas/CLAUDE.md, apps/web/AGENTS.md, mục mới nhất của sessions/progress/,
sessions/plans/staff.md (mục S2 là danh sách việc), screens/staff.md (cả file, kể cả bảng "Mock và web",
"Xử lý", "Kiểm trên máy", "Điện thoại"), screens/services.md (phần MH-44, MH-45 mà Nhân sự thêm),
screens/select-workspace.md, features/staff.md (BR-95.x, AC giao diện như AC-193), api/staff.md,
api/services.md (#6, #8, #9), T-21. Bản vẽ: design/screens/{QuanTriNhanVien,MoiNhanVien,NhanLoiMoi,
NhanLoiMoiCoTaiKhoan}.dc.html; MH-48 và bảng bên "Cấp nhân viên" chưa có bản vẽ riêng thì theo mock
datn-docs/app/mock/app/[tenant]/settings/staff/** và app/mock/invite/[token]/*.
Làm theo khuôn đã có: apps/web/src/features/{services,branch-settings,auth,workspace,settings}/*,
app/app/[slug]/settings/**, messages/{vi,en}.json, e2e/{services,services-shots,a11y,support}.ts.
Hàm giá ("Khách thấy", "Giá từ") dùng priceAt, anyonePrice, priceFrom, servicePriceFrom của
@datn/shared, không viết lại ở web.

Việc (chỗ plan và đặc tả khác nhau thì theo đặc tả):
1. MH-47 /app/[slug]/settings/staff: danh sách thành viên với cột "Nhận khách trên lịch", cột cấp (ẩn khi
   một cấp, BR-95.18), bộ lọc Đang làm / Đã gỡ / tìm. Lời mời đang chờ: gửi lại kèm đếm ngược
   Retry-After, thu hồi, mời lại với email điền sẵn. Hộp "Mời nhân viên" (phạm vi, nhận khách, chi nhánh
   có cột lịch; kỹ thuật viên thì "Nhận khách" tick và khóa; quản lý chỉ mời lễ tân và kỹ thuật viên ở
   chi nhánh mình, không có "Tất cả chi nhánh"). Gỡ thành viên. Bảng bên "Cấp nhân viên" (chỉ chủ cơ sở:
   thêm, đổi tên, xóa cấp cuối, hiện lý do khóa theo STAFF_LEVEL_IN_USE, NOT_LAST, PROTECTED, LIMIT).
2. MH-48 /app/[slug]/settings/staff/[id]: vai trò, phạm vi, công tắc nhận khách (kể cả chủ cơ sở; kỹ
   thuật viên khóa), chi nhánh có cột lịch, hai lớp hồ sơ, cấp (ẩn khi một cấp), kỹ năng, gỡ khỏi cơ
   sở. Một thanh lưu gửi #3 một lần. Lỗi dưới ô đúng bảng "Kiểm trên máy". Mã lỗi API theo bảng "Xử
   lý" (NAME_TAKEN về ô tên hiển thị, SERVICE_ARCHIVED, BRANCH_ARCHIVED, MEMBER_DISABLED,
   OWNER_PROTECTED...).
3. MH-05 /invite/[token] (ngoài khung /app, như /login): thẻ lời mời. Email chưa có tài khoản thì điền
   tên và tạo mật khẩu; đã có thì đăng nhập đúng email đó; từ chối. Các trang hết hạn, thu hồi, đã
   nhận, đã từ chối, link lạ.
4. MH-06 /select-workspace: thẻ "Lời mời đang chờ", nhận (#17) và từ chối (#18) tại chỗ; tài khoản chưa
   xác thực email theo đặc tả (EMAIL_NOT_VERIFIED).
5. MH-44: cột "Giá từ" (priceFromVnd) và "Người làm" (staffCount, 0 thì "Chưa có ai"). MH-45: bảng
   "Phụ thu theo cấp" (ẩn khi một cấp) và thẻ "Ai làm được" trong cùng bản nháp và thanh lưu, gửi
   levelSurcharges và staffIds trong #9; "Khách thấy" đổi theo phụ thu; lỗi ở variants.{i}.priceVnd và
   ...levelSurcharges.{k}.surchargeVnd hiện đúng ô.
6. Menu: chủ cơ sở có mục Nhân sự trong Cài đặt; quản lý có mục "Nhân viên" ở nhóm Nhân sự của thanh
   bên; vai trò khác mở thẳng thì trang 403 trong khung; quản lý mở MH-48 thì 403.
7. Mọi chữ ở messages/{vi,en}.json (T-21). Chuyển hai chuỗi tạo sẵn ở features/services/draft.ts
   ('Biến thể mới' và ' (bản sao)') sang messages, truyền vào hàm tạo biến thể và nhân bản; sửa
   draft.test.ts và service-detail.test.tsx theo.
8. Chưa làm: nút "Xem lịch", ảnh tải lên (chỉ chữ cái đầu), nhân viên không đăng nhập, số lịch sắp tới ở
   các cảnh báo (ghi TODO kèm mã quy tắc).
9. Hai chỗ nhỏ từ S1b: apps/api/src/staff/staff-levels.repository.ts: lỗi trùng staff_levels_pkey đổi
   thành throw thay vì trả 'limit', kèm chú thích. Ở datn-docs: dòng service_level_surcharges của erd.md
   bỏ "U (variant_id, level)" trùng với "Khóa chính".
10. Test: unit/component (Testing Library + MSW) cho các màn và hộp. e2e theo danh sách plan S2: mời rồi
    nhận bằng link ở Mailpit với tài khoản mới và tài khoản có sẵn; gửi lại, thu hồi; từ chối; nhận từ
    Chọn cơ sở; thêm cấp rồi đặt phụ thu và thấy "Khách thấy" đổi; bật nhận khách cho chủ cơ sở; đổi vai
    trò; gỡ rồi mời lại; quản lý chỉ mời và chỉ thấy chi nhánh mình, mở hồ sơ bị 403; một cấp thì không
    có ô "Cấp" (AC-193). axe cho các trang, hộp, bảng bên, hai theme. Test e2e tạo dữ liệu riêng hoặc
    chạy trên cơ sở không bị test khác đếm (tránh lặp lỗi "Linh có 3 cơ sở" của S1a).
11. Tự so với bản vẽ: thêm e2e/staff-shots.spec.ts theo khuôn services-shots.spec.ts, chụp 1440 và 390,
    hai theme; mở từng ảnh so với bản vẽ hoặc mock, sửa chỗ lệch; chỗ cố ý khác ghi "Tự quyết". Không
    commit ảnh.

Xong datn-saas: pnpm lint && pnpm typecheck && pnpm test && pnpm test:integration && pnpm test:e2e qua.
Mở PR feat/staff-web, mục "Tự quyết", không merge.

datn-docs, nhánh docs/staff-s2: sửa erd.md (việc 9); ghi prompt này vào mục "Prompt S2" của
sessions/plans/staff.md; chỗ web buộc phải khác đặc tả màn thì sửa đặc tả và ghi lý do trong PR; đổi
trạng thái MH-44, MH-45 nếu đặc tả coi phần Nhân sự là điều kiện; thêm mục tiến độ. pnpm build,
prettier --check, pnpm audit --audit-level=high. Mở PR, không merge.
Chỗ đặc tả mâu thuẫn hoặc không làm được thì dừng lại hỏi mình.
```
