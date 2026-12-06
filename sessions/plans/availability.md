# Kế hoạch: thuật toán giờ trống (BT1)

Đặc tả chính thức:

- Thuật toán, mười ví dụ, đối chứng vét cạn: `content/docs/architecture/availability-algorithm.md` (mục 2 đến 5 cho một mục, mục 6 cho chuỗi dịch vụ và đặt nhóm; mục "Đầu vào và đầu ra của `packages/scheduling-core`" ở cuối trang)
- Quy tắc gốc: BR-01 đến BR-07, BR-14, BR-18, BR-19, BR-30, BR-50 đến BR-58 trong `content/docs/features/business-rules.md`; BR-95.22 trong `features/staff.md`; BR-96.8 trong `features/shifts.md`
- Quyết định: T-05 (`decisions/t05-scheduling-core.md`), D-16
- Cách viết test, thực nghiệm E1: `content/docs/architecture/testing.md`

Kế hoạch này chỉ chia việc. Trang nào ở trên nói khác kế hoạch thì làm theo trang đó, và báo lại.

## Chia bước

| Bước | Repo, nhánh                                                                 | Nội dung                                                                                                                   |
| ---- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| B1   | `datn-saas`, `feat/availability-core`; `datn-docs`, `docs/availability-b1`  | Lõi tính giờ cho một mục ở `packages/scheduling-core`: hàm thuần, mười ví dụ thành test, đối chứng vét cạn, thực nghiệm E1 |
| B2   | `datn-saas`, `feat/availability-multi`; `datn-docs`, `docs/availability-b2` | Chuỗi dịch vụ và đặt nhóm (mục 6 của trang thuật toán): quay lui theo mục, đối chứng thử mọi tổ hợp gán                    |
| BT2  | `datn-saas`                                                                 | `resource_bookings`, giữ chỗ, dựng đầu vào từ DB (giờ mở cửa, ca, nghỉ phép, tạm ngưng), API tìm giờ: [kế hoạch riêng](./holds.md) |

B1 trước B2: B2 đặt lên cùng phép vừa và cùng kiểu dữ liệu của B1. BT2 gọi `findSlots` và `checkStart` ở rìa.

## B1. Lõi tính giờ cho một mục

Đầu việc:

- `packages/scheduling-core` (mục 2 đến 5 của trang thuật toán, cho một mục): `variantShape`, `erode`, `fit`, `findSlots`, `checkStart` ở `src/`, `bruteSlots` ở `src/brute.ts`. Thời gian là phút nguyên từ mốc Unix (UTC), lõi không biết múi giờ (T-05). Không thêm thư viện, không import Nest, Drizzle, Zod hay `@datn/shared`, không gọi `Date.now()`. Sửa chú thích của `Interval` theo T-05.
- Test, viết trước:
  - Mười ví dụ VD1 đến VD10 thành mười test có tên bắt đầu bằng mã BR; ví dụ nào kết quả khác code thì dừng và ghi vào PR, không sửa ví dụ cho khớp.
  - `variantShape` cho Nhuộm ngắn và Ngâm bùn, xông hơi; `checkStart` giờ lệch lưới (09:05) và kênh `desk`.
  - Thuộc tính fast-check: `findSlots` và `bruteSlots` cùng tập giờ; phương án gán đúng loại, người được xét, rảnh ở mọi phút; thêm lịch bận thì tập giờ không lớn thêm; bỏ giữ chỗ hết hạn thì kết quả không đổi; với giờ trên lưới, `checkStart` khác `null` khi và chỉ khi giờ có trong `findSlots`.
  - Bộ sinh theo mục 5, luôn có dịch vụ mẫu của Tóc Mây và Lá Sen. `pnpm test` chạy 1.000 kịch bản mỗi thuộc tính.
- E1: `pnpm --filter @datn/scheduling-core e1` chạy 10.000 kịch bản, in seed, ghi `experiments/e1/result.json` (số kịch bản, số sai lệch, seed, tổng thời gian, thời gian trung bình một lần `findSlots` và `bruteSlots`) và `experiments/e1/README.md` hướng dẫn chạy. Commit `result.json` của lần chạy.
- `datn-docs`: kế hoạch này, mục "Đầu vào và đầu ra của `packages/scheduling-core`" ở trang thuật toán, mục tiến độ.

Chưa làm: chuỗi dịch vụ và đặt nhóm, bảng `resource_bookings`, giữ chỗ, API tìm giờ, dựng đầu vào từ DB, giá.

### Xong khi

- [ ] `pnpm lint && pnpm typecheck && pnpm test` qua.
- [ ] `pnpm --filter @datn/scheduling-core e1`: 10.000 kịch bản, 0 sai lệch.
- [ ] Mười test VD1 đến VD10 có tên bắt đầu bằng mã BR.
- [ ] `scheduling-core` chỉ import từ chính nó.
- [ ] Hai PR đều có mục "Tự quyết".

## Prompt B1

````text
Bước B1 của thuật toán giờ trống (BT1): lõi tính giờ cho MỘT mục (một biến thể cho một khách) ở `packages/scheduling-core`. Chỉ hàm thuần; chưa có bảng, API, giao diện.

## Đọc trước
- `datn-docs/content/docs/architecture/availability-algorithm.md`: cả trang. Đây là đặc tả đã chốt.
- `content/docs/decisions/t05-scheduling-core.md`, `content/docs/architecture/testing.md`.
- Các quy tắc:
  - BR-01 đến BR-07, BR-14, BR-30, BR-50 đến BR-58 trong `features/business-rules.md`;
  - BR-95.22 trong `features/staff.md`;
  - BR-96.8 trong `features/shifts.md`.
- `packages/scheduling-core/src/interval.ts` và test của nó.

## Nhánh
- `datn-saas`: `feat/availability-core`; `datn-docs`: `docs/availability-b1`. Tách cả hai từ `main` mới nhất.
- Mở hai PR. Không merge.

## Phạm vi
- **Làm:** mục 2 đến 5 của trang thuật toán, cho một mục.
- **Không làm** (để bước sau):
  - chuỗi dịch vụ và đặt nhóm (mục 6);
  - bảng `resource_bookings`, giữ chỗ, API tìm giờ;
  - dựng đầu vào từ DB (giờ mở cửa, ca, nghỉ phép, tạm ngưng);
  - giá.
- **Ràng buộc:**
  - Không thêm thư viện.
  - Không import Nest, Drizzle, Zod hay `@datn/shared`.
  - Không gọi `Date.now()`.

## Đầu vào và đầu ra
Mọi thời điểm là số phút nguyên tính từ mốc Unix (UTC), theo T-05. Lõi không biết múi giờ; bước sau sẽ đổi giờ địa phương sang phút ở rìa.

Sửa luôn chú thích của `Interval` trong `interval.ts`: hiện đang ghi "minutes from the branch-local day origin", sai so với T-05.

Kiểu dữ liệu khung như dưới đây. Đổi tên cho gọn thì được, nhưng giữ nguyên ý; đổi gì thì ghi vào mục "Tự quyết" của PR.

```ts
type SegmentKind = 'prep' | 'work' | 'wait';
type Variant = {
  segments: { kind: SegmentKind; minutes: number; resourceTypeIds: string[] }[];
  cleanups: { resourceTypeId: string; minutes: number }[];
};
type Booking = { interval: Interval; status: 'active' | 'hold'; expiresAt?: number };
type Resource = {
  id: string;
  typeId: string;
  /** Rìa đã tính. Nhân viên: giờ của nhân viên trong ngày trừ nghỉ phép (mục 2.3). Tài nguyên khác: giờ mở cửa trừ tạm ngưng. */
  avail: Interval[];
  bookings: Booking[];
  /** Chỉ có khi tài nguyên là nhân viên. */
  staff?: { level: number; skills: string[]; bookableOnline: boolean };
};
type SlotRequest = {
  serviceId: string;
  variant: Variant;
  resources: Resource[];   // theo thứ tự danh sách (BR-57)
  openHours: Interval[];   // giờ mở cửa của ngày
  day: Interval;           // [00:00, 24:00) của ngày, theo giờ chi nhánh
  step: number;            // branches.slot_step_minutes (BR-58)
  staffId?: string;        // khách chọn đích danh (BR-14)
  channel: 'online' | 'desk';
  policy?: { minNoticeMinutes: number; maxAdvanceDays: number }; // BR-06, chỉ áp cho online
  now: number;
};
/** start = T (giờ khách thấy), origin = t0, assignment: typeId → resourceId */
type Slot = { start: number; origin: number; assignment: Record<string, string> };
```

## Hàm
- `variantShape(variant)` trả về `prepLen`, `visibleEnd` và mẫu chiếm dụng `O_k` của từng loại (mục 2.2). Dọn dẹp bắt đầu ngay khi đoạn cuối dùng loại đó kết thúc (BR-52).
- `erode` và `fit` (mục 2.4) làm trên `Interval` nửa mở, dùng lại `intersect` và `union`.
- `findSlots(req)` trả về `Slot[]` theo mục 3, sắp theo `start`.
  - Giờ trên lưới là `day.start + k·step` và phải nằm trong `day`.
- `checkStart(req, start)` trả về `Slot | null`. Hàm kiểm một giờ bất kỳ, kể cả giờ lệch lưới, dùng cho lễ tân xếp tay (BR-30, BR-58) và cho bước giữ chỗ sau này.
  - Dùng cùng phép vừa với `findSlots`; không viết thêm một thuật toán thứ hai.
- `bruteSlots(req)` đặt ở file riêng, theo mục 5.
  - Tự dựng tập phút bận của từng loại từ các đoạn rồi kiểm từng phút.
  - Không dùng `erode`, `fit`, `variantShape` hay `findSlots`.

## Quy tắc cần giữ
- **Người được xét cho loại nhân viên:**
  - có `staff`, và `skills` chứa `serviceId` (BR-03);
  - kênh online thì phải có `bookableOnline` (BR-14, BR-95.22);
  - có `staffId` thì chỉ xét người đó.
- **Tài nguyên khác:** mọi tài nguyên đúng loại đều được xét.
- **Bận:** lịch `active`, cộng giữ chỗ `hold` có `expiresAt > now`. Giữ chỗ đã hết hạn coi như không có (BR-07).
- **Kênh `desk`:**
  - không áp `policy`, không xét `bookableOnline`;
  - `findSlots` vẫn theo lưới; `checkStart` không cần lưới.
- **`policy`:** `T ≥ now + minNotice` và `T ≤ now + maxAdvanceDays·1440`.
- **`pick` (BR-57):**
  - Nhân viên: cấp thấp nhất trước. Hòa thì người có ít phút bận nhất trong `day` (tính `active` và giữ chỗ còn hạn). Hòa nữa thì theo thứ tự trong `resources`.
  - Tài nguyên khác: theo thứ tự trong `resources`.

## Test (viết test trước, TDD)
- **Mười ví dụ ở mục 4 thành mười test**, đặt tên theo quy tắc, ví dụ `it('BR-05: đoạn chờ cho thợ nhận khách khác (VD3)', ...)`.
  - Mỗi test kiểm đúng danh sách giờ. Ví dụ nào có nêu người hoặc tài nguyên được gán thì kiểm cả phương án gán (VD9, VD10, và ghế ở VD3).
  - Dựng hai bối cảnh A và B bằng một hàm `at('08:00')`, đổi giờ của ngày 07/11/2026 (+07:00) sang phút Unix.
  - Ví dụ nào cho kết quả khác code thì dừng lại và ghi vào PR. Không sửa ví dụ cho khớp code.
- `variantShape` cho Nhuộm ngắn và Ngâm bùn, xông hơi phải ra đúng như bảng ở mục 2.2.
- `checkStart`: kiểm giờ lệch lưới (09:05) và kênh `desk` bỏ qua BR-06.
- **Thuộc tính (fast-check, mục 5):**
  - `findSlots` và `bruteSlots` trả cùng một tập giờ;
  - phương án gán đúng loại, người được xét, và rảnh ở mọi phút (kiểm bằng cách đếm phút độc lập);
  - thêm một lịch bận thì tập giờ không lớn thêm;
  - bỏ một giữ chỗ hết hạn khỏi đầu vào thì kết quả không đổi;
  - với giờ trên lưới, `checkStart(T)` khác `null` khi và chỉ khi `T` có trong `findSlots`.
- **Bộ sinh** theo mục 5:
  - 1 đến 3 khung giờ mở cửa;
  - ca;
  - lịch đã có;
  - giữ chỗ còn hạn và hết hạn;
  - dịch vụ 1 đến 5 đoạn, có chờ, chuẩn bị và dọn;
  - 1 đến 4 tài nguyên mỗi loại;
  - cả hai kênh, có và không có `staffId`;
  - luôn đưa vào dịch vụ mẫu của Tóc Mây và Lá Sen.
- **Số kịch bản:**
  - `pnpm test` chạy 1.000 kịch bản cho mỗi thuộc tính, để hook pre-commit không chậm.
  - **E1:** thêm script `pnpm --filter @datn/scheduling-core e1` chạy 10.000 kịch bản và in seed.
    - Ghi `experiments/e1/result.json`: số kịch bản, số sai lệch, seed, tổng thời gian, thời gian trung bình một lần `findSlots` và `bruteSlots`.
    - Viết `experiments/e1/README.md` hướng dẫn cách chạy.
    - Commit `result.json` của lần chạy.

## datn-docs
- Tạo `sessions/plans/availability.md` theo khuôn của `sessions/plans/shifts.md`:
  - phần chia bước: B1 lõi một mục; B2 chuỗi dịch vụ và đặt nhóm; BT2 (`resource_bookings`, giữ chỗ, API tìm giờ) theo kế hoạch riêng;
  - mục B1 có đầu việc và "Xong khi";
  - "Prompt B1" là nguyên văn prompt này.
- `availability-algorithm.md`:
  - thêm một mục ngắn "Đầu vào và đầu ra của `packages/scheduling-core`", viết như mô tả sản phẩm, khớp với code;
  - chỗ nào code buộc phải khác đặc tả thì sửa đặc tả và ghi lý do trong PR.
- Thêm mục tiến độ vào `sessions/progress/2026-12.md`.

## Xong khi
- [ ] `pnpm lint && pnpm typecheck && pnpm test` qua.
- [ ] `pnpm --filter @datn/scheduling-core e1`: 10.000 kịch bản, 0 sai lệch.
- [ ] Mười test VD1 đến VD10 có tên bắt đầu bằng mã BR.
- [ ] `scheduling-core` chỉ import từ chính nó.
- [ ] Hai PR đều có mục "Tự quyết".
````

## B2. Chuỗi dịch vụ, đặt nhóm và giờ lệch nhau

Đầu việc:

- `packages/scheduling-core` (mục 6 của trang thuật toán): `findChainSlots`, `findGroupSlots`, `findStaggeredGroupSlots`, `checkChainStart`, `checkGroupStart` ở `src/multi.ts`; phần chọn tài nguyên dùng chung với `findSlots` ở `src/candidates.ts`; bản vét cạn `bruteChainSlots`, `bruteGroupSlots`, `bruteStaggeredSlots` và hai hàm kiểm một giờ ở `src/brute-multi.ts`. Không thêm thư viện, lõi chỉ import từ chính nó, không gọi `Date.now()`.
- Test, viết trước:
  - VD11 đến VD15 thành năm test có tên bắt đầu bằng mã BR, mỗi test đòi bản vét cạn ra cùng kết quả; ví dụ nào kết quả khác code thì dừng và ghi vào PR, không sửa ví dụ cho khớp.
  - Thuộc tính fast-check ở mục 6.8: cùng danh sách giờ và phương án gán với bản vét cạn; chuỗi một mục và nhóm một người cho đúng `findSlots`; phương án gán đúng loại, người được xét, rảnh ở mọi phút, không trùng tài nguyên; thêm lịch bận thì tập giờ không lớn thêm.
  - Bộ sinh dựa trên bộ sinh của B1: 1 đến 3 mục, 1 đến 3 tài nguyên mỗi loại, lưới 15 đến 60 phút. `pnpm test` chạy 300 kịch bản mỗi thuộc tính.
- E1: script `e1` chạy thêm ba phần `chain`, `group`, `staggered`, mỗi phần 2.000 kịch bản; phần một mục giữ 10.000. `result.json` ghi riêng từng phần. Commit `result.json` của lần chạy.
- `datn-docs`: mục này, các hàm và kiểu mới ở mục "Đầu vào và đầu ra" của trang thuật toán, mục tiến độ.

Chưa làm: bảng `resource_bookings`, giữ chỗ, API tìm giờ, dựng đầu vào từ DB, giao diện, giá, cọc.

### Xong khi

- [ ] `pnpm lint && pnpm typecheck && pnpm test` qua; test của B1 không phải sửa.
- [ ] `pnpm --filter @datn/scheduling-core e1`: 0 sai lệch ở cả bốn phần.
- [ ] VD11 đến VD15 có tên bắt đầu bằng mã BR.
- [ ] Hai PR đều có mục "Tự quyết".

## Prompt B2

````text
Bước B2 của BT1: chuỗi dịch vụ, đặt nhóm cùng giờ và gợi ý giờ lệch nhau ở `packages/scheduling-core`. Chỉ có hàm thuần.

## Đọc trước
- `datn-docs/content/docs/architecture/availability-algorithm.md`:
  - mục 6 (đặc tả đã chốt, có VD11 đến VD15);
  - mục 7, các ý G, H, I;
  - mục "Đầu vào và đầu ra".
- BR-18, BR-19, BR-57 trong `features/business-rules.md`.
- Code B1 trong `packages/scheduling-core`, kể cả `brute.ts` và `test-support/`.

## Nhánh
- `datn-saas`: `feat/availability-multi`; `datn-docs`: `docs/availability-b2`. Tách cả hai từ `main` mới nhất.
- Mở hai PR. Không merge.

## Phạm vi
- **Không làm:** bảng, API, giao diện, giá, cọc.
- **Ràng buộc:**
  - Không thêm thư viện.
  - Lõi chỉ import từ chính nó.
  - Không gọi `Date.now()`.

## Kiểu dữ liệu
Đổi tên cho gọn thì được, nhưng giữ nguyên ý; đổi gì thì ghi vào mục "Tự quyết" của PR.

```ts
type ItemRequest = { serviceId: string; variant: Variant; staffId?: string };
/** Kênh, chính sách, now, day, step, openHours, resources dùng chung cho mọi mục. */
type MultiRequest = Omit<SlotRequest, 'serviceId' | 'variant' | 'staffId'> & { items: ItemRequest[] };
/** start: T₁ (chuỗi), T (nhóm) hoặc S (giờ lệch nhau); finish: giờ xong muộn nhất của phần khách thấy; items: Slot của từng mục, theo thứ tự yêu cầu. */
type MultiSlot = { start: number; finish: number; items: Slot[] };
```

## Hàm
- `findChainSlots(req)` (mục 6.3), `findGroupSlots(req)` (mục 6.4), `findStaggeredGroupSlots(req)` (mục 6.5): đều trả về `MultiSlot[]`.
  - Danh sách giờ lệch nhau sắp theo `finish` rồi theo `start`; mỗi mục có `start` riêng.
- `checkChainStart(req, start)` và `checkGroupStart(req, start)` trả về `MultiSlot | null` (mục 6.6). Giờ lệch lưới được.
- `items` có 0 mục hoặc quá 4 mục thì ném `RangeError`.
- **Cách tính:**
  - Dùng lại `variantShape`, `fit` và các phép trên khoảng của B1.
  - Tính `fit` một lần cho mỗi cặp (mục, tài nguyên) trên `free` gốc để loại nhanh.
  - Ở mỗi giờ, quay lui theo thứ tự thử ở mục 6.2. Mỗi lần chọn tài nguyên thì trừ phần chiếm dụng đã chọn khỏi `free` của nó (mục 6.1), rồi kiểm lại trên `free` đã trừ.
  - Với chuỗi, `Tᵢ₊₁` tính trong lúc quay lui, vì nó phụ thuộc người làm mục `i`.
- **Thứ tự thử nhân viên:** cấp thấp nhất, rồi (chỉ chuỗi) người làm mục liền trước, rồi ít phút bận có sẵn trong `day`, rồi thứ tự danh sách. Loại tài nguyên khác: theo thứ tự dùng đầu tiên trong biến thể, mỗi loại theo thứ tự danh sách.
- **`findSlots` không đổi hành vi.**
  - Tách phần dùng chung được thì tách, nhưng test của B1 phải qua mà không sửa.
  - Chuỗi một mục và nhóm một người phải cho đúng `start` và `assignment` như `findSlots`.

## Bản vét cạn
- Viết ở `brute-multi.ts`. Kiểm từng phút như mục 5; được dùng lại các hàm phụ của `brute.ts`.
- Thử mọi tổ hợp gán theo đúng thứ tự ở mục 6.2 và lấy tổ hợp hợp lệ đầu tiên. Với giờ lệch nhau, thử mọi dãy `sᵢ` cách nhau không quá 60′.
- Không dùng `fit`, `erode`, `variantShape`, `findSlots` hay file nào của B2.

## Test (viết test trước)
- **VD11 đến VD15 thành năm test**, tên bắt đầu bằng mã BR (ví dụ `it('BR-18: cùng người làm thì khách chờ đoạn chuẩn bị (VD11)', ...)`).
  - Mỗi test kiểm đúng danh sách giờ (với VD15 là số gợi ý, gợi ý đầu, gợi ý cuối) và phương án gán mà ví dụ nêu.
  - Mỗi test đòi bản vét cạn ra cùng kết quả.
  - Ví dụ nào cho kết quả khác code thì dừng lại và ghi vào PR. Không sửa ví dụ cho khớp code.
- **Thuộc tính:** đủ các thuộc tính ở mục 6.8.
  - Bộ sinh dựa trên bộ sinh của B1: 1 đến 3 mục (nhóm 1 đến 3 người), 1 đến 3 tài nguyên mỗi loại, lưới 15 đến 60 phút; luôn đưa vào dịch vụ mẫu.
  - `pnpm test` chạy 300 kịch bản mỗi thuộc tính, timeout 60 giây như B1.
- **E1:** script `e1` thêm ba phần `chain`, `group`, `staggered`, mỗi phần 2.000 kịch bản; phần một mục giữ 10.000.
  - `result.json` ghi riêng từng phần: số kịch bản, số sai lệch, thời gian trung bình của hàm nhanh và của bản vét cạn.
  - Commit `result.json` mới.

## datn-docs
- Thêm mục B2 vào `sessions/plans/availability.md`: đầu việc, "Xong khi", và "Prompt B2" là nguyên văn prompt này.
- Thêm các hàm và kiểu mới vào mục "Đầu vào và đầu ra" của `availability-algorithm.md`. Chỗ nào code buộc phải khác đặc tả thì sửa đặc tả và ghi lý do trong PR.
- Thêm mục tiến độ vào `sessions/progress/2026-12.md`.

## Xong khi
- [ ] `pnpm lint && pnpm typecheck && pnpm test` qua; test của B1 không phải sửa.
- [ ] `pnpm --filter @datn/scheduling-core e1`: 0 sai lệch ở cả bốn phần.
- [ ] VD11 đến VD15 có tên bắt đầu bằng mã BR.
- [ ] Hai PR đều có mục "Tự quyết".
````
