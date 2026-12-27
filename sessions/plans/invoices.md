# Kế hoạch: hóa đơn và thu tiền (BR-12, BR-20 đến BR-22, BR-40, BR-63, BR-103; MH-29, MH-31)

Đặc tả chính thức:

- Quy tắc BR-103.1 đến 103.41, tiêu chí AC-769 đến AC-822: `content/docs/features/invoices.md`
- API: `content/docs/api/invoices.md`; phần mở rộng ở `content/docs/api/front-desk.md` (hình dạng lịch hẹn), `api/payments.md` (#3 webhook)
- Màn hình: `content/docs/screens/invoices.md` (MH-29, MH-31; bản vẽ `design/screens/ThuTien.dc.html`, `ThuTienQR.dc.html`, `HoaDonDanhSach.dc.html`, `HoaDonChiTiet.dc.html`); nút hoàn thành ở MH-24 và MH-28 trong `screens/front-desk.md`
- Bảng, ràng buộc, vòng đời: `content/docs/architecture/erd.md` (`invoices`, `invoice_lines`, `invoice_counters`, `payment_collections`, `payments`, mục 11)
- Quy tắc gốc: BR-12, BR-20 đến BR-22, BR-26, BR-28, BR-40, BR-45, BR-46, BR-63 trong `content/docs/features/business-rules.md`; nhật ký: `content/docs/features/audit-log.md`; đặt cọc và webhook dùng chung: `content/docs/features/deposit.md`; quyết định: D-09, D-14, T-10
- Cách viết test, định nghĩa hoàn thành: `content/docs/architecture/testing.md`; cô lập giữa các cơ sở: `content/docs/architecture/tenant-isolation.md`; cách chạy một đợt song song: `sessions/plans/parallel.md`

Kế hoạch này chỉ chia việc. Trang nào ở trên nói khác kế hoạch thì làm theo trang đó, và báo lại.

## Chia bước

Mỗi phần việc khoảng một giờ. Mỗi đợt có tối đa hai agent viết code (một API, một web) và một agent soát, chạy theo [quy trình đợt song song](./parallel.md); phần nào chờ phần nào ghi ở cột "Chờ".

| Bước | Đợt | Repo, nhánh                                                        | Chờ                       | Nội dung                                                                                                                            | AC                                                        |
| ---- | --- | ------------------------------------------------------------------ | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| H0   |     | `datn-docs`, `docs/invoices-h0`                                    |                           | Đặc tả: trang tính năng, API, màn hình; ERD, quy tắc, thuật ngữ, nhật ký; kế hoạch này; `parallel.md`; roadmap                      |                                                           |
| H1   | 1   | `datn-saas`, `feat/invoices-core`; `datn-docs`, `docs/invoices-h1` | H0                        | Hợp đồng Zod của mọi endpoint, hàm tính tiền, bốn bảng, hoàn thành lịch và tạo hóa đơn nháp, `can.complete` và `invoice` ở lịch hẹn | AC-769 đến AC-777; phần bảng của AC-804 đến AC-806        |
| H2   | 2   | `datn-saas`, `feat/invoices-edit-collect-api`                      | H1                        | API dòng bán lẻ, giảm giá, thu tiền mặt và thẻ, hoàn tất khi còn phải thu 0, idempotent                                             | AC-778 đến AC-792, AC-820 đến AC-822; AC-804, AC-806      |
| H3   | 2   | `datn-saas`, `feat/invoices-checkout-web`                          | H1                        | Web MH-29 theo hợp đồng của H1 (MSW), chưa có chuyển khoản                                                                          | AC-812 đến AC-814                                         |
| H4   | 2   | `datn-saas`, `feat/invoices-list-detail`                           | H1                        | API danh sách, chi tiết, theo lịch; web MH-31 danh sách, chi tiết, in                                                               | AC-807 đến AC-811, AC-816, AC-817; AC-804, AC-805, AC-806 |
| H5a  | 3   | `datn-saas`, `feat/invoices-transfer-api`                          | H2                        | Chuyển khoản trong lần thu, webhook cho hóa đơn, hủy lần thu, giả lập, tiền về cho lần thu đã hủy                                   | AC-793 đến AC-803; AC-804 đến AC-806                      |
| H5b  | 3   | `datn-saas`, `feat/invoices-transfer-web`                          | H3                        | Web hộp QR, hỏi 3 giây, đổi phương thức, giả lập                                                                                    | AC-815                                                    |
| H6a  | 3   | `datn-saas`, `feat/invoices-complete-web`                          | H1                        | Web nút "Hoàn thành và thu tiền", hộp hỏi lại, "Thu tiền", "Mở hóa đơn" ở MH-24 và MH-28                                            | AC-818                                                    |
| H6b  | 4   | `datn-saas`, `feat/invoices-e2e`                                   | H2, H3, H4, H5a, H5b, H6a | e2e `invoices.spec.ts`                                                                                                              | AC-819                                                    |

Các đợt nối tiếp: đợt sau tách từ `main` sau khi mọi PR của đợt trước đã merge. Mỗi phần việc mở hai PR (mỗi repo một PR), không tự merge; H0 chỉ có PR của `datn-docs`. Phần thêm hay đổi API thì chạy `pnpm sync:openapi` ở `datn-docs`, thêm hay cập nhật link "Tham chiếu" ở trang API của endpoint đó, commit cùng PR.

H5 tách thành H5a và H5b, và e2e (H6b) thành một đợt riêng, vì API chuyển khoản cùng web hộp QR không vừa một giờ, và e2e cần mọi phần đã merge.

Mỗi phần làm khoảng một giờ. Phần nào vượt thì dừng ở chỗ đã xong, ghi phần còn lại vào mục "Vướng" của tiến độ và hỏi, không gộp thêm việc của phần sau.

**Chạy trên máy** theo mục "Test budget" của `datn-saas/CLAUDE.md`, ở mọi phần: lint, format:check, typecheck, test đơn vị của package đã đổi, và đúng file hay đúng ca integration hay e2e đã đổi (`--grep`). Trước lần chạy integration đầu tiên, làm các bước chuẩn bị máy ở mục đó (kiểm Docker, `docker compose stop`). Không phần nào chạy cả bộ `pnpm test:e2e` hay `pnpm test:integration` trên máy. Việc nặng chạy qua `scripts/heavy.mjs` với ngưỡng RAM theo loại việc; hết bộ nhớ thì chờ RAM rồi chạy lại riêng file đó một lần, vẫn chết thì báo. Cả bộ chỉ chạy bằng `pnpm verify` khi cả tính năng xong, ở bước 8 của quy trình đợt song song.

## Đợt song song: file mỗi phần được sửa

Mỗi file nguồn chỉ do một phần của cùng đợt sửa. Phần của đợt sau được sửa file của phần đã merge, như ghi ở cột "Sửa thêm". Cần sửa file của phần khác trong cùng đợt thì dừng và ghi vào báo cáo.

Đường dẫn tính từ gốc `datn-saas`.

| Phần | Tạo mới hay sở hữu                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Sửa thêm (file của phần đã merge)                                                                                                                                                                                                                                                 |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| H1   | `packages/shared/src/invoices.ts` (schema Zod của #1 đến #11, kiểu, mã trạng thái), `invoice-totals.ts` và `invoice-totals.spec.ts`, `errors.ts`, `audit-log.ts`, `audit-log-text.ts`, `front-desk.ts`, `payments.ts`, `index.ts`; `apps/api/src/database/schema.ts`; migration mới ở `apps/api/drizzle/`; `apps/api/test/support/isolation-world.ts`; `apps/api/src/invoices/`: `invoices.module.ts` kèm ba module rỗng `edit/invoice-edit.module.ts`, `read/invoice-read.module.ts`, `transfer/invoice-transfer.module.ts`, `invoice-locks.ts` (khóa lịch, hóa đơn, lần thu, khoản theo thứ tự), `invoice-number.ts`, `invoice-detail.repository.ts`, `invoice-view.ts`, `complete/` (controller, service, repository, `openapi.ts`); `apps/api/src/app.module.ts`; `apps/api/src/front-desk/front-desk.repository.ts`, `front-desk.service.ts`, `domain/` (`can.complete`, `invoice`) |                                                                                                                                                                                                                                                                                   |
| H2   | `apps/api/src/invoices/edit/`: `invoice-lines.*`, `invoice-discount.*`, `collect.*` (controller, service, repository, `openapi.ts`), `invoice-edit.module.ts` điền nội dung; test unit và integration của nhóm                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |                                                                                                                                                                                                                                                                                   |
| H3   | `apps/web/src/features/checkout/`; `apps/web/src/app/app/[slug]/checkout/[appointmentId]/page.tsx`; `apps/web/e2e/checkout-shots.spec.ts`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |                                                                                                                                                                                                                                                                                   |
| H4   | `apps/api/src/invoices/read/` (danh sách, chi tiết, theo lịch, tìm, `invoice-read.module.ts` điền nội dung); `apps/web/src/features/invoices/`; `apps/web/src/app/app/[slug]/invoices/page.tsx` và `invoices/[id]/page.tsx`; mục "Hóa đơn" ở thanh bên; CSS in; `apps/web/e2e/invoices-shots.spec.ts`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |                                                                                                                                                                                                                                                                                   |
| H5a  | `apps/api/src/invoices/transfer/` (hủy lần thu, giả lập, `invoice-transfer.module.ts` điền nội dung); test                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | `apps/api/src/invoices/edit/collect.service.ts` (mở phương thức `transfer`); `apps/api/src/payments/payment-webhook.service.ts`, `payment-webhook.repository.ts`, `payments.repository.ts`, `refund.service.ts`, `payment-webhook.spec.ts` (nhánh khoản của hóa đơn, thứ tự khóa) |
| H5b  | `apps/web/src/features/checkout/transfer/` (hộp QR, hộp đổi phương thức, hỏi 3 giây); `apps/web/e2e/checkout-qr-shots.spec.ts`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `apps/web/src/features/checkout/checkout-screen.tsx` (gắn hộp QR)                                                                                                                                                                                                                 |
| H6a  | Phần nút của `apps/web/src/features/front-desk/` (`detail-pane.tsx`, `desk-dialogs.tsx`, `api.ts`, test thành phần); ca chụp ở `apps/web/e2e/front-desk-shots.spec.ts`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |                                                                                                                                                                                                                                                                                   |
| H6b  | `apps/web/e2e/invoices.spec.ts`, `invoices-support.ts`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |                                                                                                                                                                                                                                                                                   |

Ngoại lệ của luật "mỗi file một phần" (phiên điều phối giải xung đột khi merge, vì chỉ là dòng thêm cạnh nhau):

- `apps/api/test/support/isolation-routes.ts` (`ROUTES`): mỗi phần API thêm dòng của route mình (BR-103.34).
- `apps/api/scripts/seed.ts`: mỗi phần thêm dữ liệu mẫu của mình, hóa đơn mẫu mang số từ `HĐ-9000` (`numberSeq` ≥ 9000) và test đếm hóa đơn của cơ sở dùng `madeByTest` ở `test/support/invoices-world.ts` để bỏ chúng (H1: `lich-h1`, `lich-h2`; H2: `hd-h3`; H5a: `hd-h4`, `hd-h5`).
- `apps/web/messages/vi.json` và `en.json`: mỗi phần web thêm khóa dưới namespace riêng (`checkout`, `invoices`, `checkoutTransfer`, `desk`).
- `apps/api/openapi.json` do phiên điều phối sinh lại, không sửa tay.

## Ca đồng thời

Mỗi ca có AC và bước làm ra nó; test ép thứ tự bằng điểm dừng, mỗi ca hai thứ tự.

| Ca                                                                                 | AC             | Bước |
| ---------------------------------------------------------------------------------- | -------------- | ---- |
| Hai người cùng thu một hóa đơn (hai khóa khác nhau)                                | AC-789         | H2   |
| Gửi lại cùng một lần thu, tuần tự và 10 lần song song                              | AC-788         | H2   |
| Thu với sửa hóa đơn (thêm, sửa, xóa dòng, giảm giá)                                | AC-790         | H2   |
| Webhook với đổi phương thức                                                        | AC-801         | H5a  |
| Webhook lặp 10 lần, tuần tự và song song                                           | AC-796         | H5a  |
| Webhook của đặt cọc và của hóa đơn dùng chung mã (E3 giữ nguyên)                   | AC-802         | H5a  |
| Hai người cùng hoàn thành một lịch; hoàn thành song song nhiều lịch cùng chi nhánh | AC-771, AC-772 | H1   |
| Hai cửa sổ cùng bấm Thu trên trình duyệt                                           | AC-819         | H6b  |

## H0. Đặc tả

### Việc

- Viết `features/invoices.md`, `api/invoices.md`, `screens/invoices.md`.
- Sửa `erd.md` (mục 7 đến 12: hóa đơn, dòng, bộ đếm, lần thu, khoản của hóa đơn, vòng đời, khóa), `business-rules.md` (BR-21, BR-22, dòng BR-103, các tình huống), `features/front-desk.md`, `features/deposit.md`, `features/audit-log.md` (ba mã nhật ký), `api/front-desk.md` (`can.complete`, `invoice`), `api/payments.md` (webhook), `api/audit-log.md`, `api/index.md`, `screens/front-desk.md` (nút và hộp hoàn thành), `screens/deposit.md`, `screens/index.md`, `overview/glossary.md`, `overview/scope.md` (mục 8.3), các `meta.json`.
- `parallel.md` (tối đa ba phần mỗi đợt, bước 8 theo cách chạy mới của `pnpm verify`), kế hoạch này, `roadmap.md`, mục tiến độ.
- Mock chỉ sửa chỗ trái với quyết định: hộp hỏi lại và hoàn thành lịch trước khi thu, hộp QR (bỏ hạn, thêm câu về tiền mặt, hỏi lại khi đổi phương thức), hạn của ô bán lẻ và lý do giảm giá, nút "Hoàn tất" khi còn phải thu 0, bỏ mã BR khỏi câu hiển thị, `mock/screens.ts`.

### Xong khi

- [x] `prettier --check` file đã sửa, `pnpm typecheck` và `pnpm check:availability` xanh; link giữa các trang đúng quy ước `.md`.
- [x] Mọi BR-103.x có ít nhất một dòng AC; mọi quyết định của BA nằm trong đặc tả.
- [x] Chỗ đặc tả cũ hay bản vẽ mâu thuẫn với quyết định mới được sửa, ghi ở mục "Tự quyết" của PR; chỗ bản vẽ khác đặc tả nằm ở bảng "Bản vẽ và đặc tả" của `screens/invoices.md`.
- [ ] PR có mục "Tự quyết" và mục "Câu hỏi", không tự merge.

### Tự quyết (ghi vào PR)

- Số BR (BR-103), số AC, tên endpoint (#1 đến #11 của `api/invoices.md`), mã lỗi (`INVOICE_STALE`, `INVOICE_LOCKED`, `INVOICE_LINE_FIXED`, `INVOICE_LINE_LIMIT`, `INVOICE_TOTAL_BELOW_DEPOSIT`, `COLLECTION_TOTAL_MISMATCH`, `COLLECTION_NOT_PENDING`, `IDEMPOTENCY_KEY_REUSED`), tên bảng (`invoice_counters`, `payment_collections`), tên sự kiện (`invoice.paid`), cách chia bước (H5 thành H5a và H5b, đợt 4 cho e2e).
- Gọi lại "hoàn thành" trên lịch đã hoàn thành trả 200 cùng hóa đơn và bỏ qua `version`, không trả 409.
- Số hóa đơn tối thiểu 4 chữ số, cấp bằng bảng bộ đếm khóa dòng; quá 9999 thì 5 chữ số.
- Tối đa 30 dòng bán lẻ mỗi hóa đơn; người bán chọn trong nhân viên của chi nhánh hóa đơn.
- Giảm giá đặt, đặt lại và gỡ ở một endpoint (`discount: null` là gỡ); mọi lần đổi ghi `invoice.discount_applied`, lần gỡ có `after` rỗng; không thêm mã nhật ký riêng cho việc gỡ. Phần dư khi phân bổ giảm giá cho dòng cộng từng đồng cho các dòng có phần lẻ lớn nhất, bằng nhau thì dòng đứng trước.
- Giới hạn "tổng sau giảm không thấp hơn cọc đã trả" áp sau mọi thao tác ghi, kể cả xóa dòng bán lẻ (`INVOICE_TOTAL_BELOW_DEPOSIT`).
- Còn phải thu 0: gửi lần thu với `payments` rỗng; vẫn có một lần thu `succeeded` tổng 0 và một dòng `payment.collected`.
- `idempotencyKey` 8 đến 100 ký tự; gửi lại cùng khóa cùng khoản trả 200 cùng thân, khác khoản trả `IDEMPOTENCY_KEY_REUSED`; thứ tự kiểm: khóa, `version`, khóa sửa, tổng.
- Thẻ không có trường phụ; tiền mặt bỏ trống `tenderedVnd` là đưa đúng số.
- Webhook thêm `result = 'collected'`; câu `detail` của `PAYMENT_ALREADY_PAID` thành "Khoản thanh toán đã được ghi nhận." để dùng chung cho cọc và hóa đơn.
- Tiền về cho lần thu đã hủy: ghi nhật ký bằng mã mới `payment.refunded` (người "Hệ thống"), không gửi thư, khoản tiền mặt và thẻ của lần thu đó giữ `cancelled`.
- Hủy lần thu (đổi phương thức) không ghi nhật ký thao tác; việc hủy hiện ở "Lịch sử" của hóa đơn, chỉ giữ giảm giá hiện tại.
- Người của `payment.collected` là người tạo lần thu, kể cả khi chuyển khoản về sau.
- Thứ tự khóa mọi đường ghi tiền: lịch, hóa đơn, lần thu, khoản; webhook đặt cọc khóa thêm hóa đơn của lịch nếu có.
- Ngày của hóa đơn ở danh sách là `paid_at` khi đã thu, không thì `created_at`; khoảng ngày tối đa 92 ngày; 50 hóa đơn một trang theo con trỏ; dòng tổng tính trên mọi hóa đơn khớp bộ lọc.
- Giả lập chuyển khoản của nhân sự dùng được cả với lần thu đã hủy, để thử tiền về muộn.
- Dùng thử không có lịch nên không có hóa đơn; kỹ thuật viên 403 ở mọi endpoint.
- Trigger chặn sửa dòng của hóa đơn `paid` và xóa dòng dịch vụ (`invoice_lines_locked`).
- Mock: các chỗ đã sửa nêu ở mục "Việc"; ví, gói, hoàn tiền, bán gói và nạp ví giữ nguyên ở mock vì chúng không trái quyết định (chúng ở "Để sau").
- MH-29 và MH-31 đổi sang "Đã chốt"; `scope.md` mục 8.3 và dòng roadmap sửa theo hóa đơn tạo cùng transaction.

## H1. Hợp đồng, hàm tính tiền, bảng, hoàn thành lịch

### Việc

Ba commit:

1. **Hợp đồng** (`packages/shared`): `invoices.ts` có schema Zod (strict) của thân và thân trả về của #1 đến #11, kiểu `Invoice`, `InvoiceCollection`, `InvoicePayment`, `InvoiceListItem`, `InvoiceState`, mã lỗi mới và câu `detail` ở `errors.ts`, mã nhật ký `invoice.discount_applied`, `payment.collected`, `payment.refunded` kèm `auditActionLabel` và `auditDetail` (AC-458 vẫn xanh), `result = 'collected'` của webhook, `can.complete` và `invoice` của lịch hẹn ở `front-desk.ts`. Hàm thuần `invoiceTotals`, `allocateDiscount`, `cashChange`, `formatInvoiceNumber` ở `invoice-totals.ts`, test đơn vị và test thuộc tính (fast-check) cho AC-776. Commit này là hợp đồng cho H2 đến H6.
2. **Bảng**: migration mới (không sửa migration cũ) cho `invoices`, `invoice_lines`, `invoice_counters`, `payment_collections`, cột mới của `payments` (`collection_id`, `tendered_vnd`, `status` thêm `cancelled`, các `check` mới), RLS ENABLE và FORCE, `GRANT` đúng như ERD mục 8.1, trigger `invoice_lines_locked` và trigger chặn sửa hóa đơn `paid`, chỉ mục ở ERD mục 10. Sinh từ `schema.ts`; migration tay cho trigger và quyền. `isolation-world.ts` có dòng của hai cơ sở (`MARK_B`).
3. **Hoàn thành lịch**: #1 `POST …/appointments/{id}/complete` (BR-103.1 đến 103.7): một transaction khóa lịch, kiểm `version` và trạng thái, cấp số bằng bộ đếm, tạo hóa đơn và dòng dịch vụ, tính tổng và cọc đã trả, `completed`, `version` + 1, `appointment.changed`; gọi lại trả 200 cùng hóa đơn. `invoice-locks.ts` (thứ tự khóa), `invoice-view.ts` và `invoice-detail.repository.ts` (dựng hình dạng hóa đơn cho H2, H4, H5a dùng lại). `can.complete` và `invoice` ở chi tiết và danh sách lịch (AC-777; test cũ của AC-562 chỉ thêm kiểm `complete`). Route #1 vào `ROUTES` của bảng ca cô lập; dữ liệu mẫu `lich-h1`, `lich-h2` ở `seed.ts`; ví dụ Scalar cho #1; `pnpm sync:openapi` ở `datn-docs`, link "Tham chiếu" của #1.

Test AC-769 đến AC-777; phần bảng của AC-804 đến AC-806 (bảng trong `isolation-world.ts`, route #1 trong `ROUTES`).

### Xong khi

- [ ] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR.
- [ ] Trên máy chỉ chạy theo mục "Test budget" của `datn-saas/CLAUDE.md`: riêng AC-772 (20 lịch song song) chạy đúng ca đó bằng `-t`.
- [ ] AC của phần có test; test cũ của lịch hẹn, nhật ký, webhook chỉ thêm kiểm trường mới.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

### Tự quyết (ghi vào PR)

- Tên file, hàm, constraint, chỉ mục, trigger; cách đặt biên của `invoiceTotals` khi giảm giá vượt tạm tính (ném `RangeError`).
- Mọi chỗ code buộc khác đặc tả: sửa đặc tả và ghi vào PR.

## H2. API dòng bán lẻ, giảm giá, thu tiền mặt và thẻ

### Việc

- #5, #6, #7 (BR-103.10 đến 103.12, BR-103.16): kiểm giá trị, người bán, tối đa 30 dòng, `INVOICE_LINE_FIXED`, tính lại tổng, kiểm `INVOICE_DISCOUNT_ABOVE_SUBTOTAL` (#6, #7) rồi `INVOICE_TOTAL_BELOW_DEPOSIT`, không để `RangeError` của `invoiceTotals` thành 500; khóa lịch, hóa đơn bằng `invoice-locks.ts`; `version` + 1; giảm giá `percent` tính lại theo tạm tính mới khi thêm, sửa, xóa dòng (BR-103.15).
- #8 (BR-103.15, BR-103.16): `@Roles('owner', 'manager')`, giá trị và lý do, đặt lại, gỡ bằng `null`, y nguyên thì không ghi; nhật ký `invoice.discount_applied` cùng transaction.
- #9 (BR-103.18 đến 103.23, BR-103.30, BR-103.31): `idempotencyKey`, thứ tự kiểm khóa, `version`, khóa sửa, tổng; khóa trùng kiểm sau khi đã khóa lịch và hóa đơn, ràng buộc duy nhất `(tenant_id, idempotency_key)` đụng nhau giữa hai hóa đơn là 409 `IDEMPOTENCY_KEY_REUSED`, không 500 (AC-821); khoản `cash` và `card`, `tenderedVnd`; hóa đơn `paid` trong một transaction; `payment.collected`, `invoice.paid`; `payments` rỗng khi còn phải thu 0. Phương thức `transfer` ở bước này trả 400 `INVALID_VALUE`; H5a mở nó.
- `invoice-edit.module.ts` điền nội dung; route vào `ROUTES`; dữ liệu mẫu `hd-h3`; ví dụ Scalar cho #5 đến #9; `pnpm sync:openapi` và link "Tham chiếu".
- Test AC-778 đến AC-792, AC-820 đến AC-822; phần route của AC-804, AC-806. AC-788 đến AC-790 là integration trên PostgreSQL thật, nhiều kết nối, ép thứ tự bằng điểm dừng; không mock database.

### Xong khi

- [ ] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR.
- [ ] Trên máy chỉ chạy theo mục "Test budget": riêng AC-788 đến AC-790 chạy đúng các ca đó bằng `-t`.
- [ ] AC của phần có test; `invoice.paid` có đúng các trường của BR-103.31; không có dòng `ledger_*`.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

### Tự quyết (ghi vào PR)

- Tên module, file, hàm; điểm dừng dùng để ép thứ tự trong test đồng thời; cách chuẩn hóa thân để so "cùng khoản" của `idempotencyKey`.
- Mọi chỗ code buộc khác đặc tả: sửa đặc tả và ghi vào PR.

## H3. Web: MH-29 Thu tiền

### Việc

- Route `/app/[slug]/checkout/[appointmentId]`: mở theo id của lịch (#4); đầu trang, bảng dòng, biểu mẫu dòng bán lẻ, khối giảm giá (khóa với lễ tân), khối "Thanh toán", các hàng tiền mặt và thẻ, tiền thối, dòng "Đủ …", nút "Thu {tiền}" hay "Hoàn tất", đúng chữ ở `screens/invoices.md`. Phương thức "Chuyển khoản" chưa có ở bước này (H5b gắn vào).
- `idempotencyKey` sinh lúc mở màn và lúc đổi nội dung lần thu; bấm hai lần chỉ một yêu cầu; `INVOICE_STALE` tải lại và hiện toast; `INVOICE_TOTAL_BELOW_DEPOSIT`, `COLLECTION_TOTAL_MISMATCH` đúng câu; thu xong chuyển tới chi tiết hóa đơn (`/app/[slug]/invoices/[id]`, route do H4 làm; H4 merge trước H3, nên không cần đường tạm).
- Chữ ở `messages/vi.json` và `en.json` (T-21), namespace `checkout`, không câu nào có mã BR. Test thành phần bằng Testing Library và MSW theo hợp đồng của H1 (AC-812, AC-813); ca axe và ca chụp ở `checkout-shots.spec.ts` (AC-814), thân chặn bằng `page.route`.
- **So với bản vẽ:** chụp 1440×900 và 390×844, sáng và tối; ảnh ở `apps/web/.shots/`, không commit; mở từng ảnh, so với `ThuTien.dc.html`: bố cục, khoảng cách, màu chữ, chữ bị cắt, phần tử chồng nhau; chỗ khác do bảng "Bản vẽ và đặc tả" không phải lỗi, chỗ khác khác thì sửa hoặc ghi vào "Tự quyết".

### Xong khi

- [ ] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR.
- [ ] AC-812 đến AC-814 có test.
- [ ] Ảnh chụp đã so với bản vẽ ở hai khổ, hai theme.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn, nhất là chỗ khác bản vẽ.

### Tự quyết (ghi vào PR)

- Cách chia khoản cuối tự lấy phần còn lại; cách hiện lỗi dưới ô của khối giảm giá; chữ lỗi của từng mã.
- Mọi chỗ khác bản vẽ ngoài bảng "Bản vẽ và đặc tả".

## H4. Danh sách và chi tiết hóa đơn (API và web)

### Việc

- API #2, #3, #4 (BR-103.36 đến 103.40): lọc ngày theo giờ chi nhánh, phương thức, trạng thái, tìm (số hóa đơn, tên như `/customers/search` của lịch lễ tân, số điện thoại chuẩn hóa), `lineNames` lấy tên dịch vụ từ bảng dịch vụ, danh sách không đọc riêng từng hóa đơn (một truy vấn cho trang rồi gom dòng, khoản và tên theo lô, không N+1), `summary` trên mọi hóa đơn khớp, phân trang con trỏ 50; chi tiết có `history` dạng dữ liệu có cấu trúc; `invoice-read.module.ts` điền nội dung; route vào `ROUTES`; ví dụ Scalar; `pnpm sync:openapi` và link "Tham chiếu".
- Web MH-31: danh sách (dòng tổng, ô tìm, chip ngày, phương thức, trạng thái, bảng, thẻ trên điện thoại, trạng thái rỗng và lỗi), chi tiết (dòng, khoản, tổng, lịch sử, "In", "Thu tiền", "Mở mã QR" trỏ tới MH-29), bản in `@media print`; mục "Hóa đơn" ở thanh bên cho lễ tân, quản lý, chủ cơ sở.
- Chữ ở `messages/*.json`, namespace `invoices`; test thành phần bằng MSW; ca axe và chụp ở `invoices-shots.spec.ts` (AC-816, AC-817). **So với bản vẽ** `HoaDonDanhSach.dc.html` và `HoaDonChiTiet.dc.html` như ở H3; thêm một ảnh bản in.
- Test AC-807 đến AC-811, AC-816, AC-817; phần route của AC-804 đến AC-806.

### Xong khi

- [ ] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR.
- [ ] AC của phần có test; danh sách 120 hóa đơn phân trang đủ, không trùng, không sót.
- [ ] Ảnh chụp đã so với bản vẽ ở hai khổ, hai theme.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

### Tự quyết (ghi vào PR)

- Cách ghép câu của "Lịch sử" từ `history`; dạng con trỏ; cách đổi chip ngày thành `from`, `to`; chữ của trạng thái rỗng.
- Mọi chỗ khác bản vẽ ngoài bảng "Bản vẽ và đặc tả".

## H5a. API chuyển khoản, webhook, hủy lần thu

### Việc

- Mở phương thức `transfer` ở #9 (BR-103.24): lần thu và mọi khoản `pending`, `provider.createPayment` cho khoản chuyển khoản, trả `transfer`, hóa đơn khóa; `GET` chi tiết có `collection` đang chờ.
- #10 hủy lần thu (BR-103.26); #11 giả lập của nhân sự, chỉ đăng ký route khi `PAYMENT_SIMULATOR=true`, dùng lại hàng đợi `payment-webhook` (BR-103.25).
- Webhook #3 cho khoản của hóa đơn (BR-103.27 đến BR-103.29): thứ tự khóa lịch, hóa đơn, lần thu, khoản; `collected` trong một transaction; nhánh tiền về cho lần thu đã hủy hay hóa đơn đã thu: ghi nhận khoản, `RefundService.createAuto` (`late_payment`), `payment.succeeded` có `purpose = 'invoice'`, nhật ký `payment.refunded`; webhook đặt cọc khóa thêm hóa đơn của lịch nếu có, E3 và AC-735 đến AC-748 giữ nguyên kỳ vọng.
- `invoice-transfer.module.ts` điền nội dung; route #10, #11 vào `ROUTES`; dữ liệu mẫu `hd-h4`, `hd-h5`; ví dụ Scalar; `pnpm sync:openapi`, link "Tham chiếu" của #10, #11 và cập nhật #3 ở `api/payments.md`.
- Test AC-793 đến AC-803. AC-796 và AC-801 là integration trên PostgreSQL thật, gọi thẳng route, không mock database; song song bằng nhiều kết nối thật.

### Xong khi

- [ ] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR.
- [ ] Trên máy chỉ chạy theo mục "Test budget": AC-796 và AC-801 chạy đúng hai ca đó bằng `-t`; test AC-737, AC-738 của đặt cọc vẫn xanh.
- [ ] AC của phần có test; webhook lặp 10 lần tuần tự và song song cho đúng một bộ khoản `succeeded`, một `invoice.paid`, `version` + 1.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

### Tự quyết (ghi vào PR)

- Tên module, file, hàm; điểm dừng để ép thứ tự; cách tra khoản của hóa đơn trong `withPaymentRef`; số lần thử lại của `refund-pay` cho khoản của hóa đơn.
- Mọi chỗ code buộc khác đặc tả: sửa đặc tả và ghi vào PR.

## H5b. Web hộp QR

### Việc

- Gắn phương thức "Chuyển khoản" và nút "Hiện mã QR" vào MH-29; hộp "Chuyển khoản {tiền}" (QR từ `transfer.qrPayload`, "SP {mã}", người nhận, không hạn, câu về tiền mặt khi có khoản khác), đóng hộp không hủy mã, mở lại ra đúng mã; hộp "Đổi phương thức" hỏi lại rồi gọi #10; nút "Giả lập: tiền về" và "Tùy chọn demo" khi `simulator`, gọi #11.
- Hỏi #3 mỗi 3 giây bằng TanStack Query (`refetchInterval`, dừng khi `paid`, tạm dừng khi thẻ ẩn, hỏi ngay một lần khi hiện lại); `paid` thì đóng hộp, toast và chuyển tới chi tiết; `INVOICE_LOCKED` mở hộp QR; lỗi mạng giữ trạng thái và tiếp tục hỏi.
- Chữ ở `messages/*.json`, namespace `checkoutTransfer`; test thành phần bằng MSW (AC-815); ca chụp ở `checkout-qr-shots.spec.ts` so với `ThuTienQR.dc.html`, hai khổ, hai theme, kèm axe.

### Xong khi

- [ ] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR.
- [ ] AC-815 có test; ảnh chụp đã so với bản vẽ ở hai khổ, hai theme.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn, nhất là chỗ khác bản vẽ.

### Tự quyết (ghi vào PR)

- Cách dựng QR (dùng lại cách của MH-15); chu kỳ hỏi khi thẻ ẩn; chữ của hộp xác nhận khi chỉ có thẻ hoặc cả tiền mặt và thẻ.
- Mọi chỗ khác bản vẽ ngoài bảng "Bản vẽ và đặc tả".

## H6a. Web nút hoàn thành

### Việc

- Bảng chi tiết lịch của MH-24 và MH-28: nút "Hoàn thành và thu tiền" theo `can.complete`, hộp "Hoàn thành lịch", gọi #1 rồi tới MH-29; "Thu tiền" và "Mở hóa đơn" theo `invoice.state`; dòng "Hóa đơn {số} · {trạng thái}" ở khối tiền; `DESK_STALE` tải lại như các thao tác khác; sự kiện `appointment.changed` làm mới bảng.
- Chữ ở `messages/*.json`, namespace `FrontDesk`; test thành phần (AC-818); ca chụp và axe vào `front-desk-shots.spec.ts` có sẵn; so với bản vẽ `LeTanChiTiet` ở hai khổ, hai theme.

### Xong khi

- [ ] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR.
- [ ] AC-818 có test; ảnh chụp đã so với bản vẽ.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

### Tự quyết (ghi vào PR)

- Chữ của hộp và toast; vị trí nút so với "Check-in" và "Hủy lịch".
- Mọi chỗ khác bản vẽ ngoài bảng "Bản vẽ và đặc tả".

## H6b. e2e hóa đơn

### Việc

- `invoices.spec.ts` (AC-819): cơ sở tạo bằng đăng ký, dữ liệu riêng, simulator bật; check-in, hoàn thành, thêm dòng bán lẻ, giảm giá bằng quản lý, thu tiền mặt; lịch khác thu kết hợp tiền mặt và QR rồi giả lập; lịch khác hủy lần thu rồi giả lập (hóa đơn vẫn chưa thu, nhật ký của chủ có `payment.refunded`); hai cửa sổ cùng bấm Thu; MH-31 đủ ba trạng thái và dòng tổng; `repeat` 10 vẫn một lần ghi.
- Phiên điều phối chạy đúng file này khi mọi phần đã merge (một stack tại một thời điểm), rồi `pnpm verify` ở bước 8 của quy trình đợt song song.

### Xong khi

- [ ] Các kiểm tra theo Test budget xanh, danh sách đã chạy ghi trong PR.
- [ ] Trên máy: `invoices.spec.ts` là e2e dựng stack nên chỉ chạy đúng file đó khi người dùng cho phép.
- [ ] AC-819 có test.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

### Tự quyết (ghi vào PR)

- Cách dựng hai lịch để thử hủy lần thu và hai cửa sổ; cách đọc nhật ký của chủ trong e2e.
- Mọi chỗ code buộc khác đặc tả: sửa đặc tả và ghi vào PR.

## Prompt

Prompt của từng đợt viết ở PR của đợt liền trước, như các kế hoạch khác.

## Việc ngoài kế hoạch, chờ quyết định

- Ví của khách, cọc thừa vào ví, bỏ giới hạn "tổng sau giảm không thấp hơn cọc" (BR-22, BR-25).
- Gói liệu trình: dùng buổi, doanh thu theo buổi (BR-26).
- Ghi sổ cái và tính hoa hồng từ `invoice.paid` (BT4, BR-40).
- Hoàn tiền thủ công từ hóa đơn đã thu, nút "Yêu cầu hoàn tiền" (BR-28, MH-34).
- Bán lẻ không có lịch hẹn; bán gói và nạp ví (MH-30).
- Gửi hóa đơn qua email, xuất CSV danh sách (MH-31); cài đặt phương thức nhận tiền (MH-52).
- "Bắt đầu" và "Xong" của kỹ thuật viên (MH-35), màn "Hôm nay" (MH-25).
- Thư báo khách khi tiền chuyển khoản được hoàn tự động cho lần thu đã hủy.
