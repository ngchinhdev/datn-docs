# Kế hoạch: cô lập dữ liệu giữa các cơ sở (BT6, E5)

Đặc tả chính thức:

- Hai lớp, bảng toàn cục, quy tắc BR-68.1 đến 68.11, tiêu chí AC-400 đến AC-426, cách đo E5: `content/docs/architecture/tenant-isolation.md`
- Quyết định: T-07 (`decisions/t07-row-level-security.md`), T-16, T-23
- Bảng, khóa ngoại kèm `tenant_id`: `content/docs/architecture/erd.md`; quy ước route: `content/docs/api/index.md` mục "Quyền theo cơ sở và vai trò"
- Cách viết test, lưu kết quả thực nghiệm: `content/docs/architecture/testing.md`; BT6, E5: `content/docs/overview/scope.md`

Kế hoạch này chỉ chia việc. Trang nào ở trên nói khác kế hoạch thì làm theo trang đó, và báo lại.

## Chia bước

Bước đã xong ghi "(xong)" ở cột Bước.

| Bước | Repo, nhánh | Nội dung | AC |
| ---- | ----------- | -------- | -- |
| C0 (xong) | `datn-docs`, `docs/tenant-isolation-c0` | Đặc tả: trang cô lập dữ liệu, BR-68, kế hoạch này | |
| C1 (xong) | `datn-saas`, `test/tenant-isolation-db`; `datn-docs`, `docs/tenant-isolation-c1` | Dữ liệu mẫu hai cơ sở phủ mọi bảng; kiểm catalog và role; kiểm lớp DB riêng | AC-400 đến AC-411 |
| C2 (xong) | `datn-saas`, `test/tenant-isolation-api`; `datn-docs`, `docs/tenant-isolation-c2` | Bộ ca cô lập sinh từ `openapi.json`, danh sách miễn trừ, API nội bộ | AC-412 đến AC-418 |
| C3 (xong) | `datn-saas`, `test/tenant-isolation-site`; `datn-docs`, `docs/tenant-isolation-c3` | Phía khách, chế độ gỡ điều kiện `tenant_id`, script E5 ở `experiments/e5/` | AC-419 đến AC-426 |

Các bước nối tiếp: mỗi bước tách từ `main` sau khi bước trước đã merge. Các bước chỉ thêm test và script; code chạy thật không có cờ hay đường tắt nào cho test.

## Lỗ hổng tìm thấy khi test

Rà hiện trạng ở C0 đọc migration và code, chưa chạy test nào, và chưa thấy chỗ nào lộ dữ liệu giữa các cơ sở. Test đỏ vì một lỗi thật thì thêm bước sửa ngay trước bước đang làm (tên `C1.5`, `C2.5`), nhánh `fix/tenant-isolation-<chỗ>`, mỗi lỗi ghi một mức:

| Mức | Nghĩa |
|---|---|
| Cao | Một request thường đọc hoặc ghi được dữ liệu của cơ sở khác |
| Trung bình | Chỉ lộ việc một id có tồn tại ở cơ sở khác, hoặc chỉ qua đường cần quyền cao |
| Thấp | Chỉ một lớp còn giữ, lớp kia thiếu (ví dụ truy vấn không có `tenant_id`, RLS vẫn chặn) |

## C1. Dữ liệu mẫu, catalog, lớp DB

- `test/support/isolation-world.ts`: dựng cơ sở A và B bằng các world có sẵn (`service-world`, `staff-world`, `shifts-world`, `hold-world`, `booking-world`...); hàm `uncoveredTables(admin, tenantId, tables)` trả bảng tenant thiếu dòng của A hoặc của B. Bảng thiếu dòng thì thêm vào world, không bỏ qua.
- `GLOBAL_TABLES` ở một file, mỗi bảng có lý do; AC-402 so với catalog.
- `test/integration/tenant-isolation-catalog.int-spec.ts` (AC-400 đến AC-405): đọc `pg_class`, `pg_policy`, `pg_constraint`, `pg_roles`; AC-405 quét `apps/api/src` tìm `database.db`.
- `test/integration/tenant-isolation-db.int-spec.ts` (AC-406 đến AC-411): câu lệnh sinh từ catalog cho từng bảng; dữ liệu của B đọc bằng superuser của container test (`datn_owner` cũng chịu `FORCE`) trước và sau. Kiểm trước hết rằng RLS `WITH CHECK` báo `42501` trước các ràng buộc; nếu một ràng buộc báo lỗi trước thì ghi lại và đổi cách sinh dòng nhân bản.
- Tên test bắt đầu bằng mã BR (`it('BR-68.6: ...')`).

### Xong khi

- [x] `pnpm lint && pnpm format:check && pnpm typecheck && pnpm test`, `pnpm test:integration` xanh.
- [x] AC-400 đến AC-411 có test; AC-401 chứng minh test đỏ được; AC-409 chứng minh mọi bảng có dữ liệu của B.
- [x] Không mock database.
- [x] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn, và mọi lỗ hổng tìm thấy kèm mức.

## C2. API nội bộ

- Bộ ca sinh từ `openapi.json`: mỗi `METHOD path` có ca hoặc nằm trong danh sách miễn trừ kèm lý do (AC-417). Id của B suy từ tên tham số đường dẫn; id ở thân và query khai ở dòng của route trong `test/support/isolation-routes.ts`.
- Chuỗi đánh dấu riêng của B (`MARK_B`) nằm ở cuối mọi tên và ghi chú của B trong `isolation-world.ts`; một test đọc catalog để cột chữ mới của bảng tenant phải được đánh dấu hoặc ghi lý do không đánh dấu.
- Hàm `sameAnswer(a, b)` so trạng thái, `code`, thân (bỏ `requestId`) với câu trả lời của UUID không tồn tại; ảnh chụp dữ liệu của B (số dòng và băm theo bảng) lấy bằng superuser của container test trước và sau mỗi ca (`datn_owner` cũng chịu `FORCE`).
- Phủ slug của B (AC-412), id ở đường dẫn (AC-413), id ở thân (AC-414: `PUT .../order`, `branchId`, `groupId`, `serviceIds`, `staffIds`, `resourceId` của ca), chuỗi đánh dấu trong danh sách (AC-415), lời mời của cơ sở khác (AC-416), schema không có `tenantId` (AC-418).
- Nhân viên của A là chủ cơ sở: cô lập không phụ thuộc vai trò, và vai trò đã có ma trận quyền ở API e2e.
- Giới hạn tốc độ: gọi `resetRateLimits()` giữa các nhóm route.

### Xong khi

- [x] Như C1.
- [x] AC-412 đến AC-418 có test; thêm một route vào `openapi.json` mà không thêm ca hay miễn trừ thì AC-417 đỏ.
- [x] Danh sách miễn trừ liệt kê đủ route không có cơ sở (`auth`, `signup`, `platform`, `health`) kèm lý do.

## C3. Phía khách, chế độ gỡ điều kiện, E5

- AC-419 đến AC-422: hai khách, một giữ chỗ và một phiên ở B, gọi `/v1/sites/{A}/...`; kiểm không có email gửi đi (hàng đợi mail ghi lại) và không có dòng `otp_requests` mới.
- Mười route `/v1/sites/{slug}/...` đang nằm ở `EXEMPT` của `isolation-routes.ts` với lý do "ca của C3"; chuyển sang bảng `ROUTES` cùng ca của chúng (AC-417 đỏ nếu route ở cả hai nơi).
- Chế độ gỡ điều kiện: `startTestApp` nhận một hàm bọc `pg.Pool`; hàm viết lại `"tenant_id" = $n` thành `("tenant_id" = $n or true)` và đếm câu đã viết lại. Role `BYPASSRLS` cho ca đối chứng (AC-424) tạo bằng người dùng `postgres` của container test, không có trong `docker/postgres/init.sql`.
- `experiments/e5/run.ts`, `README.md`, `result.json`: chạy ba chế độ, in bảng (chế độ × nhóm: số ca, bị chặn, tỉ lệ), thoát mã 1 khi dưới 100%; lệnh `pnpm --filter @datn/api e5`. Kết quả có ngày và mã commit.
- AC-426: cả A và B có giữ chỗ hết hạn và sự kiện outbox chưa gửi; một vòng `HoldSweepService` và `OutboxRelay` chỉ cho A, ở chế độ thường và ở chế độ 3.
- Ca mà việc viết lại không bắt được câu SQL chuyển sang gọi repository với id của B trong `withTenant(A)`, ghi ở `result.json` kèm lý do.

### Xong khi

- [x] Như C1.
- [x] AC-419 đến AC-426 có test; AC-423 in số câu SQL bị gỡ điều kiện lớn hơn 0; AC-424 lộ dữ liệu ở ít nhất một ca.
- [x] `pnpm --filter @datn/api e5` ghi `result.json` với tỉ lệ 100% ở cả ba chế độ.
- [x] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

## Việc ngoài kế hoạch, chờ quyết định

- `app_user` có `SELECT`, `INSERT`, `UPDATE`, `DELETE` trên `users`, `sessions` và các bảng toàn cục khác. Thu hẹp bằng quyền theo cột hoặc theo bảng là đổi quyết định T-07, nên chỉ làm khi người dùng đồng ý.
- Truy vấn theo `hold_token_hash` ở `holds.repository.ts` không có điều kiện `tenant_id`; chỉ RLS chặn. E5 chế độ 3 đo chỗ này: bị chặn hết.
- Điều kiện `tenant_id` trong truy vấn của ứng dụng chỉ có ở `booking_policies`, `customer_sessions`, `customers`, `otp_requests` và `subscriptions`; truy vấn của các bảng còn lại chỉ có `withTenant()` và RLS (mức Thấp: một lớp còn giữ). Với role `BYPASSRLS` và điều kiện giữ nguyên, 28 trong 90 ca của chế độ 3 lộ hoặc đổi dữ liệu của B. Thêm điều kiện vào các truy vấn là đổi code chạy thật, nên chỉ làm khi người dùng đồng ý.
- `subscriptions`, `tenant_slug_history` và `trial_claims` không có RLS, nên điều kiện `tenant_id` là lớp duy nhất giữ chúng. Ở chế độ 3, 228 câu đọc `subscriptions` mất điều kiện và không ca nào của bộ ca nhìn ra, vì hai cơ sở cùng một gói. Chưa có ca cho chỗ này: A hết hạn, B còn hạn, gọi một route của A ở chế độ 3.
