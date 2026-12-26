# Kế hoạch: ổn định test chập chờn (T1)

Bước này không thêm tính năng. Nó tìm nguyên nhân của ba nhóm test hay trượt và sửa thời điểm thu hồi URL tải xuống.

## Bối cảnh

Bốn nhóm test được ghi là chập chờn:

1. **AC-271**, `apps/web/src/features/shifts/shifts-screen.test.tsx`: thỉnh thoảng trượt khi chạy cả bộ lúc máy tải nặng, chạy riêng thì qua (mục "Vướng" của shifts-web và site ở [tiến độ 12/2026](../progress/2026-12.md)).
2. **MH-47**, `apps/web/e2e/staff.spec.ts`: kế hoạch [booking-page](./booking-page.md) ghi là "hay tự trượt"; không mục tiến độ nào ghi nó trượt thế nào.
3. **`e2e/language.spec.ts` (English MH-63 and MH-06) và `e2e/login.spec.ts` (AC-23)**: trượt cùng một lần ở CI main, run 47472464089 ngày 05/12.
4. **BR-100.63**, `apps/web/e2e/front-desk.spec.ts:397` ("the connection is lost"): trượt một lần rồi qua ở lần chạy lại, run 50834817521 của main. Chưa tìm nguyên nhân.

## Chia PR

| Bước | Repo, nhánh                                                      | Nội dung                                                                                       |
| ---- | ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| T1   | `datn-saas`, `fix/flaky-tests` (tách từ `feat/audit-log-screen`) | Sửa test AC-271, xóa bộ đếm hạn mức đầu mỗi file spec e2e, hàm tải xuống dùng chung `saveBlob` |
| T1   | `datn-docs`, `docs/flaky-tests` (tách từ `docs/audit-log-n3`)    | Trang này và mục tiến độ                                                                       |

Hai nhánh chồng lên hai nhánh của N3 vì `saveFile` của MH-57 chưa vào `main`; khi hai PR của N3 merge, GitHub chuyển nền của PR này sang `main`.

## Prompt T1

```text
Nhánh: fix/flaky-tests (datn-saas), docs/flaky-tests (datn-docs). Tách từ main mới nhất (đã có #38 và #63).

Bối cảnh: trong ba test dưới đây, hai cái từng trượt mà chưa tìm ra nguyên nhân, còn một cái trượt mà chưa ai ghi lại.
Mục tiêu là tìm nguyên nhân thật rồi sửa tận gốc. Không được chỉ tăng timeout hay thêm retry để test xanh.

1. AC-271, apps/web/src/features/shifts/shifts-screen.test.tsx: thỉnh thoảng trượt khi chạy cả bộ lúc máy tải nặng,
   chạy riêng thì qua. Chưa biết đó là ca AC-271 nào trong 5 ca.
2. MH-47, apps/web/e2e/staff.spec.ts: được ghi là chập chờn nhưng ở các lần chạy gần đây chưa trượt lần nào. Đọc lại
   các mục progress có nhắc tới nó để biết trước đây nó trượt thế nào.
3. e2e/language.spec.ts:36 ("English MH-63 and MH-06") và e2e/login.spec.ts:36 (AC-23) trượt cùng một lần ở CI main,
   run 47472464089 ngày 05/12. Lỗi là danh sách "Cơ sở của bạn" có 0 mục, trong khi tài khoản đó có hai cơ sở. Rất có thể
   một spec khác đã sửa dữ liệu seed dùng chung và các spec chạy song song hoặc chạy sau đọc phải dữ liệu đó.

Việc cần làm:
- Tái hiện trước khi sửa.
  (1) chạy riêng file nhiều lần, rồi chạy cả bộ web lúc máy tải nặng; ghi ca nào trượt và lỗi là gì.
  (3) đọc log của run (gh run view 47472464089 --log-failed), lập danh sách các spec có ghi vào dữ liệu seed của tài khoản
      dùng ở hai test đó, rồi chạy --repeat-each hoặc đổi thứ tự chạy để tái hiện.
- Sửa nguyên nhân gốc: chờ đúng trạng thái thay vì chờ một khoảng thời gian; tách dữ liệu riêng cho spec nào có ghi vào
  seed; dọn timer, query cache hoặc MSW handler còn sót giữa các test.
- Nếu không tái hiện được: đừng đoán mò rồi sửa. Làm cho lần trượt sau dễ chẩn đoán và ghi rõ trong PR là chưa tái hiện.
- Sửa nhỏ, cùng PR: ở saveFile (features/audit-log/api.ts) và download (features/site/book/booked-view.tsx),
  URL.revokeObjectURL đang được gọi ngay sau link.click(), và có trình duyệt sẽ hủy lượt tải. Chuyển lệnh thu hồi vào
  setTimeout(() => URL.revokeObjectURL(url), 0), gộp thành một hàm dùng chung đặt trong apps/web/src/lib/. Test nào đang
  spy revokeObjectURL thì sửa cho khớp.

Ràng buộc:
- Không tăng timeout, không thêm retries để che lỗi. Nếu thật sự cần tăng timeout thì giải thích trong "Tự quyết".
- Không đổi hành vi sản phẩm, trừ chỗ sửa revokeObjectURL.
- Commit nhỏ, mỗi test chập chờn một commit.

Docs: tạo sessions/plans/test-stability.md (bối cảnh, prompt, kết quả); thêm một mục vào sessions/progress/2026-12.md,
với mỗi test ghi nguyên nhân tìm được (hoặc "chưa tái hiện") và cách sửa.

Xong khi: pnpm lint && pnpm format:check && pnpm typecheck && pnpm test xanh; pnpm test:e2e xanh. Mô tả PR có số lần lặp
đã chạy cho mỗi test sau khi sửa. Mở PR cho cả hai repo, không tự merge.
```

## Kết quả

### AC-271: hai ca bấm link

- **Ca trượt:** "a link to another page with a draft asks "Rời trang này?"" và "a link to this page for another branch asks about the draft too". Lỗi: không tìm thấy hộp thoại, và jsdom in `Not implemented: navigation to another Document`, tức là lượt bấm link không bị chặn.
- **Tái hiện:** 8 tiến trình vitest chạy song song cho file này (máy 8 lõi): 1/8 trượt; một đợt 3 × 8 tiến trình: 1/24 trượt (ca còn lại trong hai ca trên).
- **Nguyên nhân:** `useUnsavedGuard` gắn listener `click` ở `useEffect` sau khi `draft` khác `null`. "Chép tuần trước" đặt `draft` sau một `await`, nên effect thụ động chạy sau lần vẽ; `findByText(/Bản nháp chép từ tuần/)` trả về khi DOM đã đổi nhưng trước khi effect chạy, và test bấm link ngay. Đo bằng test tạm 40 vòng: chạy một mình 0/40 vòng thiếu listener; 8 tiến trình song song thì 5 trong 8 tiến trình có 1 đến 3 vòng thiếu. Các test khác của `useUnsavedGuard` đặt state bằng `fireEvent.change` (sự kiện rời rạc, React chạy effect ngay) nên không dính.
- **Sửa:** hai ca gọi `copyIntoGuardedDraft`, chờ bản nháp hiện rồi `await act(async () => {})` để effect chạy xong. Sau khi sửa, cùng phép đo: 16 tiến trình × 40 vòng, 0 vòng thiếu listener.
- **Sau khi sửa:** 56 lần chạy cả file `shifts-screen.test.tsx` dưới tải (7 đợt × 8 tiến trình song song): 0 lần trượt.

### MH-47: hạn mức theo IP của API

- **Chưa tái hiện được trên một lần chạy cả bộ:** không mục tiến độ nào ghi nó trượt thế nào, và `pnpm test:e2e` cả bộ xanh. Lần trượt tái hiện được là khi chạy `staff.spec.ts` liên tiếp: 1/6 lần trượt ở "MH-05: the links that no longer work", trang hiện "Thử quá nhiều lần. Thử lại sau 1 giây." (`POST /v1/invitations/lookup`, 20 lần mỗi 60 giây mỗi IP).
- **Nguyên nhân:** mọi spec vào API từ một địa chỉ, nên dùng chung bộ đếm của `POST /v1/auth/login` (20), `/v1/invitations/lookup` (20) và `/v1/signup/account` (10) mỗi 60 giây. Đo một lần chạy cả bộ bằng log tạm ở `RateLimitGuard`: đỉnh trong một cửa sổ cố định là 16/20 ở đăng nhập, 16/20 ở lookup (18 lượt cả bộ) và 9/10 ở đăng ký tài khoản; không có lần 429 nào. Chỉ cần thêm một lần chạy lại (CI có `retries: 1`) hoặc máy nhanh hơn là chạm trần.
- **Sửa:** `clearRateLimits()` ở `e2e/support.ts` xóa các khóa `throttle:*` trong Redis của stack e2e (`E2E_REDIS_URL`, do `scripts/e2e.ts` truyền); mỗi file spec (trừ `home.spec.ts`, không gọi route nào có hạn mức) gọi `test.beforeAll(clearRateLimits)` ở đầu file. Không đổi mã sản phẩm và không đổi hạn mức.
- **Sau khi sửa:** `staff.spec.ts` (13 test, không kể nhóm sửa seed) chạy 8 lần liên tiếp, mỗi lần khoảng 50 giây: 8/8 xanh.

### `language.spec.ts` và `login.spec.ts`: không chập chờn

- **Log của run 47472464089** (một worker, nên không có spec nào chạy song song): `login` mong 2 mục nhưng nhận 3 ở cả hai lần thử; `language` không thấy "works at 2 businesses". Không phải "0 mục".
- **Nguyên nhân:** commit `2e55649` (merge #15, seed của S1a) cho Linh làm lễ tân ở `la-sen`, nên Linh có ba cơ sở; hai test còn đòi hai. Lỗi ổn định, không phụ thuộc thứ tự hay tải. Commit `d8d654a` ngày 05/12 đã đổi hai test sang ba cơ sở.
- **Rà dữ liệu seed:** không spec nào ghi vào thành viên của Linh. Spec duy nhất sửa dữ liệu seed dùng chung là nhóm "Salon Tóc Mây and Spa Lá Sen as the seed left them" của `staff.spec.ts` (mời lại `khoa.do@email.vn`, Nam từ chối và nhận lời mời, thêm rồi xóa một cấp); nhóm này không chạy lặp được trên cùng một cơ sở dữ liệu, và `staff-shots.spec.ts` chạy trước nó vì `-` đứng trước `.` khi xếp tên file.
- **Lặp:** hai test chạy lặp 20 lần liền nhau sau khi có `clearRateLimits`: 40/40 xanh. Trước đó lặp 20 lần trượt ở lần thứ 11 vì chạm trần đăng nhập (20 lần mỗi phút).

### `revokeObjectURL`

`apps/web/src/lib/download.ts` có `saveBlob(blob, filename)`: tạo URL, bấm link, rồi `setTimeout(() => URL.revokeObjectURL(url), 0)`. `saveFile` của nhật ký và `download` của "Thêm vào lịch điện thoại" gọi hàm này. `lib/download.test.ts` kiểm bằng fake timer rằng URL chưa bị thu hồi lúc `click` trả về. `audit-log-screen.test.tsx` đợi `revokeObjectURL` bằng `waitFor`; `book-hold.test.tsx` đợi bằng `vi.waitFor`, vì file đó giả `setInterval` mà `waitFor` của Testing Library dùng để kiểm lại.

### AC-464: hai lần chọn liền nhau trong menu "Thao tác"

- **Ca trượt:** `audit-log.spec.ts` "BR-63.13, BR-63.15 (AC-464)…", một lần ở `pnpm verify` ngày 23/12/2026: chip nhận "Đổi giá dịch vụ" thay vì "2 thao tác".
- **Nguyên nhân:** chọn một mã thì địa chỉ đổi và menu vẽ lại; lần bấm thứ hai trước lúc đó bị mất.
- **Sửa ở test:** đợi địa chỉ có `action=member.disabled` rồi mới bấm mã thứ hai, ở `audit-log.spec.ts` và `audit-log-shots.spec.ts` (datn-saas #59).
- **Sau khi sửa:** `audit-log.spec.ts` lặp 3 lần (`--repeat-each=3`): 48/48 xanh.
- **Sửa ở sản phẩm:** lần bấm thứ hai mất vì `MultiChipMenu` tính lựa chọn từ prop `values` cũ. Thành phần giữ một ref tới lựa chọn mới nhất, nên lần bấm sau cộng vào lựa chọn mới nhất, không vào địa chỉ cũ. Test thành phần hoãn việc đổi địa chỉ rồi bấm hai mã liền nhau; test hỏng khi gỡ bản sửa (datn-saas #72).

### AC-545: link của lần hỏi lại

- **Ca trượt:** `leave-staff.spec.ts:383` "AC-545, BR-99.28: asked again…": link mới lấy từ thư hiện "Link không còn dùng được" (`REPLY_LINK_INVALID`).
- **Tái hiện:** 23/12/2026 trượt 2 lần (cả bộ e2e, rồi riêng file), sau đó qua 4 lần liền (riêng file ở `4dc3d98`, `e6815cb`, `044d6e3` và trên `main`; cả bộ ở `pnpm verify`). Không gắn được với commit nào.
- **Nguyên nhân:** lỗi ở helper của test, không ở API. `waitForReplyToken(lamEmail, lamToken)` loại trừ `lamToken`, nhưng `world.expireQuestions()` tính lại token đó bằng `asked_at` đã dời, nên `lamToken` không phải token trong thư gốc. Mailpit còn thư gốc với token khác; thư hỏi lại gửi qua outbox bất đồng bộ, nếu chưa tới ở lần thăm dò đầu thì helper trả luôn token của thư gốc, đã mất hiệu lực vì `asked_at` đổi, và trang báo `REPLY_LINK_INVALID`.
- **Sửa:** `waitForReplyToken` nhận một mảng token cần loại trừ; spec loại trừ cả token thư gốc và `lamToken` (datn-saas #72). Chưa lặp lại lần trượt cũ để đối chứng trước và sau; nguyên nhân suy ra từ đọc code và từ thư còn trong Mailpit.

### BR-100.60 (AC-565): quét các file nguồn hết giờ 5 giây

- **Ca trượt:** `apps/api/src/outbox/appointment-writes.spec.ts` "every file that writes appointments, items or bookings calls `recordAppointmentChanged`": `Test timed out in 5000ms`, không phải sai kết quả quét. Trượt ở bước `test` của `pnpm verify` trên `d58f4ea` (25/12/2026), rồi trượt lần chạy riêng ngay sau đó.
- **Tái hiện:** trượt ở `pnpm verify` và ở lần chạy riêng đầu tiên, sau đó qua hai lần liền (một lần với `--testTimeout=60000`, một lần với giới hạn mặc định). Cả ba ca của file qua trong dưới 1 giây khi máy rảnh.
- **Đo:** quét 368 file hiện có ở máy rảnh: `readdirSync` 11 đến 31 ms, `readFileSync` 30 ms khi đĩa nóng và 193 ms ở lần đọc đầu; thời gian nằm ở đọc file, không ở liệt kê thư mục. Chưa tái hiện được lần hết giờ lúc máy bận.
- **Sửa:** ca đọc và quét cả cây `src/` một lần trong `beforeAll`, đọc song song bằng `readFile`, hạn 60 giây; ba ca của file dùng chung dữ liệu đó. Chạy 3 lần liền: 3/3 ca xanh mỗi lần (datn-saas #72).

### `site-shots.spec.ts`: ca chụp tối ở 390 của MH-12 có cọc (chưa tái hiện)

- **Ca trượt:** "booking with a deposit at 390px, dark", một lần khi chạy `site-shots.spec.ts` cùng `deposit-shots.spec.ts` với `SHOTS_DIR`: không thấy tiêu đề "Chọn ngày giờ" sau 5 giây, ảnh lúc hỏng là trang tối trống. Hai ca sáng cùng luồng qua.
- **Tái hiện:** chạy lại riêng ca đó một lần: qua. Chưa có lần trượt thứ hai, nên chưa tìm nguyên nhân; nghi trang chưa vẽ kịp khi máy bận.
