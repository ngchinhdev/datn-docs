# Quy trình đợt song song

Một đợt gồm tối đa 3 phần việc độc lập, mỗi phần một subagent trong một git worktree riêng. Phiên Claude Code chính là phiên điều phối: chuẩn bị, giao việc, gom kết quả, chạy ảnh và e2e, mở PR. Phiên điều phối không tự viết code của các phần việc.

Prompt của mỗi đợt nêu: danh sách phần việc (worktree, nhánh, mục kế hoạch), ngoại lệ của luật chung (ví dụ phần nào được thêm thư viện, phần nào được sửa file nào), và việc riêng của phiên điều phối ở mục 3.

## 0. Chuẩn bị (phiên điều phối)

- Chuẩn bị máy theo mục "Test budget" của `datn-saas/CLAUDE.md`, không chờ prompt nhắc: kiểm Docker Desktop đang chạy (chưa chạy thì báo người dùng mở), `docker compose stop` trong `datn-saas` (không `down`, không `-v`), tắt tiến trình do chính phiên này bật. RAM không kiểm ở đây: ngưỡng theo loại việc nằm ở "Test budget" và do `scripts/heavy.mjs` kiểm ngay trước mỗi việc nặng. Subagent chạy integration bằng Testcontainers nên làm xong mục này mới giao việc.
- `git -C datn-saas fetch`, kiểm `origin/main` đã có các PR mà đợt dựa vào.
- Tạo worktree từ `origin/main` dưới `datn/wt/` (`datn/` không phải repo nên không dùng `isolation: worktree` có sẵn):
  `git -C datn-saas worktree add ../wt/<tên> -b <nhánh> origin/main`
- Chép `datn-saas/.env` vào từng worktree. Trong mỗi worktree chạy `pnpm install --frozen-lockfile` (store dùng chung nên nhanh).
- Giao các subagent (general-purpose) cùng lúc, chạy nền, tối đa 3 mỗi đợt. Mỗi subagent nhận: đường dẫn tuyệt đối của worktree, tên nhánh, phần việc, và nguyên văn luật chung ở mục 1.

## 1. Luật chung cho mọi subagent (chép nguyên văn vào prompt)

- Chỉ làm trong worktree của mình (đường dẫn tuyệt đối đã nêu). Không sửa, không chạy lệnh trong datn-saas/, trong datn-docs/ hay trong worktree khác.
  Được ĐỌC datn-docs/ để lấy đặc tả và kế hoạch: `sessions/plans/<kế hoạch>.md`, `content/docs/features/<tính năng>.md` và các trang liên quan.
- Đọc datn-saas/CLAUDE.md và datn-docs/CLAUDE.md trước khi làm. Sửa apps/web thì đọc apps/web/AGENTS.md trước.
- Mỗi file nguồn chỉ do một phần việc sửa, trừ `apps/api/src/database/schema.ts` và trừ khi prompt của đợt nói khác. Cần sửa file của phần khác thì dừng và ghi vào báo cáo.
- Không thêm thư viện, không sửa pnpm-lock.yaml. Cần thư viện thì dừng và ghi vào báo cáo.
- Không chạy: `docker compose` (phiên điều phối đã tắt stack dev ở mục 0), `pnpm dev`, `pnpm test:e2e`, `--serve`, `pnpm verify`, chụp ảnh, Playwright. Các worktree dùng chung cổng 3000, 4000, 3200, 4200.
- Được chạy: lint, format:check, typecheck, test đơn vị của package đã đổi, và đúng file integration liên quan với `--maxWorkers=1`.
  Docker hay Testcontainers lỗi vì thiếu tài nguyên thì chờ 1 phút rồi thử lại một lần; vẫn lỗi thì ghi vào báo cáo.
- Việc nặng chạy một lúc một việc trên cả máy, qua `node scripts/heavy.mjs -- <lệnh>` (khóa chung của mọi worktree; ngưỡng RAM theo "Test budget"):
  - Qua `heavy.mjs`: `git commit` (hook chạy typecheck và cả bộ unit test), `pnpm typecheck`, `pnpm test`, mọi lần chạy integration (`pnpm --filter @datn/api exec vitest run --config ./vitest.config.integration.ts test/integration/<file>`). Không qua: `lint`, `format:check`. Không bọc các lệnh mà hook tự chạy.
  - Trong lúc viết code chỉ chạy đúng file unit test đang sửa (`pnpm --filter <package> exec vitest run <file>`), không qua khóa.
  - Chờ khóa có thể lâu: chạy nền, đợi kết quả, làm tiếp việc viết code. Không bỏ khóa để chạy cho nhanh.
  - Mã thoát 2 vì thiếu RAM (sau 10 phút chờ): ghi việc đó vào hàng chờ, làm tiếp code, thử lại sau vài phút. Hết việc nhẹ mà sau 5 lần thử vẫn không chạy được thì dừng và báo phiên điều phối; phiên điều phối dừng việc nặng và báo người dùng, không tự chạy lại.
  - Hết bộ nhớ thật giữa lúc chạy (`heap out of memory`, `Target crashed`): chờ RAM trống lại rồi chạy lại riêng file đó một lần; vẫn chết thì ghi vào báo cáo và làm tiếp việc khác.
  - Sau mỗi file integration, kiểm `docker ps -a` không còn container của Testcontainers rồi mới sang file sau.
- Một ca hỏng sau 2 lần sửa thì dừng, ghi vào báo cáo.
- Prompt này là yêu cầu commit của người dùng: tự commit trên nhánh của mình, không hỏi lại.
- Commit theo Conventional Commits, tối đa 2 commit (mỗi commit là một lần hook chạy typecheck và cả bộ unit test), chạy qua `heavy.mjs`. Không dùng `--no-verify`. Hook pre-commit hết giờ vì máy đang bận thì chờ 1 phút rồi commit lại; vẫn hỏng thì để thay đổi đã stage và ghi message dự định vào báo cáo. Không push, không mở PR.
- Không sửa datn-docs. Chỗ code buộc khác đặc tả thì ghi vào báo cáo, phiên điều phối sẽ sửa đặc tả.
- Báo cáo cuối (trả về cho phiên điều phối), gồm:
  1. đã làm gì;
  2. danh sách file đã đổi;
  3. test đã chạy và kết quả;
  4. Tự quyết;
  5. chỗ khác đặc tả;
  6. việc chưa làm hoặc chưa kiểm.
- Nhắm khoảng 1 giờ.

## 2. Phần việc

Theo prompt của từng đợt.

## 3. Sau khi mọi phần việc xong (phiên điều phối, lần lượt)

1. Đọc báo cáo. Commit hộ phần còn stage nếu hook đã hết giờ, lúc máy rảnh. Với mỗi nhánh, chạy `git diff --stat origin/main...` và kiểm chỉ đụng phần của mình. Nhánh nào sửa lan sang phần khác thì ghi vào PR của nhánh đó.
2. Ảnh, axe và e2e: bật `node scripts/heavy.mjs --min-gb 2.5 -- pnpm --filter @datn/web test:e2e -- --serve` trong worktree cần kiểm, **từng màn một, một stack tại một thời điểm**: xong màn nào thì tắt stack rồi mới sang màn sau.
   - Thêm ca axe và ca chụp vào spec có sẵn của màn. Chụp 1440 và 390 theme sáng, cộng một ảnh tối ở 390. So với bản vẽ một vòng; chỗ còn lệch thì ghi vào PR. Commit vào nhánh của màn.
   - Chạy các spec e2e có sẵn mà nhánh có thể làm đổi kỳ vọng.
   - Tắt stack trước khi bật stack của worktree khác. Dừng tác vụ nền không dọn được tiến trình con: kiểm cổng 3200 và 4200, dừng đúng `next start --port 3200` và `node dist-e2e/main.js` của worktree đó, rồi kiểm `docker ps` không còn container của Testcontainers (còn thì dọn).
3. Giả lập merge theo thứ tự đề xuất bằng `git merge-tree --write-tree` (mỗi nhánh lên kết quả của nhánh trước), ghi trước PR nào sẽ phải rebase.
4. Push các nhánh và mở PR datn-saas. Mô tả PR lấy từ báo cáo của subagent, kèm danh sách test đã chạy.
5. Mở một PR datn-docs cho cả đợt: `pnpm sync:openapi` từ nhánh đổi API, link "Tham chiếu", sửa đặc tả theo mục "chỗ khác đặc tả" của các báo cáo, một mục tiến độ.
6. Báo người dùng danh sách PR, thứ tự merge đề xuất, và PR nào sẽ phải rebase. Báo cả stack dev đang tắt và lệnh bật lại: `docker compose up -d --wait`; không tự bật lại.
7. Sau mỗi lần người dùng merge, PR tiếp theo nào bị xung đột thì rebase lên `origin/main`:
   - `openapi.json` xung đột: sinh lại bằng lệnh, không sửa tay;
   - migration của các nhánh cùng đợt có cùng cha: nhánh merge sau xóa folder migration của mình rồi `db:generate` lại (dán lại SQL tay nếu có), sửa mọi chỗ đọc migration theo tên folder, rồi chạy `drizzle-kit check`;
   - chạy lại đúng các file test liên quan; push bằng `--force-with-lease`.
8. Khi mọi PR đã merge và cả tính năng đã xong: `git worktree remove` các worktree, pull `main` của hai repo, chuẩn bị máy như mục 0, rồi chạy `node scripts/heavy.mjs --min-gb 3 -- pnpm verify` một lần trên `main` (chạy ngầm, chờ xong). `docker compose stop` do phiên điều phối chạy trước khi gọi `verify`; bản thân script không tự tắt container. Không chạy ở giữa các đợt.
   - `verify` lưu từng bước ở `.verify/<sha>/`; chạy lại trên cùng sha với cây sạch thì bỏ qua bước đã qua, `--fresh` chạy lại từ đầu. `verify-report.md` luôn có đủ sáu bước.
   - `verify` dừng với mã 2 và không chạy bước sau khi: RAM trống dưới 3 GB (`VERIFY_MIN_FREE_GB`) trước `test`, `test:integration` hay `test:e2e`; stack `docker compose` của dev đang chạy trước `test:integration` hay `test:e2e`; một bước chết vì bộ nhớ (báo cáo ghi "không kết luận", không ghi "hỏng"). Dừng thì báo người dùng (stack dev đang chạy dù đã `docker compose stop` nghĩa là có thứ bật lại nó); không tự chạy lại `verify`.
   - Đỏ thì ghi lại và báo, không tự sửa; xanh thì chép `verify-report.md` vào mục tiến độ.

## Lưu ý về repo

- Remote `origin` của datn-docs không có refspec fetch, nên `git fetch` không cập nhật `origin/main`. Dùng `git fetch origin +refs/heads/main:refs/remotes/origin/main`.
