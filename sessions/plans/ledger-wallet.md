# Kế hoạch: sổ cái và ví (BR-20 đến BR-25, BR-63, BR-104, BR-105; MH-29, MH-30, MH-49; E4)

Đặc tả chính thức:

- Quy tắc BR-104.1 đến 104.19, tiêu chí AC-823 đến AC-842: `content/docs/features/ledger.md`
- Quy tắc BR-105.1 đến 105.19, tiêu chí AC-843 đến AC-872: `content/docs/features/wallet.md`
- API: `content/docs/api/wallet.md`; phần mở rộng ở `api/invoices.md` (#9, `totals`, khoản `wallet`), `api/payments.md` (#3 webhook), `api/audit-log.md`
- Màn hình: `content/docs/screens/wallet.md` (MH-30 nạp ví và bảng ví, phần ví của MH-29 và MH-49; bản vẽ `design/screens/NapVi.dc.html`, `ThuTien.dc.html`, `HoSoKhach.dc.html`, `ChinhSach.dc.html`)
- Bảng, ràng buộc, vòng đời, khóa: `content/docs/architecture/erd.md` (mục 8.1, 8.2, 10, 11)
- Quyết định: `content/docs/decisions/t25-ledger-in-transaction.md`; D-14 (hỏi lại khi rút), T-04, T-09
- Quy tắc gốc: BR-20 đến BR-25, BR-28, BR-45, BR-46, BR-63, BR-83, BR-87 trong `content/docs/features/business-rules.md`; nhật ký: `content/docs/features/audit-log.md`; hóa đơn, cọc: `features/invoices.md`, `features/deposit.md`
- Cách viết test, định nghĩa hoàn thành: `content/docs/architecture/testing.md`; cô lập: `content/docs/architecture/tenant-isolation.md`

Kế hoạch này chỉ chia việc. Trang nào ở trên nói khác kế hoạch thì làm theo trang đó, và báo lại.

## Cách làm mỗi bước

- **Một phiên khoảng một giờ, một PR mỗi repo, không subagent.** Phần nào vượt một giờ thì dừng ở chỗ đã xong, ghi phần còn lại vào mục "Vướng" của tiến độ và hỏi, không gộp thêm việc của bước sau. Mỗi bước mở PR `datn-saas` và PR `datn-docs` (đồng bộ OpenAPI, link "Tham chiếu", tiến độ); không tự merge.
- Bước sau tách từ `main` sau khi PR của bước trước đã merge.
- Thay đổi nghiệp vụ thì sửa trang đặc tả trước khi viết code; chỗ code buộc khác đặc tả thì sửa đặc tả và ghi vào "Tự quyết" của PR.
- API đổi: `pnpm --filter @datn/api openapi:export` ở `datn-saas`, rồi `pnpm sync:openapi` ở `datn-docs` và thêm link "Tham chiếu" của endpoint.

**Test phải chạy theo "Test budget" của `datn-saas/CLAUDE.md`**, ở mọi bước:

- Chuẩn bị máy trước lần chạy integration hay e2e đầu tiên của phiên: `docker info`, `docker compose stop`, dừng tiến trình do phiên này mở. Xong thì dọn container Testcontainers và không dựng lại stack dev.
- Chạy `lint`, `format:check`, `typecheck` (qua `heavy.mjs`), test đơn vị của package đã đổi, và `pnpm test` đúng một lần trước khi mở PR.
- Integration: từng file, trong `apps/api`, qua `heavy.mjs --min-gb 1.5`: `node ../../scripts/heavy.mjs --min-gb 1.5 -- pnpm exec vitest run --config ./vitest.config.integration.ts --maxWorkers=1 test/integration/<file>.int-spec.ts -t "<mẫu theo AC hay BR>"`. `pnpm test:integration -- <file>` không lọc và chạy cả bộ: không dùng.
- e2e: đúng một file, `cd apps/web && node ../../scripts/heavy.mjs --min-gb 2.5 -- pnpm test:e2e -- <file>`, và chỉ khi người dùng cho phép dựng stack. Không dựng `pnpm dev` hay server nào khác.
- Không chạy `pnpm verify` ở bước thường; chỉ ở bước cuối (L5). Danh sách file đã chạy ghi vào PR. Ca còn đỏ sau hai lần sửa thì dừng, ghi vào PR và hỏi.

Mỗi bước dưới đây ghi file được sửa (đường dẫn từ gốc repo), AC, và các file test phải chạy.

## Chia bước

| Bước | Repo, nhánh                                                                    | Chờ      | Nội dung                                                                                                            | AC                                                                           |
| ---- | ------------------------------------------------------------------------------ | -------- | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| L0   | `datn-docs`, `docs/ledger-wallet-l0`                                           |          | Đặc tả: sổ cái, ví, API, màn hình, T-25; sửa ERD, quy tắc, nhật ký, hóa đơn, cọc; kế hoạch này                      |                                                                              |
| L1a  | `datn-saas`, `feat/ledger-core`; `datn-docs`, `docs/ledger-l1a`                | L0       | Ba bảng sổ cái, trigger, hàm dựng bút toán thuần, `LedgerService.post`, hàm thuần `walletBonus` và `walletSpend`    | AC-823, AC-824, AC-834, AC-835, AC-838, AC-839, AC-844; phần bảng của AC-865 |
| L1b  | `datn-saas`, `feat/ledger-deposit`; `datn-docs`, `docs/ledger-l1b`             | L1a      | Ghi sổ: cọc về (ba nhánh webhook), khoản hoàn, hoàn xong, cọc bị giữ (hủy muộn, không đến bằng tay và job)          | AC-825 đến AC-828                                                            |
| L1c  | `datn-saas`, `feat/ledger-invoice`; `datn-docs`, `docs/ledger-l1c`             | L1b      | Ghi sổ: thu xong hóa đơn (tiền mặt, thẻ, "Hoàn tất", chuyển khoản về), tiền về cho lần thu đã hủy                   | AC-829 đến AC-831, AC-841                                                    |
| L1d  | `datn-saas`, `feat/ledger-e4`; `datn-docs`, `docs/ledger-l1d`                  | L1c      | E4 (chưa có ví), test quét mã, lỗi ghi sổ làm nghiệp vụ lùi, sửa các AC cũ nói "không `ledger_*`"                   | AC-833, AC-836, AC-837 (phần chưa có ví)                                     |
| L2a  | `datn-saas`, `feat/wallet-topup`; `datn-docs`, `docs/wallet-l2a`               | L1d      | Bảng ví, mức tặng, nạp tiền mặt và thẻ, số dư, sổ ví, route cô lập, nhật ký                                         | AC-842, AC-843, AC-845, AC-849, AC-862; phần của AC-864, AC-865, AC-866      |
| L2b  | `datn-saas`, `feat/wallet-transfer-withdraw`; `datn-docs`, `docs/wallet-l2b`   | L2a      | Nạp chuyển khoản, webhook của lần nạp, hủy lần nạp, giả lập, tiền về muộn, rút ví                                   | AC-846 đến AC-848, AC-850, AC-860, AC-861; phần của AC-864 đến AC-866        |
| L3a  | `datn-saas`, `feat/wallet-pay`; `datn-docs`, `docs/wallet-l3a`                 | L2b      | Trả hóa đơn bằng ví, giữ tiền ví khi chờ chuyển khoản, hủy lần thu nhả ví, ba ca đồng thời                          | AC-851 đến AC-856; phần của AC-837, AC-866                                   |
| L3b  | `datn-saas`, `feat/wallet-excess-e4`; `datn-docs`, `docs/wallet-l3b`           | L3a      | Cọc thừa vào ví, hạ gói, chi tiết hóa đơn và sự kiện có ví, quét thứ tự khóa, E4 có ví (bản 300 thao tác)           | AC-832, AC-833 (phần ví), AC-836, AC-840, AC-857 đến AC-859, AC-863          |
| L4a  | `datn-saas`, `feat/wallet-topup-web`; `datn-docs`, `docs/wallet-l4a`           | L2b      | Danh sách cơ sở trả `features`, trang ổ khóa dùng chung; web MH-30: nạp ví, hộp QR, bảng ví và sổ ví, rút tiền thật | AC-867, AC-868; ảnh của AC-871                                               |
| L4b  | `datn-saas`, `feat/wallet-web-checkout`; `datn-docs`, `docs/wallet-l4b`        | L3b, L4a | Web MH-29 phương thức Ví và cọc thừa, MH-49 "Ví và tiền tặng", nút "Nạp ví" và chip "Ví" của MH-31; sửa mock        | AC-869, AC-870; ảnh của AC-871                                               |
| L5   | `datn-saas`, `feat/wallet-e2e`; `datn-docs`, `docs/wallet-l5` (đóng tính năng) | L4b      | e2e `wallet.spec.ts`; E4 5.000 thao tác; rồi `pnpm verify` một lần cho cả tính năng sổ cái và ví                    | AC-872, AC-836 (bản 5.000)                                                   |

Vì sao tách L1 thành bốn, L2 và L3 thành hai: mỗi phần chạm ba đến sáu đường ghi tiền và một đến bốn file integration nặng; gộp lại vượt một giờ.

## Gộp thành 9 prompt

Mỗi prompt là một phiên, một PR mỗi repo, commit tách theo bước. Phiên quá một giờ hay ngữ cảnh gần đầy thì mở PR với bước đã xong và ghi bước còn lại ở "Vướng".

| Prompt | Bước gộp  |
| ------ | --------- |
| 1      | L1a + L1b |
| 2      | L1c + L1d |
| 3      | L2a       |
| 4      | L2b       |
| 5      | L3a       |
| 6      | L3b       |
| 7      | L4a       |
| 8      | L4b       |
| 9      | L5        |

## Ca đồng thời

Mỗi ca có AC và bước làm ra nó; test ép thứ tự bằng điểm dừng, mỗi ca hai thứ tự.

| Ca                                                                                 | AC     | Bước |
| ---------------------------------------------------------------------------------- | ------ | ---- |
| Hai hóa đơn cùng tiêu một ví                                                       | AC-854 | L3a  |
| Rút ví cùng lúc trả bằng ví                                                        | AC-855 | L3a  |
| Hóa đơn sau dùng phần ví đang giữ; webhook của lần thu có ví cùng lúc hóa đơn khác | AC-856 | L3a  |
| Webhook nạp ví gửi 10 lần, tuần tự và song song; webhook với hủy lần nạp           | AC-848 | L2b  |
| Gọi lại hàm ghi sổ song song cùng khóa                                             | AC-834 | L1a  |
| Webhook cọc lặp 10 lần vẫn một giao dịch sổ (E3 giữ nguyên)                        | AC-834 | L1a  |
| 20 hóa đơn thu song song không chờ nhau ở tài khoản hệ thống                       | AC-841 | L1c  |
| Hai cửa sổ cùng bấm Thu ví cho hai hóa đơn của một khách                           | AC-872 | L5   |

## L1a. Bảng, hàm thuần, hàm ghi sổ

### Việc

Hai commit:

1. **Hàm thuần** (`packages/shared`): `ledger.ts` có mã `LEDGER_ACCOUNT_KINDS`, `LEDGER_TRANSACTION_KINDS`, `naturalBalance`, `assertBalanced`, và các hàm dựng bút toán `paymentReceivedEntries`, `refundApprovedEntries`, `refundPaidEntries`, `invoicePaidEntries`, `depositExcessEntries`, `depositForfeitedEntries`, `walletTopupEntries`, `walletWithdrawalEntries` (BR-104.4 đến BR-104.9, bỏ bút toán 0, ném lỗi khi không cân); `wallet.ts` có `walletBonus` và `walletSpend` (BR-105.3, BR-105.9). Test đơn vị theo các ví dụ T1 đến T4, C1 đến C3, E1 đến E3 của `ledger.md` và test thuộc tính (fast-check) cho AC-824, AC-844.
2. **Bảng và hàm ghi sổ** (`apps/api`): migration mới cho `ledger_accounts`, `ledger_transactions`, `ledger_entries` (ERD 8.2): `check`, chỉ mục duy nhất, trigger `*_append_only` (`LG001`), constraint trigger hoãn (`LG002`, `LG003`, `LG004`), `GRANT` đúng BR-104.12 (kể cả `UPDATE (kind)` của `ledger_accounts` để khóa dòng ví), RLS ENABLE và FORCE; migration chỉ tạo bảng, không kiểm dữ liệu cũ (BR-104.18, AC-839). `LedgerService.post(tx, input)` (tìm hay tạo tài khoản bằng `ON CONFLICT DO NOTHING`, chèn giao dịch `ON CONFLICT (tenant_id, idempotency_key) DO NOTHING`, chèn bút toán, trả `written`), kèm repository. `isolation-world.ts` có dòng của hai cơ sở (`MARK_B`).

### File

`packages/shared/src/ledger.ts`, `ledger.spec.ts`, `wallet.ts`, `wallet.spec.ts`, `index.ts`; `apps/api/src/database/schema.ts`; migration mới ở `apps/api/drizzle/`; `apps/api/src/ledger/` (`ledger.module.ts`, `ledger.service.ts`, `ledger.repository.ts`); `apps/api/src/app.module.ts`; `apps/api/test/support/isolation-world.ts`.

### Chạy trên máy

Unit: `pnpm --filter @datn/shared test` cho hai file spec. Integration: `ledger-schema.int-spec.ts` (AC-823, AC-835, AC-839), `ledger-post.int-spec.ts` (AC-834), `tenant-isolation-db.int-spec.ts` và `tenant-isolation-catalog.int-spec.ts` (AC-838); `payments-schema.int-spec.ts` để chắc migration không đụng bảng cũ.

### Xong khi

- [x] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR.
- [x] AC-823, AC-824, AC-834, AC-835, AC-838 (phần bảng; phần route ở L2a), AC-839, AC-844 có test; không đường nghiệp vụ nào gọi `post` ở bước này (L1b là bước sau).
- [x] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn (tên constraint, trigger, SQLSTATE, hình dạng `post`).

## L1b. Ghi sổ: cọc, hoàn, cọc bị giữ

### Việc

- Webhook cọc (`confirmed`, `confirmed_late`, `refunded`): `payment_received` cùng `tx` với việc khoản `succeeded` (BR-104.4).
- `RefundService.createAuto`: `refund_approved` (BR-104.5). `RefundPayService.payIn`: `refund_paid` khi đặt `done`.
- `AppointmentChanges.cancel`: sau khi tạo khoản hoàn, `deposit_forfeited` cho phần không hoàn khi khách tự hủy (BR-104.8).
- Đánh dấu "không đến" của lễ tân và của job `no-show-sweep`: `deposit_forfeited` toàn bộ cọc đã trả.
- Sửa test cũ của AC-613, AC-682, AC-759 theo chữ mới (bút toán thay cho "không `ledger_*`"). Handler `payment.succeeded`, `refund.done` giữ nguyên.

### File

`apps/api/src/payments/payment-webhook.service.ts`, `payment-webhook.repository.ts`, `refund.service.ts`, `refund-pay.ts`, `refunds.repository.ts`; `apps/api/src/appointment-changes/appointment-changes.service.ts`; `apps/api/src/front-desk/front-desk-write.repository.ts` (và service gọi nó); `apps/api/src/no-show/no-show-sweep.repository.ts`, `no-show-sweep.service.ts`; test `apps/api/test/integration/payments-webhook.int-spec.ts`, `payments-late.int-spec.ts`, `deposit-refunds.int-spec.ts`, `deposit-cancel-refund.int-spec.ts`, `no-show-sweep.int-spec.ts`; ca mới ở `ledger-deposit.int-spec.ts`.

### Chạy trên máy

Integration, từng file: `ledger-deposit.int-spec.ts` (AC-825 đến AC-828), `payments-webhook`, `payments-late`, `deposit-refunds`, `deposit-cancel-refund`, `no-show-sweep`, `appointment-changes`, `leave-approve-api`, `front-desk-examples`, `customer-appointments-read`. AC-736 đến AC-748 (E3) giữ xanh.

### Xong khi

- [x] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR.
- [x] AC-825 đến AC-828 có test; test cũ chỉ đổi chữ ở chỗ AC-613, AC-682, AC-759 buộc.
- [x] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

## L1c. Ghi sổ: thu hóa đơn

### Việc

- `CollectService.collect` (không chuyển khoản, "Hoàn tất") và nhánh `collected` của webhook khoản hóa đơn: `invoice_paid` cùng `tx` với `markInvoicePaid` (BR-104.6), dựng từ `invoicePaidEntries` với `cash` là tổng khoản tiền mặt, thẻ, chuyển khoản; ví và cọc thừa chưa có ở bước này (giá trị 0).
- Nhánh `refunded` của webhook khoản hóa đơn (lần thu đã hủy): `payment_received`, rồi `refund_approved` qua `RefundService` (BR-103.28, BR-104.4).
- Sửa chữ AC-792 theo bút toán.

### File

`apps/api/src/invoices/edit/collect.service.ts`, `collect.repository.ts`, `collect-payload.ts`; `apps/api/src/payments/payment-webhook.service.ts`; test `invoices-collect.int-spec.ts`, `invoices-transfer.int-spec.ts`, `invoices-transfer-race.int-spec.ts`, `invoices-locks.int-spec.ts`; ca mới ở `ledger-invoice.int-spec.ts`.

### Chạy trên máy

Integration, từng file: `ledger-invoice.int-spec.ts` (AC-829 đến AC-831, AC-841), `invoices-collect`, `invoices-transfer`, `invoices-transfer-race` (AC-796, AC-801), `invoices-locks`, `invoices-simulate`, `invoices-complete`. AC-841 là ca 20 kết nối: chạy đúng ca đó bằng `-t`.

### Xong khi

- [x] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR.
- [x] AC-829 đến AC-831, AC-841 có test; AC-788 đến AC-790, AC-796, AC-801 vẫn xanh.
- [x] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

## L1d. E4 chưa có ví, quét mã, lỗi ghi sổ

### Việc

- Bộ sinh thao tác ngẫu nhiên có hạt giống (cọc về đúng hạn, muộn, hết chỗ; khách hủy, cơ sở hủy; không đến; hoàn xong; thu hóa đơn tiền mặt, thẻ, chuyển khoản, đổi phương thức, tiền về muộn) trên PostgreSQL thật, và hàm kiểm chín bất biến của BR-104.19 (những bất biến liên quan ví chưa có dữ liệu).
- Script `pnpm --filter @datn/api e4` (mặc định 5.000 thao tác, ghi `experiments/e4/result.json` và `README.md`), và bản 300 thao tác ở integration. Bước này không chạy bản 5.000: chỉ chạy bản 300 và thử script với 50 thao tác; bản đủ chạy một lần ở L5, khi đã có ví.
- Test quét mã (AC-833): mọi đường đổi tiền gọi `LedgerService.post`; handler outbox không import nó.
- Test lỗi ghi sổ làm nghiệp vụ lùi (AC-837) cho các đường đã có.

### File

`apps/api/test/support/e4/` (bộ sinh, bất biến), `apps/api/test/integration/ledger-e4.int-spec.ts`, `ledger-rollback.int-spec.ts`; `apps/api/src/ledger/ledger-scan.spec.ts` (đơn vị, không cần Docker); `experiments/e4/` (`run.ts`, `parts/e4.ts`, `README.md`), `apps/api/vitest.config.e4.ts`, `apps/api/package.json` (script `e4`).

### Chạy trên máy

Đơn vị: `ledger-scan` (không cần Docker). Integration, từng file: `ledger-e4` (300 thao tác), `ledger-rollback`. Bản 5.000 thao tác không chạy ở bước này: chạy một lần ở L5, khi đã có ví.

### Xong khi

- [x] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR.
- [x] AC-833, AC-836 (phần chưa ví), AC-837 (phần chưa ví) có test; E4 chạy 300 thao tác xanh, số lần sai bằng 0.
- [x] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

## L2a. Bảng ví, mức tặng, nạp tiền mặt và thẻ, đọc

### Việc

- Migration: `wallet_settings` (dòng mặc định cho cơ sở mới và có sẵn), `wallet_topups`, `wallet_withdrawals`, cột mới của `payments` (`topup_id`, `wallet_real_vnd`, `wallet_bonus_vnd`, `check` mới, chỉ mục), `invoices.deposit_excess_vnd`; RLS, trigger, `GRANT` (ERD 8.1, 8.2, 10).
- Hợp đồng Zod ở `packages/shared` (`wallet.ts`): thân và thân trả về của #1 đến #9, mã lỗi `WALLET_*`, bốn mã nhật ký kèm nhãn và câu "Chi tiết" (AC-458 xanh, sửa AC-449 dùng `customers.exported`).
- Endpoint #1, #2, #3, #4, #5 (chỉ `cash` và `card`; `transfer` trả `INVALID_VALUE` ở bước này), `WalletRepository` (khóa dòng ví, số dư và phần giữ trong một câu lệnh, BR-105.14), `@RequiresFeature('packages_wallet')` ở các route ghi.
- Ghi sổ `wallet_topup` và nhật ký `wallet.topped_up`, `wallet.bonus_updated`.
- Dữ liệu mẫu ở `seed.ts` (ví chị Hà 150.000 ₫ thật và 100.000 ₫ tặng: một lần nạp tiền mặt 1.000.000 ₫ rồi một lần rút 850.000 ₫, ghi bằng hàm dựng của `shared` vì `seed.ts` không nạp được service của Nest) và ví dụ Scalar; route vào `ROUTES` của bảng ca cô lập; `pnpm sync:openapi` ở `datn-docs`, link "Tham chiếu".

### File

`packages/shared/src/wallet.ts`, `errors.ts`, `audit-log.ts`, `audit-log-text.ts`, `index.ts`; `apps/api/src/database/schema.ts`; migration mới; `apps/api/src/wallet/` (`wallet.module.ts`, `wallet-settings.*`, `wallet-topup.*`, `wallet-read.*`, `wallet.repository.ts`, `openapi.ts`); `apps/api/src/app.module.ts`; `apps/api/src/plans/` (nếu cần đăng ký route theo tính năng); `apps/api/test/support/isolation-world.ts`, `isolation-routes.ts`; `apps/api/scripts/seed.ts`; `apps/api/openapi.json` (sinh).

### Chạy trên máy

Unit: `shared` (audit-log, wallet). Integration, từng file: `wallet-topup.int-spec.ts` (AC-845, AC-849), `wallet-settings.int-spec.ts` (AC-843), `wallet-read.int-spec.ts` (AC-842, AC-862), `audit-log-write`, `audit-log-read`, `tenant-isolation-routes`, `tenant-isolation-db`, `tenant-isolation-catalog`, `tenant-isolation-plan`; `auth-api.int-spec.ts -t "openapi.json is the document"` sau `openapi:export`. Khi đổi thân request, tìm `saveBodyOf` và `test/support/isolation-routes.ts`.

### Xong khi

- [x] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR.
- [x] AC-842, AC-843, AC-845, AC-849, AC-862 có test; AC-458 xanh.
- [x] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

## L2b. Nạp chuyển khoản, webhook, hủy, giả lập, rút ví

### Việc

- #5 mở `transfer` (mã chuyển khoản, QR), #6, #7, #8 (chỉ khi `PAYMENT_SIMULATOR=true`), #9 rút ví.
- Webhook #3 của `payments`: `findTenantOfRef` trả thêm `topup_id` (policy `payments_webhook_read` đọc theo `(provider, provider_ref)`, nên không cần migration), nhánh `collected` và `refunded` cho lần nạp (BR-105.6); `RefundService.createAuto` nhận khoản của lần nạp (`late_payment`), nhật ký `wallet.topup_refunded`.
- Ghi sổ `wallet_withdrawal`, nhật ký `wallet.withdrawn`; khóa theo thứ tự lần nạp, khoản, ví; rút ví lấy giờ sau khi giữ khóa ví (BR-105.14).
- Ví dụ Scalar của #5 đến #9; `pnpm sync:openapi`.

### File

`apps/api/src/wallet/` (thêm `wallet-withdraw.*`, `wallet-simulate.*`); `apps/api/src/payments/` (`payment-provider.module.ts`, `payment-webhook.service.ts`, `payments.repository.ts`, `refund.service.ts`, `refunds.repository.ts`, `refund-mail.handler.ts`, `domain/refund.ts`); `apps/api/src/outbox/domain/outbox-events.ts`; `apps/api/test/support/isolation-routes.ts`, `isolation-world.ts`, `e4/invariants.ts`.

### Chạy trên máy

Integration, từng file: `wallet-topup-transfer.int-spec.ts` (AC-846, AC-847, AC-850), `wallet-topup-race.int-spec.ts` (AC-848), `wallet-simulate-off.int-spec.ts` (AC-850, simulator tắt), `wallet-withdraw.int-spec.ts` (AC-860, AC-861), `wallet-access.int-spec.ts` (AC-864 đến AC-866), `payments-webhook`, `payments-late`, `deposit-refunds`, `invoices-transfer`, `ledger-e4`, `tenant-isolation-routes`, `tenant-isolation-db`; `auth-api.int-spec.ts -t "openapi.json is the document"` sau `openapi:export`.

### Xong khi

- [x] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR.
- [x] AC-846 đến AC-848, AC-850, AC-860, AC-861 có test; AC-736 đến AC-748 và AC-796 vẫn xanh.
- [x] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

## L3a. Trả bằng ví

### Việc

- `payments` của #9 hóa đơn nhận `wallet`: kiểm tính năng, hồ sơ khách, khả dụng, tách thật và tặng, khoản `wallet` có `wallet_real_vnd` và `wallet_bonus_vnd` (BR-105.9). Lần thu không chuyển khoản: `succeeded` và `invoice_paid` có phần ví; có chuyển khoản: khoản `wallet` `pending` giữ tiền (BR-105.10).
- Hủy lần thu nhả phần giữ; webhook `collected` ghi `invoice_paid` đủ phần ví; thứ tự khóa thêm dòng ví (BR-105.14), cả ở đường webhook.
- Nhật ký `payment.collected` có khoản "ví"; hình dạng hóa đơn có `wallet` của khoản; sự kiện `invoice.paid` có `realVnd`, `bonusVnd`; schema `payments` của lần thu nhận `wallet`. Hằng `MONEY_METHODS` (tiền mặt, thẻ, chuyển khoản) là phương thức của lần nạp và của bộ lọc danh sách; `INVOICE_PAYMENT_METHODS` thêm `wallet`.
- Ba ca đồng thời (AC-854, AC-855, AC-856).

### File

`packages/shared/src/payments.ts`, `invoices.ts`, `wallet.ts`, `audit-log-text.ts`; `apps/api/src/invoices/edit/collect.service.ts`, `collect.repository.ts`, `collect-payload.ts`, `collect.controller.ts`; `apps/api/src/invoices/invoice-view.ts`, `invoice-rows.ts`, `read/invoice-list.repository.ts`; `apps/api/src/ledger/invoice-ledger.ts`; `apps/api/src/payments/payment-webhook.service.ts`, `payment-webhook.repository.ts`; `apps/api/src/wallet/wallet.errors.ts`; web: `messages/vi.json`, `messages/en.json`, `features/invoices/filters.ts`, `invoices-screen.tsx`. `collection-cancel.service.ts` không đổi: hủy lần thu đã hủy mọi khoản của nó, kể cả khoản `wallet`. Test cũ `invoices-collect`, `invoices-transfer` chỉ thêm kiểm trường mới.

### Chạy trên máy

Integration, từng file: `wallet-pay.int-spec.ts` (AC-851, AC-853), `wallet-pay-transfer.int-spec.ts` (AC-852), `wallet-pay-race.int-spec.ts` (AC-854 đến AC-856: chạy đúng từng ca bằng `-t`), `invoices-collect`, `invoices-transfer`, `invoices-transfer-race`, `invoices-locks`, `invoices-detail`, `audit-log-write`, `wallet-withdraw`, `ledger-e4`, `auth-api -t "openapi.json is the document"`.

### Xong khi

- [x] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR.
- [x] AC-851 đến AC-856 có test; AC-787 sửa theo chữ mới; mọi AC của hóa đơn vẫn xanh.
- [x] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

## L3b. Cọc thừa, hạ gói, E4 có ví

### Việc

- `invoiceTotals` nhận `excessToWallet`; `invoices.deposit_excess_vnd` tính lại ở mọi lần ghi hóa đơn; hết `INVOICE_TOTAL_BELOW_DEPOSIT` khi hóa đơn có khách và cơ sở có ví (BR-105.13); "Hoàn tất" ghi `deposit_excess` cùng `invoice_paid`.
- Hạ gói: đọc được và rút tiền thật được, các thao tác ghi còn lại 403, webhook và "Hoàn tất" vẫn ghi (AC-863).
- Chi tiết hóa đơn, danh sách (`method=wallet`), sự kiện `invoice.paid` có `realVnd`, `bonusVnd`, `depositExcessVnd` (AC-858).
- Test quét thứ tự khóa ví (AC-859); E4 mở rộng thao tác ví (nạp ba phương thức, hủy, tiền về muộn, trả bằng ví, giữ, rút, cọc thừa) ở bản 300 thao tác. Bản 5.000 thao tác chạy ở L5.

### File

`packages/shared/src/invoice-totals.ts`, `invoices.ts`; migration (cột đã có từ L2a nếu đủ); `apps/api/src/invoices/` (`invoice-view.ts`, `edit/invoice-recalc.ts`, `edit/invoice-lines.service.ts`, `edit/invoice-discount.service.ts`, `edit/collect.*`, `read/invoice-list.repository.ts`); `apps/api/src/ledger/invoice-ledger.ts`; `apps/api/test/support/e4/`; `ledger-e4.int-spec.ts`; `experiments/e4/README.md`.

### Chạy trên máy

Đơn vị: `wallet-lock-scan.spec.ts` (AC-859, không cần Docker). Integration, từng file: `wallet-excess.int-spec.ts` (AC-832, AC-857), `wallet-downgrade.int-spec.ts` (AC-863), `ledger-e4` (AC-836 có ví, 300 thao tác), `invoices-edit`, `invoices-edit-examples`, `invoices-complete`, `invoices-collect`, `invoices-detail`, `invoices-list`, `wallet-pay`, `ledger-flow.int-spec.ts` (AC-840, dựng chuỗi T1 đến T4, C1 đến C3, E1 đến E3), `auth-api -t "openapi.json is the document"`.

### Xong khi

- [x] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR.
- [x] AC-832, AC-833 (phần ví), AC-836 (bản 300), AC-840, AC-857 đến AC-859, AC-863 có test.
- [x] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

## L4a. Web nạp ví và rút ví

### Việc

Danh sách cơ sở ([Xác thực #4](../../content/docs/api/auth.md#4-danh-sách-cơ-sở)) trả thêm `features` của gói, và web có một trang giải thích ổ khóa dùng chung (`FeatureLock`). MH-30 ở `/app/[slug]/sales/new?type=wallet` theo [screens/wallet.md](../../content/docs/screens/wallet.md): chọn khách, phương thức, số tiền, dòng mức tặng, "Tóm tắt", "Thu", hộp QR (hỏi `GET` lần nạp mỗi 3 giây), hủy lần nạp, giả lập, ô "Chi nhánh" khi phạm vi có nhiều chi nhánh; bảng "Ví của khách" với sổ ví và "Rút tiền thật" (hộp nhập rồi hộp xác nhận). Chữ ở `messages/*.json`, namespace `wallet`; ổ khóa cho gói Cơ bản; 403 cho kỹ thuật viên. **So với bản vẽ** `NapVi.dc.html`, `HoSoKhach.dc.html` bằng `pnpm shot` ở hai khổ, hai theme; chỗ khác bản vẽ ghi ở "Tự quyết" của PR và ở bảng "Bản vẽ và đặc tả".

### File

`packages/shared/src/auth.ts`, `apps/api/src/auth/` (danh sách cơ sở), `apps/api/openapi.json`; `apps/web/src/features/wallet/`, `features/workspace/feature-lock.tsx`, `components/sapio/modal.tsx`; `apps/web/src/app/app/[slug]/sales/new/page.tsx`; `apps/web/messages/vi.json`, `en.json`; `apps/web/e2e/wallet-shots.spec.ts`; `datn-docs`: `mock/` sửa chỗ trái đặc tả (nạp ví tại chỗ, bỏ "Bán gói", mức tặng ở MH-49), `app/mock`, `sessions/progress`.

### Chạy trên máy

Integration API: `auth-api -t "workspace"`, `signup-business`, `auth-api -t "openapi.json is the document"`. Unit web: `src/features/wallet` (test thành phần bằng MSW). Playwright: `wallet-shots.spec.ts` (axe và ảnh 1440×900 và 390×844, sáng và tối) qua `heavy.mjs --min-gb 2.5`, khi người dùng cho phép. Ở `datn-docs`: `pnpm check:money`, `pnpm typecheck`, `prettier --check`.

### Xong khi

- [x] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR.
- [x] AC-867, AC-868 có test; ảnh đã so với bản vẽ ở hai khổ, hai theme.
- [x] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn, nhất là chỗ khác bản vẽ.

## L4b. Web phương thức Ví ở MH-29, MH-49

### Việc

MH-29: phương thức "Ví" (dòng, ô số tiền, tách thật và tặng, "Đang giữ", "Nạp thêm ví", cọc thừa vào ví, lỗi `WALLET_*`, ghi chú ở hộp QR); MH-49: phần "Ví và tiền tặng" với lưu riêng; MH-31: nút "Nạp ví", chip phương thức "Ví", khoản ví ở chi tiết. Theo `screens/wallet.md` và `screens/invoices.md`. Chụp và so với `ThuTien.dc.html`, `ChinhSach.dc.html`.

### File

`apps/web/src/features/checkout/` (`checkout-screen.tsx`, `payment-draft.ts`, thêm `wallet-row.tsx`); `apps/web/src/features/invoices/`; `apps/web/src/features/policies/` (hay nơi MH-49 đang ở); `apps/web/messages/vi.json`, `en.json`; `apps/web/e2e/checkout-shots.spec.ts`, `wallet-shots.spec.ts`.

### Chạy trên máy

Unit web: `src/features/checkout`, `src/features/invoices`, MH-49. Playwright: `checkout-shots.spec.ts`, `wallet-shots.spec.ts` (AC-870), khi người dùng cho phép.

### Xong khi

- [ ] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR.
- [ ] AC-869, AC-870 có test; AC-812 đến AC-817 vẫn xanh; ảnh đã so với bản vẽ.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

## L5. e2e và `pnpm verify`

### Việc

- `apps/web/e2e/wallet.spec.ts` và `wallet-support.ts` (AC-872) trên cơ sở tạo bằng đăng ký, simulator bật: nạp tiền mặt có tặng; trả một hóa đơn bằng ví và tiền mặt; nạp chuyển khoản rồi giả lập `repeat` 10; rút bởi quản lý; hai cửa sổ cùng thu bằng ví.
- E4 5.000 thao tác, một lần, khi người dùng cho phép: `pnpm --filter @datn/api e4` (hạt giống 20261228) ghi `experiments/e4/result.json` và `README.md`; số lần sai bằng 0, mọi loại thao tác có trả lời. Kết quả ghi ở tiến độ.
- Khi mọi PR của L1a đến L4b đã merge và cây sạch: chuẩn bị máy, `node scripts/heavy.mjs --min-gb 3 -- pnpm verify` ở nền, một lần. Kết quả ghi đúng vào tiến độ và dán `verify-report.md` vào PR. Lần này cũng là lần chạy lại cả bộ trên bản có các sửa của hóa đơn.
- Xanh cả sáu bước thì tích các dòng "Sổ cái chỉ ghi thêm (BT4); ví …" ở `roadmap.md` và các ô của kế hoạch này.

### Chạy trên máy

e2e: đúng `wallet.spec.ts` qua `heavy.mjs --min-gb 2.5`, khi người dùng cho phép dựng stack; `front-desk.spec.ts` và `invoices.spec.ts` chỉ chạy lại nếu L4b đổi MH-24, MH-28. `pnpm verify` chỉ ở cuối bước này.

### Xong khi

- [ ] AC-872 có test; E4 5.000 thao tác ghi ở `experiments/e4/result.json` với số lần sai bằng 0; `pnpm verify` xanh cả sáu bước trên commit cuối của PR.
- [ ] Tiến độ ghi kết quả `verify` đúng sự thật (bước nào đỏ, đã sửa gì).
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

## Tự quyết của đặc tả (ghi vào PR của L0)

- Số BR (BR-104, BR-105), số AC (AC-823 đến AC-872), mã T-25, tên bảng (`wallet_settings`, `wallet_topups`, `wallet_withdrawals`), tên endpoint (#1 đến #9 của `api/wallet.md`), mã lỗi (`WALLET_INSUFFICIENT`, `WALLET_NEEDS_CUSTOMER`, `WALLET_TOPUP_NOT_PENDING`), bốn mã nhật ký, SQLSTATE `LG001` đến `LG004`.
- Mức tặng nằm ở bảng `wallet_settings` với endpoint riêng, không thêm vào #10 của chính sách đặt lịch.
- Giữ tiền ví khi chờ chuyển khoản bằng khoản `wallet` `pending` (không thêm tài khoản "đang giữ" vào sổ); ghi sổ lúc tiền về.
- `wallet_withdrawals` là bảng riêng; nạp ví không ghi sự kiện outbox.
- Không có bút toán đảo ở bước này vì "không đến" không hoàn tác được; cột `reverses_entry_id` dành cho BR-28.
- Migration của sổ cái chỉ tạo bảng; tiền ghi trước khi có sổ không có bút toán, dữ liệu dev dựng lại bằng `db:seed -- --reset` (BR-104.18).
- `app_user` có `UPDATE (kind)` trên `ledger_accounts` chỉ để khóa dòng ví; trigger `LG001` chặn mọi `UPDATE` thật (BR-104.12).
- Rút ví không cần `packages_wallet`; các thao tác ghi còn lại của ví vẫn 403 (BR-105.2).
- Ví không giới hạn theo chi nhánh; không thêm mục ở thanh bên.
- Số nạp từ 10.000 đến 50.000.000 ₫; phần trăm tặng từ 1 đến 100; làm tròn xuống tới đồng.
- Quản lý ở mọi chi nhánh rút được ví (ví không theo chi nhánh); lần nạp ghi chi nhánh của người thu.
- Rút ví không đổi `payments` hay `refunds`: là một chiều riêng của sổ.
- Hạ gói giữ số dư, chỉ đọc và rút tiền thật được, không chặn việc hạ gói.
- Bản vẽ khác quyết định ở bảng "Bản vẽ và đặc tả" của `screens/wallet.md`; mock chỉ sửa ở L4a.
