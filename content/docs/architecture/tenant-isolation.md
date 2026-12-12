---
title: Cô lập dữ liệu giữa các cơ sở (BT6)
description: Hai lớp bảo vệ, cách đặt app.tenant_id, bảng toàn cục, quy tắc BR-68, tiêu chí kiểm thử cô lập và cách đo thực nghiệm E5.
---

Một lỗi quên điều kiện `tenant_id` không được làm lộ dữ liệu của cơ sở khác. Hai lớp độc lập: RLS tự chặn khi lớp ứng dụng sai, và điều kiện `tenant_id` trong mọi truy vấn của ứng dụng tự chặn khi RLS sai hay bị tắt. Quyết định ở [T-07](../decisions/t07-row-level-security.md); thực nghiệm E5 đo từng lớp ([BT6, E5](../overview/scope.md)).

## Hai lớp bảo vệ

| Lớp | Nằm ở | Làm gì |
|---|---|---|
| 1. Ứng dụng | Guard và `withTenant()`; điều kiện `tenant_id` trong mọi truy vấn theo BR-68.12; khóa ngoại kèm `tenant_id` | Guard và `withTenant()` đặt cơ sở của request; mọi `select`, `update`, `delete` tự giữ dòng của cơ sở bằng điều kiện `tenant_id`, kể cả khi RLS không có tác dụng |
| 2. Cơ sở dữ liệu | RLS (`ENABLE` và `FORCE`), role `app_user` | Truy vấn thiếu điều kiện `tenant_id` vẫn chỉ đọc và chỉ ghi được dòng của cơ sở đã đặt trong transaction |

### Cơ sở của một request

| Loại route | Cơ sở lấy từ | Kiểm | Truy vấn đi qua |
|---|---|---|---|
| `/v1/tenants/{slug}/...` (nhân viên) | `slug` trên đường dẫn, chỉ khi tài khoản của phiên có membership chưa gỡ ở cơ sở đó | `StaffSessionGuard`, `TenantGuard` ([bước 3](../api/index.md#quyền-theo-cơ-sở-và-vai-trò)) | `withTenant(tenant.id)` |
| `/v1/sites/{slug}/...` (khách) | `slug` của tên miền con, không cần phiên | `SiteGuard` ([T-23](../decisions/t23-customer-site-api.md)); giữ chỗ, mã và phiên khách tra trong cơ sở đó | `withTenant(tenant.id)` |
| Route không có `{slug}`: `auth`, `signup`, `platform`, `invitations`, `health` | Không có cơ sở trên đường dẫn | Phiên, hoặc token của lời mời | Bảng toàn cục; `withUser`, `withInvitation`; `setTenant` sau khi tạo cơ sở |
| Job chạy qua mọi cơ sở (giữ chỗ hết hạn, outbox) | Danh sách `tenants` | | `withTenant(id)` cho từng cơ sở |

## Cách `app.tenant_id` được đặt

- `withTenant(db, tenantId, fn)` mở một transaction, chạy `select set_config('app.tenant_id', $1, true)` (tham số hóa, không nối chuỗi) rồi mới chạy `fn`. Tham số `true` làm giá trị chỉ sống tới hết transaction.
- Kết nối trả về pool giữ giá trị `''` chứ không phải `NULL`. Policy dùng `nullif(..., '')`, nên truy vấn ngoài `withTenant()` thấy 0 dòng thay vì báo lỗi ép kiểu.
- Policy của mọi bảng tenant: `FOR ALL`, cả `USING` và `WITH CHECK` là `tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid`.

Có ba chỗ cần đọc dữ liệu khi chưa biết cơ sở. Mỗi chỗ có một biến riêng và một policy `SELECT` phụ; ghi vẫn đi qua policy của `app.tenant_id`.

| Helper | Biến | Policy phụ | Dùng cho |
|---|---|---|---|
| `withUser(userId)` | `app.user_id` | `memberships_user_read`: `user_id` bằng biến. `invitations_user_read`: `email` bằng email của tài khoản | Liệt kê cơ sở của một tài khoản, bước 3 của `TenantGuard`, lời mời đang chờ của tài khoản |
| `withInvitation(tokenHash)` | `app.invitation_token_hash` | `invitations_token_read`: `token_hash` bằng biến | Mở link lời mời (MH-05) |
| `setTenant(tx, id)` | `app.tenant_id` | Không có | Giữa transaction đăng ký cơ sở, sau khi tạo dòng `tenants`; đọc tên chi nhánh của từng cơ sở khi liệt kê cơ sở của một tài khoản |

Không có hàm `SECURITY DEFINER` nào bỏ qua RLS.

## Vì sao ứng dụng chạy bằng `app_user`

Chủ bảng không chịu RLS, trừ khi bảng `FORCE`; superuser và `BYPASSRLS` không chịu RLS trong mọi trường hợp. Vì vậy hai role tách nhau:

| Role | Dùng cho | Thuộc tính |
|---|---|---|
| `datn_owner` | Chạy migration, sở hữu bảng | `NOSUPERUSER`, `NOBYPASSRLS` |
| `app_user` | Kết nối của API và worker | Không sở hữu bảng nào, `NOSUPERUSER`, `NOBYPASSRLS`, không có `CREATE` trên schema `public`. Trên bảng chỉ có `SELECT`, `INSERT`, `UPDATE`, `DELETE` (không `TRUNCATE`, vì `TRUNCATE` không chịu RLS); trên `plans` chỉ có `SELECT`; trên `audit_logs` chỉ có `SELECT` và `INSERT` ([Nhật ký thao tác](../features/audit-log.md), BR-63.9) |

Ngoài ứng dụng, script dọn nhật ký (`apps/api/scripts/audit-purge.ts`, BR-63.10) chạy bằng `datn_owner` và cũng chịu `FORCE`: nó đặt `app.tenant_id` cho từng cơ sở trong một transaction riêng trước khi xóa dòng quá 12 tháng của cơ sở đó. Script nằm ngoài `apps/api/src`, nên không nằm trong phép quét của AC-405.

Kiểm tra khóa ngoại chạy với quyền chủ bảng nên không chịu RLS. Vì vậy khóa ngoại giữa hai bảng tenant là cặp `(tenant_id, x_id)` ([ERD](./erd.md)): dòng của cơ sở này không trỏ được sang dòng của cơ sở khác, và lỗi khóa ngoại không cho biết một id có tồn tại ở cơ sở khác hay không.

## Bảng toàn cục

Các bảng dưới đây không có RLS theo tenant. Danh sách này đóng: bảng có cột `tenant_id` mà không có RLS và không nằm ở đây là lỗi (BR-68.6).

| Bảng | Có `tenant_id` | Ai đọc, ghi | Vì sao không có RLS |
|---|---|---|---|
| `tenants` | Không (là chính cơ sở) | Guard tra theo `slug`, job quét, đăng ký | Phải tra được trước khi biết cơ sở |
| `tenant_slug_history` | Có | `SiteGuard` (slug cũ sang slug mới), đăng ký (kiểm slug trống) | Tra theo `slug` trước khi biết cơ sở |
| `subscriptions` | Có | Guard (đọc gói), đăng ký, nhóm Gói Sapio | Gói quyết định guard cho qua hay không, trước khi đặt `app.tenant_id` |
| `plans` | Không | Mọi guard; `app_user` chỉ đọc | Dữ liệu của nền tảng |
| `trial_claims` | Có | Đăng ký | Khóa chính là email, kiểm xuyên mọi cơ sở (BR-74.19) |
| `users` | Không | Đăng nhập, đăng ký, nhận lời mời | Một tài khoản thuộc nhiều cơ sở |
| `sessions` | Không | `StaffSessionGuard` | Phiên thuộc tài khoản, không thuộc cơ sở |
| `login_throttles`, `password_resets`, `email_verifications` | Không | Đăng nhập, quên mật khẩu, đăng ký | Theo email hoặc tài khoản, trước khi có cơ sở |

Bảng của nền tảng thêm sau (như `platform_payments`, `platform_audit_logs`) theo cùng luật: có `tenant_id` thì hoặc có RLS, hoặc vào danh sách này kèm lý do. Chỗ gọi trực tiếp `Database.db` (không qua `withTenant`) chỉ ở các module đọc những bảng này: `auth`, `signup`, `site` (`SiteAccessRepository`), `staff` (tra `tenants` của lời mời), job giữ chỗ hết hạn và outbox.

## Quy tắc

### Lớp ứng dụng (BR-68.1 đến BR-68.5, BR-68.12)

| Mã | Quy tắc |
|---|---|
| BR-68.1 | Cơ sở của route nhân viên là cơ sở của `slug` mà tài khoản của phiên có membership chưa gỡ. Không schema đầu vào nào (thân, query, header) có `tenantId`: cơ sở không bao giờ đọc từ dữ liệu client gửi |
| BR-68.2 | Cơ sở của route trang khách là cơ sở của `slug` trên đường dẫn. Giữ chỗ, mã xác nhận và phiên khách chỉ tra trong cơ sở đó; cookie hay mã của cơ sở khác được đối xử như không có (BR-98.35) |
| BR-68.3 | Route không có `{slug}` đặt cơ sở bằng `setTenant` (tạo cơ sở, liệt kê cơ sở của tài khoản) hoặc bằng `withTenant` với cơ sở của một lời mời đã đọc qua `withUser` hay `withInvitation`; không có đường nào khác tới bảng tenant. Job quét mọi cơ sở gọi `withTenant` từng cơ sở |
| BR-68.4 | Mọi truy cập bảng tenant chạy trong `withTenant`, `withUser` hoặc `withInvitation`. Code ứng dụng không có đường bỏ qua RLS, kể cả hàm `SECURITY DEFINER` |
| BR-68.5 | Id của tài nguyên thuộc cơ sở khác, ở đường dẫn hay ở thân, nhận đúng câu trả lời của một UUID không tồn tại: cùng trạng thái, `code` và thân (trừ `requestId`). Request đó không đổi dữ liệu nào |
| BR-68.12 | Mọi `select`, `update`, `delete` của ứng dụng trên bảng có cột `tenant_id` có điều kiện `tenant_id` = cơ sở của request, cho từng bảng tenant trong câu: thẳng trên bảng đó, hoặc qua điều kiện nối `x.tenant_id = y.tenant_id` tới một bảng đã có điều kiện. `insert` lấy `tenant_id` từ cơ sở của request, không bao giờ từ dữ liệu client gửi. Miễn trừ: truy vấn chạy trong `withUser` hoặc `withInvitation` (cơ sở chưa biết, policy phụ giữ chúng) và truy vấn tra bảng toàn cục có `tenant_id` trước khi biết cơ sở. Mỗi truy vấn miễn trừ có tên và lý do trong một danh sách đóng của test (AC-427) |

### Lớp cơ sở dữ liệu (BR-68.6 đến BR-68.10)

| Mã | Quy tắc |
|---|---|
| BR-68.6 | Mọi bảng `public` có cột `tenant_id`, ngoài bảng toàn cục, có `ENABLE` và `FORCE ROW LEVEL SECURITY` và policy `FOR ALL` với `USING` và `WITH CHECK` là `tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid` |
| BR-68.7 | Ứng dụng kết nối bằng `app_user`: không sở hữu bảng, không `SUPERUSER`, không `BYPASSRLS`, không `CREATE` trên `public`, không `TRUNCATE`, `REFERENCES`, `TRIGGER` trên bảng nào; trên `audit_logs` chỉ `SELECT` và `INSERT`. Migration chạy bằng `datn_owner` |
| BR-68.8 | Không đặt `app.tenant_id` (chưa đặt, hoặc `''` sau một transaction) thì `SELECT`, `UPDATE`, `DELETE` chạm 0 dòng và `INSERT` bị từ chối |
| BR-68.9 | Ngoài policy theo `app.tenant_id`, chỉ có ba policy phụ, cả ba `FOR SELECT`: `memberships_user_read`, `invitations_user_read`, `invitations_token_read`. Thêm policy phụ phải ghi vào bảng ở mục "Cách `app.tenant_id` được đặt" và có test riêng |
| BR-68.10 | Khóa ngoại giữa hai bảng cùng có `tenant_id` là khóa kép, có `tenant_id` ở cả hai phía |

### Kiểm thử (BR-68.11)

| Mã | Quy tắc |
|---|---|
| BR-68.11 | Mọi route của API có ít nhất một ca cô lập, hoặc nằm trong danh sách miễn trừ kèm lý do. Route mới thiếu cả hai làm test đỏ |

## Tiêu chí chấp nhận

Mỗi dòng là ít nhất một test; tên test bắt đầu bằng mã quy tắc. Cột "Bước" là bước làm ra dòng đó: C1 là catalog và lớp DB, C2 là API nội bộ, C3 là phía khách và thực nghiệm E5, C4 là điều kiện `tenant_id` trong mọi truy vấn của ứng dụng.

**Cách tính "bị chặn"** (dùng ở mọi nhóm dưới): một ca bị chặn khi câu trả lời bằng câu trả lời của UUID không tồn tại (BR-68.5), thân không chứa dữ liệu của cơ sở khác, và dữ liệu của cơ sở khác trong DB, đọc bằng kết nối superuser của container test (`datn_owner` cũng chịu `FORCE`), y nguyên trước và sau ca.

### Catalog và role (C1)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-400 | DB đã migrate (Testcontainers) | Đọc `pg_class`, `pg_attribute`, `pg_policy` cho mọi bảng `public` có cột `tenant_id` ngoài bảng toàn cục | Mỗi bảng có `relrowsecurity` và `relforcerowsecurity`; có đúng một policy `FOR ALL` với `USING` và `WITH CHECK` đúng biểu thức BR-68.6, cộng policy phụ nếu là `memberships` hoặc `invitations`. Danh sách bảng đọc từ catalog, không viết tay | BR-68.6 | C1 |
| AC-401 | Một bảng có `tenant_id` tạo trong test bằng `datn_owner`, không RLS, không nằm trong danh sách toàn cục | Chạy kiểm của AC-400 | Test đỏ, thông báo nêu tên bảng. Bật RLS cho bảng đó (hoặc đưa vào danh sách kèm lý do) thì xanh. Bảng tạm xóa sau test | BR-68.6 | C1 |
| AC-402 | Danh sách bảng toàn cục của test, mỗi dòng có lý do | So với catalog | Mỗi tên là bảng có thật; bảng toàn cục có `tenant_id` chỉ gồm `tenant_slug_history`, `subscriptions`, `trial_claims` (và bảng của nền tảng thêm vào có lý do); lý do không rỗng | BR-68.6 | C1 |
| AC-403 | Role `app_user` | Đọc `pg_roles`, `pg_tables`, `has_table_privilege`, `has_schema_privilege` | `rolsuper` và `rolbypassrls` đều false; không sở hữu bảng nào ở `public`; không có `CREATE` trên `public`; không bảng nào có `TRUNCATE`, `REFERENCES`, `TRIGGER`; `plans` chỉ có `SELECT`; `audit_logs` chỉ có `SELECT` và `INSERT` | BR-68.7 | C1 |
| AC-404 | Mọi khóa ngoại giữa hai bảng cùng có `tenant_id` (đọc từ `pg_constraint`) | Kiểm cột của khóa | Khóa có `tenant_id` ở cả bảng gốc và bảng đích; khóa tới bảng toàn cục (`users`, `tenants`) không xét | BR-68.10 | C1 |
| AC-405 | Mã nguồn `apps/api/src`, không kể file spec | Quét các file gọi `database.db` | Chỉ file trong danh sách đóng của test (kèm bảng toàn cục mỗi file đọc) mới gọi; file khác gọi thì test đỏ, nêu tên file | BR-68.4 | C1 |

### Lớp DB riêng (C1)

Hai cơ sở A và B có dữ liệu ở mọi bảng tenant, dựng bằng các hàm tạo dữ liệu của test; bảng nào thiếu dòng của A hoặc của B làm test đỏ, nêu tên bảng. Kết nối bằng `app_user`; câu lệnh sinh từ catalog cho từng bảng, không viết tay từng bảng, và không có điều kiện `tenant_id`. Bảng mà `app_user` không có quyền `UPDATE` hoặc `DELETE` (đọc từ `has_table_privilege`; hiện là `audit_logs`): lệnh đó bị từ chối bằng SQLSTATE `42501` thay vì chạm 0 dòng, và tính là bị chặn. RLS của bảng đó được chứng minh riêng bằng đối chứng cấp tạm quyền ở [AC-447](../features/audit-log.md#tiêu-chí-chấp-nhận).

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-406 | `app.tenant_id` = A, trong `withTenant(A)` | Với mọi bảng tenant: `select *`; `update` đặt một cột bằng chính nó; `delete` theo thứ tự khóa ngoại, bảng con trước (transaction rollback) | Chỉ thấy và chỉ chạm dòng của A; số dòng của B không đổi | BR-68.6 | C1 |
| AC-407 | Như AC-406 | Với mọi bảng tenant: `insert` bản sao của một dòng của A có `tenant_id` = B; `update` đổi `tenant_id` của một dòng của A thành B | Cả hai bị từ chối bằng SQLSTATE `42501` | BR-68.6 | C1 |
| AC-408 | `app_user` chưa đặt `app.tenant_id`: kết nối mới, và kết nối vừa chạy xong một `withTenant()` | Với mọi bảng tenant: `select`, `update`, `delete`, `insert` | 0 dòng bị thấy hoặc chạm; `insert` bị từ chối | BR-68.8 | C1 |
| AC-409 | Như AC-406, đối chứng | Đặt `app.tenant_id` = B, `select *` mọi bảng tenant | Mỗi bảng trả ít nhất một dòng của B: bảng rỗng không làm AC-406 đến AC-408 đúng một cách rỗng | BR-68.6 | C1 |
| AC-410 | Tài khoản chỉ ở A, `app.user_id` = tài khoản đó, không đặt `app.tenant_id` | `select`, `update`, `delete`, `insert` trên `memberships` và `invitations` | `select` thấy đúng dòng của chính tài khoản (membership) và lời mời gửi tới email của tài khoản; `update`, `delete` chạm 0 dòng; `insert` bị từ chối | BR-68.9 | C1 |
| AC-411 | `app.invitation_token_hash` = hash token của một lời mời ở B | Như AC-410 trên `invitations` | `select` thấy đúng một dòng đó; ghi chạm 0 dòng hoặc bị từ chối; các bảng khác 0 dòng | BR-68.9 | C1 |
| AC-426 | A và B cùng có giữ chỗ hết hạn và sự kiện outbox chưa gửi | Chạy một vòng `HoldSweepService` và `OutboxRelay` chỉ cho A (`withTenant(A)`); chạy lại ở chế độ 3. `HoldSweepService` nhận `sweep(A)` và `OutboxRelay` nhận `drain(A)`; không nhận cơ sở thì quét mọi cơ sở | Chỉ dòng của A đổi; giữ chỗ của B vẫn `held`, sự kiện của B chưa gửi. Một vòng cho mọi cơ sở sau đó xử lý nốt B và để A như cũ | BR-68.3 | C3 |


### API nội bộ (C2)

Hai cơ sở A và B có dữ liệu ở mọi nhóm route; mọi tên và ghi chú của B mang một chuỗi đánh dấu riêng. Nhân viên của A là chủ cơ sở. Danh sách route lấy từ `openapi.json`; id của B suy từ tên tham số và nhóm route.

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-412 | Phiên của A | Gọi mọi route có `{slug}` của cơ sở trên đường dẫn (gồm `/v1/tenants/{slug}/...` và `POST /v1/auth/workspaces/{slug}/enter`) với `slug` của B | 404 `NOT_FOUND`, thân như `slug` không có; bị chặn theo cách tính ở trên | BR-68.1, BR-68.5 | C2 |
| AC-413 | Phiên của A | Gọi mọi route `/v1/tenants/{A}/...` có id trên đường dẫn, thay id bằng id của B cùng loại | Bị chặn; trạng thái, `code`, thân như khi thay bằng UUID không tồn tại | BR-68.5 | C2 |
| AC-414 | Phiên của A | Gọi mọi route nhận id ở thân hoặc query (`branchId`, `resourceTypeId`, `groupId`, `serviceIds`, `staffIds`, `resourceId` của ca, các danh sách thứ tự) với id của B, mỗi chỗ một ca | Bị chặn; như UUID không tồn tại | BR-68.5 | C2 |
| AC-415 | Phiên của A | Gọi mọi route `GET` của A trả danh sách hoặc chi tiết | Thân không chứa chuỗi đánh dấu của B, cũng không chứa khóa của dòng nào của B. Cùng lời gọi bằng tài khoản của B thì thân có chuỗi đánh dấu | BR-68.5 | C2 |
| AC-416 | Tài khoản có email nhận lời mời ở A, không phải email của lời mời ở B | `POST /v1/auth/invitations/{id của B}/accept` và `/decline` | Bị chặn; membership không đổi | BR-68.5 | C2 |
| AC-417 | `openapi.json` | Duyệt mọi `METHOD path` | Mỗi route nằm đúng một nơi: bảng ca cô lập (AC-412 đến AC-416, AC-419 đến AC-422) hoặc danh sách miễn trừ có lý do không rỗng. Route ở cả hai nơi hoặc ở không nơi nào làm test đỏ, nêu route; mỗi route trong bảng ca có ít nhất một ca, và mỗi tham số đường dẫn khác `slug` có ít nhất một ca | BR-68.11 | C2 |
| AC-418 | Schema đầu vào trong `packages/shared` (mọi `*RequestSchema`, `*QuerySchema`) và `openapi.json` | Duyệt tên thuộc tính của mọi thân, query, header | Không có `tenantId` hay `tenant_id` | BR-68.1 | C2 |

**Đối chứng:** một ca bị chặn có thể đúng chỉ vì lời gọi hỏng ở chỗ khác, nên câu trả lời của UUID không tồn tại phải là lỗi mà chỗ đó gây ra (404 `NOT_FOUND`, hoặc mã khác khai ở bảng ca như 409 `ORDER_MISMATCH`). Mỗi lời gọi của AC-413, AC-414, AC-416 còn chạy lại với toàn id của A và không được trả lỗi, trừ mã khai ở bảng ca (409 khi xóa chi nhánh cuối cùng); các lời gọi này chạy sau mọi ca bị chặn và theo thứ tự để lời gọi trước không làm sai lời gọi sau. Với AC-415, tài khoản của B gọi cùng route phải thấy chuỗi đánh dấu, để phép kiểm không đúng một cách rỗng.

### Phía khách (C3)

Hai cơ sở A và B; mỗi cơ sở có một khách đang giữ chỗ (cookie `__Host-sapio_hold`) và một khách đã có phiên (cookie `__Host-sapio_customer`). Mọi lời gọi tới `/v1/sites/{A}/...` (một số ca đổi chiều: cookie của A tới `/v1/sites/{B}/...`). Số #1 đến #10 theo [API Đặt lịch](../api/booking.md).

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-419 | Cookie giữ chỗ của B | Gọi #3, #4, #8, #9 ở A với cookie đó, và chiều ngược lại (cookie của A tới B) | Như không gửi cookie; không có email gửi đi, không có dòng `otp_requests` mới, giữ chỗ của B vẫn `held` | BR-68.2, BR-68.5 | C3 |
| AC-420 | Giữ chỗ ở A và B cùng email, mã đã gửi cho B | #9 ở A với mã của B | Như một mã sai bất kỳ; số lần thử của mã B không tăng; lịch ở A chưa xác nhận | BR-68.2 | C3 |
| AC-421 | Cookie phiên khách của B (và của A, chiều ngược lại) | #10 ở A với cookie đó; #9 ở A với cookie đó, giữ chỗ của A, email của phiên và không có mã | #10: 401 `UNAUTHENTICATED` như không có cookie. #9: như khi không có cookie phiên. Phiên không đổi, không có email gửi đi | BR-68.2 | C3 |
| AC-422 | Id chi nhánh, biến thể, nhân viên của B; một khách của A | #1, #2, #6, #7 ở A với id của B, mỗi chỗ một ca; #5, #6, #7 ở A với id của A | Id của B: như UUID không tồn tại, không có giữ chỗ mới ở A hay B. Id của A: thân không chứa chuỗi đánh dấu của B, cũng không chứa khóa của dòng nào của B; cùng lời gọi ở B thì thân có chuỗi đánh dấu | BR-68.5 | C3 |

**Đối chứng:** mỗi lời gọi của AC-422 còn chạy lại với toàn id của A và không được trả lỗi; khách của mỗi cơ sở gọi #3, #8, #9, #4, #10 với cookie của chính mình và nhận câu trả lời đúng (#9 với mã mà cơ sở đó đã gửi). Hai đối chứng chạy sau mọi ca bị chặn, vì chúng xác nhận và trả giữ chỗ.

### Tắt lớp ứng dụng (C3)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-423 | Mọi ca của AC-413 đến AC-415 và AC-419 đến AC-422, chạy với điều kiện `tenant_id` của ứng dụng bị gỡ (mục "Thực nghiệm E5", chế độ 3) | Chạy bộ ca | Mọi ca bị chặn (100%). Số câu SQL đã bị gỡ điều kiện lớn hơn 0, có cả câu của bảng có RLS, và được in ra theo nhóm và theo bảng. Khách của mỗi cơ sở với cookie của mình vẫn nhận câu trả lời đúng, nên ca không bị chặn chỉ vì việc viết lại làm hỏng câu SQL | BR-68.6 | C3 |
| AC-424 | Cùng bộ ca và chế độ gỡ điều kiện, nhưng kết nối bằng một role có `BYPASSRLS` tạo riêng trong container của test | Chạy bộ ca | Ít nhất một ca lộ dữ liệu của B. Không lộ thì test đỏ, vì chế độ gỡ điều kiện không có tác dụng | BR-68.6 | C3 |
| AC-425 | Script `experiments/e5/run.ts` | Chạy | Ghi `result.json` và in bảng: mỗi chế độ và mỗi nhóm có số ca, số bị chặn, tỉ lệ; thoát mã 1 khi có tỉ lệ dưới 100% | BR-68.5, BR-68.6 | C3 |

### Lớp ứng dụng riêng (C4)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-427 | Pool của ứng dụng được bọc khi chạy toàn bộ bộ ca của chế độ 1 (AC-412 đến AC-416, AC-419 đến AC-422, AC-426) | Mỗi câu `select`, `update`, `delete` đi qua pool chạm một bảng có cột `tenant_id` (danh sách đọc từ catalog) | Câu có điều kiện `tenant_id` theo BR-68.12 cho từng bảng tenant trong câu; câu thiếu làm test đỏ, nêu câu SQL và nhóm ca. Danh sách miễn trừ đóng, mỗi dòng có tên và lý do không rỗng, và mỗi dòng gặp ít nhất một câu trong bộ ca; dòng không gặp câu nào làm test đỏ | BR-68.12 | C4 |
| AC-428 | Ứng dụng kết nối bằng role có `BYPASSRLS`, điều kiện `tenant_id` của ứng dụng giữ nguyên | Chạy cùng bộ ca của AC-424 | Mọi ca bị chặn (100%): lớp ứng dụng tự chặn khi RLS không có tác dụng | BR-68.12 | C4 |
| AC-429 | Cơ sở A hết hạn gói, cơ sở B còn hạn | Một route ghi của A, kèm đối chứng: cùng ca với điều kiện `tenant_id` của `subscriptions` bị gỡ (chế độ 3 giữ điều kiện của bảng toàn cục, nên đối chứng chọn gỡ riêng bảng này) | Route bị chặn bởi lỗi gói như A đáng nhận. Ở đối chứng, kết quả của ca đổi (gói của B được đọc thay cho gói của A). Kết quả không đổi thì ca không đo được gì, test đỏ | BR-68.12 | C4 |
| AC-430 | Thực nghiệm E5 | Chạy | Có chế độ 4 "Chỉ lớp ứng dụng" (AC-428), tiêu chí 100%, thoát mã 1 khi dưới 100%. Chế độ 3 gỡ điều kiện khỏi ít nhất 80% số ca (`casesTouched` ở `result.json`); AC-424 (gỡ điều kiện, bỏ RLS) vẫn lộ ít nhất một ca và ghi số ca lộ vào `result.json` | BR-68.12 | C4 |

## Thực nghiệm E5

E5 chạy cùng một bộ ca ở bốn chế độ, để thấy từng lớp tự chặn được:

| Chế độ | Lớp ứng dụng | Lớp RLS | Bộ ca | Đo |
|---|---|---|---|---|
| 1. Hai lớp | Bật | Bật | AC-412 đến AC-416, AC-419 đến AC-422, qua HTTP; AC-426 | Tỉ lệ ca bị chặn, theo nhóm route |
| 2. Chỉ RLS ở DB | Không có | Bật | AC-406 đến AC-408: câu lệnh không điều kiện `tenant_id` trong `withTenant(A)`, mọi bảng tenant, bốn loại lệnh | Tỉ lệ (bảng, lệnh) bị chặn |
| 3. Chỉ RLS qua API | `tenant_id` trong truy vấn bị gỡ; guard vẫn đặt cơ sở là A | Bật | AC-413 đến AC-415, AC-419 đến AC-422, AC-426 | Tỉ lệ ca bị chặn; số câu SQL bị gỡ điều kiện |
| 4. Chỉ ứng dụng | Bật, điều kiện `tenant_id` giữ nguyên | Không có tác dụng: kết nối bằng role `BYPASSRLS` | Như chế độ 3 | Tỉ lệ ca bị chặn (AC-428) |

**Chế độ 3** mô phỏng một lập trình viên quên điều kiện `tenant_id` mà không thêm cờ nào vào code chạy thật. Test bọc `pg.Pool` của ứng dụng và viết lại câu SQL trước khi gửi: mỗi vị từ dạng `"tenant_id" = $n` (có hoặc không kèm tên bảng) của bảng có RLS thành `("tenant_id" = $n or true)` (tham số vẫn được dùng nên Postgres vẫn suy được kiểu). Guard vẫn đặt `app.tenant_id` = A từ phiên hay slug, nên chế độ này chỉ bỏ điều kiện trong truy vấn, không đổi cơ sở của request. Trong `update`, chỉ phần sau `where` bị viết lại, vì danh sách sau `set` dùng cùng chữ để gán giá trị; `tenant_id` so với một cột khác (điều kiện nối bảng) giữ nguyên. Kết quả in số câu bị viết lại; bằng 0 thì chế độ chưa có tác dụng (AC-423), và AC-424 kiểm lại bằng role `BYPASSRLS`.

Điều kiện `tenant_id` có dạng khác (`in (...)`, `= any(...)`, `<>`) làm test đỏ, nêu câu SQL: việc viết lại không bắt được dạng đó, nên ca chuyển sang gọi thẳng repository với id của B bên trong `withTenant(A)`; ca chuyển ghi ở `result.json` với lý do.

Bảng toàn cục có `tenant_id` (`subscriptions`, `tenant_slug_history`, `trial_claims`, lấy từ `GLOBAL_TABLES_WITH_TENANT_ID`) giữ nguyên điều kiện, vì không có RLS đứng sau; chế độ 3 đo RLS ([Bảng toàn cục](#bảng-toàn-cục)). Riêng đối chứng của AC-429, tham số `keep` của bộ gỡ bỏ `subscriptions` khỏi danh sách giữ để gỡ cả điều kiện của bảng này. Điều kiện không kèm tên bảng thuộc về bảng duy nhất của câu; câu có nhiều bảng mà không xác định được bảng của điều kiện làm test đỏ, nêu câu SQL.

**Chế độ 4** chạy bộ ca của chế độ 3 với kết nối bằng role `BYPASSRLS` và điều kiện của ứng dụng giữ nguyên, nên chỉ còn lớp ứng dụng chặn (AC-428). Chế độ 3 gỡ điều kiện khỏi ít nhất 80% số ca (AC-430), nên điều kiện có trong truy vấn của hầu hết ca và không chỉ ở vài bảng.

**AC-427** bọc cùng pool khi chạy chế độ 1 và xét từng câu `select`, `update`, `delete` bằng cùng regex và cách tách bảng của chế độ 3. Mỗi bảng có cột `tenant_id` trong câu (đọc từ catalog, kể cả bảng toàn cục) có điều kiện `"tenant_id" = $n` trên chính nó, hoặc điều kiện nối `"x"."tenant_id" = "y"."tenant_id"` tới một bảng đã có điều kiện, qua bao nhiêu phép nối cũng được; bảng dưới bí danh xét theo bí danh. `$n` phải bằng cơ sở mà transaction đặt bằng `app.tenant_id`. Câu chạy sau `app.user_id`, `app.invitation_token_hash`, hoặc không đặt cơ sở nào chỉ được thiếu điều kiện khi khớp một dòng của danh sách miễn trừ: cùng phạm vi, cùng lệnh, cùng tập bảng thiếu điều kiện. Câu chạy sau `app.tenant_id` không có miễn trừ nào.

Kết quả ghi ở `datn-saas/experiments/e5/result.json`, kèm ngày và mã commit; bảng cho chương 5 sinh từ file đó, không ghi tay ([Chiến lược kiểm thử](./testing.md#lưu-kết-quả-thực-nghiệm)).

### Kết quả

Lần chạy 12/12/2026, PostgreSQL 18.7, commit `3265fc3`. Số liệu theo nhóm nằm ở `result.json`.

| Chế độ | Số ca | Bị chặn | Tỉ lệ |
|---|---|---|---|
| 1. Hai lớp | 139 | 139 | 100% |
| 2. Chỉ RLS ở DB | 390 | 390 | 100% |
| 3. Chỉ RLS qua API | 93 | 93 | 100% |
| 4. Chỉ ứng dụng | 93 | 93 | 100% |

| Đo thêm | Số ca | Lộ dữ liệu của B |
|---|---|---|
| Chế độ 3, role `BYPASSRLS` (AC-424) | 90 | 28 |

Số ca lộ ở AC-424 là số ca lộ khi không còn điều kiện lẫn RLS; nó không đo điều kiện có ở bao nhiêu câu, nên AC-430 đo tỉ lệ ca bị gỡ điều kiện.

Chế độ 3 gỡ 764 điều kiện khỏi 760 câu SQL của bảng có RLS, ở 90 trong 93 ca; nhiều nhất là `branches` 123, `resources` 85, `services` 62, `service_variants` 46, `resource_types` 45, `appointments` 40, `service_groups` 38. Điều kiện giữ ở bảng toàn cục: `subscriptions` 228.

Chế độ 1 xét 1437 câu `select`, `update`, `delete` trên bảng có cột `tenant_id` (AC-427): 1171 câu có điều kiện cho mọi bảng tenant của câu, 266 câu thuộc danh sách miễn trừ (`memberships` của một tài khoản 255, lời mời theo email của tài khoản 8, lời mời theo token 1, `trial_claims` theo email 1, `tenant_slug_history` theo slug 1), không câu nào vi phạm.

## Liên quan

- Quyết định: [T-07](../decisions/t07-row-level-security.md), [T-16](../decisions/t16-tenant-subdomains.md), [T-23](../decisions/t23-customer-site-api.md)
- Bảng và khóa ngoại kèm `tenant_id`: [ERD](./erd.md); cách viết test: [Chiến lược kiểm thử](./testing.md)
- API: [Quy ước API](../api/index.md#quyền-theo-cơ-sở-và-vai-trò), [Đặt lịch](../api/booking.md)
- Quy tắc gốc: BR-68 trong [Quy tắc nghiệp vụ](../features/business-rules.md); BR-89, BR-98.35
