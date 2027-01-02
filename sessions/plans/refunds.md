# Kế hoạch: hoàn tiền thủ công (BR-28, BR-107, BR-104.21; MH-34, MH-31; E4)

Đặc tả chính thức:

- Quy tắc BR-107.1 đến 107.28, tiêu chí AC-917 đến AC-958: `content/docs/features/refunds.md`
- API: `content/docs/api/refunds.md`; phần mở rộng ở `api/invoices.md` (`state`, `refund`, `history`, `lines[].package.returned`), `api/packages.md` (#13 nhận `expectedAmountVnd`, `PACKAGE_REFUND_CHANGED`, `usages[].reversedAt`), `api/front-desk.md` (`invoice.state`), `api/payments.md` (`refund-pay`, `refund.done`), `features/audit-log.md` (bốn mã `refund.*`)
- Màn hình: `content/docs/screens/refunds.md` (MH-34, hộp yêu cầu, "Trả lại buổi", khối "Các khoản hoàn"; bản vẽ `design/screens/HoanTien.dc.html`, `HoanTienTao.dc.html`, `HoaDonChiTiet.dc.html`); sửa `screens/invoices.md`, `screens/packages.md`, `screens/index.md`
- Bảng, ràng buộc, vòng đời, khóa: `content/docs/architecture/erd.md` (mục 8.1, 8.2, 8.3, 10, 11, 12)
- Sổ cái: `content/docs/features/ledger.md` (BR-104.21, ví dụ H1 đến H5, P5, mười điều của E4, điều 3 đến 7, 9 và 10 đổi)
- Quy tắc gốc: BR-20, BR-25, BR-26, BR-27, BR-28, BR-42, BR-45, BR-63, BR-87 trong `content/docs/features/business-rules.md`; hóa đơn: `features/invoices.md`; gói: `features/packages.md` (BR-106.17, 106.19, 106.24, 106.27, 106.28, 106.29, 106.33); ví: `features/wallet.md`; cọc: `features/deposit.md`
- Cách viết test, định nghĩa hoàn thành: `content/docs/architecture/testing.md`; cô lập: `content/docs/architecture/tenant-isolation.md`

Kế hoạch này chỉ chia việc. Trang nào ở trên nói khác kế hoạch thì làm theo trang đó, và báo lại.

## Cách làm

- **Ba bước code, ba subagent chạy nối tiếp, một phiên điều phối.** Phiên điều phối không viết code: giao từng bước cho một subagent bằng prompt có đường dẫn tới kế hoạch này và tới các trang đặc tả, chờ subagent xong, kiểm PR của bước đó rồi mới giao bước sau. Một subagent không chạy song song với subagent khác. Mỗi bước mở **một PR ở `datn-saas` và một PR ở `datn-docs`**; không tự merge.
- **Nhánh xếp chồng.** R1 tách từ `main`; R2 tách từ nhánh của R1; R3a tách từ nhánh của R2, R3b từ R3a, R3c từ R3b (R2 cần bảng và API của R1, R3a cần API của R2). PR của bước sau trỏ vào nhánh của bước trước; bước sau chỉ bắt đầu khi bước trước đã mở PR và qua kiểm của phiên điều phối.
- **Phiên điều phối kiểm mỗi PR:** diff khớp mục "File" của bước; các ô "Xong khi" có bằng chứng (tên file test đã chạy, số ca); mục "Tự quyết" liệt kê mọi chỗ tự chọn; không có đổi thư viện hay kiến trúc chưa được duyệt (quy tắc 10); không commit ảnh `.shots/`. Báo người dùng kết quả từng bước và chỗ còn phân vân.
- **Prompt của subagent** nêu: bước nào, các trang đặc tả phải đọc, file được sửa, lệnh test được chạy và lệnh không được chạy (dưới đây), và việc commit, push, PR đúng như người dùng đã cho phép cho bước đó. Việc sửa đặc tả (`datn-docs`) đi cùng PR của bước: đồng bộ OpenAPI, link "Tham chiếu", ô "Xong khi", mục tiến độ.
- Thay đổi nghiệp vụ thì sửa trang đặc tả trước khi viết code; chỗ code buộc khác đặc tả thì sửa đặc tả và ghi vào "Tự quyết" của PR.
- API đổi: `pnpm --filter @datn/api openapi:export` ở `datn-saas`, rồi `pnpm sync:openapi` ở `datn-docs` và thêm link "Tham chiếu" của endpoint (`./reference/refunds/<operationId>.mdx`).

**Test chạy theo "Test budget" của `datn-saas/CLAUDE.md`:**

- Chuẩn bị máy trước lần chạy integration hay e2e đầu tiên của phiên: `docker info`, `docker compose stop`, dừng tiến trình do phiên này mở. Xong thì dọn container Testcontainers và không dựng lại stack dev.
- Chạy `lint`, `format:check`, `typecheck` (qua `heavy.mjs`), test đơn vị của package đã đổi, và `pnpm test` đúng một lần trước khi mở PR. Bước web chỉ chạy test của `@datn/web`.
- Integration: từng file, trong `apps/api`, qua `heavy.mjs --min-gb 1.5`: `node ../../scripts/heavy.mjs --min-gb 1.5 -- pnpm exec vitest run --config ./vitest.config.integration.ts --maxWorkers=1 test/integration/<file>.int-spec.ts -t "<mẫu theo AC hay BR>"`. Không chạy cả bộ.
- **Bước đổi bảng (R1, R2) chạy thêm ba bộ cô lập:** `tenant-isolation-api`, `tenant-isolation-routes`, `tenant-isolation-db`.
- e2e: đúng một file, `cd apps/web && node ../../scripts/heavy.mjs --min-gb 2.5 -- pnpm test:e2e -- <file>`, chỉ khi người dùng cho phép dựng stack. Không dựng `pnpm dev` hay server nào khác.
- **Không chạy `pnpm verify` và không chạy E4 bản 5.000 thao tác ở bất kỳ bước nào.** Bản 300 thao tác (`ledger-e4.int-spec.ts`) là bằng chứng của R2. Ca còn đỏ sau hai lần sửa thì dừng, ghi vào PR và hỏi.

## Chỗ đang đọc `refunds` và coi khoản nào cũng là hoàn tự động

Tìm bằng `grep` trong `apps/api/src` và `apps/api/test`. Mỗi chỗ phải sửa hay có test ở bước ghi bên phải.

| Chỗ                                                                                                                                  | Vì sao sai với khoản thủ công                                                                                                | Sửa                                                                                                                                                                 | Bước                                   |
| ------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| `payments/refund-mail.handler.ts`                                                                                                    | Đọc `purposeOf` rồi gửi thư cho khoản `deposit`; khoản thủ công `done` cũng đi qua `refund.done`                             | Bỏ qua khoản `trigger = 'manual'` trước khi đọc gì khác (BR-107.13)                                                                                                 | R1                                     |
| `payments/refunds.repository.ts` `purposeOf`, `mailRead`                                                                             | `innerJoin payments`: khoản không có `payment_id` (trả lại buổi) làm `purposeOf` ném "The refund of an event cannot be read" | Nối ngoài, trả `null` khi không có khoản; `mailRead` chỉ gọi cho khoản cọc                                                                                          | R1 (tiền), R2 (buổi)                   |
| `payments/refunds.repository.ts` `lockRefund`                                                                                        | `innerJoin payments` và `paymentRef` bắt buộc                                                                                | Nối ngoài; khoản buổi không đi qua job                                                                                                                              | R2                                     |
| `payments/refund-pay.ts` `payIn`                                                                                                     | Ném khi `paymentRef` rỗng; ghi `refund.done` mang `paymentId`                                                                | Khoản thủ công chuyển khoản có `paymentRef`; giữ hành vi, thêm test (AC-925)                                                                                        | R1                                     |
| `payments/refund-pay.ts` `RefundPayProcessor.onFailed`                                                                               | Chỉ ghi log sau lần thử cuối                                                                                                 | Đặt `pay_failed_at` trong `withTenant()` (khóa chỉ dòng `refunds`); `RefundApprovedHandler` đặt `jobId` là `{refundId}` hay `{refundId}-r{retry_count}` (BR-107.12) | R2                                     |
| `payments/refund.service.ts` `createAuto`                                                                                            | Chỉ nhận khoản cọc hay khoản về muộn; ném với khoản khác                                                                     | Giữ nguyên; khoản thủ công đi qua module mới                                                                                                                        | R1                                     |
| `payments/refunds.repository.ts` `insertAuto`, `refunds_one_auto_per_payment`                                                        | Chỉ mục loại `manual`                                                                                                        | Giữ nguyên; thêm test `trigger = 'manual'` nhiều khoản cho một `payment_id`                                                                                         | R1                                     |
| `invoices/invoice-deposit.ts` `depositOfInvoice`                                                                                     | Cộng khoản hoàn `approved`, `done` theo `payment_id` của khoản cọc                                                           | Đã lọc theo khoản cọc; thêm test khoản thủ công không lọt vào (AC-934)                                                                                              | R1                                     |
| `payments/deposit-status.repository.ts` (khoản hoàn `late_payment`)                                                                  | Lọc `trigger = 'late_payment'`                                                                                               | Giữ; thêm test (AC-934)                                                                                                                                             | R1                                     |
| `invoices/` (`invoice-detail.repository.ts`, `invoice-view.ts`, danh sách, `front-desk` đọc `invoice.state`)                         | `state` chỉ có ba giá trị; bộ lọc `status` ba giá trị                                                                        | Suy ra `partially_refunded`, `refunded`, thêm `refund`, `history`, bộ lọc (BR-107.20)                                                                               | R1                                     |
| `packages/package-sessions.ts` `sessionCountsOf`                                                                                     | Đếm mọi dòng `package_usages`                                                                                                | Chỉ đếm `reversed_at is null`                                                                                                                                       | R2                                     |
| `packages/packages.repository.ts` (chèn dòng dùng, `usages`, số thứ tự kế tiếp), `packages/package-use.ts`                           | Số thứ tự là số đã dùng cộng một; đọc mọi dòng                                                                               | Số nhỏ nhất chưa có buổi chưa trả; `usages[].reversedAt` (BR-107.18)                                                                                                | R2                                     |
| `packages/package-refund.service.ts`, `package-view.ts` (`refundPreview`, `deferredVnd`, `sessionsUsed`)                             | Tính trên mọi dòng `package_usages`                                                                                          | Tính trên buổi chưa trả; nhận `expectedAmountVnd` (BR-106.28)                                                                                                       | R2                                     |
| `invoices/invoice-detail.repository.ts` (đọc `sessionNo` của dòng)                                                                   | Không biết buổi đã trả                                                                                                       | Đọc `reversed_at`, trả `package.returned`                                                                                                                           | R2                                     |
| `database/schema.ts` `refunds`, `packageUsages`; migration                                                                           | `payment_id` bắt buộc, `amount_vnd > 0`, chỉ mục `(customer_package_id, session_no)` là ràng buộc duy nhất                   | Migration mới (BR-107.26, BR-107.18); không sửa migration cũ                                                                                                        | R1, R2                                 |
| `ledger/` (`ledger.service.ts`, `ledger.repository.ts`, `package-ledger.ts`, `deposit-ledger.ts`) và `packages/shared/src/ledger.ts` | Không có kind `invoice_refunded`, `package_session_reversed`; `reverses_entry_id` chưa có đường ghi                          | Hàm dựng `invoiceRefundedEntries`, `packageSessionReversedEntries`; `post` nhận `reversesEntryId`                                                                   | R1 (`invoice_refunded`), R2 (đảo buổi) |
| `ledger/ledger-scan.spec.ts`, `packages/package-lock-scan.spec.ts`                                                                   | Danh sách đường ghi `refunds` và `package_usages`                                                                            | Thêm đường duyệt, từ chối, thử lại, đánh dấu kẹt, đánh dấu trả lại                                                                                                  | R1, R2                                 |
| `test/support/e4/` (`invariants.ts`, `ops.ts`, `world.ts`, `run.ts`)                                                                 | Điều 3, 4, 6, 7, 9, 10 chưa tính khoản thủ công và buổi đã trả                                                               | Đổi điều theo BR-104.19; thêm thao tác                                                                                                                              | R2                                     |
| `test/support/isolation-world.ts`, `isolation-routes.ts`; `openapi/document.spec.ts`                                                 | Chưa có dòng và route của nhóm mới                                                                                           | Thêm                                                                                                                                                                | R1, R2                                 |

## Chia bước

| Bước | Repo, nhánh                                                              | Chờ | Nội dung                                                                                                                                                                                                                                                          | AC                                                                              |
| ---- | ------------------------------------------------------------------------ | --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| R0   | `datn-docs`, `docs/refunds-r0`                                           |     | Đặc tả: hoàn tiền, API, màn hình; sửa quy tắc, hóa đơn, cọc, ví, gói, sổ cái, nhật ký, ERD, thuật ngữ; kế hoạch này                                                                                                                                               |                                                                                 |
| R1   | `datn-saas`, `feat/refunds-request`; `datn-docs`, `docs/refunds-r1`      | R0  | API: bảng `refunds`, tạo yêu cầu tiền, duyệt, từ chối, danh sách, chi tiết, số chờ duyệt, khoản hoàn của hóa đơn, ba cách hoàn (tiền mặt và thẻ, ví, chuyển khoản), sổ `invoice_refunded`, nhật ký ba mã, `state` của hóa đơn, thư bỏ qua khoản thủ công, sự kiện | AC-917 đến AC-937                                                               |
| R2   | `datn-saas`, `feat/refunds-sessions`; `datn-docs`, `docs/refunds-r2`     | R1  | API: trả lại buổi gói (bảng `package_usages`, đảo bút toán, số thứ tự dùng lại), thử lại khoản kẹt, sửa hoàn gói (`expectedAmountVnd`), ca đồng thời, quét thứ tự khóa, hạ gói, E4 bản 300                                                                        | AC-938 đến AC-948, và phần R2 của AC-893, AC-895, AC-937                        |
| R3a  | `datn-saas`, `feat/refunds-web-invoice`; `datn-docs`, `docs/refunds-r3a` | R2  | Web: MH-31 (nút và hộp yêu cầu, "Trả lại buổi", "Các khoản hoàn", "Đã hoàn" ở "Tổng", lịch sử), badge trạng thái khoản hoàn, ảnh MH-31                                                                                                                            | AC-949 đến AC-951, phần MH-31 của AC-954                                        |
| R3b  | `datn-saas`, `feat/refunds-web-screen`; `datn-docs`, `docs/refunds-r3b`  | R3a | Web: MH-34, số chờ duyệt ở thanh bên, hoàn gói gửi `expectedAmountVnd`, ba lỗi nhỏ của gói liệu trình, MH-51 trang 403 chung, ảnh MH-34                                                                                                                           | AC-952, AC-953, AC-956 đến AC-958, phần MH-34 của AC-954, và phần R3 của AC-914 |
| R3c  | `datn-saas`, `feat/refunds-e2e`; `datn-docs`, `docs/refunds-r3c` (đóng)  | R3b | Một file e2e, mock, đóng tính năng                                                                                                                                                                                                                                | AC-955                                                                          |

## Ca đồng thời

Mỗi ca có AC và bước làm ra nó; test ép thứ tự bằng điểm dừng, mỗi ca hai thứ tự.

| Ca                                                       | AC                       | Bước   |
| -------------------------------------------------------- | ------------------------ | ------ |
| Hai người cùng duyệt một yêu cầu; duyệt cùng lúc từ chối | AC-929 (R1), AC-945 (R2) | R1, R2 |
| Hai yêu cầu cùng giành phần còn lại của một khoản        | AC-945                   | R2     |
| Duyệt trả lại buổi cùng lúc hoàn gói                     | AC-945                   | R2     |
| Duyệt trả lại buổi cùng lúc hóa đơn khác dùng buổi cuối  | AC-945                   | R2     |
| Hai lần thử lại cùng lúc                                 | AC-945                   | R2     |
| Duyệt khoản ví cùng lúc hóa đơn khác tiêu ví             | AC-945, AC-924           | R1, R2 |
| Hai cửa sổ cùng duyệt một yêu cầu                        | AC-955                   | R3c    |

## R1. Bảng, tạo yêu cầu, duyệt, từ chối, đọc, ba cách hoàn, sổ, nhật ký

### Việc

- `packages/shared`: `refunds.ts` mới (schema Zod của #1 đến #7; mã lỗi `REFUND_INVOICE_NOT_PAID`, `REFUND_PAYMENT_NOT_REFUNDABLE`, `REFUND_EXCEEDS_LIMIT`, `REFUND_NOT_PENDING`; hàm thuần `refundCapOf`, `walletRefundSplit`, `invoiceRefundState`, `refundableOf`); `ledger.ts` (kind `invoice_refunded`, hàm dựng `invoiceRefundedEntries`); `invoices.ts` (`state` thêm hai giá trị, `refund`); `errors.ts`; `audit-log*.ts` (ba mã `refund.requested`, `refund.approved`, `refund.rejected` kèm nhãn và câu "Chi tiết"); `payments.ts` (khóa idempotency nếu cần).
- Migration mới, không sửa migration cũ: `refunds` (`payment_id` cho phép rỗng, thêm `invoice_id`, `invoice_line_id`, `package_usage_id`, `wallet_real_vnd`, `wallet_bonus_vnd`, `rejected_by`, `rejected_at`, `reject_note`, `pay_failed_at`, `retry_count`; `check` hai loại; chỉ mục duy nhất một phần của buổi; khóa ngoại kèm `tenant_id`; chỉ mục đọc); `check` của `ledger_transactions.kind`; quyền `app_user`. Cột của buổi có sẵn nhưng chưa dùng ở bước này.
- Module `apps/api/src/refunds/` mới (controller, application service, domain hàm thuần, repository): #1 đến #4 (đọc), #5 với `kind = 'money'` (`kind = 'session'` trả 400 `INVALID_VALUE` tới R2), #6 duyệt (tiền mặt, thẻ, ví, chuyển khoản; trả lại buổi tới R2), #7 từ chối. Khóa theo BR-107.23; `Clock.now()` sau khóa; ghi sổ bằng `LedgerService.post` cùng `tx`; nhật ký; outbox `refund.manual_approved`, và `refund.approved` cho chuyển khoản.
- Hóa đơn: `state` suy ra `partially_refunded`, `refunded`; `refund` ở chi tiết; bộ lọc `status`; `history` thêm bốn loại; lịch lễ tân `invoice.state`.
- Thư: `refund-mail.handler.ts` bỏ qua khoản thủ công; `purposeOf` chịu khoản không có `payment_id`.
- Dữ liệu mẫu (`scripts/seed.ts`): HĐ-9187, HĐ-9192 và một khoản hoàn tự động như "Thử trong Scalar"; ví dụ Scalar của #1 đến #7; `pnpm sync:openapi`, link "Tham chiếu".

### File

`packages/shared/src/refunds.ts` (mới), `ledger.ts`, `invoices.ts`, `errors.ts`, `audit-log*.ts`, `index.ts`; `apps/api/src/database/schema.ts` và migration mới; `apps/api/src/refunds/` (mới); `apps/api/src/ledger/` (`ledger.service.ts`, `ledger.repository.ts`, thêm `refund-ledger.ts`); `apps/api/src/payments/` (`refund-mail.handler.ts`, `refunds.repository.ts`, `payments.module.ts`); `apps/api/src/invoices/` (`invoice-view.ts`, `invoice-detail.repository.ts`, danh sách); `apps/api/src/front-desk/` (đọc `invoice.state`); `apps/api/src/outbox/domain/outbox-events.ts`; `apps/api/src/app.module.ts`; `apps/api/src/openapi/examples/refunds.ts`, `apps/api/scripts/seed.ts`, `apps/api/openapi.json`; `apps/api/test/support/refund-world.ts` (mới), `isolation-routes.ts`, `isolation-world.ts`.

### Chạy trên máy

Đơn vị: `packages/shared` `refunds.spec.ts` (AC-917, có test thuộc tính), `ledger.spec.ts`, `audit-log.spec.ts`, `audit-log-text.spec.ts`; `apps/api` `ledger-scan.spec.ts` (AC-936, đường duyệt, có ca mã giả), `document.spec.ts`. Integration, từng file: `refund-schema.int-spec.ts` (AC-918), `refund-request.int-spec.ts` (AC-919 đến AC-922, AC-926, AC-928), `refund-approve.int-spec.ts` (AC-923 đến AC-925, AC-929, AC-933, AC-935), `refund-read.int-spec.ts` (AC-927, AC-930 đến AC-932, hóa đơn có khoản về muộn), `refund-legacy.int-spec.ts` (AC-934), `refund-examples.int-spec.ts` (các ca Scalar); cũ: `deposit-refunds`, `payments-late`, `invoices-list`, `invoices-detail`, `front-desk-status`, `ledger-e4` (bản 300, không đổi kỳ vọng), `audit-log-read`, `tenant-isolation-api`, `tenant-isolation-routes`, `tenant-isolation-db` (AC-937); `auth-api.int-spec.ts -t "openapi.json is the document"` sau `openapi:export`.

### Xong khi

- [x] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR; ba bộ cô lập xanh.
- [x] AC-917 đến AC-937 có test; AC-736 đến AC-748, AC-754, AC-823 đến AC-842, AC-843 đến AC-866, AC-873 đến AC-906 vẫn xanh.
- [x] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

## R2. Trả lại buổi, thử lại, sửa hoàn gói, ca đồng thời, quét khóa, E4

### Việc

- Migration: `package_usages` thêm `reversed_at`, `reversed_by_refund_id` (khóa ngoại sang `refunds`), chỉ mục một phần thay ràng buộc `package_usages_package_session_key`, trigger cho đổi hai cột một lần, quyền `UPDATE (reversed_at, reversed_by_refund_id)` cho `app_user`; `check` của `ledger_transactions.kind` thêm `package_session_reversed`.
- `packages/shared`: `ledger.ts` (kind, hàm dựng `packageSessionReversedEntries` có `reversesEntryId`); `refunds.ts` (`kind = 'session'`, `REFUND_NOT_STUCK`, `REFUND_SESSION_UNAVAILABLE`, `refund.retried`); `packages.ts` (`packageUsable`, `packageRefundOf`, số thứ tự kế tiếp `nextSessionNo`, `expectedAmountVnd`, `PACKAGE_REFUND_CHANGED`); `audit-log*.ts` (`refund.retried`, `data` của buổi).
- `refunds/`: #5 và #6 với trả lại buổi (điều kiện BR-107.17 kiểm lại dưới khóa dòng gói; đảo buổi bằng `reverses_entry_id`; đánh dấu `package_usages`); #8 thử lại; `RefundPayProcessor.onFailed` đặt `pay_failed_at`; `RefundApprovedHandler` đặt tên job theo `retry_count`; `stuck` và `can` ở hình dạng `refund`.
- `packages/`: `sessionCountsOf`, chèn dòng dùng (số thứ tự nhỏ nhất chưa có buổi chưa trả), `usages[].reversedAt`, `refundPreview`, `deferredVnd`, hoàn gói tính trên buổi chưa trả và nhận `expectedAmountVnd` (409 `PACKAGE_REFUND_CHANGED` sau điều kiện BR-106.26, trước mọi lệnh ghi); `invoices/` đọc `package.returned`.
- Ca đồng thời, quét thứ tự khóa (`refund-lock-scan.spec.ts`), hạ gói, E4 bản 300 thao tác (`INVARIANT_COUNT` vẫn 10; điều 3 đến 7, 9 và 10 đổi; thao tác mới).
- Dữ liệu mẫu: một hóa đơn đã thu có dòng dùng buổi gói (HĐ-9191, của chị Hoàng Yến, gói riêng của chị) và một khoản hoàn tự động bị kẹt, chỉ có ở `db:seed` và ở `refund-examples` (`seed(..., { refundSessions: true })`). Ví dụ Scalar của #5 (buổi), #8, #13 (gói); `pnpm sync:openapi`, link "Tham chiếu".

### File

`packages/shared/src/refunds.ts`, `ledger.ts`, `packages.ts`, `errors.ts`, `audit-log*.ts`; migration mới; `apps/api/src/refunds/`; `apps/api/src/payments/` (`refund-pay.ts`, `refunds.repository.ts`); `apps/api/src/packages/` (`package-sessions.ts`, `packages.repository.ts`, `package-use.ts`, `package-refund.service.ts`, `package-view.ts`, `package-lock-scan.spec.ts`); `apps/api/src/invoices/invoice-detail.repository.ts`; `apps/api/src/ledger/refund-ledger.ts`, `ledger.service.ts`; `apps/api/src/outbox/domain/outbox-events.ts`; `apps/api/src/openapi/examples/refunds.ts`, `packages.ts`, `apps/api/openapi.json`; `apps/api/test/support/e4/` (`invariants.ts`, `ops.ts`, `world.ts`, `run.ts`), `refund-world.ts`, `package-world.ts`, `isolation-routes.ts`, `isolation-world.ts`.

### Chạy trên máy

Đơn vị: `packages/shared` `refunds.spec.ts`, `packages.spec.ts`, `ledger.spec.ts`; `apps/api` `package-lock-scan.spec.ts`, `refund-lock-scan.spec.ts` (AC-946, không cần Docker), `ledger-scan.spec.ts`. Integration, từng file: `refund-schema.int-spec.ts` (AC-938, thêm vào file có sẵn), `refund-session.int-spec.ts` (AC-939 đến AC-942, AC-948), `refund-retry.int-spec.ts` (AC-943), `package-refund.int-spec.ts` (AC-893, AC-895, AC-944), `refund-race.int-spec.ts` (AC-945, `-t` theo ca), `ledger-e4.int-spec.ts` (AC-947, 300 thao tác), `refund-approve` (chạy lại sau khi thêm loại buổi), cũ: `package-use-pay`, `package-race`, `package-read`, `package-access`, `ledger-flow`, `invoices-detail`, `deposit-refunds`, `tenant-isolation-api`, `tenant-isolation-routes`, `tenant-isolation-db` (AC-937 phần R2); `auth-api.int-spec.ts -t "openapi.json is the document"` sau `openapi:export`.

### Xong khi

- [x] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR; ba bộ cô lập xanh.
- [ ] AC-938 đến AC-948 có test (có); AC-893, AC-895 (đã sửa), AC-883 đến AC-906 và mọi AC của hóa đơn, ví, sổ cái, hoàn cọc vẫn xanh: chưa chạy hết các file cũ, danh sách file chưa chạy ở mục "Việc còn lại" của PR.
- [x] E4 bản 300 thao tác có 0 vi phạm; bản 5.000 không chạy lại.
- [x] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

## R3a. Web MH-31: yêu cầu hoàn tiền, trả lại buổi, khối "Các khoản hoàn"

### Việc

- MH-31: nút "Yêu cầu hoàn tiền" và hộp (chọn một khoản, "Cho dòng", "Số tiền", "Lý do", khóa khi hết chỗ), "Trả lại buổi", khối "Các khoản hoàn", dòng "Đã hoàn" ở "Tổng", lịch sử, bộ lọc và badge "Đã hoàn một phần", "Đã hoàn", "Mở hóa đơn" ở cả ba trạng thái đã thu. Chụp và so với `HoanTienTao.dc.html`, `HoaDonChiTiet.dc.html` ở hai khổ, hai theme; chỗ khác bản vẽ ghi ở "Tự quyết" của PR.
- Badge trạng thái khoản hoàn là component riêng để MH-34 dùng lại. Liên kết "Mở Hoàn tiền" (toast, khối "Các khoản hoàn") thêm ở R3b, khi trang MH-34 đã có.
- `apps/web/e2e/refunds-shots.spec.ts` (AC-954, phần MH-31): trả lời API bằng `page.route`, có axe.

### File

`apps/web/src/features/refunds/` (mới: `api.ts`, `use-invoice-refunds.ts`, `request-button.tsx`, `request-dialog.tsx`, `session-button.tsx`, `session-dialog.tsx`, `refunds-block.tsx`, `status-badge.tsx`, `options.ts`), `apps/web/src/features/invoices/invoice-screen.tsx`, `apps/web/src/components/sapio/modal.tsx` (tham số `width`), `apps/web/messages/vi.json`, `en.json`; `apps/web/e2e/refunds-shots.spec.ts`; `datn-docs`: `screens/refunds.md`, `features/refunds.md`, `sessions/plans/refunds.md`, `sessions/progress`.

### Chạy trên máy

Chỉ test của `@datn/web`: `src/features/refunds`, `src/features/invoices`; `pnpm test` đúng một lần. Playwright qua `heavy.mjs --min-gb 2.5`, chỉ khi người dùng cho phép dựng stack: `refunds-shots.spec.ts`. Ở `datn-docs`: `prettier --check` các file đã sửa.

### Xong khi

- [x] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR.
- [x] AC-949 đến AC-951 có test; ảnh đã so với bản vẽ.
- [x] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn, nhất là chỗ khác bản vẽ.

## R3b. Web MH-34, hoàn gói, lỗi nhỏ của gói liệu trình

### Việc

- MH-34 ở `/app/[slug]/refunds` theo [screens/refunds.md](../../content/docs/screens/refunds.md): danh sách và hai chip, bảng bên (khối "Duyệt thì", từ chối có ghi chú, "Thử lại", "Đang hoàn", "Chưa hoàn được"), khoản tự động chỉ xem, số chờ duyệt ở thanh bên (hỏi `pending-count` mỗi 60 giây), lễ tân chỉ xem, kỹ thuật viên trang 403 chung. Dùng lại badge của R3a. Thêm liên kết "Mở Hoàn tiền" ở MH-31.
- MH-30: hoàn gói gửi `expectedAmountVnd`, xử lý `PACKAGE_REFUND_CHANGED` (AC-956).
- **Lỗi nhỏ của gói liệu trình** (AC-957): (a) "buổi 3/2" ở dòng vừa bị từ chối vì hết buổi: khi số buổi lớn hơn tổng, chữ phụ chỉ ghi "Dùng buổi gói: {tên gói}"; (b) gửi lại lần bán chuyển khoản mà tiền đã về (#6 trả 200, lần bán `succeeded`) phải báo "Tiền đã về." và không mở hộp QR; (c) khóa chữ `metaNoRetail` ở `apps/web/messages/vi.json` và `en.json` không dùng: xóa, kèm test quét khóa chữ không dùng.
- MH-51: người không phải chủ thấy trang 403 chung, không có câu riêng của màn (AC-958).
- `refunds-shots.spec.ts` thêm MH-34 (AC-954); ảnh so với `HoanTien.dc.html`.

### File

`apps/web/src/features/refunds/` (thêm `refunds-screen.tsx`, `refund-panel.tsx`, `use-refunds.ts`), `apps/web/src/features/packages/` (`refund-dialog.tsx`, `sell-transfer`, hiển thị buổi ở `checkout`), `apps/web/src/features/checkout/`, `apps/web/src/features/invoices/`, `apps/web/src/app/app/[slug]/refunds/page.tsx`, thanh bên của khung quản trị, `apps/web/messages/vi.json`, `en.json`; `apps/web/e2e/refunds-shots.spec.ts`.

### Chạy trên máy

Chỉ test của `@datn/web`: `src/features/refunds`, `src/features/packages`, `src/features/checkout`; `pnpm test` đúng một lần. Playwright qua `heavy.mjs --min-gb 2.5`, chỉ khi người dùng cho phép dựng stack: `refunds-shots.spec.ts`.

### Xong khi

- [ ] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR.
- [ ] AC-952, AC-953, AC-956 đến AC-958 có test; phần MH-34 của AC-954 xanh; AC-914 (đã sửa) vẫn xanh; ảnh đã so với bản vẽ.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn, nhất là chỗ khác bản vẽ.

## R3c. e2e, mock, đóng tính năng

### Việc

- `apps/web/e2e/refunds.spec.ts` và `refunds-support.ts` (AC-955) trên cơ sở tạo bằng đăng ký, simulator bật.
- Mock (`datn-docs`): `app/mock/app/[tenant]/refunds/refunds-screen.tsx` và `mock/` (`money-refunds.ts`, `money-ops.ts`, `money.ts`, `fixtures`) khớp đặc tả: trạng thái `requested`, `approved`, `done`, `rejected`, "Chưa hoàn được", khoản tự động; bỏ hàng hoàn gói, bỏ dòng hoa hồng và mã BR khỏi chữ; hộp yêu cầu chọn một khoản; "Trả lại buổi"; khối "Các khoản hoàn"; `walletRefundSplit` ở `packages/shared` cho khoản ví. Màn xong đặc tả và mock thì đổi MH-34 thành "Đã chốt" (`mock/screens.ts`, `screens/index.md`, đầu `screens/refunds.md`).
- Đóng tính năng hoàn tiền khi `refunds.spec.ts` xanh: tích dòng "Hoàn tiền có lý do và phê duyệt" ở `roadmap.md` và các ô của kế hoạch này.

### File

`apps/web/e2e/refunds.spec.ts`, `refunds-support.ts`; `datn-docs`: `mock/`, `app/mock`, `scripts/check-money.ts`, `content/docs/screens/index.md`, `sessions/plans/roadmap.md`, `sessions/progress`.

### Chạy trên máy

Playwright qua `heavy.mjs --min-gb 2.5`, chỉ khi người dùng cho phép dựng stack: đúng `refunds.spec.ts` (AC-955); `invoices.spec.ts` chỉ chạy lại nếu bước R3 đổi MH-29 hay MH-31 ngoài phần hoàn tiền. Ở `datn-docs`: `pnpm check:money`, `pnpm typecheck`, `pnpm build` một lần, `prettier --check` các file đã sửa, và `pnpm shot` cho các route của bước khi người dùng có server đang chạy.

### Xong khi

- [ ] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR.
- [ ] AC-955 có test (`refunds.spec.ts` xanh khi được phép chạy); AC-914 (đã sửa) và AC-912 đến AC-916 vẫn xanh.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

## Tự quyết của đặc tả

- Số BR (BR-107.1 đến BR-107.28, BR-104.21), số AC (AC-917 đến AC-958), tên endpoint (#1 đến #8 của `api/refunds.md`), sáu mã lỗi `REFUND_*`, mã lỗi `PACKAGE_REFUND_CHANGED`, bốn mã nhật ký `refund.*`, hai kind sổ cái `invoice_refunded` và `package_session_reversed`, sự kiện `refund.manual_approved`.
- Số thứ tự buổi dùng tiếp là **số nhỏ nhất chưa có buổi chưa trả**, không phải "số đã dùng cộng một": trả lại một buổi ở giữa (đã dùng 1, 2, 3, trả buổi 2) rồi dùng tiếp theo "đếm cộng một" ra số 3 trùng buổi còn lại; số nhỏ nhất chưa dùng ra số 2 và giữ tổng doanh thu bằng giá gói (BR-107.18). Sửa BR-106.17.
- `package_usages` chỉ thêm (BR-106.33) nay được đánh dấu trả lại một lần: cột `reversed_at`, `reversed_by_refund_id`, trigger và quyền `UPDATE` riêng hai cột; `app_user` vẫn không có `DELETE`.
- "Chưa hoàn được" cần dấu riêng ở `refunds` (`pay_failed_at`, `retry_count`): hiện `onFailed` chỉ ghi log. Thử lại dùng tên job `{refundId}-r{retry_count}` vì job hỏng cũ còn nằm trong hàng đợi dưới tên `{refundId}`.
- `state` của hóa đơn thêm hai giá trị suy ra; khoản chuyển khoản `approved` đã tính là đã hoàn (BR-107.20). Trả lại buổi không đổi `state`.
- Duyệt tiền mặt, thẻ, ví và trả lại buổi không phát `refund.done`; sự kiện của việc duyệt là `refund.manual_approved`. `refund.approved` chỉ phát cho chuyển khoản và cho "Thử lại", để `refund-pay` chạy.
- Ví tách phần thật theo `⌊(C + x) × R / A⌋ − ⌊C × R / A⌋`, `C` là tổng yêu cầu đã duyệt của khoản trước yêu cầu đang duyệt; `preview` ở chi tiết chỉ là dự kiến.
- Hoàn gói nhận `expectedAmountVnd` (409 `PACKAGE_REFUND_CHANGED` kèm số mới), xét sau gửi lại cùng khóa và sau điều kiện BR-106.26.
- Hàng đợi MH-34: `recent` là 30 ngày theo `created_at`; khoản hoàn tự động hiện cả hoàn cọc, tiền về muộn của hóa đơn, lần nạp và lần bán gói; chi nhánh của khoản hoàn lấy từ hóa đơn, lịch, lần nạp hay lần bán.
- `options.payments[].reason` có thêm `no_remaining` chỉ để màn khóa khoản đã hết phần; gửi lên nhận `REFUND_EXCEEDS_LIMIT` với `maxVnd` 0.
- Mock: khoản chuyển khoản duyệt xong là "Đã hoàn" ngay, có một hàng mẫu "Chưa hoàn được"; không mô phỏng job.
- Dữ liệu mẫu dùng buổi gói và khoản kẹt nằm sau cờ `refundSessions` của `seed()`: nhiều test cũ đếm gói, buổi và khoản hoàn của cơ sở mẫu, nên `resetAndSeedDesk` không có hai mẫu này; `db:seed` và `refund-examples` có.
- Khóa ngoại `package_usages.reversed_by_refund_id` sang `refunds` viết trong migration `package_usages_reversal_guard`, không ở `schema.ts` (hai bảng trỏ nhau làm kiểu TypeScript vòng), và hoãn được để chủ schema xóa cả hai bảng của một cơ sở trong một transaction.
- `options.lines[].session` là `null` ở dòng chưa có buổi (hóa đơn chưa thu hay dòng không dùng gói); đặc tả ghi "sessionNo rỗng khi chưa thu" nhưng chưa thu thì chưa có buổi, nên chưa có `usageId`.
- Tên nhánh và tên file test của R1, R2, R3a, R3b, R3c.
