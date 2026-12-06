# Kế hoạch: tìm giờ và giữ chỗ (BT2)

Đặc tả chính thức:

- Nghiệp vụ, quy tắc BR-97.1 đến 97.19, tiêu chí AC-300 đến AC-343: `content/docs/features/booking.md`
- API: `content/docs/api/booking.md`; quy ước chung `content/docs/api/index.md`
- Bảng: `content/docs/architecture/erd.md` mục 3, 7, 10, 11
- Lõi: `content/docs/architecture/availability-algorithm.md` (mục 2.3 cho đầu vào, mục "Đầu vào và đầu ra")
- Quyết định: T-23 (`decisions/t23-customer-site-api.md`), T-07, T-16
- Cách viết test, thực nghiệm E2: `content/docs/architecture/testing.md`, `content/docs/overview/scope.md`

Kế hoạch này chỉ chia việc. Trang nào ở trên nói khác kế hoạch thì làm theo trang đó, và báo lại.

## Chia bước

| Bước | Repo, nhánh | Nội dung | AC |
| ---- | ----------- | -------- | -- |
| K0 | `datn-docs`, `docs/holds-spec` | Đặc tả: trang tính năng, trang API, T-23, ERD, kế hoạch này | |
| K1 | `datn-saas`, `feat/holds-schema`; `datn-docs`, `docs/holds-k1` | Bảng `booking_policies`, `appointments`, `appointment_items`, `resource_bookings`; exclusion constraint, RLS, trigger; lưới 15, 30, 60 | AC-342, 343 và test schema |
| K2 | `datn-saas`, `feat/holds-input`; `datn-docs`, `docs/holds-k2` | Lõi thêm `checkStaggeredStarts`, `bookingRows`; dựng đầu vào từ DB; dịch vụ tìm giờ gọi được từ test | AC-307 đến 319 |
| K3 | `datn-saas`, `feat/holds-api`; `datn-docs`, `docs/holds-k3` | `SiteGuard`, bốn endpoint, giới hạn theo IP, job dọn, gợi ý khi trùng, E2 | AC-300 đến 306, 320 đến 341 |

K1, K2, K3 nối tiếp: mỗi bước tách từ `main` sau khi bước trước đã merge.

Chưa làm trong BT2: đơn nghỉ phép, xác nhận bằng mã email, bảng `customers`, đặt cọc, lễ tân tạo lịch, giao diện.

## K1. Bảng

- Migration theo đúng ERD: `booking_policies` (ba cột của BT2, mặc định 120, 30, 10; điền dòng cho cơ sở có sẵn; bước tạo cơ sở ở đăng ký tạo luôn dòng này), check của `branches.slot_step_minutes`, `appointments`, `appointment_items`, `resource_bookings`.
- Exclusion constraint `resource_bookings_no_overlap`, khóa ngoại kèm `tenant_id`, chỉ mục ở ERD mục 10, RLS ENABLE và FORCE, trigger kỹ năng của `appointment_items`.
- Test schema (Testcontainers): ràng buộc chặn và cho qua đúng; RLS chéo cơ sở; mặc định của `booking_policies`.

### Xong khi

- [ ] `pnpm lint && pnpm typecheck && pnpm test && pnpm test:integration` qua.
- [ ] AC-342, AC-343 có test.

## K2. Dựng đầu vào

- Lõi: `checkStaggeredStarts(req, starts)` và `bookingRows(variant, slot)` theo mục "Đầu vào và đầu ra"; bản vét cạn `bruteStaggeredStarts`; thuộc tính so với bản vét cạn và với `findStaggeredGroupSlots` trên lưới.
- `apps/api`: phần đọc DB (repository) và một hàm thuần dựng `MultiRequest` từ dữ liệu đã đọc (BR-97.4 đến 97.6), đổi giờ địa phương sang phút như `shifts/domain/local-time.ts`; dịch vụ tìm giờ (BR-97.7, 97.8) chưa có controller.
- Test tích hợp: ghi bối cảnh A, B vào DB, chạy VD1 đến VD15 qua dịch vụ tìm giờ, so với lõi gọi trực tiếp.

### Xong khi

- [ ] Như K1, cộng E1 vẫn 0 sai lệch.
- [ ] AC-307 đến AC-319 có test (qua dịch vụ, chưa qua HTTP).

## K3. API, job, E2

- `SiteGuard` và decorator `@SiteBooking()` (T-23), bốn endpoint của trang API, cookie giữ chỗ, giới hạn Redis theo IP và cơ sở.
- Giữ chỗ trong một transaction theo BR-97.9; gợi ý theo BR-97.13; giá theo BR-97.14.
- Job BullMQ lặp mỗi phút (BR-97.17).
- E2: 100 request song song, ghi kết quả vào `experiments/e2/`.

### Xong khi

- [ ] Như K1, cộng `pnpm test:e2e`.
- [ ] AC-300 đến AC-306, AC-320 đến AC-341 có test; E2: đúng 1 thành công.
- [ ] `pnpm sync:openapi` ở `datn-docs`, trang tham chiếu API của nhóm có đủ bốn endpoint.

## Prompt K1

````text
Bước K1 của BT2: bảng cho lịch hẹn, mục, đặt chỗ tài nguyên và chính sách đặt lịch. Chỉ có migration, schema Drizzle và test; chưa có API.

## Đọc trước
- `datn-docs/sessions/plans/holds.md` (kế hoạch này).
- `datn-docs/content/docs/architecture/erd.md`: mục 3 (`booking_policies`, `branches`), mục 7, mục 10 (exclusion constraint, khóa ngoại kèm tenant, trigger, chỉ mục, RLS), mục 11 (vòng đời).
- `datn-docs/content/docs/features/booking.md`: BR-97.10, 97.15, 97.17, 97.19; AC-342, AC-343.
- T-23 (`decisions/t23-customer-site-api.md`), T-07.
- Code đang có: `apps/api/src/database/schema.ts`, các migration `*_shifts_tables` và `*_shifts_constraints` (cách tách bảng và ràng buộc viết tay), `test/integration/shifts-schema.int-spec.ts`, `test/integration/booking-spike.int-spec.ts`, phần tạo cơ sở ở `apps/api/src/signup`.

## Nhánh
- `datn-saas`: `feat/holds-schema`; `datn-docs`: `docs/holds-k1`. Tách cả hai từ `main` mới nhất của remote GitHub.
- Commit theo từng việc, không cần hỏi từng commit. Push và mở hai PR. Không merge.

## Phạm vi
- **Không làm:** API, job, dựng đầu vào, giao diện, `customers`, `leave_requests`, các cột của `booking_policies` ngoài ba cột dưới đây.
- Không thêm thư viện. Không sửa migration đã commit.

## Bảng
- `booking_policies`: `tenant_id` PK, `min_lead_minutes` (mặc định 120), `max_days_ahead` (30), `hold_minutes` (10), `updated_at`. Check giá trị dương. Migration điền một dòng mặc định cho mỗi cơ sở có sẵn. Bước tạo cơ sở ở đăng ký tạo luôn dòng này, cùng transaction.
- `branches.slot_step_minutes`: check `in (15, 30, 60)` (BR-97.19). Dữ liệu có sẵn đều là 15.
- `appointments`, `appointment_items`, `resource_bookings` đúng cột ở ERD mục 7, gồm `hold_token_hash` (unique trên các dòng khác rỗng).
  - `status` của lịch hẹn theo ERD mục 11 (`held`, `awaiting_deposit`, `confirmed`, `checked_in`, `in_service`, `completed`, `no_show`, `cancelled`, `expired`); `channel` (`online`, `walk_in`, `phone`, `chatbot`); `staff_choice` (`any`, `chosen`); `kind` (`prep`, `work`, `wait`, `cleanup`); trạng thái đặt chỗ (`hold`, `active`, `released`). Viết như các cột liệt kê đang có trong `schema.ts` (`text` cùng check `inList`).
  - Check: `starts_at < ends_at` ở cả ba bảng; `held` thì `hold_expires_at` không rỗng; đặt chỗ `hold` thì `expires_at` không rỗng; `price_vnd` theo luật giá đang có; `position` từ 1 đến 4.
- Ràng buộc viết tay ở migration riêng: `resource_bookings_no_overlap` như ERD mục 10; khóa ngoại kèm `tenant_id` cho mọi quan hệ; trigger trên `appointment_items`: `staff_resource_id` thuộc loại `is_staff` và có dòng `staff_skills` cho dịch vụ của biến thể (BR-03).
- Chỉ mục: `resource_bookings (tenant_id, resource_id, starts_at)`, `appointments (tenant_id, branch_id, starts_at)`, `appointments (hold_expires_at) where status = 'held'`.
- RLS ENABLE và FORCE cho bốn bảng, policy theo `app.tenant_id` như các bảng đang có (T-07).

## Test (viết test trước)
- `test/integration/holds-schema.int-spec.ts`, kết nối bằng `app_user`:
  - BR-01: hai đặt chỗ `hold` hoặc `active` chồng nhau trên một tài nguyên bị chặn với đúng tên ràng buộc; chạm nhau (`[09:00, 09:45)` và `[09:45, 10:30)`) thì được; một bên `released` thì được; khác tài nguyên thì được.
  - BR-01: 20 transaction song song chèn cùng một khoảng trên một tài nguyên, đúng 1 thành công.
  - BR-03: trigger chặn mục xếp cho người không có kỹ năng, và cho tài nguyên không phải nhân viên.
  - RLS: với `app.tenant_id` của `la-sen` không đọc, không ghi được dòng của `toc-may` ở cả bốn bảng.
  - Check của trạng thái và thời gian: một test cho mỗi check.
  - AC-342 (lưới) và AC-343 (dòng mặc định cho cơ sở có sẵn và cơ sở mới đăng ký).
- Tên test bắt đầu bằng mã BR khi kiểm quy tắc nghiệp vụ.

## datn-docs
- Chỗ nào ERD hay trang tính năng buộc phải khác khi viết migration thì sửa trang đó và ghi lý do trong PR.
- Thêm mục tiến độ vào `sessions/progress/2026-12.md`.

## Xong khi
- [ ] `pnpm lint && pnpm typecheck && pnpm test && pnpm test:integration` qua.
- [ ] AC-342, AC-343 có test; test schema có đủ các ý ở trên.
- [ ] Hai PR đều có mục "Tự quyết".
````

## Prompt K2

````text
Bước K2 của BT2: lõi thêm hai hàm, dựng đầu vào cho lõi từ DB, và dịch vụ tìm giờ gọi được từ test. Chưa có controller, guard, giữ chỗ hay job.

## Đọc trước
- `datn-docs/sessions/plans/holds.md`: mục K2.
- `datn-docs/content/docs/features/booking.md`: BR-97.2 đến 97.8, BR-97.10 (để hiểu `bookingRows` dùng vào đâu), AC-307 đến AC-319, cùng đoạn bối cảnh A, B ở đầu mục tiêu chí chấp nhận.
- `datn-docs/content/docs/api/booking.md`: "Thứ tự chung" và "#1 Tìm giờ" (dạng trả về).
- `datn-docs/content/docs/architecture/availability-algorithm.md`: mục 4 (bối cảnh A, B, VD1–VD10), mục 6 (VD11–VD15, 6.2, 6.5, 6.8), bảng "Đầu vào và đầu ra".
- Code đang có: `packages/scheduling-core/src` (`multi.ts`, `brute-multi.ts`, `candidates.ts`, `types.ts`, `test-support/`), `apps/api/src/shifts` (`domain/local-time.ts`, `blocksOnDay` của `shifts.repository.ts`), `apps/api/src/branch-settings`, `apps/api/src/services`, `apps/api/src/staff`, `test/support/*-world.ts`, `test/support/fake-clock.ts`.

## Nhánh
- `datn-saas`: `feat/holds-input`; `datn-docs`: `docs/holds-k2`. Tách cả hai từ `main` mới nhất của remote GitHub (`git fetch origin main` ở datn-docs).
- Commit theo từng việc. Push và mở hai PR. Không merge.

## Phạm vi
- **Không làm:** controller, `SiteGuard`, giữ chỗ, giá, gợi ý khi trùng, giới hạn theo IP, job, migration mới.
- Không thêm thư viện. Không đổi kết quả của các hàm lõi đang có: test B1, B2 không sửa.

## 1. Lõi (`packages/scheduling-core`)
- `checkStaggeredStarts(req, starts)` đúng như bảng "Đầu vào và đầu ra":
  - Mỗi mục một giờ. Không đòi lưới. Mỗi giờ nằm trong `day` và trong `policy` (kênh `online`).
  - Giờ muộn nhất trừ giờ sớm nhất không quá 60 phút.
  - Gán theo thứ tự 6.2, dùng chung phần quay lui với `findStaggeredGroupSlots` nếu được.
  - Trả `MultiSlot` với `start` là giờ sớm nhất, `finish` là giờ xong muộn nhất; `null` nếu không đặt được.
- `bookingRows(variant, slot)`: mỗi đoạn một dòng `{ resourceId, kind, interval }` trên từng tài nguyên đoạn đó chiếm (theo `slot.assignment`), cùng một dòng `cleanup` cho mỗi dọn dẹp. Khoảng tính từ `slot.origin`.
- Bản vét cạn `bruteStaggeredStarts` ở `brute-multi.ts`.
- Test:
  - Ví dụ tay: Nhuộm ngắn lúc 09:00 ra đúng các dòng của AC-322; VD15 với giờ của gợi ý đầu.
  - Thuộc tính (300 kịch bản):
    - `checkStaggeredStarts` bằng `bruteStaggeredStarts` ở dãy giờ bất kỳ.
    - Mọi gợi ý của `findStaggeredGroupSlots` qua được `checkStaggeredStarts` với đúng các giờ của nó.
    - Cùng `starts` như nhau cho mọi mục thì kết quả trùng `checkGroupStart`.
    - Hợp các dòng `bookingRows` của một `MultiSlot` không chồng nhau trên cùng tài nguyên và nằm trong `free`.
- Xuất hai hàm ở `index.ts`; cập nhật bảng "Đầu vào và đầu ra" nếu chữ ký khác.

## 2. Dựng đầu vào (`apps/api`, thư mục mới `src/booking`)
- **Repository** (Drizzle, qua `withTenant()`) đọc cho một chi nhánh và một ngày:
  - chi nhánh (bước lưới, múi giờ);
  - `booking_policies`;
  - giờ mở cửa hoặc ngày đặc biệt;
  - tài nguyên đang dùng theo `sort`;
  - tạm ngưng;
  - ca của ngày nếu đã xếp ca;
  - hồ sơ nhân viên (cấp, nhận đặt online, đang nhận khách ở chi nhánh), `staff_skills`;
  - biến thể với đoạn, loại tài nguyên của đoạn, dọn dẹp;
  - `resource_bookings` trạng thái `hold` hoặc `active` chồng lên ngày.
  - Dùng lại truy vấn đang có (`blocksOnDay`…) thay vì viết lại.
- **Hàm thuần** ở `src/booking/domain` dựng `MultiRequest` từ dữ liệu đã đọc, đúng BR-97.4 đến 97.6:
  - Giờ địa phương đổi sang phút bằng `local-time.ts`.
  - `policy`: `minNoticeMinutes = min_lead_minutes`, `maxAdvanceDays = max_days_ahead`.
  - `channel = 'online'`.
  - Bước "trừ nghỉ phép" là một hàm riêng, hiện chưa trừ gì vì chưa có bảng nghỉ phép (quyết định M), ghi chú chỗ này.
  - Test đơn vị cho hàm thuần: ngày đặc biệt có khung và không khung, ngày chưa xếp ca, người không có khung, tạm ngưng, giữ chỗ quá hạn vẫn được đưa vào kèm `expiresAt`.
- **Dịch vụ tìm giờ** `findAvailability(tenantId, query)` với `query = { branchId, date, mode, items[{ variantId, staffId? }] }`:
  - BR-97.2: chi nhánh, biến thể, người không dùng được thì báo lỗi không tìm thấy theo cách các module khác đang làm. AC-304, AC-305 sẽ test qua HTTP ở K3; ở K2 chỉ cần test dịch vụ cho một trường hợp mỗi loại.
  - BR-97.3: ngày ngoài khoảng (theo `Clock` và giờ chi nhánh) trả rỗng, không đọc thêm.
  - BR-97.7: `chain` gọi `findChainSlots`; `group` gọi `findGroupSlots`, rỗng thì gọi thêm `findStaggeredGroupSlots`.
  - BR-97.8: trả đúng dạng 200 của #1 ở trang API, giờ `HH:mm` theo giờ chi nhánh, không có id tài nguyên, không có giá.
- **Zod:** schema của query và response #1 đặt ở `packages/shared` (quy tắc 8); K3 dùng lại cho controller.

## 3. Test tích hợp (`test/integration/booking-availability.int-spec.ts`, Testcontainers)
- Một `test/support/booking-world.ts` ghi bối cảnh A (Tóc Mây) và B (Lá Sen) vào DB như mục 4 của thuật toán, có hàm thêm lịch bận, giữ chỗ, ca, ngày đặc biệt, tạm ngưng. Đồng hồ giả qua `fake-clock.ts`.
- AC-307 đến AC-319, mỗi AC ít nhất một test, tên bắt đầu bằng mã BR.
  - AC-308, AC-309: kết quả bằng danh sách giờ trong tài liệu (viết thẳng vào test) và bằng lõi gọi trực tiếp với `MultiRequest` của ví dụ.
  - Nếu cần dùng `fixtures.ts` của lõi từ `apps/api`, thêm một đường xuất riêng cho test (ví dụ `@datn/scheduling-core/fixtures`) và ghi vào "Tự quyết". Không xuất từ `index.ts`.
  - AC-316: chạy hai lần với đồng hồ 10:20 và 10:26.
- RLS: tìm giờ của `toc-may` không thấy `resource_bookings` của `la-sen`.

## datn-docs
- Chép prompt này vào `sessions/plans/holds.md` thành mục "Prompt K2" (sau "Prompt K1").
- Sửa bảng "Đầu vào và đầu ra" và trang tính năng nếu code buộc phải khác, ghi lý do trong PR.
- Thêm mục tiến độ K2 vào `sessions/progress/2026-12.md`.

## Xong khi
- [ ] `pnpm lint && pnpm typecheck && pnpm test && pnpm test:integration` qua; E1 (`pnpm --filter @datn/scheduling-core e1`) vẫn 0 sai lệch.
- [ ] AC-307 đến AC-319 có test qua dịch vụ.
- [ ] Hai PR đều có mục "Tự quyết".
````
