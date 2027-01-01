# Kế hoạch: gói liệu trình (BR-26, BR-27, BR-104.20, BR-106; MH-51, MH-30, MH-29, MH-31; E4)

Đặc tả chính thức:

- Quy tắc BR-106.1 đến 106.35, tiêu chí AC-873 đến AC-916: `content/docs/features/packages.md`
- API: `content/docs/api/packages.md`; chọn buổi gói ở `api/invoices.md` #12; phần mở rộng ở `api/invoices.md` (#9, `lines`, `totals`), `api/payments.md` (#3 webhook), `features/audit-log.md` (tám mã `package.*`)
- Màn hình: `content/docs/screens/packages.md` (MH-51, MH-30 bán gói và khối "Gói của khách", buổi gói ở MH-29 và MH-31; bản vẽ `design/screens/GoiLieuTrinh.dc.html`, `BanGoi.dc.html`, `ThuTien.dc.html`, `HoSoKhach.dc.html`, `HoaDonChiTiet.dc.html`)
- Bảng, ràng buộc, vòng đời, khóa: `content/docs/architecture/erd.md` (mục 8.1, 8.2, 8.3, 10, 11)
- Sổ cái: `content/docs/features/ledger.md` (BR-104.20, mười điều của E4, ví dụ P1 đến P4)
- Quy tắc gốc: BR-22, BR-26, BR-27, BR-28, BR-38, BR-40, BR-45, BR-46, BR-63, BR-83, BR-87 trong `content/docs/features/business-rules.md`; hóa đơn: `features/invoices.md`; ví: `features/wallet.md`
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
- **Không chạy `pnpm verify` ở bất kỳ bước nào của kế hoạch này.** E4 bản 5.000 thao tác không chạy lại, trừ khi người dùng yêu cầu rõ ràng; bản 300 thao tác ở G2b là bằng chứng của bước. Danh sách file đã chạy ghi vào PR. Ca còn đỏ sau hai lần sửa thì dừng, ghi vào PR và hỏi.

Mỗi bước dưới đây ghi file được sửa (đường dẫn từ gốc repo), AC, và các file test phải chạy.

## Chia bước

| Bước | Repo, nhánh                                                                  | Chờ     | Nội dung                                                                                                                                                        | AC                                                                                                                                    |
| ---- | ---------------------------------------------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| G0   | `datn-docs`, `docs/packages-g0`                                              |         | Đặc tả: gói liệu trình, API, màn hình; sửa ERD, sổ cái, quy tắc, hóa đơn, ví, thanh toán, nhật ký; kế hoạch này; bỏ `pnpm verify` khỏi quy trình từng tính năng |                                                                                                                                       |
| G1a  | `datn-saas`, `feat/packages-sell`; `datn-docs`, `docs/packages-g1a`          | G0      | Hàm thuần, bảng, sổ; API cấu hình gói và phí hủy; bán gói bằng tiền mặt và thẻ; đọc gói của khách                                                               | AC-873 đến AC-877, AC-878 (thẻ), AC-881, AC-883 (phần G1a), AC-900 (hàm dựng, `LG004`, P1), phần G1a của AC-902 đến AC-904            |
| G1b  | `datn-saas`, `feat/packages-transfer`; `datn-docs`, `docs/packages-g1b`      | G1a     | Bán bằng chuyển khoản, webhook, hủy lần bán, tiền về muộn, giả lập; ca bán cùng khóa                                                                            | AC-878 (chuyển khoản), AC-879, AC-880, AC-882, AC-898 (bán cùng khóa), phần G1b của AC-902 đến AC-904                                 |
| G2a  | `datn-saas`, `feat/packages-use`; `datn-docs`, `docs/packages-g2a`           | G1b     | Chọn buổi, tính tiền có dòng dùng buổi, kiểm lại, thu và trừ buổi, giữ buổi khi chờ chuyển khoản, webhook trừ buổi, ca đồng thời AC-896, quét thứ tự khóa       | AC-883 (phần G2a), AC-884 đến AC-890, AC-896, AC-899, AC-900 (P2, P3), AC-905, phần G2a của AC-902 đến AC-904                         |
| G2b  | `datn-saas`, `feat/packages-refund`; `datn-docs`, `docs/packages-g2b`        | G2a     | Hết hạn, gia hạn, hoàn gói, ca đồng thời AC-897 và phần còn lại của AC-898, hạ gói, E4 bản 300 thao tác                                                         | AC-883 (phần còn lại), AC-891 đến AC-895, AC-897, AC-898 (gia hạn, hoàn), AC-900 (P4), AC-901, AC-906, phần G2b của AC-902 đến AC-904 |
| G3   | `datn-saas`, `feat/packages-sell-web`; `datn-docs`, `docs/packages-g3`       | G1b     | Web MH-51 (gói và phí hủy) và MH-30 bán gói (loại bán, chọn gói, phương thức, hộp QR); sửa mock                                                                 | AC-907 đến AC-911                                                                                                                     |
| G4   | `datn-saas`, `feat/packages-use-web`; `datn-docs`, `docs/packages-g4` (đóng) | G2b, G3 | Web MH-29 dùng buổi gói, MH-31, khối "Gói của khách" với gia hạn và hoàn gói; một file e2e; sửa mock; đóng tính năng                                            | AC-912 đến AC-916                                                                                                                     |

Vì sao tách API thành bốn bước: G1a chạm bảng, sổ và bán tại chỗ; G1b chạm webhook, hủy, tiền về muộn và giả lập; G2a chạm thu hóa đơn, khóa và giữ buổi; G2b chạm hoàn, gia hạn và E4. Mỗi bước vừa một giờ. Web tách G3 và G4 vì MH-30 đứng trước hóa đơn (G3 chỉ cần G1b), còn MH-29 cần cả API dùng buổi.

## Gộp thành 7 prompt

Mỗi prompt là một phiên, một PR mỗi repo, một bước. Phiên quá một giờ hay ngữ cảnh gần đầy thì mở PR với phần đã xong và ghi phần còn lại ở "Vướng".

| Prompt | Bước |
| ------ | ---- |
| 1      | G0   |
| 2      | G1a  |
| 3      | G1b  |
| 4      | G2a  |
| 5      | G2b  |
| 6      | G3   |
| 7      | G4   |

G0 là prompt 1; G1a đến G4 là prompt 2 đến 7. G3 chạy sau G1b và có thể trước G2a.

## Ca đồng thời

Mỗi ca có AC và bước làm ra nó; test ép thứ tự bằng điểm dừng, mỗi ca hai thứ tự.

| Ca                                                                           | AC     | Bước |
| ---------------------------------------------------------------------------- | ------ | ---- |
| Hai hóa đơn cùng dùng buổi cuối của một gói                                  | AC-896 | G2a  |
| Hoàn gói cùng lúc dùng buổi (thu hóa đơn; webhook của lần thu đang giữ buổi) | AC-897 | G2b  |
| Hai người cùng gia hạn; hai yêu cầu hoàn cùng `idempotencyKey`               | AC-898 | G2b  |
| Hai yêu cầu bán cùng `idempotencyKey`                                        | AC-898 | G1b  |
| Webhook bán gói gửi 10 lần, tuần tự và song song; webhook với hủy lần bán    | AC-880 | G1b  |
| Hóa đơn sau thấy buổi đang giữ; hủy lần thu nhả buổi                         | AC-889 | G2a  |
| Hai cửa sổ cùng dùng buổi cuối của một khách                                 | AC-916 | G4   |

## G1a. Hàm thuần, bảng, cấu hình gói, bán tiền mặt và thẻ, đọc gói của khách

### Việc

- `packages/shared`: `packages.ts` (schema Zod của #1 đến #7, #10, #11; mã lỗi `PACKAGE_LIMIT`, `PACKAGE_NOT_SELLABLE`, `PACKAGE_PRICE_CHANGED`; hàm thuần `sessionRevenue`, `packageRefundOf`, `packageExpiry`, `packageUsable`, `unitVndOf`); `ledger.ts` (tài khoản `package_forfeited`, kind `package_sold`, `ref_type` `package_sale`, `LedgerAccountRef.customerPackageId`, hàm dựng bút toán bán); `payments.ts` (`purpose = 'package_sale'`); bốn trong tám mã nhật ký `package.*` (`created`, `updated`, `fee_updated`, `sold`) kèm câu "Chi tiết". Kind, mã lỗi và mã nhật ký của dùng buổi, hoàn gói, hủy lần bán do bước làm ra chúng thêm.
- Migration mới, không sửa migration cũ: `packages`, `package_settings` (dòng mặc định cho cơ sở có sẵn và cơ sở mới), `package_sales`, `customer_packages`; `payments.package_sale_id` và `check` của `purpose`; `ledger_accounts` (`package_forfeited`, `check` của `deferred_revenue`, khóa ngoại sang `customer_packages`); constraint trigger `LG004` thêm tài khoản `deferred_revenue`; trigger chỉ đổi `expires_on`, `status`, `refunded_at`; RLS ENABLE và FORCE; quyền của `app_user`. `package_usages` và `package_refunds` để G2a và G2b.
- Module `apps/api/src/packages/`: #1 đến #5 (cấu hình; #1 nhận `branchId`); #6 với `cash` và `card` (một transaction: lần bán, khoản, gói của khách, bút toán, nhật ký; `method = 'transfer'` trả 400 `INVALID_VALUE` tới G1b), gồm `priceVnd` và `PACKAGE_PRICE_CHANGED`; #7; #10, #11 (`state` `active` và `expired`; `sessionsUsed` và `sessionsHeld` bằng 0, đặt ở một chỗ để G2a thay; `deferredVnd`, `refundPreview`).
- `LedgerService.post` và `LedgerRepository.findOrCreateAccount` nhận tài khoản có `customerPackageId`; tra tài khoản ví hiện có không đổi hành vi.
- Dữ liệu mẫu: ba gói của `toc-may` ("Gói 10 lần gội sấy", "Gói 5 lần gội sấy", "Gói 3 lần nhuộm phủ bạc" ngừng bán), phí hủy 50.000 ₫, chị Hà có một gói đã bán, sổ khớp; ví dụ Scalar của #1 đến #7, #10, #11; `pnpm sync:openapi`, link "Tham chiếu" của các endpoint đã có.

### File

`packages/shared/src/packages.ts`, `ledger.ts`, `payments.ts`, `errors.ts`, `audit-log*.ts`, `plan.ts` (tên tính năng giữ nguyên); `apps/api/src/database/schema.ts` và migration mới; `apps/api/src/packages/` (mới); `apps/api/src/ledger/` (`ledger.service.ts`, `ledger.repository.ts`, `package-ledger.ts`); `apps/api/src/signup/signup.repository.ts` (dòng mặc định của `package_settings`); `apps/api/src/openapi/examples/packages.ts`, `apps/api/scripts/seed.ts`, `apps/api/openapi.json`; `apps/api/test/support/package-world.ts`, `isolation-routes.ts`, `isolation-world.ts`.

### Chạy trên máy

Đơn vị: `packages/shared` `packages.spec.ts` (AC-873, có test thuộc tính), `ledger.spec.ts` (AC-900, hàm dựng); `apps/api` `ledger-scan.spec.ts` (thêm đường bán gói, có ca mã giả). Integration, từng file: `package-catalog.int-spec.ts` (AC-874 đến AC-876), `package-sell.int-spec.ts` (AC-877, AC-878 phần thẻ, AC-881), `package-read.int-spec.ts` (AC-883 phần G1a), `package-ledger.int-spec.ts` (AC-900: `LG004`, tài khoản `deferred_revenue`, P1), `package-access.int-spec.ts` (AC-902, AC-904 phần G1a); cũ: `ledger-e4` (bản 300), `ledger-seed`, `payments-schema`, `signup-business`, `tenant-isolation-routes`, `tenant-isolation-db`, `tenant-isolation-catalog` (AC-903 phần G1a); `auth-api.int-spec.ts -t "openapi.json is the document"` sau `openapi:export`.

### Xong khi

- [x] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR.
- [x] AC-873 đến AC-877, AC-878 (thẻ), AC-881, phần G1a của AC-883, AC-900, AC-902, AC-903, AC-904 có test; AC-736 đến AC-748 và AC-846 đến AC-848 vẫn xanh.
- [x] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

## G1b. Chuyển khoản, webhook, hủy lần bán, tiền về muộn, giả lập

### Việc

- `packages/shared`: mã lỗi `PACKAGE_SALE_NOT_PENDING`; mã nhật ký `package.sale_refunded` kèm câu "Chi tiết".
- Module `apps/api/src/packages/`: #6 với `transfer` (lần bán và khoản `pending`, mã chuyển khoản từ `provider.createPayment`, chưa gói, chưa ghi sổ), #8 hủy lần bán, #9 giả lập (chỉ khi `PAYMENT_SIMULATOR=true`); thêm ca `transfer` của AC-881 và ca bán cùng khóa của AC-898.
- Webhook #3 của `payments`: `withPaymentRef` trả thêm `package_sale_id`; nhánh `collected` (tạo gói với hạn tính từ ngày tiền về, ghi sổ, nhật ký `package.sold`) và `refunded` (`RefundService.createAuto`, `late_payment`, nhật ký `package.sale_refunded`, sự kiện `payment.succeeded` của lần bán); kiểm mọi chỗ rẽ nhánh theo `purpose` hay giả định có `appointment_id`.
- Ví dụ Scalar của #8, #9; `pnpm sync:openapi`, link "Tham chiếu", bảng "Thử trong Scalar" ở `api/packages.md`.

### File

`packages/shared/src/packages.ts`, `errors.ts`, `audit-log*.ts`; `apps/api/src/packages/`; `apps/api/src/payments/` (`payment-webhook.service.ts`, `payment-webhook.repository.ts`, `payments.repository.ts`, `refund.service.ts`, `payment-webhook.queue.ts`); `apps/api/src/outbox/domain/outbox-events.ts`; `apps/api/src/openapi/examples/packages.ts`, `apps/api/openapi.json`; `apps/api/test/support/package-world.ts`, `isolation-routes.ts`, `isolation-world.ts`.

### Chạy trên máy

Đơn vị: `ledger-scan.spec.ts` (thêm đường webhook của lần bán). Integration, từng file: `package-sell-transfer.int-spec.ts` (AC-878 phần chuyển khoản, AC-879, AC-882), `package-sell-race.int-spec.ts` (AC-880, AC-898 bán cùng khóa), `package-access.int-spec.ts` (AC-902 và AC-904 phần G1b), `payments-webhook`, `payments-late`, `deposit-refunds`, `wallet-topup-transfer`, `ledger-e4` (bản 300 không đổi), `tenant-isolation-routes`, `tenant-isolation-db` (AC-903 phần G1b); `auth-api.int-spec.ts -t "openapi.json is the document"` sau `openapi:export`.

### Xong khi

- [x] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR.
- [x] AC-878 (chuyển khoản), AC-879, AC-880, AC-882, AC-898 (bán cùng khóa) có test; AC-736 đến AC-748, AC-846 đến AC-848 vẫn xanh.
- [x] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

## G2a. Chọn buổi, tính tiền, thu và trừ buổi, giữ buổi, quét thứ tự khóa

### Việc

- Migration: `package_usages`, `invoice_lines.customer_package_id`, `invoices.package_vnd` và các `check` của tổng; trigger `invoice_lines_locked` cho đổi riêng `customer_package_id` của dòng dịch vụ khi hóa đơn `draft`; trigger chỉ thêm của `package_usages`.
- `packages/shared`: `invoice-totals.ts`, `invoices.ts` (dòng dùng buổi), kind `package_session_used`, `ref_type` `package_usage`, hàm dựng bút toán dùng buổi; mã lỗi `PACKAGE_NEEDS_CUSTOMER`, `PACKAGE_NOT_USABLE`; mã nhật ký `package.session_used`.
- Hóa đơn: `invoiceTotals` và `allocateDiscount` nhận dòng dùng buổi (BR-106.16); #12 chọn buổi gói (`PUT` dòng); chi tiết hóa đơn có `lines[].variantId`, `lines[].package`, `totals.packageVnd`; tạo hóa đơn và mọi lần ghi hóa đơn tính lại `package_vnd`; giảm giá `amount` và `INVOICE_DISCOUNT_ABOVE_SUBTOTAL` theo phần còn lại sau buổi gói.
- `packageUsable` chỉ so khách khi cả hai bên có `customerId`: chọn buổi và thu hóa đơn luôn truyền cả hai (khách của hóa đơn và khách của gói), hoặc đổi hai trường thành bắt buộc.
- Thu tiền #9: kiểm tính năng gói và gói dùng được sau khi khóa dòng gói (BR-106.18), trừ buổi cùng transaction với `paid` (`package_usages`, `package_session_used`, `package.session_used`); lần thu có chuyển khoản giữ buổi; webhook `collected` trừ buổi; hủy lần thu nhả buổi; sự kiện `invoice.paid` mang `packageVnd` và `packageUse`.
- #10 và #11 đọc `sessionsUsed`, `sessionsHeld`, `state` `used_up`, `usages`.
- Thứ tự khóa: dòng gói sau các khóa lịch, hóa đơn, lần thu, khoản và trước ví (BR-106.30), ở chọn buổi, thu và webhook; `Clock.now()` sau khóa. Test quét thứ tự khóa (AC-899); ca đồng thời AC-896 và giữ buổi AC-889.
- Ví dụ Scalar của Hóa đơn #12; `pnpm sync:openapi`, link "Tham chiếu".

### File

`packages/shared/src/invoice-totals.ts`, `invoices.ts`, `packages.ts`, `ledger.ts`, `audit-log*.ts`; migration mới; `apps/api/src/invoices/` (`invoice-view.ts`, `invoice-rows.ts`, `invoice-locks.ts`, `edit/invoice-recalc.ts`, `edit/invoice-lines.service.ts`, `edit/invoice-discount.service.ts`, `edit/collect.service.ts`, `edit/collect.repository.ts`, `edit/invoice-package.controller.ts` và `.service.ts` mới); `apps/api/src/packages/` (`package-use.ts`, `package-sessions.ts`, `packages.repository.ts`, `package-lock-scan.spec.ts`); `apps/api/src/ledger/package-ledger.ts`; `apps/api/src/payments/payment-webhook.service.ts`, `payment-webhook.repository.ts`; `apps/api/test/support/package-world.ts`, `isolation-routes.ts`, `isolation-world.ts`; `apps/api/openapi.json`.

### Chạy trên máy

Đơn vị: `package-lock-scan.spec.ts` (AC-899, không cần Docker), `invoice-totals.spec.ts` (AC-885), `packages.spec.ts`. Integration, từng file: `package-use.int-spec.ts` (AC-884, AC-886, AC-905), `package-use-pay.int-spec.ts` (AC-887, AC-888, AC-890), `package-hold.int-spec.ts` (AC-889), `package-race.int-spec.ts -t "AC-896"`, `package-read.int-spec.ts` (AC-883 phần G2a), `package-access.int-spec.ts` (AC-902, AC-904 phần G2a), `ledger-flow.int-spec.ts` (AC-900, P2 và P3), `ledger-e4` (bản 300 không đổi), `invoices-edit`, `invoices-edit-examples`, `invoices-collect`, `invoices-transfer`, `invoices-detail`, `invoices-list`, `wallet-pay`, `wallet-excess`, `audit-log-write`, `tenant-isolation-routes`, `tenant-isolation-db` (AC-903 phần G2a); `auth-api.int-spec.ts -t "openapi.json is the document"` sau `openapi:export`.

### Xong khi

- [x] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR.
- [x] AC-884 đến AC-890, AC-896, AC-899, AC-905, phần G2a của AC-883 và AC-900 có test; mọi AC của hóa đơn, ví và sổ cái vẫn xanh (AC-776 đến AC-822, AC-843 đến AC-866, AC-823 đến AC-842).
- [x] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

## G2b. Hết hạn, gia hạn, hoàn gói, ca đồng thời, hạ gói, E4

### Việc

- Migration: `package_refunds` (chỉ thêm, trigger chặn `UPDATE`).
- `packages/shared`: kind `package_refunded`, `ref_type` `package_refund`, hàm dựng bút toán hoàn gói; mã lỗi `PACKAGE_STALE`, `PACKAGE_NOT_EXTENDABLE`, `PACKAGE_NOT_REFUNDABLE`, `PACKAGE_HAS_HELD_SESSIONS`; mã nhật ký `package.extended`, `package.refunded`.
- #12 gia hạn (`PACKAGE_STALE`), #13 hoàn gói (`packageRefundOf`, `package_refunds`, `package_refunded`, `PACKAGE_HAS_HELD_SESSIONS`); #10 và #11 đọc `state` `refunded` và `refund`; hết hạn theo múi giờ chi nhánh bán (AC-891).
- Khóa dòng gói ở gia hạn và hoàn; bộ quét AC-899 thêm hai đường này và `package_refunds`.
- Hạ gói (AC-901); ca đồng thời AC-897 và phần gia hạn, hoàn của AC-898.
- E4 bản 300 thao tác: thao tác bán (ba phương thức), tiền về, hủy lần bán, tiền về muộn, dùng buổi (thu thường, có chuyển khoản, "Hoàn tất" tổng 0), hoàn gói; `INVARIANT_COUNT` thành 10; điều 3, 6, 9 đổi và điều 10 mới. Bản 5.000 không chạy.
- Ví dụ Scalar của #12, #13 (gói); `pnpm sync:openapi`, link "Tham chiếu".

### File

`packages/shared/src/packages.ts`, `ledger.ts`, `audit-log*.ts`; migration mới; `apps/api/src/packages/` (`package-extend.*`, `package-refund.*`); `apps/api/src/ledger/package-ledger.ts`; `apps/api/test/support/e4/` (`ops.ts`, `invariants.ts`, `world.ts`), `package-world.ts`, `isolation-routes.ts`, `isolation-world.ts`; `apps/api/openapi.json`; `apps/api/test/integration/ledger-e4.int-spec.ts`, `package-lock-scan.spec.ts`.

### Chạy trên máy

Đơn vị: `package-lock-scan.spec.ts`, `packages.spec.ts`. Integration, từng file: `package-expiry.int-spec.ts` (AC-891, AC-892), `package-refund.int-spec.ts` (AC-893 đến AC-895), `package-race.int-spec.ts` (`-t "AC-897"`, `-t "AC-898"`), `package-downgrade.int-spec.ts` (AC-901), `package-read.int-spec.ts` (AC-883 phần còn lại), `package-access.int-spec.ts` (AC-902, AC-904 phần G2b), `ledger-flow.int-spec.ts` (AC-900, P4), `ledger-e4.int-spec.ts` (AC-906, 300 thao tác), `tenant-isolation-routes`, `tenant-isolation-db` (AC-903 phần G2b); `auth-api.int-spec.ts -t "openapi.json is the document"` sau `openapi:export`.

### Xong khi

- [x] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR.
- [x] AC-891 đến AC-895, AC-897, AC-898, AC-901, AC-906, phần còn lại của AC-883, AC-900, AC-902 đến AC-904 có test; mọi AC của hóa đơn, ví và sổ cái vẫn xanh.
- [x] E4 bản 300 thao tác có 0 vi phạm; bản 5.000 không chạy lại.
- [x] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

## G3. Web MH-51 và MH-30 bán gói

### Việc

- MH-51 ở `/app/[slug]/settings/packages` theo [screens/packages.md](../../content/docs/screens/packages.md): bảng gói, bảng bên thêm và sửa (dòng so với giá lẻ, công tắc "Đang bán"), khối "Phí hủy gói" lưu riêng; ổ khóa cho gói Cơ bản; 403 cho vai trò khác chủ cơ sở.
- MH-30 ở `/app/[slug]/sales/new?type=package`: nút chọn loại ("Bán gói", "Nạp ví") ở hàng riêng, chọn khách và chi nhánh dùng lại của nạp ví, thẻ chọn gói (đọc #1 với `branchId` của chi nhánh đã chọn), phương thức, "Tóm tắt", "Thu" (gửi `priceVnd` của thẻ gói; `PACKAGE_PRICE_CHANGED` đọc lại danh sách, giữ gói, khóa mới), hộp QR (hỏi lần bán mỗi 3 giây), hủy lần bán, giả lập; ô "Khách" không khóa khi chờ chuyển khoản; khối "Gói của khách" chỉ đọc (gia hạn và hoàn gói làm ở G4). `h1` theo loại; chữ ở `messages/*.json`, namespace `packages`. **So với bản vẽ** `GoiLieuTrinh.dc.html`, `BanGoi.dc.html` bằng `pnpm shot` ở hai khổ, hai theme; chỗ khác bản vẽ ghi ở "Tự quyết" của PR và ở bảng "Bản vẽ và đặc tả".
- Mock (`datn-docs`): phí hủy gói chuyển từ MH-52 sang MH-51; bán gói thu tại chỗ, bỏ dòng `package_sale` của hóa đơn nháp; nút chọn loại ở MH-30; nút "Bán gói, nạp ví" ở MH-31.

### File

`apps/web/src/features/packages/` (mới: `packages-screen.tsx`, `package-form.tsx`, `cancel-fee-form.tsx`, `sell-screen.tsx`, `package-list.tsx`, `customer-packages.tsx`), `apps/web/src/features/wallet/` (tách phần dùng chung của MH-30: chọn khách, chi nhánh, hộp QR), `apps/web/src/app/app/[slug]/settings/packages/page.tsx`, `apps/web/src/app/app/[slug]/sales/new/page.tsx`; `apps/web/messages/vi.json`, `en.json`; `apps/web/e2e/packages-shots.spec.ts`; `datn-docs`: `mock/` (`money-ops.ts`, `money.ts`, `fixtures/shop-config.ts`, `fixtures/la-sen-money.ts`, `fixtures/salon-money.ts`), `app/mock`, `scripts/check-money.ts`, `sessions/progress`.

### Chạy trên máy

Unit web: `src/features/packages`, `src/features/wallet` (MH-30 nạp ví không đổi hành vi: AC-867, AC-868 vẫn xanh). Playwright: `packages-shots.spec.ts` (axe và ảnh 1440×900 và 390×844, sáng và tối) và `wallet-shots.spec.ts` qua `heavy.mjs --min-gb 2.5`, khi người dùng cho phép. Ở `datn-docs`: `pnpm check:money`, `pnpm typecheck`, `pnpm build` một lần, `prettier --check`.

### Xong khi

- [ ] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR.
- [ ] AC-907 đến AC-911 có test; AC-867 và AC-868 vẫn xanh; ảnh đã so với bản vẽ ở hai khổ, hai theme.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn, nhất là chỗ khác bản vẽ.

## G4. Web MH-29 dùng buổi, MH-31, khối "Gói của khách", e2e

### Việc

- MH-29: nút "Dùng buổi gói" ở dòng dịch vụ, danh sách gói của khách (đọc #10 ngay khi hóa đơn có khách), dòng thành 0, dòng "Dùng buổi gói" ở "Thanh toán", câu ở hộp QR và hộp "Đổi phương thức", lỗi `PACKAGE_*`, ổ khóa ở gói Cơ bản. MH-31: dòng buổi gói ở chi tiết và bản in, nút "Bán gói, nạp ví". Theo `screens/packages.md` và `screens/invoices.md`. Chụp và so với `ThuTien.dc.html`, `HoaDonChiTiet.dc.html`. Chữ "buổi 1/10" của MH-31 lấy `lines[].package.sessionNo` và `lines[].package.sessionsTotal`.
- Khối "Gói của khách" ở MH-30: "Đang giữ", hộp "Gia hạn" (chip ngày, lý do, hạn mới xem trước, `PACKAGE_STALE`), "Hoàn gói" (tính số hoàn từ `refundPreview`, lý do, hộp xác nhận); quyền theo vai trò; gói Cơ bản.
- `apps/web/e2e/packages.spec.ts` và `packages-support.ts` (AC-916) trên cơ sở tạo bằng đăng ký, simulator bật: chủ tạo gói; lễ tân bán tiền mặt; bán chuyển khoản rồi giả lập `repeat` 10; dùng buổi ở hóa đơn và thu; hai cửa sổ cùng dùng buổi cuối; gia hạn; quản lý hoàn gói.
- Mock (`datn-docs`): dùng buổi ở MH-29 và MH-31 khớp đặc tả, khối "Gói của khách" có gia hạn và hoàn gói; màn xong đặc tả và mock thì đổi trạng thái MH-51, MH-30, MH-29 thành "Đã chốt" (`mock/screens.ts`, `screens/index.md`).
- Đóng tính năng gói liệu trình khi `packages.spec.ts` xanh: tích dòng "Gói liệu trình" ở `roadmap.md` và các ô của kế hoạch này.

### File

`apps/web/src/features/checkout/` (`checkout-screen.tsx`, `payment-draft.ts`, thêm `package-row.tsx`), `apps/web/src/features/invoices/` (chi tiết, bản in), `apps/web/src/features/packages/` (`customer-packages.tsx`, `extend-dialog.tsx`, `refund-dialog.tsx`), `apps/web/messages/vi.json`, `en.json`; `apps/web/e2e/packages.spec.ts`, `packages-support.ts`, `checkout-shots.spec.ts`, `packages-shots.spec.ts`; `datn-docs`: `mock/` (`money-ops.ts`, `money.ts`, `screens.ts`), `app/mock`, `content/docs/screens/index.md`, `sessions/plans/roadmap.md`, `sessions/progress`.

### Chạy trên máy

Unit web: `src/features/checkout`, `src/features/invoices`, `src/features/packages`. Playwright: `checkout-shots.spec.ts`, `packages-shots.spec.ts` (AC-912 đến AC-915), rồi đúng `packages.spec.ts` (AC-916) qua `heavy.mjs --min-gb 2.5`, khi người dùng cho phép dựng stack; `front-desk.spec.ts`, `invoices.spec.ts`, `wallet.spec.ts` chỉ chạy lại nếu bước này đổi MH-24, MH-28 hay màn ví. Ở `datn-docs`: `pnpm check:money`, `pnpm typecheck`, `pnpm build` một lần, `prettier --check`.

### Xong khi

- [ ] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR.
- [ ] AC-912 đến AC-916 có test (`packages.spec.ts` xanh); AC-812 đến AC-817 và AC-869, AC-870 vẫn xanh; ảnh đã so với bản vẽ.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

## Tự quyết của đặc tả

- Số BR (BR-106.1 đến BR-106.35, BR-104.20), số AC (AC-873 đến AC-916), tên bảng (`packages`, `package_settings`, `package_sales`, `customer_packages`, `package_usages`, `package_refunds`), tên endpoint (#1 đến #13 của `api/packages.md`, #12 của `api/invoices.md`), mười mã lỗi `PACKAGE_*`, tám mã nhật ký `package.*`, ba kind giao dịch sổ cái và tài khoản `package_forfeited`.
- Phí hủy gói là số tiền cố định (0 đến 5.000.000 ₫, bội của 1.000, mặc định 0), ở MH-51, chốt lên gói lúc bán; mock còn để ở MH-52 tới G3.
- Giá gói bội của 1.000, từ 10.000 đến 50.000.000 ₫; 2 đến 100 buổi; hạn 1 đến 1.095 ngày; tối đa 100 gói mỗi cơ sở; tên duy nhất trong các gói đang bán.
- Hạn là ngày tiền về (giờ chi nhánh bán) cộng số ngày, khớp bản vẽ (07/11/2026 cộng 180 ngày là 06/05/2027); "hôm nay" của một gói theo múi giờ chi nhánh bán; gia hạn nối vào hạn cũ, gói đã hết hạn thì tính từ hôm nay.
- Gia hạn chống gửi lặp bằng `expiresOn` (409 `PACKAGE_STALE`), không có bảng riêng; lý do nằm ở nhật ký.
- Trạng thái lưu chỉ `active` và `refunded`; `used_up`, `expired` suy ra khi đọc. ERD 8.3 bỏ `reversed_at`, `archived_at` và `status` ba giá trị của bản phác cũ.
- "Tạm tính" của hóa đơn vẫn gồm dòng dùng buổi; `invoices.package_vnd` là phần bỏ; giảm giá tính trên phần còn lại (khớp mock `invoiceTotals`).
- Giữ buổi suy từ dòng chọn gói của hóa đơn có lần thu `pending`, không có bảng hay cột riêng; chọn buổi chưa giữ.
- Bỏ chọn buổi và hoàn gói không cần `packages_wallet`; thu hóa đơn có dòng dùng buổi cần.
- Hoàn gói: số hoàn 0 vẫn hoàn được; gói hết hạn hoàn được; hết buổi không hoàn; idempotent như rút ví.
- `LG004` mở rộng cho `deferred_revenue`; E4 thành mười điều (điều 10 mới, điều 3, 6, 9 đổi).
- Hóa đơn #12 (chọn buổi) nằm ở `api/invoices.md`, vì dùng `version`, `INVOICE_LOCKED` và tổng của hóa đơn.
- MH-30 có nút chọn loại ("Bán gói", "Nạp ví") ở hàng riêng; MH-31 có nút "Bán gói, nạp ví"; gói không chọn sẵn; câu hiển thị của bản vẽ bỏ mã BR.
- Bán gói gửi `priceVnd`, giá gói màn bán đang hiện; khác giá hiện tại là 409 `PACKAGE_PRICE_CHANGED`, xét sau gửi lại cùng khóa và sau `PACKAGE_NOT_SELLABLE`. Danh sách gói nhận `branchId` để `retailVnd` là giá lẻ ở chi nhánh bán. Khi chờ chuyển khoản, ô "Khách" của MH-30 không khóa.
- Tên nhánh của G1b, G2a, G2b (`feat/packages-transfer`, `feat/packages-use`, `feat/packages-refund`; `docs/packages-g1b`, `docs/packages-g2a`, `docs/packages-g2b`).
