# Kế hoạch: thuật toán giờ trống (BT1)

Đặc tả chính thức:

- Thuật toán, mười ví dụ, đối chứng vét cạn: `content/docs/architecture/availability-algorithm.md` (mục 2 đến 5; mục "Đầu vào và đầu ra của `packages/scheduling-core`" ở cuối trang)
- Quy tắc gốc: BR-01 đến BR-07, BR-14, BR-30, BR-50 đến BR-58 trong `content/docs/features/business-rules.md`; BR-95.22 trong `features/staff.md`; BR-96.8 trong `features/shifts.md`
- Quyết định: T-05 (`decisions/t05-scheduling-core.md`), D-16
- Cách viết test, thực nghiệm E1: `content/docs/architecture/testing.md`

Kế hoạch này chỉ chia việc. Trang nào ở trên nói khác kế hoạch thì làm theo trang đó, và báo lại.

## Chia bước

| Bước | Repo, nhánh                                                                | Nội dung                                                                                                                   |
| ---- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| B1   | `datn-saas`, `feat/availability-core`; `datn-docs`, `docs/availability-b1` | Lõi tính giờ cho một mục ở `packages/scheduling-core`: hàm thuần, mười ví dụ thành test, đối chứng vét cạn, thực nghiệm E1 |
| B2   | `datn-saas`                                                                | Chuỗi dịch vụ và đặt nhóm (mục 6 của trang thuật toán): quay lui theo mục, đối chứng thử mọi tổ hợp gán                    |
| BT2  | `datn-saas`                                                                | `resource_bookings`, giữ chỗ, dựng đầu vào từ DB (giờ mở cửa, ca, nghỉ phép, tạm ngưng), API tìm giờ: theo kế hoạch riêng  |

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
