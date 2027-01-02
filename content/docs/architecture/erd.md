---
title: Mô hình dữ liệu (ERD)
description: Các bảng của Sapio theo phân hệ, khóa, ràng buộc, RLS, vòng đời trạng thái và chỗ đứng của từng quy tắc nghiệp vụ.
---

> **Bản 1, 08/11/2026.** Viết theo các quy tắc đã chốt tới BR-88 và các màn đã vẽ. Điểm còn mở ở [mục 13](#13-câu-hỏi-còn-mở). Tên bảng, cột theo [Thuật ngữ](../overview/glossary.md), viết `snake_case` trong DB.

## 1. Quy ước chung

- **Khóa chính:** `id uuid default uuidv7()` (PostgreSQL 18).
- **Đa khách thuê:** mọi bảng nghiệp vụ có `tenant_id uuid not null`, kể cả bảng con (đoạn của dịch vụ, dòng hóa đơn), để RLS chặn ở từng bảng (quy tắc 4, T-07).
- **Khóa ngoại kèm tenant:** mỗi bảng nghiệp vụ có `unique (tenant_id, id)`. Khóa ngoại tham chiếu cặp `(tenant_id, x_id)` chứ không chỉ `x_id`. Vì vậy một dòng của Tóc Mây không thể trỏ sang dịch vụ của Spa Lá Sen, kể cả khi code có lỗi.
- **Thời điểm:** `timestamptz`. Ngày địa phương (`date`) và giờ địa phương (`time`) chỉ dùng cho thứ gắn với lịch của chi nhánh: giờ mở cửa, ngày đặc biệt.
- **Tiền:** `bigint`, đơn vị đồng (quy tắc 1). Cột tiền tên kết thúc bằng `_vnd`.
- **Trạng thái:** `text` kèm `check (status in (...))`, dễ thêm giá trị hơn kiểu `enum` của Postgres. Dữ liệu trạng thái mô tả ở [mục 11](#11-vòng-đời-trạng-thái).
- **Xóa:** cấu hình (dịch vụ, tài nguyên, nhân viên) không xóa cứng khi đã có lịch tham chiếu, mà đặt `archived_at`. Lịch hẹn, tiền, sổ cái không bao giờ xóa. Nhật ký thao tác chỉ bị script dọn xóa, sau 12 tháng (BR-63.10).
- **Cột chung:** `created_at timestamptz not null default now()`. Bảng sửa được có thêm `updated_at`. Không liệt kê lại hai cột này trong các bảng dưới đây.
- **JSONB** chỉ dùng cho cấu hình có hình dạng thay đổi theo cơ sở: quy tắc hoàn cọc. Hình dạng được kiểm bằng schema Zod trong `packages/shared` (quy tắc 8).
- **Tên:** bảng và cột viết `snake_case` (`password_resets.expires_at`); code TypeScript dùng camelCase, Drizzle đổi qua lại bằng `casing: 'snake_case'`.
- **Email và slug** lưu kiểu `text`, đã chuẩn hóa ở tầng ứng dụng (email: bỏ khoảng trắng hai đầu, chữ thường; slug theo BR-72). DB so khớp nguyên văn.

Ký hiệu trong bảng: **PK** khóa chính, **FK** khóa ngoại, **U** duy nhất, **?** cho phép rỗng.

## 2. Nền tảng: tài khoản, khách thuê

Các bảng này **không có RLS theo tenant**: chúng là dữ liệu của nền tảng hoặc phải đọc được trước khi biết tenant (đăng nhập, chọn cơ sở).

| Bảng | Cột chính | Ràng buộc, ghi chú |
|---|---|---|
| `users` | `email text`, `password_hash`, `name`, `email_verified_at?`, `is_platform_admin bool`, `last_tenant_id?` FK `tenants` | U `email`. Tài khoản nhân sự, dùng chung cho mọi cơ sở (một người làm ở hai cơ sở có một tài khoản). `last_tenant_id` là cơ sở dùng gần nhất (BR-79). `email_verified_at` rỗng là tài khoản chưa xác thực: dòng vẫn nằm ở bảng này, đăng ký lại được (BR-74.11) và chỉ dùng được bước xác thực (BR-74.13) |
| `sessions` | `user_id` FK, `door` (`staff`, `platform`), `token_hash`, `remember bool`, `created_at`, `last_used_at`, `expires_at`, `revoked_at?`, `ip`, `user_agent` | U `token_hash` (SHA-256 của token). Phiên nhân sự và quản trị nền tảng (T-08, BR-76.9 đến 76.12) |
| `login_throttles` | `email text` PK, `failed_count int`, `locked_until?`, `updated_at` | Bộ đếm sai theo email, có cả email không có tài khoản (BR-76.2 đến 76.8). Tăng bằng một câu `INSERT ... ON CONFLICT DO UPDATE` để hai request cùng lúc không đếm thiếu |
| `password_resets` | `user_id` FK, `token_hash`, `created_at`, `expires_at`, `used_at?`, `replaced_at?` | U `token_hash`. Link đặt lại mật khẩu (BR-77) |
| `email_verifications` | `user_id` FK, `email`, `code_hash`, `purpose` (`signup`), `expires_at`, `attempts`, `consumed_at?`, `revoked_at?` | Mã 6 số khi đăng ký (BR-74.1 đến 74.8). `user_id` gắn mã với tài khoản chưa xác thực, nên đổi email (BR-74.12) không làm mất liên kết. `code_hash` là HMAC-SHA-256. `revoked_at` đặt khi mã bị thay bằng mã mới hoặc sai 3 lần; `consumed_at` chỉ đặt khi nhập đúng. Mã còn hiệu lực: cả hai cột rỗng, chưa quá `expires_at`. `created_at` là lúc gửi: dùng cho hạn 60 giây và đếm 5 mã mỗi giờ theo `email` (BR-74.5, BR-74.6), nên có chỉ mục `(email, created_at)` |
| `tenants` | `slug text`, `name`, `monogram`, `locked_at?`, `lock_reason?`, `created_by?` FK `users` | U `slug` (BR-72). Khóa vi phạm là `locked_at` (BR-75). `created_by` là tài khoản đã tạo cơ sở; rỗng với cơ sở có từ trước khi có đăng ký |
| `tenant_slug_history` | `tenant_id`, `slug`, `changed_at` | U `slug`. Link cũ tự chuyển sang slug mới (BR-72) trong 90 ngày kể từ `changed_at` (BR-65, BR-98.9); slug cũ vẫn bị giữ chỗ sau đó |
| `trial_claims` | `email text` PK, `user_id` FK, `tenant_id` FK, `claimed_at` | Một dòng cho mỗi email đã xác thực đã tạo cơ sở dùng thử, ghi trong transaction tạo cơ sở (BR-74.19, BR-74.20). Vi phạm PK trả `TRIAL_USED` |
| `plans` | `code`, `name`, `monthly_price_vnd`, `features text[]`, `limits jsonb` | Như [T-17](../decisions/t17-plan-entitlements.md) |
| `subscriptions` | `tenant_id` U, `plan_code`, `status`, `trial_ends_at?`, `current_period_end?`, `pending_plan_code?` | Như T-17 |
| `platform_payments` | `tenant_id`, `provider_ref` U, `kind` (`buy`, `renew`, `upgrade`), `plan_code`, `months`, `amount_vnd`, `paid_at` | Chỉ thêm (BR-88) |
| `platform_audit_logs` | `at timestamptz`, `actor_user_id` FK `users`, `actor_name`, `action` (`tenant.locked`, `tenant.unlocked`, `subscription.extended`...), `tenant_id?`, `target_label`, `reason?`, `data jsonb`, `request_id?` | Nhật ký của quản trị nền tảng: khóa, mở khóa, gia hạn thủ công, đổi gói (BR-75, BR-90, BR-91). Bảng toàn cục, làm cùng quản trị nền tảng. Không phải nhật ký của cơ sở: chủ cơ sở không đọc được và [Nhật ký thao tác](../features/audit-log.md) không có dòng của bảng này. `tenant_id` là cơ sở bị tác động, không có RLS, nên khi tạo bảng phải vào danh sách bảng toàn cục kèm lý do ([Cô lập dữ liệu](./tenant-isolation.md#bảng-toàn-cục)). Chỉ thêm: trigger chặn `UPDATE`, `DELETE`; không có script dọn |

**Thành viên** cần cả hai phía: biết tenant để RLS chặn, và liệt kê được mọi cơ sở của một tài khoản lúc đăng nhập.

| Bảng | Cột chính | Ràng buộc, ghi chú |
|---|---|---|
| `memberships` | `tenant_id`, `user_id` FK, `role` (`owner`, `manager`, `receptionist`, `technician`), `branch_id?`, `staff_resource_id?`, `disabled_at?` | U `(tenant_id, user_id)`. Có RLS theo `app.tenant_id`, thêm policy `SELECT` cho dòng có `user_id = app.user_id`: màn "Chọn cơ sở" (MH-06) đọc trong `withUser(userId, ...)` (T-07). `tenants` là bảng nền tảng, không có RLS. `branch_id` là phạm vi vào (rỗng là mọi chi nhánh, BR-95.5); FK `(tenant_id, branch_id)`. `staff_resource_id` là cột lịch (BR-95.10): U, FK `(tenant_id, staff_resource_id)` sang `resources`; `check (role <> 'technician' or staff_resource_id is not null)`; `check (role <> 'owner' or branch_id is null)`. `disabled_at` có giá trị là đã gỡ: dòng giữ nguyên, bước 3 của guard bỏ qua dòng này (BR-95.7). Một cơ sở một dòng `owner` (chỉ mục duy nhất một phần `(tenant_id) where role = 'owner'`) |
| `invitations` | `tenant_id`, `email`, `role`, `branch_id?`, `takes_bookings bool`, `staff_branch_id?`, `invited_by` FK `users`, `token_hash`, `sent_at`, `expires_at`, `status` (`pending`, `accepted`, `declined`, `revoked`, `expired`), `decided_at?` | MH-05, BR-78, BR-95.30 đến 95.38. U `token_hash`. Chỉ mục duy nhất một phần `(tenant_id, email) where status = 'pending'` (BR-95.31). `check (role <> 'technician' or (takes_bookings and branch_id is not null))`; `staff_branch_id` có giá trị khi `takes_bookings` và `branch_id` rỗng. `created_at` là lúc gửi lần đầu, `sent_at` là lần gửi gần nhất. Gửi lại đổi `token_hash`, `sent_at`, `expires_at`. Hết hạn không có job: `status = 'pending'` mà `expires_at` đã qua là hết hạn; một lời mời mới của cùng email đặt `expired` cho dòng đó trước khi chèn. RLS theo `app.tenant_id`; thêm hai policy `SELECT` để đọc trước khi biết cơ sở: theo `token_hash = app.invitation_token_hash` (đọc bằng `withInvitation(tokenHash, ...)`, MH-05) và theo email của `app.user_id` (đọc bằng `withUser`, MH-06), cùng kiểu với `memberships_user_read` (T-07) |

```mermaid
erDiagram
  users ||--o{ memberships : "làm ở"
  tenants ||--o{ memberships : "có"
  tenants ||--|| subscriptions : "gói Sapio"
  plans ||--o{ subscriptions : ""
  tenants ||--o{ platform_payments : ""
```

## 3. Cấu hình cơ sở: chi nhánh, giờ mở cửa, chính sách

| Bảng | Cột chính | Ràng buộc, ghi chú |
|---|---|---|
| `tenant_profiles` | `tenant_id` PK, `brand_color`, `logo_url?` | Thương hiệu của cơ sở. Bảng do tính năng dùng nó thêm vào, kèm migration điền dòng mặc định cho cơ sở có sẵn; từ migration đó, bước tạo cơ sở ở đăng ký tạo luôn dòng này |
| `booking_policies` | `tenant_id` PK, `min_lead_minutes` (120), `max_days_ahead` (30), `change_cutoff_minutes`, `max_reschedules`, `no_show_after_minutes`, `deposit_after_no_shows`, `forced_deposit_vnd`, `hold_minutes` (10), `otp_ttl_minutes`, `otp_max_attempts`, `refund_rules jsonb` | Các tham số X, Y, N, M, K của BR-06 đến BR-10, BR-16, BR-23. Bảng do tính năng dùng nó thêm vào, kèm migration điền dòng mặc định cho cơ sở có sẵn; từ migration đó, bước tạo cơ sở ở đăng ký tạo luôn dòng này. Cột cũng thêm theo tính năng: [Tìm giờ và giữ chỗ](../features/booking.md) tạo bảng với `min_lead_minutes`, `max_days_ahead`, `hold_minutes`. `check` ba cột đó lớn hơn 0 (`booking_policies_min_lead_check`, `_max_days_ahead_check`, `_hold_minutes_check`). [Xác nhận lịch](../features/booking-confirm.md) thêm `otp_ttl_minutes` (10) và `otp_max_attempts` (5), cùng `check` lớn hơn 0 (`_otp_ttl_check`, `_otp_max_attempts_check`). [Khách tự đổi, hủy và không đến](../features/customer-changes.md) thêm `change_cutoff_minutes` (1.440, hạn X của BR-08), `max_reschedules` (2, N) và `no_show_after_minutes` (15, M của BR-09), cùng `check` `change_cutoff_minutes` từ 0 đến 10.080 (`_change_cutoff_check`), `max_reschedules` từ 0 đến 10 (`_max_reschedules_check`), `no_show_after_minutes` từ 5 đến 240 (`_no_show_after_check`); cơ sở có sẵn nhận giá trị mặc định lúc migration. Bội của 60 của `min_lead_minutes` và `change_cutoff_minutes` kiểm ở API, không ở DB (BR-101.44). X và N chốt lên từng lịch ở `appointments`; M đọc lúc job chạy (BR-101.15, BR-101.50). [Đặt cọc và hoàn cọc](../features/deposit.md) thêm `deposit_after_no_shows` (2, K của BR-10; 0 là tắt) kèm `check` từ 0 đến 10 (`_deposit_after_no_shows_check`), `forced_deposit_vnd` (100.000, cọc bắt buộc của BR-102.9) kèm `check (forced_deposit_vnd between 1000 and 100000000 and forced_deposit_vnd % 1000 = 0)` (`_forced_deposit_check`) và `refund_rules` (jsonb, mặc định ba bậc `[{"hoursBefore":24,"percent":100},{"hoursBefore":4,"percent":50},{"hoursBefore":0,"percent":0}]`, BR-23) kèm `check (jsonb_typeof(refund_rules) = 'array' and jsonb_array_length(refund_rules) = 3)` (`_refund_rules_check`); hình dạng từng bậc kiểm bằng Zod (BR-102.31). Cơ sở có sẵn nhận giá trị mặc định lúc migration. K đọc lúc xác nhận lịch (BR-102.7); `refund_rules` chốt lên từng lịch (BR-102.32) |
| `branches` | `tenant_id`, `name`, `address`, `phone` (E.164), `timezone` (`Asia/Ho_Chi_Minh`), `slot_step_minutes` (15), `archived_at?`, `updated_at` | BR-58; `check (slot_step_minutes in (15, 30, 60))` (BR-97.19). U `(tenant_id, lower(name))` trên các dòng `archived_at is null` (BR-93.4). Gói Cơ bản chỉ 1 chi nhánh đang dùng (BR-83, BR-93.2). `archived_at` có giá trị là ngừng dùng: không xóa, không dùng lại (BR-93.9) |
| `opening_hours` | `tenant_id`, `branch_id` FK, `weekday smallint`, `opens time`, `closes time` | Nhiều dòng mỗi ngày là nhiều khung (sáng, chiều). `check (opens < closes)`; exclusion constraint chống chồng khung ở [mục 10](#10-ràng-buộc-quan-trọng) (BR-93.12) |
| `special_days` | `tenant_id`, `branch_id` FK, `date`, `note` | U `(branch_id, date)`. Ngày đặc biệt thay giờ thường lệ (BR-02, BR-93.13) |
| `special_day_hours` | `tenant_id`, `special_day_id` FK, `opens`, `closes` | Không có dòng nào là đóng cả ngày. `check (opens < closes)` và exclusion constraint như `opening_hours` |

Khung giờ trong cùng một ngày không được chồng nhau; khung nối liền thì hợp lệ. Cơ sở dữ liệu giữ ràng buộc này bằng exclusion constraint trên khoảng `tsrange` dựng từ hai cột `time` ([mục 10](#10-ràng-buộc-quan-trọng)), ngoài kiểm ở ứng dụng.

## 4. Tài nguyên và nhân sự

Nhân viên là một **tài nguyên** có loại `is_staff` (thuật ngữ). Mọi thứ chiếm giờ, kể cả người, nằm chung bảng `resources`, để thuật toán giờ trống và exclusion constraint chỉ cần một bảng.

| Bảng | Cột chính | Ràng buộc, ghi chú |
|---|---|---|
| `resource_types` | `tenant_id`, `name`, `is_staff bool`, `sort` | Cơ sở mới có sẵn: Nhân viên, Ghế, Giường, Phòng. Loại `is_staff` không sửa, không xóa; loại khác thêm, đổi tên, xóa khi không còn tài nguyên và không đoạn hay dọn dẹp nào của dịch vụ chiếm (BR-93.16 đến 93.19, BR-94.32). U `(tenant_id, lower(name))`. Ví dụ Tóc Mây: Thợ, Ghế cắt, Giường gội; Lá Sen: Kỹ thuật viên, Giường, Bồn ngâm, Phòng xông |
| `resources` | `tenant_id`, `branch_id` FK, `resource_type_id` FK, `name`, `sort`, `archived_at?` | Ghế 1, Phòng xông 2, Mai. U `(tenant_id, branch_id, lower(name))` trên các dòng `archived_at is null` (BR-93.21). `sort` là thứ tự trong nhóm (chi nhánh, loại) (BR-93.23). `archived_at` có giá trị là ngừng dùng; tài nguyên không phải nhân viên không dùng lại (BR-93.27), tài nguyên nhân viên nhận khách lại được (BR-95.14). Tài nguyên nhân viên đổi `branch_id` được (BR-95.13) và thuộc đúng một `memberships` qua `staff_resource_id` |
| `resource_pauses` | `tenant_id`, `resource_id` FK, `starts_at`, `ends_at`, `reason`, `created_at` | Tạm ngưng bảo trì (MH-46, BR-93.24). `check (starts_at < ends_at)`; exclusion constraint chống hai khoảng của một tài nguyên chồng nhau ([mục 10](#10-ràng-buộc-quan-trọng)). Mở lại đặt `ends_at` là lúc bấm hoặc xóa dòng chưa bắt đầu (BR-93.25). Trừ khỏi thời gian khả dụng |
| `staff_levels` | `tenant_id`, `level smallint`, `name` | U `(tenant_id, level)`, U `(tenant_id, lower(name))`, `check (level between 1 and 5)`, `check (char_length(name) between 1 and 40)`. Cơ sở mới có một dòng "Cấp 1"; Tóc Mây mẫu có Thợ, Thợ chính, Thợ cả (BR-95.15 đến 95.17). Số cấp là thứ tự; không đổi thứ tự. Xóa chỉ cấp cuối, do ứng dụng kiểm: chặn khi còn hồ sơ của thành viên đang làm hoặc phụ thu của biến thể đang dùng ở cấp đó; không thì cùng transaction đưa hồ sơ của thành viên đã gỡ về cấp 1 và xóa phụ thu của biến thể đã xóa ở cấp đó. Khóa ngoại từ `staff_profiles` và `service_level_surcharges` giữ cho không dòng nào trỏ tới cấp đã xóa |
| `staff_profiles` | `tenant_id`, `resource_id` PK FK, `display_name`, `title`, `specialty`, `bookable_online bool`, `full_name`, `employee_code`, `phone?`, `level smallint` | Hai lớp công khai, nội bộ (BR-15, BR-95.20). `title`, `specialty`, `employee_code` là chuỗi, rỗng khi không có; `check` độ dài 40, 40, 20, `display_name` 1 đến 40, `full_name` 1 đến 80. `phone` E.164, rỗng khi không có. FK `(tenant_id, level)` sang `staff_levels`. Tài nguyên phải có loại `is_staff` (trigger kiểm). Không có cột ảnh: ảnh đại diện để sau |
| `staff_skills` | `tenant_id`, `staff_resource_id` FK, `service_id` FK | PK `(staff_resource_id, service_id)` (BR-03, BR-95.23). Ghi từ hai phía: hồ sơ thay các dòng của một nhân viên, dịch vụ thay các dòng của một dịch vụ (BR-95.25). Khóa dòng dịch vụ trước, dòng tài nguyên sau. Dòng của dịch vụ đã ngừng dùng và của nhân viên đã ngừng nhận khách giữ nguyên |
| `shifts` | `tenant_id`, `resource_id` FK, `starts_at`, `ends_at` | Mỗi khung ca một dòng (BR-96.5). `check (starts_at < ends_at and ends_at - starts_at <= interval '24 hours')` và hai thời điểm tròn 5 phút (`extract(epoch from ...)::bigint % 300 = 0`). Exclusion constraint `shifts_no_overlap` ở [mục 10](#10-ràng-buộc-quan-trọng): một người không có hai khung chồng nhau. Khung nằm trong một ngày địa phương, tối đa 3 khung mỗi người mỗi ngày và hai khung không dính liền do ứng dụng giữ (BR-96.6). Chỉ mục `(tenant_id, resource_id, starts_at)`. Tài nguyên phải thuộc loại `is_staff` (trigger). `timestamptz` để đổi thẳng sang phút từ mốc Unix cho thuật toán (T-05). Không có `updated_at`: sửa một ô là xóa các dòng của ô rồi thêm dòng mới. Ngày chưa xếp ca và đã xếp ca nằm ở `rota_days` (BR-96.8) |
| `rota_days` | `tenant_id`, `branch_id` FK, `date` | Ngày đã xếp ca của một chi nhánh (BR-96.8). PK `(branch_id, date)`; FK `(tenant_id, branch_id)` sang `branches`; `created_at`. Không có dòng là ngày chưa xếp ca: mọi nhân viên nhận khách của chi nhánh làm theo giờ mở cửa. Dòng thêm cùng transaction với việc lưu một ô ca, một lần cho mỗi ngày; không có dòng nào bị xóa hay sửa. RLS theo `app.tenant_id` (ENABLE và FORCE) |
| `leave_requests` | `tenant_id`, `resource_id` FK, `user_id` FK `users`, `starts_at`, `ends_at`, `all_day bool`, `reason`, `status`, `affected_count?`, `decided_by?` FK `users`, `decided_at?`, `reject_reason?`, `updated_at` | Đơn nghỉ của một nhân viên (BR-11, [Nghỉ phép](../features/leave.md)). `created_at` là lúc gửi. `resource_id` là cột lịch của người gửi, FK `(tenant_id, resource_id)` sang `resources` (trigger: loại nhân viên); `user_id` là tài khoản của người gửi (nhận thư, quyền rút đơn). `check (starts_at < ends_at and ends_at - starts_at <= interval '15 days')`, `check (char_length(reason) between 1 and 200)`, `check (status in ('pending', 'approved', 'rejected', 'withdrawn'))`, `check (all_day or (extract(epoch from starts_at)::bigint % 900 = 0 and extract(epoch from ends_at)::bigint % 900 = 0))` (vài giờ theo bước 15 phút), `check (reject_reason is null or (status = 'rejected' and char_length(reject_reason) between 1 and 200))`, `check (status <> 'rejected' or reject_reason is not null)`, `check (status in ('pending', 'withdrawn') or (decided_by is not null and decided_at is not null))`. Exclusion constraint `leave_requests_no_overlap` ở [mục 10](#10-ràng-buộc-quan-trọng): một người không có hai đơn `pending` hoặc `approved` chồng nhau (BR-99.9). Chỉ mục `(tenant_id, status, starts_at)` cho danh sách và số đơn chờ, `(tenant_id, user_id, created_at desc)` cho "đơn của tôi". `status = 'expired'` không lưu: tính lúc đọc từ `ends_at` (BR-99.12). `affected_count` ghi lúc duyệt hoặc từ chối (BR-99.18). Đơn `pending` và `approved` đều trừ khỏi giờ trống; chỉ `approved` trừ khỏi giờ của nhân viên ở Xếp ca và mẫu số lấp đầy (BR-99.13, BR-99.14). RLS theo `app.tenant_id` (ENABLE và FORCE) |
| `leave_handlings` | `id`, `tenant_id`, `request_id` FK, `appointment_id` FK, `kind`, `staff_resource_id?` FK, `starts_at?`, `consent`, `asked_at?`, `answer_by?`, `answered_at?`, `answered_via?`, `note?`, `consent_by?` FK `users`, `updated_at` | Cách xử lý từng lịch bị ảnh hưởng (BR-99.20): kế hoạch của một đơn, lịch thật chưa đổi cho tới lúc duyệt. PK `(request_id, appointment_id)`; `id` (UUIDv7) là thứ link trả lời gọi tên, duy nhất cùng `tenant_id`; FK `(tenant_id, request_id)` sang `leave_requests` (khóa duy nhất `(tenant_id, id)` của bảng đó), `(tenant_id, appointment_id)` sang `appointments`, `(tenant_id, staff_resource_id)` sang `resources`. `kind` thuộc `swap`, `move`, `cancel`; `consent` thuộc `not_needed`, `asked`, `agreed`, `declined`; `answered_via` thuộc `email`, `phone`. `check`: `swap` có `staff_resource_id` và không có `starts_at`; `move` có cả hai; `cancel` không có cả hai; `consent = 'not_needed'` thì các cột hỏi ý rỗng; `consent <> 'not_needed'` thì `kind <> 'cancel'`; `asked` có `asked_at` và `answer_by` (sau `asked_at`); `agreed` và `declined` có `answered_at` và `answered_via`; trả lời qua `email` thì đã có `asked_at` và `answer_by`; `agreed` qua `phone` có `note` 1 đến 200 ký tự và `consent_by`; `declined` chỉ qua `email`. Không có cột token: link trả lời là HMAC của `id` và `asked_at` (BR-99.27). Thay cách xử lý là xóa dòng cũ rồi thêm dòng mới; dòng của đơn từ chối hay rút bị xóa, của đơn đã duyệt giữ lại (BR-99.31, BR-99.34). Chỉ mục `(tenant_id, appointment_id)`. RLS theo `app.tenant_id` (ENABLE và FORCE) |

## 5. Dịch vụ

Đây là phần MH-45 và [thuật toán giờ trống](./availability-algorithm.md) đọc.

| Bảng | Cột chính | Ràng buộc, ghi chú |
|---|---|---|
| `service_groups` | `tenant_id`, `name`, `sort` | Cắt, Nhuộm và uốn. U `(tenant_id, lower(name))` (BR-94.3); `check (char_length(name) between 1 and 60)`; tên "Khác" giữ chỗ ở ứng dụng (BR-94.7). `sort` là thứ tự nhóm (BR-94.5) |
| `services` | `tenant_id`, `group_id?` FK, `name`, `description`, `deposit_vnd?`, `bookable_online bool`, `sort`, `archived_at?` | BR-55, BR-94.8. `description` là chuỗi, rỗng khi không có. `check` độ dài tên 1 đến 80, mô tả tối đa 500, `deposit_vnd` không âm. U `(tenant_id, lower(name))` trên các dòng `archived_at is null`. `sort` là thứ tự trong nhóm `group_id`, rỗng là nhóm "Khác" (BR-94.11); chỉ mục `(tenant_id, group_id, sort)`. FK `(tenant_id, group_id)` không `on delete`: xóa nhóm thì ứng dụng đặt `group_id` rỗng cho dịch vụ đã ngừng dùng trước, dịch vụ đang dùng còn thì khóa ngoại chặn (BR-94.6). `archived_at` có giá trị là ngừng dùng, dùng lại được (BR-94.12, BR-94.13). `deposit_vnd` rỗng là không cần cọc; có giá trị thì `check (deposit_vnd between 1000 and 100000000 and deposit_vnd % 1000 = 0)` (`services_deposit_check`, thay `check` không âm), một số cho cả dịch vụ, chốt lên lịch lúc giữ chỗ (BR-102.1 đến BR-102.3) |
| `service_variants` | `tenant_id`, `service_id` FK, `name`, `short_name`, `price_vnd`, `sort`, `archived_at?` | `price_vnd` là giá gốc: `check (price_vnd between 0 and 100000000 and price_vnd % 1000 = 0)` (BR-94.19). Khách tự chọn biến thể (BR-13). U `(service_id, lower(name))` trên các dòng `archived_at is null` (BR-55, BR-94.18). `name` 1 đến 40 ký tự, `short_name` 1 đến 20 ký tự. `archived_at` có giá trị là đã xóa: giữ đoạn, dọn dẹp, giá để lịch hẹn sau này còn trỏ tới (BR-94.21) |
| `service_segments` | `tenant_id`, `variant_id` FK, `position smallint`, `kind` (`prep`, `work`, `wait`), `minutes`, `label` | U `(variant_id, position)`, `check (position between 1 and 8)`. `check (minutes between 5 and 480 and minutes % 5 = 0)`. `label` 1 đến 40 ký tự. Dãy đoạn của một biến thể kiểm bằng constraint trigger hoãn tới cuối transaction ([mục 10](#10-ràng-buộc-quan-trọng)); biến thể đã xóa không bị kiểm; vì lần lưu thay cả dãy (BR-94.22 đến 94.27) |
| `segment_resource_types` | `tenant_id`, `segment_id` FK, `resource_type_id` FK | PK cặp hai cột. Kiểm lúc commit: mỗi đoạn có ít nhất một loại, đoạn `work` có loại `is_staff`, đoạn `wait` không có loại `is_staff` (BR-94.26, trigger) |
| `variant_cleanups` | `tenant_id`, `variant_id` FK, `resource_type_id` FK, `minutes` | PK `(variant_id, resource_type_id)`. `check (minutes between 5 and 120 and minutes % 5 = 0)`. Loại không phải `is_staff` (trigger); loại phải có đoạn của biến thể chiếm (kiểm ở ứng dụng). Dọn dẹp sau khi dùng (BR-52, BR-94.28) |
| `service_prices` | `tenant_id`, `variant_id` FK, `branch_id` FK, `price_vnd` | Giá riêng của một chi nhánh (BR-02, BR-94.29). U `(variant_id, branch_id)`; `price_vnd` cùng luật giá như `service_variants`. Không có dòng là dùng `service_variants.price_vnd` |
| `service_level_surcharges` | `tenant_id`, `variant_id` FK, `level smallint`, `surcharge_vnd` | Phụ thu theo cấp (BR-56, BR-95.26). FK `(tenant_id, level)` sang `staff_levels`; `check (surcharge_vnd > 0 and surcharge_vnd <= 100000000 and surcharge_vnd % 1000 = 0)`, vì phụ thu 0 không có dòng. Giá ở một chi nhánh với người ở một cấp là giá chi nhánh (không có thì `price_vnd` của biến thể) cộng phụ thu của cấp. Khóa chính `(variant_id, level)`. Tổng không quá 100.000.000 ở mọi chi nhánh đang dùng: kiểm ở ứng dụng lúc lưu (BR-95.26) |

Một biến thể có mẫu chiếm dụng tính được hoàn toàn từ `service_segments`, `segment_resource_types` và `variant_cleanups` (thuật toán, mục 2.2). Không lưu sẵn kết quả tính.

```mermaid
erDiagram
  services ||--o{ service_variants : "có"
  service_variants ||--o{ service_segments : "chia thành"
  service_segments ||--o{ segment_resource_types : "chiếm"
  resource_types ||--o{ segment_resource_types : ""
  service_variants ||--o{ variant_cleanups : "dọn sau khi dùng"
  service_variants ||--o{ service_prices : "giá theo chi nhánh"
  service_variants ||--o{ service_level_surcharges : "phụ thu theo cấp"
  staff_levels ||--o{ service_level_surcharges : ""
  staff_levels ||--o{ staff_profiles : "cấp của"
  resources }o--|| resource_types : "thuộc"
  resources ||--o| staff_profiles : "nếu là nhân viên"
  staff_profiles ||--o{ staff_skills : "làm được"
  services ||--o{ staff_skills : ""
```

## 6. Khách hàng

| Bảng | Cột chính | Ràng buộc, ghi chú |
|---|---|---|
| `customers` | `tenant_id`, `name`, `call_name?`, `phone_e164?`, `email text?`, `email_verified_at?`, `data_consent_at?`, `marketing_consent_at?` | U `(tenant_id, phone_e164)` và U `(tenant_id, email)`, cả hai bỏ qua giá trị rỗng. `check (email = lower(email))`: email lưu chữ thường, là danh tính của khách ([D-17](../decisions/d17-customer-identity-by-email.md), BR-98.26). Cùng số hoặc cùng email ở hai cơ sở là hai dòng (BR-60). Số điện thoại chuẩn hóa trước khi lưu (BR-61); số đã thuộc hồ sơ khác thì hồ sơ này để rỗng (BR-98.29). `email_verified_at` và `data_consent_at` ghi lúc xác nhận lịch, `marketing_consent_at` chỉ khi khách chọn (BR-64, BR-98.31). Không có cờ bắt buộc cọc: BR-10 đếm lịch `no_show` của hồ sơ mỗi lần xác nhận (BR-102.7, BR-102.8); cột `requires_deposit` có từ trước bị xóa bằng một migration mới |
| `customer_notes` | `tenant_id`, `customer_id` FK, `body`, `author_id` | Chỉ trả về ở API nội bộ, không có đường nào ra trang khách (BR-62) |
| `customer_sessions` | `tenant_id`, `customer_id` FK, `token_hash`, `expires_at`, `revoked_at?`, `created_at` | Phiên khách gắn với một cơ sở (T-08, [T-24](../decisions/t24-customer-otp-and-session.md), BR-17). `token_hash` là SHA-256 của token trong cookie, U. `expires_at` là `created_at` cộng 30 ngày (BR-98.34) |
| `otp_requests` | `tenant_id`, `email`, `code_hash`, `expires_at`, `attempts`, `consumed_at?`, `appointment_id?`, `created_at` | BR-16, BR-98.10 đến 98.21. `email` chữ thường. `code_hash` là HMAC-SHA-256 của `tenant_id`, email và mã. `created_at` là lúc gửi: dòng mới nhất của `(tenant_id, email)` cho biết mã còn hiệu lực và mốc 60 giây gửi lại; đếm dòng trong 60 phút cho giới hạn 5 mã mỗi giờ. Không có cột riêng cho "đã hủy": `attempts` bằng `otp_max_attempts` là đã hủy. `appointment_id` ghi giữ chỗ lúc xin mã, không dùng để so mã với giữ chỗ (T-24); có giá trị là mã của luồng đặt lịch, chỉ #9 nhận; rỗng là mã đăng nhập, chỉ #2 của đăng nhập nhận (BR-98.21, BR-101.2, BR-101.4). Email chưa có hồ sơ vẫn có dòng ở đây nhưng không có thư đi kèm, để mốc 60 giây, số mã mỗi giờ và số lần sai giống email có hồ sơ (BR-101.2) |

## 7. Đặt lịch

Ba tầng: **lịch hẹn** (một lần khách đến), **mục** (một dịch vụ cho một người), **đặt chỗ tài nguyên** (một đoạn trên một tài nguyên cụ thể).

| Bảng | Cột chính | Ràng buộc, ghi chú |
|---|---|---|
| `appointments` | `tenant_id`, `branch_id` FK, `customer_id?` FK, `status`, `channel` (`online`, `walk_in`, `phone`, `chatbot`), `mode` (`chain`, `group`, `staggered`), `contact_name?`, `contact_phone_e164?`, `starts_at`, `ends_at`, `hold_expires_at?`, `hold_token_hash?`, `deposit_vnd?`, `reschedule_count`, `checked_in_at?`, `completed_at?`, `cancelled_at?`, `cancel_reason?`, `cancelled_by` (`customer`, `tenant`)?, `note?`, `version`, `notified_starts_at?`, `change_cutoff_minutes?`, `max_reschedules?`, `refund_rules jsonb?` | `starts_at`, `ends_at` là phần khách thấy (BR-51). `customer_id` rỗng khi đang giữ chỗ, có giá trị từ lúc xác nhận (BR-98.22). `mode` ghi lúc giữ chỗ (BR-97.10), mặc định `chain`; xác nhận dựa vào đó để đòi tên người đi cùng (BR-98.19). `contact_name`, `contact_phone_e164` là bản chụp liên hệ khách khai lúc xác nhận, không đổi theo hồ sơ (BR-98.30); lịch hẹn của lễ tân có thể để rỗng. `hold_token_hash` là SHA-256 của token trong cookie giữ chỗ, U trên các dòng khác rỗng, rỗng lúc xác nhận ([T-23](../decisions/t23-customer-site-api.md)). Khóa ngoại của `customer_id` có khi bảng `customers` có. `check`: `starts_at < ends_at`; `status` thuộc danh sách ở [mục 11](#11-vòng-đời-trạng-thái); `channel`; `mode`; `cancelled_by`; `status not in ('held', 'awaiting_deposit') or hold_expires_at is not null`; `deposit_vnd` và `reschedule_count` không âm; `version >= 1`. `version integer not null default 1` tăng 1 trong mỗi transaction đổi lịch hẹn, mục, đặt chỗ hay câu hỏi của nó; thao tác ghi của lễ tân gửi `version` đã đọc, khác thì 409 `DESK_STALE` (BR-100.53, BR-100.54). `notified_starts_at` là giờ hẹn mà thư gần nhất tới khách đã nêu: ghi khi gửi thư đặt lịch, thư đổi giờ, thư hỏi ý đổi người và thư "Lịch đã đổi" của nghỉ phép; rỗng khi chưa có thư nào. Thư đổi giờ chỉ gửi khi `starts_at <> notified_starts_at` (BR-100.65, BR-100.66). Migration đặt `notified_starts_at = starts_at` cho lịch có sẵn. `cancelled_by` là `customer` khi khách tự hủy (BR-101.31) và `tenant` khi lễ tân hủy (BR-100.50); `cancel_reason` của khách không bao giờ trả cho trang khách (BR-101.13). `change_cutoff_minutes` và `max_reschedules` là điều khoản X và N chốt lúc khách xác nhận lịch hay lễ tân tạo lịch (BR-38, BR-101.15): rỗng ở lịch `held` và `expired`, có giá trị từ lúc rời `held`; `check` không âm (`appointments_change_cutoff_check`, `appointments_max_reschedules_check`); migration điền giá trị của cơ sở lúc đó cho lịch có sẵn. `reschedule_count` chỉ tăng ở lần khách tự đổi giờ không miễn hạn (BR-101.26). `deposit_vnd` là tổng cọc các mục, chốt lúc giữ chỗ cùng giá (BR-102.2, BR-102.3); lúc xác nhận có thể nâng lên số cọc bắt buộc của BR-10 (BR-102.9); rỗng khi không cọc. `refund_rules` là ba bậc hoàn cọc chốt lúc xác nhận cùng X và N, cùng hình dạng như `booking_policies.refund_rules` (BR-102.32): rỗng ở lịch `held` và `expired` chưa từng xác nhận; `check (refund_rules is null or jsonb_typeof(refund_rules) = 'array')` (`appointments_refund_rules_check`); migration điền bản của cơ sở cho lịch có sẵn. `hold_expires_at` có giá trị ở lịch `held` và `awaiting_deposit`, và **giữ nguyên** sau khi lịch xác nhận bằng cọc làm mốc đúng hạn hay muộn (BR-102.19, BR-102.27); lịch xác nhận không cọc đặt rỗng như trước (BR-98.22). Cọc đã trả không có cột riêng: là tổng `payments` `succeeded` của lịch (BR-102.35) |
| `appointment_items` | `tenant_id`, `appointment_id` FK, `position`, `variant_id` FK, `guest_name?`, `staff_resource_id` FK, `staff_choice` (`any`, `chosen`), `price_vnd`, `starts_at`, `ends_at` | `guest_name` rỗng là người đặt; có tên là người đi cùng khi đặt nhóm (BR-19). `price_vnd` chốt lúc đặt (BR-12, BR-56). `staff_choice` để biết khách chọn đích danh hay không (BR-11, câu hỏi mở cũ về đổi người). `position` từ 1 đến 4, U `(appointment_id, position)`. `check`: `starts_at < ends_at`; `price_vnd` cùng luật giá như `service_variants`; `staff_choice` |
| `resource_bookings` | `tenant_id`, `item_id` FK, `resource_id` FK, `kind` (`prep`, `work`, `wait`, `cleanup`), `starts_at`, `ends_at`, `status` (`hold`, `active`, `released`), `expires_at?` | Exclusion constraint chống trùng ([mục 10](#10-ràng-buộc-quan-trọng)). Thời gian thật của từng đoạn được lưu ở đây, nên sửa dịch vụ sau đó không làm đổi lịch đã đặt (BR-59). `check`: `starts_at < ends_at`; `kind`; `status`; `status <> 'hold' or expires_at is not null` |
| `appointment_questions` | `id`, `tenant_id`, `appointment_id` FK, `item_id` FK, `kind`, `status`, `from_staff_resource_id` FK, `to_staff_resource_id` FK, `from_starts_at`, `asked_at`, `answer_by`, `answered_at?`, `answered_via?`, `note?`, `answered_by?` FK `users`, `closed_at?`, `updated_at` | Câu hỏi đổi người khi lễ tân đổi mục đích danh sang người khác ([Lịch lễ tân](../features/front-desk.md), BR-100.38). U `(tenant_id, id)`; `id` (UUIDv7) là thứ link trả lời gọi tên; FK `(tenant_id, appointment_id)` sang `appointments`, `(tenant_id, item_id)` sang `appointment_items`, `(tenant_id, from_staff_resource_id)` và `(tenant_id, to_staff_resource_id)` sang `resources` (trigger: loại nhân viên). `kind` chỉ có `swap`; `status` thuộc `asked`, `reschedule_requested`, `agreed`, `rescheduled`, `closed`; `answered_via` thuộc `email`, `phone`, `web`. `check`: `answer_by >= asked_at`; `asked` không có `answered_at`, `answered_via`, `closed_at`; `reschedule_requested` có `answered_at` và `answered_via = 'email'`; `rescheduled` có `answered_at` và `answered_via = 'web'` (khách tự chọn giờ mới ở MH-18 khi câu hỏi còn hạn, BR-101.40); `agreed` có `answered_at` và `answered_via`; `agreed` qua `phone` có `note` 1 đến 200 ký tự và `answered_by`; `closed` có `closed_at`. Chỉ mục duy nhất một phần `appointment_questions_one_open` `(tenant_id, appointment_id)` với `status in ('asked', 'reschedule_requested')`: một lịch hẹn một câu hỏi mở. Không có cột token: link trả lời là HMAC của `id` và `asked_at` (BR-100.43). Dấu "Chưa xác nhận đổi người" và "Khách muốn đổi giờ" suy từ `status` của câu hỏi mở, không có cột riêng (BR-100.40). Câu hỏi không bị xóa: thay câu hỏi là đóng dòng cũ rồi thêm dòng mới. Bảng riêng vì khóa, vòng đời và `check` khác `leave_handlings`; hai bảng chỉ chung cơ chế link và route trả lời. RLS theo `app.tenant_id` (ENABLE và FORCE) |

**Giữ chỗ không có bảng riêng.** Roadmap mục 8.1 có `holds`. Mô hình này thay nó bằng lịch hẹn trạng thái `held` cộng các `resource_bookings` trạng thái `hold` có `expires_at`, đúng như BT2 mô tả. Một bảng ít hơn, và lúc xác nhận chỉ đổi trạng thái, không chép dữ liệu.

Vì sao `kind` có `cleanup` dù dịch vụ không có loại đoạn này: dọn dẹp khai theo loại tài nguyên (BR-52). Khi đặt lịch thì nó thành một đoạn thật trên một tài nguyên thật, lịch lễ tân cần vẽ nó (`.sp-appt__seg--buffer`).

```mermaid
erDiagram
  customers ||--o{ appointments : "đặt"
  appointments ||--|{ appointment_items : "gồm"
  appointment_items }o--|| service_variants : "dịch vụ"
  appointment_items ||--|{ resource_bookings : "chiếm"
  resource_bookings }o--|| resources : "trên"
  appointments ||--o{ appointment_questions : "hỏi ý khách"
  appointment_items ||--o{ appointment_questions : "đổi người"
```

## 8. Tiền: hóa đơn, thanh toán, sổ cái, gói, hoa hồng

### 8.1. Hóa đơn và thanh toán

| Bảng | Cột chính | Ràng buộc, ghi chú |
|---|---|---|
| `invoices` | `id`, `tenant_id`, `branch_id` FK, `number`, `number_seq`, `appointment_id?` FK, `customer_id?` FK, `status` (`draft`, `paid`), `subtotal_vnd`, `discount_kind?` (`percent`, `amount`), `discount_value?`, `discount_reason?`, `discount_by?` FK `users`, `discount_at?`, `package_vnd`, `discount_vnd`, `total_vnd`, `deposit_vnd`, `deposit_excess_vnd`, `due_vnd`, `version`, `created_by` FK `users`, `paid_at?`, `collected_by?` FK `users` | Một dòng cho mỗi lịch đã hoàn thành, tạo cùng transaction với việc hoàn thành (BR-103.2). `number` là `HĐ-0001` (BR-103.4), `number_seq` là số thứ tự trong chi nhánh; U `(tenant_id, branch_id, number_seq)` và U `(tenant_id, branch_id, number)`. `appointment_id` luôn có ở bước này (cột cho phép rỗng để dành bán lẻ không có lịch, mục "Để sau" của [Hóa đơn và thu tiền](../features/invoices.md)); U `(tenant_id, appointment_id)`: một lịch tối đa một hóa đơn (BR-103.3). `customer_id` rỗng là khách lẻ. `subtotal_vnd` là tổng `amount_vnd` các dòng (kể cả dòng dùng buổi gói); `package_vnd` (mặc định 0) là tổng `amount_vnd` các dòng dùng buổi gói (BR-106.16); `discount_vnd` là số tiền giảm đã tính trên `subtotal_vnd − package_vnd` (BR-103.15); `total_vnd` là tổng sau buổi gói và giảm; `deposit_vnd` là cọc trừ vào hóa đơn: cọc đã trả (BR-103.14), hay khi hóa đơn có khách và cơ sở có ví thì phần không vượt tổng sau giảm; `deposit_excess_vnd` (mặc định 0) là phần cọc đã trả vượt tổng sau giảm, vào ví thật khi thu xong (BR-105.13); `due_vnd` là còn phải thu. Các số này lưu lại và tính lại ở mỗi lần ghi bằng hàm thuần `invoiceTotals` (BR-103.13). `check`: `status in ('draft', 'paid')`; `(status = 'paid') = (paid_at is not null)`; `(status = 'paid') = (collected_by is not null)`; `version >= 1`; `subtotal_vnd`, `package_vnd`, `discount_vnd`, `deposit_vnd` không âm; `package_vnd <= subtotal_vnd`; `discount_vnd <= subtotal_vnd - package_vnd`; `total_vnd = subtotal_vnd - package_vnd - discount_vnd`; `due_vnd = total_vnd - deposit_vnd`; `due_vnd >= 0` (cọc trừ vào hóa đơn không vượt tổng sau giảm); `deposit_excess_vnd >= 0`, và lớn hơn 0 thì `customer_id` có giá trị (BR-103.16, BR-105.13); `discount_kind`, `discount_value`, `discount_reason`, `discount_by`, `discount_at` cùng rỗng hoặc cùng có giá trị; `discount_kind = 'percent'` thì `discount_value` từ 1 đến 100; `discount_kind = 'amount'` thì `discount_value` từ 1; `char_length(discount_reason)` từ 1 đến 200. `version` tăng 1 trong mỗi transaction đổi hóa đơn (BR-103.8). Hóa đơn không bị xóa. RLS ENABLE và FORCE; `app_user` không có `DELETE` |
| `invoice_lines` | `id`, `tenant_id`, `invoice_id` FK, `position`, `kind` (`service`, `retail`), `appointment_item_id?` FK, `description`, `guest_name?`, `quantity`, `unit_price_vnd`, `amount_vnd`, `staff_resource_id?` FK, `customer_package_id?` FK | `position` là khóa sắp xếp, U `(invoice_id, position)`, không liền số khi xóa dòng. Dòng `service` có `appointment_item_id`, `quantity` 1 và `unit_price_vnd` bằng `appointment_items.price_vnd` lúc tạo (BR-103.5); U `(invoice_id, appointment_item_id)`. Dòng `retail` không có `appointment_item_id`, `char_length(description)` từ 1 đến 100, `quantity` từ 1 đến 99, `unit_price_vnd` từ 1.000 đến 100.000.000 (BR-103.10); tối đa 30 dòng mỗi hóa đơn do ứng dụng giữ trong transaction đã khóa hóa đơn. `check (amount_vnd = quantity * unit_price_vnd)`. `staff_resource_id` là người làm (dịch vụ) hay người bán (bán lẻ) và phải là tài nguyên loại nhân viên (trigger, như `appointment_items`); rỗng là không ai (BR-103.11). Giảm giá không phải dòng: nằm ở `invoices.discount_*` và được phân bổ khi đọc (BR-103.17). `customer_package_id` là gói của khách mà dòng `service` dùng một buổi (BR-106.15), khóa ngoại `(tenant_id, customer_package_id)` sang `customer_packages`; rỗng là dòng thu tiền như thường; `check (customer_package_id is null or kind = 'service')`. Dòng dùng buổi vẫn có `amount_vnd = quantity * unit_price_vnd`; phần bị bỏ nằm ở `invoices.package_vnd` (BR-106.16). RLS ENABLE và FORCE. `app_user` có `DELETE` để xóa dòng bán lẻ khi hóa đơn nháp (BR-103.12); trigger `invoice_lines_locked` chặn mọi `INSERT`, `UPDATE`, `DELETE` của dòng thuộc hóa đơn `paid` và mọi `UPDATE`, `DELETE` của dòng `service`, trừ `UPDATE` riêng cột `customer_package_id` khi hóa đơn `draft` (BR-103.5, BR-103.30, BR-106.15) |
| `invoice_counters` | `tenant_id`, `branch_id` FK, `last_number` | PK `(tenant_id, branch_id)`. Số hóa đơn kế tiếp: `insert … on conflict (tenant_id, branch_id) do update set last_number = invoice_counters.last_number + 1 returning last_number`, trong transaction hoàn thành lịch; dòng bị khóa tới commit nên tạo song song vẫn cho số khác nhau, transaction lùi thì số lùi theo (BR-103.4). `check (last_number >= 1)`. RLS ENABLE và FORCE; không xóa |
| `payment_collections` | `id`, `tenant_id`, `invoice_id` FK, `status` (`pending`, `succeeded`, `cancelled`), `amount_vnd`, `idempotency_key`, `created_by` FK `users`, `created_at`, `completed_at?`, `cancelled_at?`, `cancelled_by?` FK `users` | Một lần thu (BR-103.19). `amount_vnd` là còn phải thu lúc thu (bằng tổng khoản; 0 khi "Hoàn tất", BR-103.18). U `(tenant_id, idempotency_key)` (BR-103.20); U `(tenant_id, id)`; chỉ mục duy nhất một phần `payment_collections_one_pending` `(tenant_id, invoice_id) where status = 'pending'`. `check`: `status in ('pending', 'succeeded', 'cancelled')`; `(status = 'succeeded') = (completed_at is not null)`; `(status = 'cancelled') = (cancelled_at is not null and cancelled_by is not null)`; `amount_vnd >= 0`. Khóa ngoại `(tenant_id, invoice_id)` sang `invoices`. RLS ENABLE và FORCE; không xóa |
| `payments` | `id`, `tenant_id`, `invoice_id?`, `appointment_id?`, `purpose` (`deposit`, `invoice`, `wallet_topup`, `package_sale`), `method` (`cash`, `transfer`, `card`, `wallet`, `gateway`), `amount_vnd`, `status`, `provider?`, `provider_ref?`, `idempotency_key`, `paid_at?`, `topup_id?`, `package_sale_id?`, `wallet_real_vnd?`, `wallet_bonus_vnd?` | U `(tenant_id, idempotency_key)`, U `(provider, provider_ref)` (BR-21). Thanh toán kết hợp là nhiều dòng cho một hóa đơn. **Khoản cọc** ([Đặt cọc và hoàn cọc](../features/deposit.md)): `purpose = 'deposit'`, `method = 'transfer'`, `amount_vnd` bằng `appointments.deposit_vnd` lúc tạo, `provider_ref` là mã chuyển khoản 5 ký tự; `check (amount_vnd > 0)`, `check (status in ('pending', 'succeeded'))` ở bước này, `check (purpose <> 'deposit' or (appointment_id is not null and invoice_id is null and provider is not null and provider_ref is not null))`, `check ((status = 'succeeded') = (paid_at is not null))`; chỉ mục duy nhất một phần `payments_one_deposit_per_appointment` `(tenant_id, appointment_id) where purpose = 'deposit'`; khóa ngoại `(tenant_id, appointment_id)` sang `appointments`; U `(tenant_id, id)`. `idempotency_key` của cọc là `deposit\|{appointment_id}`. RLS theo `app.tenant_id` (ENABLE và FORCE), thêm policy `payments_webhook_read` chỉ `SELECT` theo `provider = app.payment_provider and provider_ref = app.payment_ref`, để webhook tra cơ sở của khoản trước khi biết cơ sở (`withPaymentRef`, BR-102.23; cùng kiểu `memberships_user_read`, T-07). Không xóa, không sửa `amount_vnd`. **Khoản của hóa đơn** ([Hóa đơn và thu tiền](../features/invoices.md), BR-103.19): `purpose = 'invoice'`, `method` thuộc `cash`, `card`, `transfer`, có `invoice_id`, `appointment_id` (của hóa đơn, để `withPaymentRef` trả được cả hai id) và `collection_id` FK `(tenant_id, collection_id)` sang `payment_collections`; `status` thêm `cancelled`; `tendered_vnd?` chỉ ở `cash`. Khoản `transfer` có `provider` và `provider_ref` (mã chuyển khoản dùng chung với khoản cọc, BR-103.29). `check` thêm: `status in ('pending', 'succeeded', 'cancelled')` (thay `check` chỉ cho `pending` và `succeeded`); `purpose <> 'invoice' or (invoice_id is not null and appointment_id is not null and collection_id is not null and method in ('cash', 'card', 'transfer', 'wallet'))`; `collection_id is null or purpose = 'invoice'`; `purpose <> 'invoice' or (method = 'transfer') = (provider_ref is not null)`; `tendered_vnd is null or (method = 'cash' and tendered_vnd >= amount_vnd)`. U `(collection_id, method)` khi `collection_id` có: mỗi lần thu tối đa một khoản mỗi phương thức. `idempotency_key` của khoản hóa đơn là `invoice\|{collection_id}\|{method}`. Khoản `cancelled` không bao giờ thành `pending`; khoản chuyển khoản `cancelled` thành `succeeded` khi tiền về muộn và có khoản hoàn đủ (BR-103.28). **Khoản trả bằng ví** ([Ví của khách](../features/wallet.md), BR-105.9): `purpose = 'invoice'`, `method = 'wallet'`, `wallet_real_vnd` và `wallet_bonus_vnd` (không âm, tổng bằng `amount_vnd`, chốt lúc tạo lần thu), không `tendered_vnd`, không `provider_ref`; `check (method = 'wallet') = (wallet_real_vnd is not null and wallet_bonus_vnd is not null)` và `method <> 'wallet' or wallet_real_vnd + wallet_bonus_vnd = amount_vnd`; hóa đơn của khách có hồ sơ (kiểm ở ứng dụng, BR-105.9). Khoản `pending` giữ tiền ví (BR-105.10), nên có chỉ mục một phần `payments_wallet_pending_idx (tenant_id, invoice_id) where method = 'wallet' and status = 'pending'`. **Khoản của lần nạp ví** (BR-105.4): `purpose = 'wallet_topup'`, `method` thuộc `cash`, `card`, `transfer`, `topup_id` FK `(tenant_id, topup_id)` sang `wallet_topups`, không `invoice_id`, `appointment_id`, `collection_id`; khoản `transfer` có `provider`, `provider_ref` dùng chung mã chuyển khoản; U `(tenant_id, topup_id)` khi `purpose = 'wallet_topup'`; `status` thêm `cancelled`; `idempotency_key` là `wallet_topup\|{topup_id}`. `check`: `purpose <> 'wallet_topup' or (topup_id is not null and invoice_id is null and appointment_id is null and collection_id is null and method in ('cash', 'card', 'transfer'))`; `topup_id is null or purpose = 'wallet_topup'`; `purpose <> 'wallet_topup' or (method = 'transfer') = (provider_ref is not null)`. **Khoản của lần bán gói** ([Gói liệu trình](../features/packages.md), BR-106.5): `purpose = 'package_sale'`, `method` thuộc `cash`, `card`, `transfer`, `package_sale_id` FK `(tenant_id, package_sale_id)` sang `package_sales`, không `invoice_id`, `appointment_id`, `collection_id`, `topup_id`; khoản `transfer` có `provider`, `provider_ref` dùng chung mã chuyển khoản; U `(tenant_id, package_sale_id)` khi `purpose = 'package_sale'`; `idempotency_key` là `package_sale\|{sale_id}`. `check`: `purpose <> 'package_sale' or (package_sale_id is not null and invoice_id is null and appointment_id is null and collection_id is null and topup_id is null and method in ('cash', 'card', 'transfer'))`; `package_sale_id is null or purpose = 'package_sale'`; `purpose <> 'package_sale' or (method = 'transfer') = (provider_ref is not null)` |
| `refunds` | `id`, `tenant_id`, `payment_id?` FK, `invoice_id?` FK, `invoice_line_id?` FK, `package_usage_id?` FK, `amount_vnd`, `reason`, `status`, `trigger`, `requested_by?`, `approved_by?`, `approved_at?`, `rejected_by?`, `rejected_at?`, `reject_note?`, `done_at?`, `provider_ref?`, `wallet_real_vnd?`, `wallet_bonus_vnd?`, `pay_failed_at?`, `retry_count`, `idempotency_key`, `created_at`, `updated_at` | Khoản hoàn của hai họ. **Tự động** (BR-102.36): hoàn cọc khi hủy, tiền về muộn của cọc, hóa đơn, lần nạp, lần bán gói; tạo ở `approved`, không qua `requested`; `approved_at` có giá trị, `approved_by` và `requested_by` rỗng; `trigger` thuộc `customer_cancel`, `tenant_cancel`, `late_payment`; có `payment_id`; `reason` là câu mô tả ("Khách hủy lịch, hoàn 50%"). **Thủ công** (`trigger = 'manual'`, BR-107): tạo ở `requested` (`requested_by`), rồi `done` ngay (tiền mặt, thẻ, ví, trả lại buổi), `approved` rồi `done` (chuyển khoản, job `refund-pay`) hay `rejected` (`rejected_by`, `rejected_at`, `reject_note`); `reason` là lý do của người tạo. Yêu cầu tiền có `payment_id`, `invoice_id`, `invoice_line_id`, `amount_vnd > 0` và không có `package_usage_id`; yêu cầu trả lại buổi có `package_usage_id`, `invoice_id`, `invoice_line_id`, `amount_vnd = 0` và không có `payment_id`; `check` phân biệt hai loại (BR-107.26). `wallet_real_vnd` và `wallet_bonus_vnd` cùng rỗng hoặc cùng có (khoản ví đã duyệt; cộng lại bằng `amount_vnd`, BR-107.10). `pay_failed_at` đặt khi job hết lần thử, `retry_count` tăng mỗi lần "Thử lại" (BR-107.12). `check`: `amount_vnd >= 0`; `status in ('requested', 'approved', 'done', 'rejected')`; `(status = 'done') = (done_at is not null)`; `status not in ('approved', 'done') or approved_at is not null`; `(status = 'rejected') = (rejected_at is not null)`; `char_length(reject_note)` từ 1 đến 200 khi từ chối. Tổng hoàn của một khoản không vượt `payments.amount_vnd` và tổng yêu cầu tiền của một dòng không vượt `netVnd` của dòng, do ứng dụng giữ trong transaction đã khóa (BR-107.4). U `(tenant_id, idempotency_key)` (tự động `refund\|{payment_id}\|{trigger}`; thủ công là khóa của người gọi); chỉ mục duy nhất một phần `refunds_one_auto_per_payment` `(tenant_id, payment_id) where trigger <> 'manual'`; chỉ mục duy nhất một phần `refunds_one_open_per_usage` `(tenant_id, package_usage_id) where package_usage_id is not null and status in ('requested', 'done')`. Khóa ngoại kèm `tenant_id` sang `payments`, `invoices`, `invoice_lines`, `package_usages`. `provider_ref` là mã hoàn "RF-" cộng mã chuyển khoản, ghi khi `done`. Mức hoàn cọc tính theo `appointments.refund_rules` đã chốt (BR-23, BR-24, BR-102.33). RLS ENABLE và FORCE; không xóa |

Thanh toán cọc dùng `pending` rồi `succeeded`; thanh toán hóa đơn thêm `cancelled`; `initiated`, `failed`, `expired` của [mục 11](#11-vòng-đời-trạng-thái) chưa dùng. Tiền về muộn ghi `succeeded` dù lịch không xác nhận được (BR-102.29) hay lần thu đã hủy (BR-103.28).

Khóa theo thứ tự cố định ở mọi đường ghi tiền: dòng lịch hẹn, dòng hóa đơn của lịch, dòng `payment_collections`, các dòng `payments` theo `id` tăng dần (BR-103.29), rồi các dòng `customer_packages` liên quan theo `id` tăng dần (BR-106.30), rồi hai dòng `ledger_accounts` ví của khách theo `id` tăng dần (BR-105.14), rồi dòng `refunds` khi duyệt hoàn tiền (BR-107.23). Đường của lần nạp: dòng `wallet_topups`, dòng `payments`, rồi dòng ví. Đường của lần bán gói: dòng `package_sales`, rồi dòng `payments`. Đường gia hạn và hoàn gói: chỉ dòng `customer_packages`. Đường từ chối, thử lại và `refund-pay`: chỉ dòng `refunds`.

### 8.2. Sổ cái

Sổ cái kép: mỗi giao dịch có ít nhất hai bút toán, tổng bằng 0.

| Bảng | Cột chính | Ràng buộc, ghi chú |
|---|---|---|
| `ledger_accounts` | `id`, `tenant_id`, `kind`, `customer_id?`, `staff_resource_id?`, `customer_package_id?` | `kind`: `cash`, `customer_wallet_real`, `customer_wallet_bonus`, `customer_deposit`, `deposit_forfeited`, `promotion`, `deferred_revenue`, `revenue`, `commission_payable`, `refund_payable`, `package_forfeited` (`check` theo danh sách). U `(tenant_id, id)`; U `(tenant_id, kind, customer_id, staff_resource_id, customer_package_id)` coi `NULL` là bằng nhau (`NULLS NOT DISTINCT`). `check`: hai loại ví có `customer_id` và không có hai khóa kia; `deferred_revenue` có `customer_id` và `customer_package_id`, không có `staff_resource_id` (mỗi gói của khách một tài khoản, BR-106.12); loại hệ thống (gồm `package_forfeited`) không có khóa nào. Khóa ngoại `(tenant_id, customer_id)` sang `customers` và `(tenant_id, customer_package_id)` sang `customer_packages`. Tạo khi cần (BR-104.3); không sửa, không xóa; `app_user` có `UPDATE (kind)` chỉ để khóa dòng ví bằng `SELECT … FOR UPDATE` (BR-104.12). RLS ENABLE và FORCE |
| `ledger_transactions` | `id`, `tenant_id`, `kind`, `ref_type`, `ref_id`, `idempotency_key`, `occurred_at`, `commission_period_id?` | `kind`: `payment_received`, `refund_approved`, `refund_paid`, `invoice_paid`, `deposit_excess`, `deposit_forfeited`, `wallet_topup`, `wallet_withdrawal`, `package_sold`, `package_session_used`, `package_refunded`, `invoice_refunded`, `package_session_reversed` (BR-104.4 đến BR-104.9, BR-104.20, BR-104.21). `ref_type` thuộc `payment`, `refund`, `invoice`, `wallet_topup`, `wallet_withdrawal`, `package_sale`, `package_usage`, `package_refund`; `occurred_at` là `Clock.now()` của nghiệp vụ. U `(tenant_id, idempotency_key)` (BR-104.11); U `(tenant_id, id)`. RLS ENABLE và FORCE |
| `ledger_entries` | `id`, `tenant_id`, `transaction_id` FK, `account_id` FK, `amount_vnd` (có dấu), `reverses_entry_id?`, `created_at` | Chỉ thêm (quy tắc 6, BR-20, BR-104.12). `check (amount_vnd <> 0)`. Khóa ngoại `(tenant_id, transaction_id)`, `(tenant_id, account_id)` và `(tenant_id, reverses_entry_id)`; chỉ mục duy nhất một phần trên `reverses_entry_id`; chỉ mục `(tenant_id, account_id, id)` cho số dư và sổ ví. Constraint trigger hoãn: tổng `amount_vnd` mỗi giao dịch bằng 0, ít nhất hai bút toán, tổng của một tài khoản ví không dương (BR-104.13). RLS ENABLE và FORCE |

**Số dư ví là số đối của tổng bút toán** của tài khoản (nợ dương, có âm), không có cột số dư để sửa (BR-20, BR-104.1). Tiền thật và tiền tặng là hai tài khoản riêng, nên rút ví chỉ rút được tài khoản tiền thật (BR-25). Bút toán theo nghiệp vụ ở [Sổ cái](../features/ledger.md).

Ví của khách ([Ví của khách](../features/wallet.md)):

| Bảng | Cột chính | Ràng buộc, ghi chú |
|---|---|---|
| `wallet_settings` | `tenant_id` PK, `bonus_enabled`, `bonus_min_vnd`, `bonus_percent`, `updated_at` | Mức "nạp từ X tặng Y%" (BR-105.3), một dòng mỗi cơ sở. Mặc định `true`, 1.000.000, 10; `updated_at` rỗng cho tới lần sửa đầu. `check`: `bonus_min_vnd` từ 10.000 đến 50.000.000; `bonus_percent` từ 1 đến 100. Dòng mặc định tạo cùng cơ sở mới và bằng migration cho cơ sở có sẵn. RLS ENABLE và FORCE; `app_user` không `DELETE` |
| `wallet_topups` | `id`, `tenant_id`, `branch_id` FK, `customer_id` FK, `method` (`cash`, `card`, `transfer`), `status` (`pending`, `succeeded`, `cancelled`), `amount_vnd`, `bonus_vnd`, `bonus_min_vnd?`, `bonus_percent?`, `idempotency_key`, `created_by` FK `users`, `completed_at?`, `cancelled_at?`, `cancelled_by?` FK `users` | Một lần nạp (BR-105.4). U `(tenant_id, idempotency_key)`; U `(tenant_id, id)`. `check`: `amount_vnd` từ 10.000 đến 50.000.000; `bonus_vnd >= 0` và không vượt `amount_vnd`; `bonus_min_vnd` và `bonus_percent` cùng rỗng hoặc cùng có; `(status = 'succeeded') = (completed_at is not null)`; `(status = 'cancelled') = (cancelled_at is not null and cancelled_by is not null)`; chỉ lần nạp `transfer` mới có `status = 'pending'`. Trigger chặn sửa lần nạp `succeeded`. Khóa ngoại kèm `tenant_id`. RLS ENABLE và FORCE; không xóa |
| `wallet_withdrawals` | `id`, `tenant_id`, `customer_id` FK, `amount_vnd`, `reason`, `idempotency_key`, `created_by` FK `users` | Một lần rút tiền thật (BR-105.12). U `(tenant_id, idempotency_key)`; `check (amount_vnd > 0)` và `char_length(reason)` từ 1 đến 200. Chỉ thêm: `app_user` chỉ `SELECT`, `INSERT`. RLS ENABLE và FORCE |

Khoản `payments` của lần nạp và của ví ở [mục 8.1](#81-hóa-đơn-và-thanh-toán). Số dư, phần đang giữ và khả dụng tính từ `ledger_entries` và `payments` (BR-105.1), không lưu.

### 8.3. Gói liệu trình

| Bảng | Cột chính | Ràng buộc, ghi chú |
|---|---|---|
Nghiệp vụ ở [Gói liệu trình](../features/packages.md).

| Bảng | Cột chính | Ràng buộc, ghi chú |
|---|---|---|
| `packages` | `id`, `tenant_id`, `name`, `variant_id` FK, `sessions`, `price_vnd`, `valid_days`, `selling`, `created_at`, `updated_at` | Gói bán (BR-106.1). U `(tenant_id, id)`; U `(tenant_id, lower(name))` trên các dòng `selling`. `check`: `char_length(name)` từ 1 đến 100; `sessions` từ 2 đến 100; `price_vnd` từ 10.000 đến 50.000.000 và `price_vnd % 1000 = 0`; `valid_days` từ 1 đến 1.095. Khóa ngoại `(tenant_id, variant_id)` sang `service_variants`. Không xóa: `app_user` không có `DELETE`; tối đa 100 dòng mỗi cơ sở do ứng dụng giữ trong transaction. RLS ENABLE và FORCE |
| `package_settings` | `tenant_id` PK, `cancel_fee_vnd`, `updated_at?` | Phí hủy gói, một dòng mỗi cơ sở (BR-106.3). Mặc định 0; `updated_at` rỗng cho tới lần sửa đầu. `check`: `cancel_fee_vnd` từ 0 đến 5.000.000 và `% 1000 = 0`. Dòng mặc định tạo cùng cơ sở mới và bằng migration cho cơ sở có sẵn. RLS ENABLE và FORCE; `app_user` không `DELETE` |
| `package_sales` | `id`, `tenant_id`, `branch_id` FK, `customer_id` FK, `package_id` FK, `method` (`cash`, `card`, `transfer`), `status` (`pending`, `succeeded`, `cancelled`), `package_name`, `variant_id` FK, `sessions`, `price_vnd`, `valid_days`, `cancel_fee_vnd`, `unit_price_vnd`, `idempotency_key`, `created_by` FK `users`, `created_at`, `completed_at?`, `cancelled_at?`, `cancelled_by?` FK `users` | Một lần bán (BR-106.5). Các cột từ `package_name` đến `unit_price_vnd` là giá trị chốt lúc bán (BR-106.6). U `(tenant_id, idempotency_key)`; U `(tenant_id, id)`. `check`: `(status = 'succeeded') = (completed_at is not null)`; `(status = 'cancelled') = (cancelled_at is not null and cancelled_by is not null)`; chỉ lần bán `transfer` mới `pending`; `price_vnd`, `sessions`, `valid_days`, `cancel_fee_vnd` cùng khoảng như ở `packages` và `package_settings`; `unit_price_vnd` không âm. Trigger chặn sửa lần bán `succeeded`. Khóa ngoại kèm `tenant_id`. RLS ENABLE và FORCE; không xóa |
| `customer_packages` | `id`, `tenant_id`, `customer_id` FK, `branch_id` FK, `sale_id` FK, `package_id` FK, `name`, `variant_id` FK, `sessions_total`, `price_vnd`, `unit_price_vnd`, `cancel_fee_vnd`, `purchased_at`, `expires_on` (`date`), `status` (`active`, `refunded`), `refunded_at?` | Gói khách đã mua, tạo lúc tiền về (BR-106.8), chép các giá trị chốt từ `package_sales`. `branch_id` là chi nhánh bán: múi giờ của nó quyết định "hôm nay" của gói. `unit_price_vnd` là giá lẻ lúc mua, dùng cho BR-27. U `(tenant_id, id)`; U `(tenant_id, sale_id)`. `check`: `status in ('active', 'refunded')`; `(status = 'refunded') = (refunded_at is not null)`. `used_up` và `expired` không lưu: suy ra khi đọc (BR-106.24). Trigger chỉ cho đổi `expires_on` (gia hạn) và `status`, `refunded_at` (một lần, từ `active`). Khóa ngoại kèm `tenant_id`. RLS ENABLE và FORCE; không xóa |
| `package_usages` | `id`, `tenant_id`, `customer_package_id` FK, `invoice_line_id` FK, `session_no`, `revenue_vnd`, `used_at`, `reversed_at?`, `reversed_by_refund_id?` FK | Mỗi buổi đã dùng một dòng, tạo lúc hóa đơn thu xong (BR-106.19). U `(tenant_id, invoice_line_id)` (một dòng một buổi); chỉ mục duy nhất một phần `package_usages_package_session_key` `(customer_package_id, session_no) where reversed_at is null` (số của buổi đã trả được dùng lại, BR-107.18). `check`: `session_no >= 1`; `revenue_vnd > 0`; `(reversed_at is null) = (reversed_by_refund_id is null)`. Số buổi còn là `sessions_total` trừ số dòng chưa trả lại. Mỗi dòng có một bút toán `package_session_used` chuyển `deferred_revenue` sang `revenue` (BR-26, BR-106.13) và, khi đã trả lại, một giao dịch `package_session_reversed` đảo nó (BR-107.15). Chỉ thêm, trừ đánh dấu trả lại: `app_user` có `SELECT`, `INSERT` và `UPDATE (reversed_at, reversed_by_refund_id)`; trigger chỉ cho đặt hai cột đó một lần từ rỗng và chặn mọi thay đổi khác cùng `DELETE` của mọi vai trò khác, trừ `DELETE` của chủ schema khi xóa cơ sở. Khóa ngoại `(tenant_id, reversed_by_refund_id)` sang `refunds` hoãn được (`DEFERRABLE INITIALLY IMMEDIATE`) vì `refunds.package_usage_id` trỏ ngược lại: chủ schema hoãn nó rồi xóa cả hai bảng trong một transaction. RLS ENABLE và FORCE |
| `package_refunds` | `id`, `tenant_id`, `customer_package_id` FK, `amount_vnd`, `forfeited_vnd`, `used_sessions`, `reason`, `idempotency_key`, `created_by` FK `users`, `created_at` | Một lần hoàn gói (BR-106.28). U `(tenant_id, customer_package_id)` (một gói hoàn một lần); U `(tenant_id, idempotency_key)`. `check`: `amount_vnd >= 0`; `forfeited_vnd >= 0`; `used_sessions >= 0`; `char_length(reason)` từ 1 đến 200. Chỉ thêm: `app_user` chỉ `SELECT`, `INSERT`. RLS ENABLE và FORCE |

Số buổi đang giữ (BR-106.20) không lưu: là số dòng `invoice_lines.customer_package_id` của gói ở các hóa đơn có `payment_collections` `pending`. Hết hạn, trạng thái `used_up`, số còn lại và `deferredVnd` tính khi đọc từ các bảng trên, không có cột.

### 8.4. Hoa hồng

| Bảng | Cột chính | Ràng buộc, ghi chú |
|---|---|---|
| `commission_rules` | `tenant_id`, `service_id?`, `staff_resource_id?`, `level?`, `kind` (`percent`, `amount`), `value`, `effective_from date` | Quy tắc cụ thể nhất thắng. Chỉ áp cho dịch vụ hoàn thành từ ngày hiệu lực (BR-41). Tính trên số thực thu sau giảm giá (BR-40) |
| `commission_periods` | `tenant_id`, `starts_on`, `ends_on`, `status` (`open`, `closed`), `closed_at?` | Exclusion: các kỳ không chồng ngày. Kỳ đã chốt không nhận bút toán mới; điều chỉnh vào kỳ mở kế tiếp (BR-42) |

Hoa hồng là bút toán vào tài khoản `commission_payable` của từng nhân viên, gắn `commission_period_id`. Duyệt hoàn tiền ghi sự kiện `refund.manual_approved` để thu hồi hoa hồng vào kỳ của ngày duyệt (BR-28, BR-107.22).

## 9. Hệ thống

| Bảng | Cột chính | Ràng buộc, ghi chú |
|---|---|---|
| `outbox_events` | `tenant_id`, `type`, `payload jsonb`, `available_at`, `processed_at?`, `attempts`, `last_error?` | Ghi cùng transaction với thay đổi nghiệp vụ; worker lấy bằng `FOR UPDATE SKIP LOCKED` (T-09). Loại của lịch lễ tân: `appointment.changed` (phát realtime, mọi chỗ ghi lịch hẹn), `appointment.cancelled` (thư báo hủy; mang `by`, `depositPaidVnd`, `refundPercent`, `refundVnd`, BR-102.40), `desk.appointment_created`, `desk.swap_asked`, `desk.time_changed` (`available_at` sau 60 giây, thư đổi giờ) ([Lịch lễ tân](../features/front-desk.md)). Loại của khách tự đổi: `customer.time_changed` (thư đổi giờ gửi ngay); `appointment.cancelled` mang thêm `by` (`tenant` hay `customer`) để chọn mẫu thư ([Khách tự đổi, hủy và không đến](../features/customer-changes.md)). Loại của đặt cọc: `payment.succeeded` và `refund.done` (cho hoa hồng và thư; sổ cái không đọc chúng), `refund.approved` (kích job `refund-pay`) ([Đặt cọc và hoàn cọc](../features/deposit.md), BR-102.36, BR-102.42). Loại của hóa đơn: `invoice.paid` (thu xong, mang dòng và khoản cho Hoa hồng, BR-103.31); `payment.succeeded` của khoản chuyển khoản về cho lần thu đã hủy mang thêm `purpose = 'invoice'` và `invoiceId` (BR-103.28), của lần nạp ví đã hủy mang `purpose = 'wallet_topup'` và `topupId`, không có `appointmentId` (BR-105.6), của lần bán gói đã hủy mang `purpose = 'package_sale'` và `packageSaleId` (BR-106.9); `invoice.paid` mang thêm `packageVnd` và `packageUse` của dòng dùng buổi gói (BR-106.23); sổ cái không đọc các sự kiện này, nó ghi cùng transaction với nghiệp vụ ([T-25](../decisions/t25-ledger-in-transaction.md)); `appointment.changed` ghi khi hoàn thành lịch ([Hóa đơn và thu tiền](../features/invoices.md), BR-103.2) |
| `notifications` | `tenant_id`, `channel` (`email`), `to`, `template`, `payload`, `status`, `sent_at?`, `dedupe_key` | U `(tenant_id, dedupe_key)`: nhắc 24h và 2h không gửi hai lần |
| `audit_logs` | `tenant_id`, `at timestamptz`, `actor_user_id?`, `actor_name?`, `actor_role?`, `action`, `target_type`, `target_id?`, `target_label`, `data jsonb`, `request_id?` | Nhật ký thao tác của một cơ sở (BR-63, [Nhật ký thao tác](../features/audit-log.md)). `at` là giờ theo `Clock`, thay cho `created_at`; không có `updated_at`. `actor_*` chụp tại lúc làm; ba cột cùng rỗng khi do Hệ thống làm (`check ((actor_user_id is null) = (actor_name is null) and (actor_user_id is null) = (actor_role is null))`). `data` là đối tượng (`check (jsonb_typeof(data) = 'object')`), hình dạng kiểm bằng Zod theo `action`. Không cột nào có khóa ngoại (`tenant_id`, `actor_user_id`, `target_id`): dòng giữ tên, vai trò và nhãn như lúc làm (BR-63.4, BR-63.5), và `app_user` không xóa được dòng nhật ký nên một khóa sẽ chặn việc xóa cơ sở hay tài khoản của dữ liệu mẫu. Chỉ mục `audit_logs_tenant_at_idx` `(tenant_id, at desc, id desc)` cho danh sách và con trỏ, `audit_logs_tenant_actor_at_idx` `(tenant_id, actor_user_id, at desc)` cho danh sách người, `audit_logs_tenant_action_at_idx` `(tenant_id, action, at desc)` cho bộ lọc thao tác. RLS như mọi bảng tenant (`FORCE`, policy `audit_logs_tenant_isolation`); `app_user` chỉ có `SELECT`, `INSERT`; trigger chặn `UPDATE`, và `DELETE` trừ script dọn (mục 10) |
| `chat_sessions` | `tenant_id`, `customer_id?`, `appointment_id?`, `status`, `handed_off_at?` | BT7 |
| `chat_messages` | `tenant_id`, `session_id` FK, `role`, `content`, `tool_name?`, `tool_payload jsonb?` | |

## 10. Ràng buộc quan trọng

**Chống trùng lịch (BR-01, BT2):**

```sql
alter table resource_bookings add constraint resource_bookings_no_overlap
  exclude using gist (
    tenant_id with =,
    resource_id with =,
    tstzrange(starts_at, ends_at, '[)') with &&
  ) where (status in ('hold', 'active'));
```

- Ràng buộc không đọc được `now()`. Nên trong transaction giữ chỗ, ứng dụng xóa các `hold` đã quá `expires_at` của đúng các tài nguyên sắp dùng, rồi mới insert. Job định kỳ dọn phần còn lại (BR-07).
- `commission_periods` có exclusion constraint cùng kiểu, trên khoảng ngày.

**Ca không chồng nhau (BR-96.5):**

```sql
alter table shifts add constraint shifts_no_overlap
  exclude using gist (
    tenant_id with =,
    resource_id with =,
    tstzrange(starts_at, ends_at, '[)') with &&
  );
```

Khoảng nửa mở `[)` cho phép hai khung dính liền ở tầng DB; ứng dụng gộp chúng trước khi ghi (BR-96.6).

**Đơn nghỉ không chồng nhau (BR-99.9):**

```sql
alter table leave_requests add constraint leave_requests_no_overlap
  exclude using gist (
    tenant_id with =,
    resource_id with =,
    tstzrange(starts_at, ends_at, '[)') with &&
  ) where (status in ('pending', 'approved'));
```

Đơn `rejected` và `withdrawn` không vào ràng buộc, nên khoảng đó gửi lại được. Ràng buộc cũng là chỉ mục GiST cho truy vấn giờ trống đọc các đơn của một người trong một ngày.

**Một câu hỏi mở mỗi lịch hẹn (BR-100.38):**

```sql
create unique index appointment_questions_one_open
  on appointment_questions (tenant_id, appointment_id)
  where status in ('asked', 'reschedule_requested');
```

**Khung giờ không chồng nhau (BR-93.12):**

```sql
alter table opening_hours add constraint opening_hours_no_overlap
  exclude using gist (
    tenant_id with =,
    branch_id with =,
    weekday with =,
    tsrange(date '2000-01-01' + opens, date '2000-01-01' + closes, '[)') with &&
  );

alter table special_day_hours add constraint special_day_hours_no_overlap
  exclude using gist (
    tenant_id with =,
    special_day_id with =,
    tsrange(date '2000-01-01' + opens, date '2000-01-01' + closes, '[)') with &&
  );

alter table resource_pauses add constraint resource_pauses_no_overlap
  exclude using gist (
    tenant_id with =,
    resource_id with =,
    tstzrange(starts_at, ends_at, '[)') with &&
  );
```

- Ngày `2000-01-01` chỉ để đổi `time` thành `timestamp`; `date + time` là phép toán bất biến nên dùng được trong chỉ mục. Khoảng nửa mở `[)` cho phép khung nối liền (đóng 12:00, mở 12:00).
- Các ràng buộc duy nhất theo tên (BR-93.4, BR-93.17, BR-93.21, BR-94.3, BR-94.8, BR-94.18, BR-95.15, BR-95.21) là chỉ mục duy nhất trên `lower(name)`, một phần với điều kiện `archived_at is null` cho `branches`, `resources`, `services` và `service_variants`. Tên của nhân viên là `resources.name`, nên BR-95.21 dùng chỉ mục của BR-93.21. Lúc hai yêu cầu cùng lúc, vi phạm chỉ mục báo `NAME_TAKEN`, không báo 500.

**Khóa ngoại kèm tenant:** ví dụ

```sql
alter table appointment_items add constraint appointment_items_appointment_fk
  foreign key (tenant_id, appointment_id) references appointments (tenant_id, id);
```

**Trigger** (viết bằng migration SQL tùy chỉnh, có test, T-06):
- `platform_payments`, `platform_audit_logs`, `package_refunds`: chặn `UPDATE`, `DELETE`. `package_usages`: chặn `DELETE` và mọi `UPDATE` trừ đặt `reversed_at`, `reversed_by_refund_id` một lần từ rỗng (BR-107.18).
- `package_sales`: trigger chặn `UPDATE` lần bán đã `succeeded`. `customer_packages`: trigger chỉ cho `UPDATE` cột `expires_on` và cột `status`, `refunded_at` (một lần, từ `active` sang `refunded`), không `DELETE` (BR-106.33).
- `ledger_accounts`, `ledger_transactions`, `ledger_entries`: trigger `*_append_only` chặn `UPDATE` với mọi role (SQLSTATE `LG001`) và `DELETE` trừ khi `current_user = 'datn_owner'` (dọn dữ liệu mẫu, xóa cơ sở); `app_user` chỉ có `SELECT`, `INSERT`, riêng `ledger_accounts` có thêm `UPDATE (kind)` để khóa dòng ví; trigger vẫn chặn mọi `UPDATE` thật (BR-104.12).
- `wallet_topups`: trigger chặn `UPDATE` lần nạp đã `succeeded`; `wallet_withdrawals`: chỉ thêm (BR-105.17).
- `audit_logs`: trigger `audit_logs_no_update` (`BEFORE UPDATE`) từ chối mọi lần sửa bằng SQLSTATE `UA001`. Trigger `audit_logs_purge_only` (`BEFORE DELETE`) chỉ cho xóa khi `current_user = 'datn_owner'` và `old.at < now() - interval '12 months'`; role khác, hay dòng trong 12 tháng, bị từ chối bằng SQLSTATE `UA002`. Hàm của trigger chạy với quyền người gọi (không `SECURITY DEFINER`), nên `current_user` là role đang xóa. Chỉ script dọn nhật ký xóa dòng, bằng `datn_owner` và `app.tenant_id` đặt cho từng cơ sở (`datn_owner` cũng chịu `FORCE`). `app_user` không có quyền `UPDATE`, `DELETE` trên bảng (BR-63.9, BR-63.10).
- `ledger_entries`, `ledger_transactions` (constraint trigger hoãn, chạy lúc commit): tổng `amount_vnd` mỗi giao dịch bằng 0 (`LG002`); mỗi giao dịch có ít nhất hai bút toán (`LG003`); tổng bút toán của một tài khoản `customer_wallet_real`, `customer_wallet_bonus` hay `deferred_revenue` không dương, tức số dư ví và số dư doanh thu hoãn của một gói không âm (`LG004`) (BR-104.13).
- `service_segments` (constraint trigger hoãn, chạy lúc commit, kiểm cả dãy đoạn của biến thể có dòng bị đổi; thêm một biến thể cũng được kiểm): Chuẩn bị chỉ ở vị trí đầu và đoạn liền sau là Làm; Chờ nằm giữa hai đoạn Làm; có ít nhất một đoạn Làm; phần khách thấy, từ đầu đoạn Làm đầu đến cuối đoạn Làm cuối, tối đa 480 phút (BR-94.23 đến 94.27). Biến thể đã xóa (`archived_at`) không bị kiểm. Mỗi luật có tên constraint riêng (`service_segments_prep_check`, `_wait_check`, `_work_check`, `_visible_check`) để ứng dụng chuyển thành `VALIDATION_FAILED`.
- `segment_resource_types` (hoãn, lúc commit): mỗi đoạn có ít nhất một loại; đoạn Làm có loại nhân viên; đoạn Chờ không có loại nhân viên (BR-94.26; `segment_resource_types_min_check`, `_work_staff_check`, `_wait_staff_check`). `variant_cleanups` (hoãn): loại không phải nhân viên (BR-94.28; `variant_cleanups_staff_check`).
- `staff_profiles`, `shifts`, `leave_requests`: tài nguyên phải thuộc loại `is_staff`. `leave_handlings.staff_resource_id`, `appointment_questions.from_staff_resource_id` và `to_staff_resource_id` cũng phải là nhân viên (trigger). `memberships.staff_resource_id`: tài nguyên phải thuộc loại `is_staff` và cùng cơ sở (khóa ngoại kèm `tenant_id` lo phần cơ sở).
- `appointment_items.staff_resource_id`: tài nguyên thuộc loại `is_staff` (`appointment_items_staff_type_check`) và người đó có dòng `staff_skills` cho dịch vụ của biến thể (`appointment_items_staff_skill_check`, BR-03). Kiểm ở ứng dụng, trigger chặn lần cuối; chạy khi thêm dòng và khi đổi `staff_resource_id` hay `variant_id`.
- `invoice_lines`: `invoice_lines_locked` chặn `INSERT`, `UPDATE`, `DELETE` của dòng thuộc hóa đơn `paid`, và `UPDATE`, `DELETE` của dòng `service`; `staff_resource_id` phải thuộc loại `is_staff` (`invoice_lines_staff_type_check`). `UPDATE` không đổi cột nào không bị chặn; `datn_owner` được `DELETE` để dọn dữ liệu mẫu và khi xóa cơ sở. `invoices`: trigger `invoices_paid_locked` chặn `UPDATE` hóa đơn `paid` trừ khi không đổi cột nào ngoài `updated_at` (BR-103.30). Cả hai trigger bỏ qua hàng không thuộc cơ sở của phiên, để RLS từ chối (`42501`).

**Chỉ mục chính:**
- `resource_bookings (tenant_id, resource_id, starts_at)`: tính giờ trống.
- `appointments (tenant_id, branch_id, starts_at)`: lịch lễ tân.
- `appointments (hold_expires_at) where status in ('held', 'awaiting_deposit')`: job dọn giữ chỗ hết hạn (BR-97.17, BR-102.17).
- `payments (tenant_id, appointment_id)` duy nhất một phần cho khoản cọc, `payments (provider, provider_ref)` duy nhất: tra khoản của webhook (BR-102.23, BR-102.24). `appointments (tenant_id, customer_id, starts_at desc)` cũng phục vụ đếm lịch `no_show` trong 6 tháng (BR-102.7).
- `appointments (tenant_id, starts_at) where status = 'confirmed'`: job đánh dấu không đến, lấy lịch quá giờ hẹn M phút trong một cơ sở (BR-101.50).
- `appointments (tenant_id, customer_id, starts_at desc)`: Lịch của tôi, theo khách và giờ hẹn (BR-101.10).
- `customers (tenant_id, phone_e164)`: tìm khách theo số điện thoại; `(tenant_id, lower(name))`: tìm khách theo tên, quét theo thứ tự tên trong một cơ sở và dừng ở khách thứ mười khớp (phép `LIKE` không vào điều kiện chỉ mục khi bảng có RLS).
- `otp_requests (tenant_id, email, created_at desc)`: mã mới nhất, mốc 60 giây, đếm 5 mã mỗi giờ (BR-98.13, BR-98.14).
- `invoices (tenant_id, branch_id, (coalesce(paid_at, created_at)) desc, id desc)`: danh sách hóa đơn theo ngày (BR-103.36); `invoices (tenant_id, customer_id)`: tìm theo khách. `payments (tenant_id, collection_id)`: các khoản của lần thu. `invoice_lines (tenant_id, invoice_id)`.
- `ledger_entries (tenant_id, account_id, id)`: số dư và sổ ví theo tài khoản (BR-105.1, BR-105.19); `payments_wallet_pending_idx`: phần ví đang giữ; `wallet_topups (tenant_id, customer_id, created_at desc)`.
- `customer_packages (tenant_id, customer_id, purchased_at desc)`: gói của một khách (BR-106.35); `package_usages (tenant_id, customer_package_id)`: số buổi đã dùng; `invoice_lines (tenant_id, customer_package_id) where customer_package_id is not null`: số buổi đang giữ (BR-106.20).
- `refunds (tenant_id, created_at desc, id desc)`: danh sách MH-34 theo chi nhánh qua hóa đơn, lịch hay lần nạp (BR-107.24); `refunds (tenant_id, status) where status = 'requested'`: số chờ duyệt ở thanh bên; `refunds (tenant_id, invoice_id)`: khối hoàn tiền của hóa đơn và `state` suy ra (BR-107.20); `refunds (tenant_id, payment_id)` và `(tenant_id, invoice_line_id)`: trần của khoản và của dòng (BR-107.4).
- `outbox_events (available_at) where processed_at is null`.

**RLS:** mọi bảng ở mục 3 đến 9 bật `ENABLE` và `FORCE ROW LEVEL SECURITY`, policy theo `app.tenant_id` (T-07). Cùng áp cho `memberships`, `invitations` (hai bảng này có thêm policy `SELECT` ở [mục 2](#2-nền-tảng-tài-khoản-khách-thuê)) và `payments` (thêm policy `SELECT` `payments_webhook_read` ở [mục 8.1](#81-hóa-đơn-và-thanh-toán)). Bảng mục 2 (trừ hai bảng đó) không có RLS; `app_user` chỉ có quyền đọc trên `plans`, còn ghi thì chỉ qua API quản trị nền tảng.

## 11. Vòng đời trạng thái

**Lịch hẹn (`appointments.status`):**

| Từ | Sang | Khi nào | Đặt chỗ tài nguyên |
|---|---|---|---|
| (mới) | `held` | Khách bấm Tiếp tục ở bước chọn giờ trên trang khách | `hold`, hết hạn sau 10′ |
| `held` | `awaiting_deposit` | Khách xác nhận bằng mã (hay phiên khách) và lịch có cọc lớn hơn 0 (dịch vụ có cọc hay bắt buộc cọc sau K lần không đến, BR-102.12) | vẫn `hold`; **không gia hạn**: `hold_expires_at` giữ nguyên, 10 phút tính từ lúc chọn giờ (BR-29) |
| `held` | `confirmed` | Xác thực OTP hoặc phiên khách, lịch không có cọc (BR-98.22) | `active`, `expires_at` rỗng |
| `awaiting_deposit` | `confirmed` | Webhook báo đã nhận cọc, còn trong hạn giữ chỗ (BR-102.27) | `active`, `expires_at` rỗng |
| `expired`, `awaiting_deposit` đã quá hạn mà job chưa dọn | `confirmed` | Tiền cọc về muộn mà mọi đặt chỗ cũ vẫn trống (exclusion constraint, BR-102.28) | `released` trở lại `active` |
| `held`, `awaiting_deposit` | `expired` | Quá hạn giữ chỗ (job dọn hay lúc giữ chỗ mới, BR-97.6, BR-97.17). Tiền về muộn mà hết chỗ thì lịch ở lại `expired` và cọc được hoàn đủ (BR-102.29); lịch `cancelled` do khách hủy trước khi trả cũng ở lại `cancelled` và cọc được hoàn đủ, không xác nhận lại | `released` |
| (mới) | `confirmed` | Lễ tân tạo tại quầy | `active` |
| `confirmed` | `checked_in` | Lễ tân check-in (BR-100.47) | `active` |
| `checked_in` | `confirmed` | Lễ tân bỏ check-in, trong 5 giây "Hoàn tác" hoặc về sau, khi chưa `in_service` (BR-100.48) | `active` |
| `checked_in` | `in_service` | Kỹ thuật viên bắt đầu (MH-35) | `active` |
| `checked_in`, `in_service` | `completed` | Lễ tân bấm "Hoàn thành và thu tiền" (BR-103.1); cùng transaction tạo hóa đơn nháp và ghi `appointment.changed` (BR-103.2). Không quay lại | `active` (lịch sử) |
| `confirmed` | `no_show` | Quá M phút chưa check-in: job `no-show-sweep` mỗi phút (BR-09, BR-101.49 đến BR-101.51); hoặc lễ tân bấm "Không đến" từ giờ hẹn (BR-100.49). `awaiting_deposit` không đi tới `no_show` | `released` |
| `held`, `awaiting_deposit`, `confirmed`, `checked_in` | `cancelled` | Khách hoặc cơ sở hủy; lễ tân hủy thì `cancelled_by = 'tenant'` (BR-100.50); khách tự hủy (chỉ từ `confirmed`, `awaiting_deposit`) thì `cancelled_by = 'customer'` (BR-101.31) | `released` |

Đổi giờ không đổi trạng thái: các `resource_bookings` cũ thành `released`, dòng mới `active` được thêm trong cùng transaction (lịch `awaiting_deposit` giữ dòng `hold` và hạn của nó). Khách tự đổi giờ thì `reschedule_count` tăng (BR-08), trừ lần miễn hạn sau câu hỏi đổi người (BR-101.39); cơ sở dời giờ hay đổi người (nghỉ phép, lễ tân) thì không (BR-99.22, BR-100.30). Khách tự đổi giờ được sang ngày khác; cơ sở dời giờ chỉ trong cùng ngày (BR-100.28). Mọi chuyển trạng thái và mọi lần đổi giờ, người tăng `version`.

**Thanh toán:** `initiated → pending → succeeded | failed | expired`. Khoản cọc chỉ đi `pending → succeeded` (webhook trùng không đổi gì, BR-102.25). Hoàn tiền là bảng riêng: `requested → approved → done`, hoặc `requested → rejected`; hoàn cọc tự động tạo thẳng ở `approved` rồi `done` (BR-102.36, BR-102.37), không qua quản lý duyệt. Yêu cầu thủ công: tiền mặt, thẻ, ví và trả lại buổi đi `requested → done` ngay khi duyệt; chuyển khoản đi `requested → approved → done`, và `approved` kèm `pay_failed_at` là "Chưa hoàn được", thử lại quay về `approved` (BR-107.8 đến BR-107.12).

**Hóa đơn (`invoices.status`):** `draft → paid`, không có đường lùi (BR-103.30). "Chờ tiền về" không phải trạng thái lưu: là hóa đơn `draft` có lần thu `pending` (BR-103.37). "Đã hoàn một phần" và "Đã hoàn" cũng không lưu: là hóa đơn `paid` có khoản hoàn tiền `approved` hay `done`, so với tổng khoản không kể cọc (BR-107.20).

**Lần thu (`payment_collections.status`):** `pending → succeeded` khi chuyển khoản về (BR-103.27); `pending → cancelled` khi đổi phương thức (BR-103.26); lần thu không có chuyển khoản đi thẳng tới `succeeded` trong transaction tạo (BR-103.23). `succeeded` và `cancelled` là cuối. Khoản của lần thu đi cùng lần thu; riêng khoản chuyển khoản `cancelled` có thể thành `succeeded` khi tiền về muộn, lúc đó lần thu giữ `cancelled` và khoản được hoàn đủ (BR-103.28).

**Lần nạp ví (`wallet_topups.status`):** tiền mặt và thẻ đi thẳng tới `succeeded` trong transaction tạo (BR-105.5); chuyển khoản `pending → succeeded` khi tiền về (BR-105.6), hay `pending → cancelled` khi hủy (BR-105.7). `succeeded` và `cancelled` là cuối; khoản chuyển khoản của lần nạp `cancelled` có thể thành `succeeded` khi tiền về muộn, lúc đó lần nạp giữ `cancelled` và khoản được hoàn đủ.

**Khoản trả bằng ví:** `pending` khi lần thu chờ chuyển khoản (giữ tiền ví), `succeeded` cùng lần thu, `cancelled` khi hủy lần thu (BR-105.10).

**Lần bán gói (`package_sales.status`):** tiền mặt và thẻ đi thẳng tới `succeeded` trong transaction tạo (BR-106.7); chuyển khoản `pending → succeeded` khi tiền về (BR-106.9), hay `pending → cancelled` khi hủy (BR-106.10). `succeeded` và `cancelled` là cuối; khoản chuyển khoản của lần bán `cancelled` có thể thành `succeeded` khi tiền về muộn, lúc đó lần bán giữ `cancelled` và khoản được hoàn đủ.

**Gói của khách:** lưu `active → refunded` (BR-106.28, không quay lại); `used_up` (hết buổi) và `expired` (quá `expires_on`) suy ra khi đọc, và `expired` quay về `active` khi gia hạn (BR-106.24, BR-106.25), `used_up` quay về `active` khi một buổi được trả lại (BR-107.19): `refunded` > `used_up` > `expired` > `active`.

**Nghỉ phép:** `pending → approved | rejected | withdrawn`. Chỉ duyệt được khi mọi lịch bị ảnh hưởng đã xử lý (BR-11, BR-99.29). `expired` là đơn `pending` có `ends_at` đã qua, tính lúc đọc (BR-99.12).

**Cách xử lý một lịch** (`leave_handlings.consent`): `not_needed`; hoặc `asked → agreed | declined`; ghi nhận qua điện thoại đi thẳng tới `agreed`. `declined` được tính là chưa xử lý (BR-99.27).

**Câu hỏi đổi người** (`appointment_questions.status`): `asked → agreed | reschedule_requested | rescheduled | closed`; `reschedule_requested → agreed | rescheduled | closed`; `agreed`, `rescheduled` và `closed` là cuối. Ghi nhận qua điện thoại đi thẳng từ `asked` hoặc `reschedule_requested` tới `agreed`. Khách tự chọn giờ mới ở MH-18 khi câu hỏi còn hạn: `rescheduled` (`answered_via = 'web'`, BR-101.40). Câu hỏi mở thành `closed` khi lịch đổi tiếp (kể cả khách đổi sau hạn trả lời, BR-101.41), check-in, không đến (bằng tay hay do job) hoặc hủy, kể cả khách hủy (BR-100.45). Dấu "Chưa xác nhận đổi người" là câu hỏi `asked` và dấu "Khách muốn đổi giờ" là `reschedule_requested` (BR-100.40).

**Kỳ hoa hồng:** `open → closed`.

**Gói Sapio:** như T-17.

## 12. Mỗi quy tắc nằm ở đâu

Tiêu chí của giai đoạn 1: mọi BR có chỗ đứng trong ERD.

| BR | Chỗ đứng |
|---|---|
| BR-01 | Exclusion constraint trên `resource_bookings` |
| BR-02 | `opening_hours`, `special_days`, `special_day_hours`; exclusion constraint chống chồng khung |
| BR-03 | `staff_skills`; trigger trên `appointment_items` |
| BR-04, BR-05, BR-50 đến BR-54 | `service_segments`, `segment_resource_types`, `variant_cleanups`; `resource_bookings.kind` |
| BR-06 đến BR-10 | `booking_policies` (`min_lead_minutes`, `max_days_ahead`, `change_cutoff_minutes`, `max_reschedules`, `no_show_after_minutes`, `deposit_after_no_shows`, `forced_deposit_vnd`); `appointments.status`, `reschedule_count`, `change_cutoff_minutes`, `max_reschedules`; BR-10 đếm lịch `no_show` theo `appointments (tenant_id, customer_id, starts_at desc)`, không lưu cờ |
| BR-101 | `booking_policies`, `appointments` (`status`, `reschedule_count`, `cancelled_by`, `change_cutoff_minutes`, `max_reschedules`, `version`), `appointment_questions` (`rescheduled`, `answered_via = 'web'`), `otp_requests` (không có `appointment_id`), `customer_sessions`; sự kiện outbox `appointment.changed`, `customer.time_changed`, `appointment.cancelled` (`by`); `audit_logs` (`policy.updated`) |
| BR-11, BR-34 | `leave_requests`, `leave_handlings`; `appointment_items.staff_choice`; chi tiết ở BR-99 |
| BR-99 | `leave_requests` (exclusion constraint chống đơn chồng nhau, RLS), `leave_handlings`; `appointments.cancelled_by`, `cancel_reason`; đặt chỗ ở `resource_bookings` |
| BR-30 đến BR-33, BR-100 | `appointments` (`version`, `channel`, `checked_in_at`, `cancelled_by`), `appointment_items.staff_choice`, `resource_bookings`, `appointment_questions` (RLS, chỉ mục duy nhất một phần); sự kiện outbox `appointment.changed`, `appointment.cancelled` |
| BR-12, BR-59 | `appointment_items.price_vnd`; thời gian nằm ở `resource_bookings` |
| BR-13, BR-55 | `service_variants` |
| BR-14, BR-15 | `staff_profiles` (`bookable_online`, hai lớp hồ sơ) |
| BR-16, BR-17 | `otp_requests`, `customer_sessions` |
| BR-98 | `otp_requests`, `customer_sessions`, `customers` (`email`, mốc đồng ý), `appointments` (`mode`, `contact_name`, `contact_phone_e164`), `appointment_items.guest_name`, `booking_policies` (`otp_ttl_minutes`, `otp_max_attempts`), `tenant_slug_history` |
| BR-20, BR-21, BR-25 | `ledger_*`; unique `idempotency_key`; hai tài khoản ví |
| BR-104 | `ledger_accounts`, `ledger_transactions`, `ledger_entries` (trigger chỉ thêm, constraint trigger tổng bằng 0 và ví không âm, U `idempotency_key`, `reverses_entry_id`); ghi từ `LedgerService.post` cùng transaction với `payments`, `refunds`, `invoices`, `wallet_topups`, `wallet_withdrawals`, `package_sales`, `package_usages`, `package_refunds` |
| BR-105 | `wallet_settings`, `wallet_topups`, `wallet_withdrawals`; `payments` (`purpose = 'wallet_topup'`, `method = 'wallet'`, `topup_id`, `wallet_real_vnd`, `wallet_bonus_vnd`); `invoices.deposit_excess_vnd`; `ledger_accounts` ví; `audit_logs` (`wallet.topped_up`, `wallet.withdrawn`, `wallet.bonus_updated`, `wallet.topup_refunded`) |
| BR-22, BR-103 | `invoices` (`discount_*`, `package_vnd`, `deposit_vnd`, `version`), `invoice_lines` (`service`, `retail`, `customer_package_id`), `invoice_counters`, `payment_collections`, `payments` (`purpose = 'invoice'`, `collection_id`, `tendered_vnd`); sự kiện outbox `invoice.paid`; `audit_logs` (`invoice.discount_applied`, `payment.collected`, `payment.refunded`). Không có bảng khuyến mãi và voucher |
| BR-23, BR-24 | `booking_policies.refund_rules`, `appointments.refund_rules`, `appointments.cancelled_by`, `refunds` |
| BR-28, BR-107 | `refunds` (`payment_id?`, `invoice_id`, `invoice_line_id`, `package_usage_id`, `wallet_*_vnd`, `rejected_*`, `pay_failed_at`, `retry_count`; chỉ mục duy nhất một phần của buổi); `package_usages` (`reversed_at`, `reversed_by_refund_id`, chỉ mục duy nhất một phần); `ledger_transactions` (`invoice_refunded`, `package_session_reversed`), `ledger_entries.reverses_entry_id`; sự kiện outbox `refund.manual_approved`, `refund.approved`; `audit_logs` (`refund.requested`, `refund.approved`, `refund.rejected`, `refund.retried`) |
| BR-29, BR-102 | `services.deposit_vnd`, `appointments` (`deposit_vnd`, `refund_rules`, `hold_expires_at`, `awaiting_deposit`), `booking_policies` (`deposit_after_no_shows`, `forced_deposit_vnd`, `refund_rules`), `payments` (`purpose = 'deposit'`, RLS, policy `payments_webhook_read`, chỉ mục duy nhất một khoản cọc mỗi lịch), `refunds` (chỉ mục duy nhất một khoản hoàn tự động mỗi khoản); sự kiện outbox `payment.succeeded`, `refund.approved`, `refund.done`; `audit_logs` (`deposit.refunded`) |
| BR-26, BR-27 | `package_usages` (`reversed_at`), `customer_packages.unit_price_vnd` |
| BR-106 | `packages`, `package_settings`, `package_sales`, `customer_packages`, `package_usages`, `package_refunds`; `payments` (`purpose = 'package_sale'`, `package_sale_id`); `invoice_lines.customer_package_id`, `invoices.package_vnd`; `ledger_accounts` (`deferred_revenue` theo gói, `package_forfeited`); `audit_logs` (`package.created`, `package.updated`, `package.fee_updated`, `package.sold`, `package.sale_refunded`, `package.session_used`, `package.extended`, `package.refunded`) |
| BR-40 đến BR-42 | `commission_rules`, `commission_periods` |
| BR-56, BR-57 | `service_level_surcharges`, `service_prices`, `staff_levels`, `staff_profiles.level`; `appointment_items.staff_choice` |
| BR-58 | `branches.slot_step_minutes` |
| BR-97 | `appointments` (`held`, `hold_expires_at`, `hold_token_hash`), `appointment_items`, `resource_bookings` (`hold`, `expires_at`), `booking_policies` |
| BR-60, BR-61 | unique `(tenant_id, phone_e164)` |
| BR-62 | `customer_notes` |
| BR-63 | `audit_logs` (RLS, `app_user` chỉ `SELECT` và `INSERT`, trigger chặn `UPDATE` và `DELETE`) |
| BR-75 | `tenants.locked_at`, `platform_audit_logs` |
| BR-64 | `customers.data_consent_at`, `marketing_consent_at` |
| BR-72 | unique `tenants.slug`, `tenant_slug_history` |
| BR-73 | `users.password_hash` (kiểm lúc đặt) |
| BR-76 | `login_throttles`, `sessions` |
| BR-77 | `password_resets`, `sessions.revoked_at` |
| BR-74 | `email_verifications`, `users.email_verified_at`, `trial_claims` |
| BR-80 đến BR-88 | `plans`, `subscriptions`, `platform_payments` (T-17) |
| BR-93 | `branches.archived_at`, `opening_hours`, `special_days`, `special_day_hours`, `resource_types`, `resources.archived_at`, `resources.sort`, `resource_pauses`; `plans.limits` |
| BR-94 | `service_groups`, `services` (`archived_at`, `sort`, `bookable_online`), `service_variants` (`archived_at`, `sort`), `service_segments`, `segment_resource_types`, `variant_cleanups`, `service_prices`; constraint trigger của dãy đoạn |
| BR-35, BR-96 | `shifts`, `rota_days`; exclusion constraint chống ca chồng nhau; `opening_hours`, `special_days` cho giờ mở cửa và ngày đóng cửa |
| BR-78, BR-95 | `memberships` (`role`, `branch_id`, `staff_resource_id`, `disabled_at`), `invitations`, `staff_levels`, `staff_profiles`, `staff_skills`, `service_level_surcharges`, `resources` (loại nhân viên); `check` của vai trò kỹ thuật viên; chỉ mục duy nhất của lời mời đang chờ |

## 13. Câu hỏi còn mở

Mỗi câu có đề xuất. Khi chốt thì chuyển thành BR.

1. (đã bỏ, D-16: không còn đối tượng được phục vụ.)
2. **Nhận diện khách khi số điện thoại và email lệch nhau.** Email đã xác thực trỏ tới khách A, số điện thoại trùng khách B.
   - *Đề xuất:* email đã xác thực thắng, vì đó là thứ vừa được chứng minh. Số điện thoại mới được lưu cho khách A nếu A chưa có số. Nếu A đã có số khác thì ghi chú cho lễ tân, không tự đổi.
3. (đã chốt, BR-95.24: bỏ kỹ năng khi còn lịch sắp tới được; các lịch đó xử lý như nghỉ phép.)
4. (đã bỏ, BR-43: mỗi mục lịch hẹn có một người làm; mọi đoạn Làm chiếm loại nhân viên, BR-94.26.)
5. (đã chốt, BR-30, BR-100.21: lễ tân tạo thẳng lịch `confirmed`, không giữ chỗ; exclusion constraint vẫn chặn trùng.)
