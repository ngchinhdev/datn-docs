# Quy trình đợt song song

Một đợt có ba vai: tối đa 2 agent viết code (một API, một web), 1 agent soát lỗi, và phiên chính. Mỗi đợt mở **một** PR gộp cho `datn-saas`.

| Vai                             | Làm                                                                                                                                | Không làm                                                        |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Agent viết (tối đa 2: API, web) | Viết code trong worktree riêng, trên hợp đồng dữ liệu đã chốt: schema ở `packages/shared`, trang `api/<nhóm>.md`, trang tính năng. | Commit, push, chạy việc nặng, sửa file ngoài danh sách được sửa. |
| Agent soát (1)                  | Đọc code và đặc tả, báo lỗi kèm file và dòng.                                                                                      | Sửa file, chạy test.                                             |
| Phiên chính                     | Chuẩn bị máy, giao việc, chạy mọi việc nặng lần lượt, commit, gộp nhánh, mở PR, báo người dùng.                                    | Viết code của phần việc đang giao cho agent.                     |

Phần nhỏ, phần nối tiếp nhau (phần sau cần kết quả phần trước) và e2e: một phiên làm hết, không subagent.

## Thứ tự một đợt

1. Phiên chính chuẩn bị (mục 0) và giao việc cho agent viết.
2. Hai agent viết song song, mỗi agent trả báo cáo.
3. Phiên chính commit từng worktree (qua `heavy.mjs`), rồi giao agent soát đọc kết quả.
4. Sửa theo báo cáo soát: agent viết sửa phần của mình, hoặc phiên chính sửa nếu nhỏ.
5. Phiên chính chạy kiểm một lượt, lần lượt từng việc nặng (mục 3).
6. Phiên chính gộp nhánh, mở PR.

## 0. Chuẩn bị (phiên chính)

- Chuẩn bị máy theo mục "Test budget" của `datn-saas/CLAUDE.md`, không chờ prompt nhắc: `docker info` (chưa chạy thì báo người dùng mở Docker Desktop), `docker compose stop` trong `datn-saas` (không `down`, không `-v`), tắt tiến trình do chính phiên này bật.
- `git -C datn-saas fetch`, kiểm `origin/main` đã có các PR mà đợt dựa vào.
- Tạo worktree cho mỗi agent viết từ `origin/main` dưới `datn/wt/` (`datn/` không phải repo nên không dùng `isolation: worktree` có sẵn):
  `git -C datn-saas worktree add ../wt/<tên> -b <nhánh> origin/main`
- Chép `datn-saas/.env` vào từng worktree và chạy `pnpm install --frozen-lockfile` (store dùng chung nên nhanh).

## 1. Bản tóm tắt giao việc

Mỗi agent nhận một bản tóm tắt ngắn, không nhận cả prompt của đợt:

- **File cần đọc:** đường dẫn tuyệt đối của trang đặc tả, kế hoạch, schema và file code liên quan.
- **Quy tắc áp dụng:** mã BR-xx.y, AC-xx của phần việc, và chỗ `CLAUDE.md` mà phần này chạm tới.
- **File được sửa:** danh sách file hoặc thư mục. Mỗi file nguồn chỉ do một agent sửa, trừ `apps/api/src/database/schema.ts`.

## 2. Luật chung cho mọi agent (chép nguyên văn vào bản tóm tắt)

- Chỉ làm trong worktree của mình (đường dẫn tuyệt đối đã nêu). Được ĐỌC `datn-docs/` để lấy đặc tả và kế hoạch; không sửa `datn-saas/`, `datn-docs/` hay worktree khác.
- Đọc `datn-saas/CLAUDE.md` và `datn-docs/CLAUDE.md` trước khi làm. Sửa `apps/web` thì đọc `apps/web/AGENTS.md` trước.
- Không thêm thư viện, không sửa `pnpm-lock.yaml`. Cần thư viện thì dừng và ghi vào báo cáo.
- Không chạy `docker compose`, `pnpm dev`, `pnpm test:e2e`, `--serve`, `pnpm verify`, chụp ảnh, Playwright, `typecheck`, integration. Các worktree dùng chung cổng 3000, 4000, 3200, 4200 và một máy.
- Được chạy: `lint`, `format:check` và đúng file unit test đang sửa (`pnpm --filter <package> exec vitest run <file>`).
- Không commit, không push, không mở PR. Để thay đổi trong worktree.
- Chỗ code buộc khác đặc tả thì ghi vào báo cáo, không sửa `datn-docs/`.
- Báo cáo cuối gồm: đã làm gì; danh sách file đã đổi; test đã viết và đã chạy; Tự quyết; chỗ khác đặc tả; việc chưa làm hoặc chưa kiểm.

Agent soát thêm: không sửa file, không chạy lệnh nào ngoài đọc (`git diff`, `git log`, đọc file). Báo cáo là danh sách lỗi, mỗi lỗi một dòng: file:dòng, lỗi, quy tắc BR-xx hay AC-xx bị vi phạm, ca đầu vào dẫn tới sai.

## 3. Kiểm một lượt (phiên chính, lần lượt)

Mọi việc nặng chạy qua `node scripts/heavy.mjs [--min-gb <gb>] -- <lệnh>`, một việc một lúc trên cả máy; chi tiết nằm ở "Test budget" của `datn-saas/CLAUDE.md`.

- `git commit` trong từng worktree (hook chạy typecheck và test liên quan tới file đã stage), không `--no-verify`.
- `lint`, `format:check`, `typecheck`, `pnpm test` đúng một lần trên nhánh gộp; sau đó các file integration liên quan, từng file, kiểm `docker ps -a` không còn container Testcontainers trước file sau.
- Ảnh, axe và e2e: bật `node scripts/heavy.mjs --min-gb 2.5 -- pnpm --filter @datn/web test:e2e -- --serve`, từng màn một, một stack một lúc. Dừng tác vụ nền không dọn được tiến trình con: kiểm cổng 3200 và 4200, dừng đúng `next start --port 3200` và `node dist-e2e/main.js`.
- Mã thoát 2 vì thiếu RAM: làm việc nhẹ trước rồi thử lại. Hết bộ nhớ thật giữa lúc chạy: chờ RAM trống rồi chạy lại riêng file đó một lần.
- Một ca hỏng sau 2 lần sửa: dừng ca đó, ghi vào PR, làm tiếp việc khác.

## 4. Gộp và mở PR

1. Với mỗi worktree, `git diff --stat origin/main...` phải chỉ đụng file được giao.
2. Tạo `feat/<đợt>` từ `origin/main`, `git merge --no-ff` lần lượt các nhánh; không rebase, không squash.
3. Xung đột ở `openapi.json`: sinh lại bằng `pnpm --filter @datn/api openapi:export`, không sửa tay. Xung đột ở migration: nhánh sau xóa folder migration của mình, `db:generate` lại, rồi `drizzle-kit check`.
4. Push và mở một PR `datn-saas`. Mô tả ghi những gì đã chạy và chưa chạy, và PR nào nó thay thế.
5. Mở một PR `datn-docs` cho đợt: `pnpm sync:openapi`, link "Tham chiếu", sửa đặc tả theo mục "chỗ khác đặc tả", một mục tiến độ.
6. Báo người dùng danh sách PR, và báo stack dev đang tắt cùng lệnh bật lại `docker compose up -d --wait`; không tự bật lại.

## 5. Sau khi người dùng merge

- PR tiếp theo bị xung đột thì rebase lên `origin/main`, chạy lại đúng các file test liên quan, push bằng `--force-with-lease`.
- Khi cả tính năng đã xong: `git worktree remove` các worktree, pull `main` của hai repo, chuẩn bị máy như mục 0, rồi `node scripts/heavy.mjs --min-gb 3 -- pnpm verify` một lần trên `main`, chạy ngầm. Không chạy giữa các đợt.
- `verify` dừng với mã 2 khi RAM trống dưới 3 GB, khi stack dev đang chạy, hoặc khi một bước chết vì bộ nhớ; dừng thì báo người dùng, không tự chạy lại. Đỏ thì ghi lại và báo; xanh thì chép `verify-report.md` vào mục tiến độ.

## Lưu ý về repo

- Remote `origin` của `datn-docs` không có refspec fetch, nên `git fetch` không cập nhật `origin/main`. Dùng `git fetch origin +refs/heads/main:refs/remotes/origin/main`.
