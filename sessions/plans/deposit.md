# Kế hoạch: đặt cọc và hoàn cọc (BR-10, BR-23, BR-24, BR-29, BR-102; MH-15)

Đặc tả chính thức:

- Quy tắc BR-102.1 đến 102.46, tiêu chí AC-716 đến AC-768: `content/docs/features/deposit.md`
- API: `content/docs/api/payments.md`; phần mở rộng ở `content/docs/api/services.md` (#8, #9), `api/booking.md` (#2, #6, #9), `api/customer-changes.md` (#5, #8, #9, #10), `api/front-desk.md` (#2, #12), `api/leave.md` (#7)
- Màn hình: `content/docs/screens/deposit.md` (MH-15; bản vẽ `design/screens/KhachTraCoc.dc.html`); phần cọc của MH-12 ở `screens/booking.md`, MH-45 ở `screens/services.md`, MH-18 và MH-49 ở `screens/customer-changes.md` (bản vẽ `ChinhSach.dc.html`, `KhachChiTietLich.dc.html`), MH-28 ở `screens/front-desk.md`, MH-40 ở `screens/leave.md`
- Bảng, ràng buộc, vòng đời: `content/docs/architecture/erd.md` (`payments`, `refunds`, `booking_policies`, `appointments.refund_rules`, `services.deposit_vnd`, mục 11)
- Quy tắc gốc: BR-10, BR-21, BR-23, BR-24, BR-29, BR-38, BR-63, BR-66 trong `content/docs/features/business-rules.md`; quyết định: D-09, T-10; bài toán BT3, thực nghiệm E3: `content/docs/overview/scope.md`
- Cách viết test, định nghĩa hoàn thành: `content/docs/architecture/testing.md`; cô lập giữa các cơ sở: `content/docs/architecture/tenant-isolation.md`

Kế hoạch này chỉ chia việc. Trang nào ở trên nói khác kế hoạch thì làm theo trang đó, và báo lại.

## Chia bước

| Bước | Repo, nhánh                                                                    | Nội dung                                                                                                                                                                               | AC                                                                                                   |
| ---- | ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| D0   | `datn-docs`, `docs/deposit-d0`                                                 | Đặc tả: trang tính năng, API thanh toán, màn MH-15; phần cọc của MH-12, MH-45, MH-49, MH-18, MH-28, MH-40; sửa ERD, quy tắc, thuật ngữ; kế hoạch này; roadmap                          |                                                                                                      |
| D1   | `datn-saas`, `feat/deposit-service-api`; `datn-docs`, `docs/deposit-d1`        | API cọc theo dịch vụ: migration, #8 và #9 Dịch vụ, #6 và #2 Đặt lịch chốt `appointments.deposit_vnd`, dữ liệu mẫu                                                                      | AC-716 đến AC-720 (lịch ở quầy không có cọc)                                                         |
| D2   | `datn-saas`, `feat/deposit-service-web`; `datn-docs`, `docs/deposit-d2`        | Web: ô cọc ở MH-45, dòng "Cọc" ở MH-12                                                                                                                                                 | AC-721                                                                                               |
| D3   | `datn-saas`, `feat/deposit-policy-api`; `datn-docs`, `docs/deposit-d3`         | Chính sách: ba cột của `booking_policies`, `appointments.refund_rules`, bỏ `customers.requires_deposit`, #9 và #10, `policy.updated`, chốt `refund_rules` lúc xác nhận                 | AC-722, AC-723, AC-727 (phần cột), AC-755 (phần chốt)                                                |
| D4   | `datn-saas`, `feat/deposit-payments-core`; `datn-docs`, `docs/deposit-d4`      | Lõi thanh toán: bảng `payments` và `refunds`, RLS, `withPaymentRef`, `PaymentProvider`, `MockPaymentProvider`, chữ ký HMAC, schema dùng chung                                          | AC-729, AC-758 (phần bảng)                                                                           |
| D5   | `datn-saas`, `feat/deposit-confirm-api`; `datn-docs`, `docs/deposit-d5`        | Xác nhận lịch có cọc: đếm không đến, cọc bắt buộc, `awaiting_deposit`, khoản `pending`, thư "Đã đặt lịch" chỉ khi `confirmed`, job dọn nhận `awaiting_deposit`                         | AC-720 (bắt buộc cọc không áp ở quầy), AC-724 đến AC-728, AC-731, AC-733, AC-727 (phần nhật ký, thư) |
| D6   | `datn-saas`, `feat/deposit-webhook-api` (đợt song song 3)                      | Webhook #3: chữ ký, tra cơ sở, khóa lịch rồi khoản, nhánh đúng hạn, trùng, sai số tiền, `payment.succeeded`, thư; test E3                                                              | AC-735 đến AC-738, AC-740 đến AC-742 (phần dọn giữ chỗ), AC-759 (phần `payment.succeeded`)           |
| D7   | `datn-saas`, `feat/deposit-webhook-api` (đợt song song 3, cùng nhánh với D6)   | #1 đọc trạng thái, #2 giả lập chuyển khoản qua hàng đợi, script E3, ví dụ Scalar                                                                                                       | AC-730, AC-732, AC-739, AC-758 (phần route)                                                          |
| D8a  | `datn-saas`, `feat/deposit-refunds-core` (đợt song song 2)                     | Lõi hoàn: `RefundService.createAuto`, job `refund-pay`, thư "Hoàn cọc" (chưa có giờ gợi ý), `deposit.refunded`                                                                         | AC-754, AC-759 (phần `refund.done`, `deposit.refunded`), phần sau commit của AC-748 và AC-753        |
| D8   | `datn-saas`, `feat/deposit-late-refund-api`; `datn-docs`, `docs/deposit-d8`    | Tiền về muộn: nhánh còn trống và nhánh hoàn đủ (hết chỗ, lịch đã hủy) của webhook, `outcome` `confirmed_late` và `refunded` của #1, giờ gợi ý và link đặt lại trong thư "Hoàn cọc"     | AC-742 (phần hủy), AC-743 đến AC-749, AC-759 (phần còn lại)                                          |
| D9   | `datn-saas`, `feat/deposit-cancel-refund-api` (đợt song song 3)                | Hoàn khi hủy: khách hủy, lễ tân hủy, duyệt nghỉ phép, không đến; `cancelPreview`, `depositPaidVnd`, thư hủy                                                                            | AC-734, AC-750 đến AC-757                                                                            |
| D10a | `datn-saas`, `feat/deposit-pay-web` (đợt song song 2)                          | Web: MH-15 dựng theo hợp đồng #1, #2; axe và ảnh trên thân chặn bằng `page.route`                                                                                                      | AC-761, AC-762, AC-768                                                                               |
| D10b | `datn-saas`, `feat/deposit-pay-redirect-web`; `datn-docs`, `docs/deposit-d10b` | Web: MH-12 chuyển sang MH-15 khi #9 có `deposit`; AC-760 chạy API thật; giờ gợi ý và "Chọn giờ khác" mở MH-12 với đúng biến thể (`rebook` của #1); chữ phụ của thanh dưới bị cắt ở 390 | AC-760                                                                                               |
| D11a | `datn-saas`, `feat/deposit-policy-web` (đợt song song 2)                       | Web: MH-49 (K, cọc bắt buộc, ba bậc hoàn)                                                                                                                                              | AC-763                                                                                               |
| D11b | `datn-saas`, `feat/deposit-cancel-web` (đợt song song 3)                       | Web: MH-18 (cọc đã trả, số tiền hoàn theo `cancelPreview` của D9)                                                                                                                      | AC-764                                                                                               |
| D12a | `datn-saas`, `feat/deposit-desk-web` (đợt song song 3)                         | Web: MH-28 và MH-40 (cọc đã trả, chờ cọc, câu hoàn)                                                                                                                                    | AC-765 (phần giao diện)                                                                              |
| D12b | `datn-saas`, `feat/deposit-e2e`; `datn-docs`, `docs/deposit-d12b`              | Phần nhật ký của AC-765; e2e đặt cọc `deposit.spec.ts`                                                                                                                                 | AC-765 (phần nhật ký), AC-766, AC-767                                                                |

Các bước nối tiếp: mỗi bước tách từ `main` sau khi bước trước đã merge. Mỗi bước mở hai PR (mỗi repo một PR), không tự merge; D0 chỉ có PR của `datn-docs`. Bước thêm hay đổi API thì chạy `pnpm sync:openapi` ở `datn-docs`, thêm hay cập nhật link "Tham chiếu" ở trang API của endpoint đó, commit cùng PR.

Mỗi bước làm dưới một giờ. Bước nào vượt thì dừng ở chỗ đã xong, ghi phần còn lại vào mục "Vướng" của tiến độ và hỏi, không gộp thêm việc của bước sau.

**Chạy trên máy** theo mục "Test budget" của `datn-saas/CLAUDE.md`, ở mọi bước: lint, format:check, typecheck, test đơn vị của package đã đổi, và đúng file hay đúng ca integration hay e2e đã đổi (`--grep`). Không bước nào chạy cả bộ `pnpm test:e2e` hay `pnpm test:integration` trên máy: CI chạy cả bộ. Không đo và không ghi thời gian chạy vào PR hay tiến độ.

## D0. Đặc tả

### Việc

- Viết `features/deposit.md`, `api/payments.md`, `screens/deposit.md`.
- Sửa `erd.md`, `business-rules.md` (BR-10, BR-23, BR-24, BR-29, BR-38, BR-63, dòng BR-102, các tình huống), `features/booking-confirm.md` (BR-98.22 đến BR-98.24), `features/booking.md` (BR-97.10, BR-97.17), `features/services.md`, `features/customer-changes.md` (BR-101.33, BR-101.34, BR-101.43 đến BR-101.45, BR-101.52, các dòng "Để sau", "Hạn chế", AC-682, AC-691, AC-709), `features/front-desk.md`, `features/leave.md`, `features/audit-log.md` (`deposit.refunded`, `policy.updated`), `api/services.md`, `api/booking.md`, `api/customer-changes.md`, `api/front-desk.md`, `api/leave.md`, `screens/services.md`, `screens/booking.md`, `screens/customer-changes.md`, `screens/front-desk.md`, `screens/leave.md`, `screens/index.md`, `mock/screens.ts`, `architecture/testing.md`, `glossary.md`, `api/index.md`, các `meta.json`.
- Kế hoạch này; mục tiến độ; `roadmap.md`: tích "Phân công bất kỳ ai" (giữ quy tắc cố định BR-57, không làm phần cấu hình) và "Chuỗi dịch vụ nối tiếp; đặt theo nhóm", thêm link kế hoạch này vào các dòng giai đoạn 4.

### Xong khi

- [ ] `pnpm build` và `prettier --check` xanh; link giữa các trang đúng quy ước `.md`.
- [ ] Mọi BR-102.x có ít nhất một dòng AC; mọi quyết định của BA nằm trong đặc tả.
- [ ] Chỗ đặc tả cũ hay bản vẽ mâu thuẫn với quyết định mới được sửa, ghi ở mục "Tự quyết" của PR; chỗ bản vẽ khác đặc tả nằm ở bảng "Bản vẽ và đặc tả" của `screens/deposit.md`.
- [ ] PR có mục "Tự quyết" và mục "Câu hỏi", không tự merge.

### Tự quyết (ghi vào PR)

- Số BR (BR-102), số AC, tên endpoint (#1 đến #3 của `payments.md`), mã lỗi (`WEBHOOK_SIGNATURE_INVALID`, `PAYMENT_NOT_FOUND`, `PAYMENT_AMOUNT_MISMATCH`, `PAYMENT_ALREADY_PAID`), tên sự kiện (`refund.approved`), tên job (`payment-webhook`, `refund-pay`), tên mã nhật ký (`deposit.refunded`), cách chia bước.
- Cọc của mục không vượt giá chốt của mục; cọc hợp lệ từ 1.000 đến 100.000.000, bội của 1.000; 0 không hợp lệ.
- Lịch giữ nguyên `hold_expires_at` sau khi xác nhận bằng cọc để phân biệt đúng hạn và muộn.
- Thứ tự khóa: lịch trước, `payments` sau (đổi so với thứ tự "khóa `payments` trước" của quyết định BA, để không khóa chéo với hủy, đổi giờ và job).
- Tra cơ sở của webhook bằng `withPaymentRef` (policy `SELECT` theo hai biến phiên), không bỏ qua RLS.
- `refund_rules` là đúng ba bậc, có thể sửa giờ của hai bậc đầu; không đến luôn giữ cọc, không theo bậc cuối.
- Cọc bắt buộc không hiện trước khi mã đúng.
- Mọi chỗ đặc tả cũ thiếu hay mâu thuẫn (xem PR).

## D1. Cọc theo dịch vụ (API)

### Việc

- Migration mới (không sửa migration cũ): đặt `services.deposit_vnd` về rỗng với dòng bằng 0 hay ngoài khoảng, rồi thay `check` không âm bằng `services_deposit_check` theo ERD mục 5.
- `packages/shared`: `depositVnd` ở schema Zod (strict) của #8, #9 Dịch vụ và #6, #2 Đặt lịch; hàm thuần `depositOfItem(depositVnd, priceVnd)` và `depositOfAppointment(items)` (BR-102.2). Không import Nest hay Drizzle.
- Dịch vụ: #8 và #9 trả và nhận `depositVnd` (BR-102.1); #7 tạo dịch vụ với `null`; không ghi `service.price_changed` khi chỉ cọc đổi.
- Đặt lịch: #6 trả `depositVnd` của từng biến thể; #2 chốt `appointments.deposit_vnd` trong cùng transaction với giá (BR-97.14, BR-102.3) và trả `depositVnd`.
- Dữ liệu mẫu (`scripts/seed.ts`): "Nhuộm tóc" của Tóc Mây cọc 100.000 ₫, "Massage body" của Spa Lá Sen cọc 150.000 ₫; ví dụ Scalar cho #8, #9 (các ca của bảng "Thử trong Scalar" của `api/services.md`).
- Test AC-716 đến AC-719 và AC-720 (lịch lễ tân tạo ở quầy vẫn không có `deposit_vnd`); `pnpm sync:openapi` ở `datn-docs`, cập nhật link "Tham chiếu" của #6, #2, #8, #9.

### Xong khi

- [ ] CI của PR xanh.
- [ ] Trên máy chỉ chạy theo mục "Test budget" của `datn-saas/CLAUDE.md`.
- [ ] AC của bước có test; test cũ đọc thân #6, #2, #8, #9 chỉ thêm kiểm trường `depositVnd`.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

### Tự quyết (ghi vào PR)

- Tên hàm, tên constraint; dịch vụ mẫu có cọc ở hai cơ sở; cách migration xử lý dòng cũ ngoài khoảng.
- Mọi chỗ code buộc khác đặc tả: sửa đặc tả và ghi vào PR.

## D2. Web: cọc ở MH-45 và MH-12

### Việc

- MH-45 (`screens/services.md`, mục 9): ô "Đặt cọc khi đặt online" trong thẻ "Thông tin chung", lưu cùng cả biểu mẫu qua `depositVnd`; gợi ý "Không cọc", lỗi dưới ô theo `OUT_OF_RANGE`, `INVALID_VALUE`; dịch vụ đã ngừng dùng khóa ô. Bản vẽ `DichVuChiTiet.dc.html`.
- MH-12 (`screens/booking.md`, "Cọc ở MH-12"): "cọc {tiền}" ở biến thể, dòng "Cọc {tổng}" ở giỏ (chuỗi, nhóm), "{giá} · cọc {tổng}" ở thanh dưới và tóm tắt, dòng "Cọc" và phụ đề nút ở bước Xác nhận; không có dòng khi không cọc. Bản vẽ `KhachMotTrang`, `KhachNhieuDichVu`, `KhachDatNhom`.
- Chữ ở `messages/vi.json` và `en.json` (T-21). Test thành phần bằng Testing Library và MSW; thêm ca axe vào spec e2e có sẵn của hai màn (AC-721).
- **So với bản vẽ:** thêm ca chụp vào spec chụp ảnh có sẵn của hai màn, 1440×900 và 390×844, sáng và tối; ảnh ở `apps/web/.shots/`, không commit; mở từng ảnh, so với bản vẽ: bố cục, khoảng cách, màu chữ, chữ bị cắt, phần tử chồng nhau; chỗ khác bản vẽ do đặc tả không phải lỗi, chỗ khác khác thì sửa hoặc ghi vào "Tự quyết".

### Xong khi

- [ ] CI của PR xanh.
- [ ] Trên máy chỉ chạy theo mục "Test budget" của `datn-saas/CLAUDE.md`.
- [ ] AC-721 có test.
- [ ] Ảnh chụp đã so với bản vẽ ở hai khổ, hai theme.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn, nhất là chỗ khác bản vẽ.

### Tự quyết (ghi vào PR)

- Cách tính "Cọc {tổng}" khi chưa giữ chỗ và khi đã có số của #2.
- Chữ gợi ý và lỗi của ô cọc; mọi chỗ khác bản vẽ.

## D3. Chính sách: K, cọc bắt buộc, mức hoàn; bỏ cờ

### Việc

- Migration mới: `booking_policies` thêm `deposit_after_no_shows` (2), `forced_deposit_vnd` (100.000), `refund_rules` (ba bậc mặc định) kèm `check` theo ERD mục 3; `appointments` thêm `refund_rules jsonb?` kèm `check`, điền bản của cơ sở cho lịch có sẵn; cơ sở mới đăng ký nhận dòng mặc định như cũ. Migration riêng xóa `customers.requires_deposit` (không sửa migration cũ).
- `packages/shared`: `refundRulesSchema` (đúng ba bậc, BR-102.31) và hàm thuần `refundPercentOf(rules, minutesLeft)` thay bản dùng mức mặc định của P2; schema Zod (strict) của #9, #10 có tám trường; `policy.updated` thêm ba trường vào `data`, nhãn và `auditDetail` (BR-102.6).
- Module `booking-policies/`: #9 và #10 mở rộng; ghi `policy.updated` chỉ khi có trường đổi.
- Chốt `refund_rules` cùng X và N lúc xác nhận (BR-98.22) và lúc lễ tân tạo lịch (BR-101.15, BR-102.32).
- Xóa mọi chỗ code đọc hay ghi `requires_deposit`.
- Test AC-722, AC-723, AC-727 (phần cột), AC-755 (phần chốt); `pnpm sync:openapi`, cập nhật link "Tham chiếu" của #9, #10.

### Xong khi

- [ ] CI của PR xanh.
- [ ] Trên máy chỉ chạy theo mục "Test budget" của `datn-saas/CLAUDE.md`.
- [ ] AC của bước có test; test cũ của #9, #10 (AC-691 đến AC-694) chỉ thêm ba trường mới.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

### Tự quyết (ghi vào PR)

- Tên constraint; cách điền `appointments.refund_rules` cho lịch có sẵn.
- Mọi chỗ code buộc khác đặc tả: sửa đặc tả và ghi vào PR.

## D4. Lõi thanh toán: bảng, provider, chữ ký

### Việc

- Migration mới: `payments` và `refunds` theo ERD mục 8.1 (cột, `check`, chỉ mục duy nhất, khóa ngoại kèm `tenant_id`, ENABLE và FORCE RLS), policy `payments_webhook_read`, quyền `SELECT`, `INSERT`, `UPDATE` cho `app_user` (không `DELETE`). Bảng sinh từ `schema.ts`; migration tay cho policy.
- `database/`: `withPaymentRef(provider, providerRef, fn)` cạnh `withInvitation`, chỉ đọc `tenant_id` và `appointment_id`; test quét mã rằng chỉ module thanh toán gọi nó.
- Module `payments/`: domain thuần (không import Nest, Drizzle) cho mã ngắn, `signWebhook`, `verifyWebhookSignature` (`timingSafeEqual`); interface `PaymentProvider` (`createPayment`, `verifyWebhook`, `refund`) và `MockPaymentProvider` (BR-102.14). Biến môi trường `PAYMENT_PROVIDER`, `PAYMENT_WEBHOOK_SECRET` (production thiếu thì không khởi động), `PAYMENT_SIMULATOR`.
- `packages/shared`: schema Zod (strict) của thân webhook, mã lỗi `WEBHOOK_SIGNATURE_INVALID`, `PAYMENT_NOT_FOUND`, `PAYMENT_AMOUNT_MISMATCH`, `PAYMENT_ALREADY_PAID`, kiểu `PaymentOutcome`.
- `isolation-world.ts`: `payments`, `refunds` của hai cơ sở (`MARK_B`). Chưa có endpoint nào.
- Test AC-729, AC-758 (phần bảng và `withPaymentRef`); đơn vị cho hàm thuần; integration cho ràng buộc và RLS trên PostgreSQL thật.

### Xong khi

- [ ] CI của PR xanh.
- [ ] Trên máy chỉ chạy theo mục "Test budget" của `datn-saas/CLAUDE.md`.
- [ ] AC của bước có test; bộ ca cô lập (AC-417, AC-427) vẫn xanh với hai bảng mới.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

### Tự quyết (ghi vào PR)

- Tên module, file, hàm; bảng ký tự và độ dài mã; tên constraint và chỉ mục; chuỗi VietQR dựng bằng thư viện nào hay tự viết (thêm thư viện thì ghi vào quyết định T-xx hay nêu ở PR).
- Mọi chỗ code buộc khác đặc tả: sửa đặc tả và ghi vào PR.

## D5. Xác nhận lịch có cọc

### Việc

- `ConfirmService` (BR-98.22): sau khi chọn hồ sơ, đếm lịch `no_show` của hồ sơ trong 6 tháng bằng chỉ mục `(tenant_id, customer_id, starts_at desc)` (BR-102.7); hàm thuần `forcedDeposit(total, current, forcedVnd)` = `max(current, min(forcedVnd, total))` (BR-102.9); nâng `deposit_vnd` khi bắt buộc.
- Lịch có `deposit_vnd` lớn hơn 0: `awaiting_deposit`, đặt chỗ vẫn `hold`, `hold_expires_at` giữ nguyên, xóa `hold_token_hash`; tạo `payments` `pending` qua `provider.createPayment` (BR-102.12, BR-102.13); thân 200 của #9 thêm `status`, `deposit` (`reason` là `service` hay `no_show_policy`).
- Thư "Đã đặt lịch" chỉ ghi vào outbox khi lịch `confirmed` (BR-102.16); lịch có cọc không có thư này ở bước này.
- Job `hold-sweep` và bước dọn của giữ chỗ mới (BR-97.6, BR-97.17) nhận cả `awaiting_deposit`; chỉ mục `appointments (hold_expires_at)` đổi điều kiện (migration mới).
- Lễ tân tạo lịch không có cọc, không đếm (BR-102.5).
- Test AC-720 (bắt buộc cọc không áp ở quầy), AC-724 đến AC-728, AC-731, AC-733, AC-727 (phần nhật ký, thư); `pnpm sync:openapi`, cập nhật link "Tham chiếu" của #9.

### Xong khi

- [ ] CI của PR xanh.
- [ ] Trên máy chỉ chạy theo mục "Test budget" của `datn-saas/CLAUDE.md`.
- [ ] AC của bước có test; test cũ của xác nhận lịch (AC-367 đến AC-376, AC-395) giữ kỳ vọng với lịch không cọc.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

### Tự quyết (ghi vào PR)

- Tên hàm; cách đếm 6 tháng (`Clock`, múi giờ chi nhánh hay UTC); thân `deposit`.
- Mọi chỗ code buộc khác đặc tả: sửa đặc tả và ghi vào PR.

## D6. Webhook: nhánh đúng hạn, trùng, E3

### Việc

- Route `POST /v1/payments/webhooks/{provider}` (controller công khai, đọc thân thô): kiểm chữ ký trước mọi truy vấn, schema, `provider`, `withPaymentRef`, rồi transaction `withTenant()` khóa lịch (`FOR UPDATE`) rồi `payments` (BR-102.21 đến BR-102.25).
- Nhánh `duplicate`, `PAYMENT_AMOUNT_MISMATCH`, nhánh đúng hạn (BR-102.27): `succeeded`, `paid_at`, `confirmed`, đặt chỗ `active`, `recordAppointmentChanged`, outbox `payment.succeeded`, nudge sau commit.
- Thư "Đã đặt lịch" cho lịch có cọc: thêm "Đã cọc" và "Còn trả ở tiệm" vào mẫu; cập nhật `mock/emails.ts` ở `datn-docs`.
- Không kiểm gói hết hạn, dùng thử, khóa (BR-102.30). Route vào danh sách miễn của bảng ca cô lập kèm lý do (BR-102.45).
- Nhánh muộn (BR-102.28, BR-102.29) chưa làm ở bước này: webhook gặp lịch không còn `awaiting_deposit` còn hạn trả 501 (thân lỗi `INTERNAL_ERROR`, chưa có mã `NOT_IMPLEMENTED`) và không ghi gì; D8 thay bằng hai nhánh.
- Migration thay check hiện có của `appointments` về `hold_expires_at` bằng check của ERD (`status not in ('held','awaiting_deposit') or hold_expires_at is not null`); sửa các world integration đang chèn `awaiting_deposit` không có `hold_expires_at`.
- Test AC-735 đến AC-738, AC-740, AC-741, AC-742 (phần dọn giữ chỗ), AC-759 (phần `payment.succeeded`); AC-737 và AC-738 là integration trên PostgreSQL thật, gọi thẳng route, không mock database; song song bằng nhiều kết nối thật.

### Xong khi

- [ ] CI của PR xanh.
- [ ] Trên máy chỉ chạy theo mục "Test budget" của `datn-saas/CLAUDE.md`: riêng AC-737 và AC-738 chạy đúng hai ca đó bằng `--grep`.
- [ ] AC của bước có test; webhook lặp 10 lần tuần tự và song song cho đúng 1 khoản `succeeded`, `version` + 1, 1 sự kiện, 1 thư.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

### Tự quyết (ghi vào PR)

- Tên module, file, hàm; cách đọc thân thô ở Nest; điểm dừng dùng để ép thứ tự trong test đồng thời.
- Mọi chỗ code buộc khác đặc tả: sửa đặc tả và ghi vào PR.

## D7. Đọc trạng thái và giả lập chuyển khoản

### Việc

- #1 `GET /v1/sites/{slug}/me/appointments/{id}/deposit` (`SiteGuard`, phiên khách, điều kiện `customer_id` ở repository, BR-102.20): hàm thuần `outcomeOf` ở `packages/shared` theo bảng của `api/payments.md`; `serverNow`, `holdExpiresAt`, `payment` (chỉ khi `waiting`), `simulator`, `paidVnd`, `contactEmail`, `appointment`, `rebook` (`{ variantIds } | null`, cùng dạng và cùng quy tắc với `rebook` của #4 Khách tự đổi, BR-101.12). `outcome` `refunded` để D8.
- #2 `POST …/deposit/simulate` chỉ đăng ký route khi `PAYMENT_SIMULATOR=true`; hàng đợi BullMQ `payment-webhook`: processor dựng thân, ký bằng `MockPaymentProvider`, gửi tới route #3 của chính API; `repeat` từ 1 đến 10.
- Script E3: `datn-saas/experiments/e3/run.ts`, `e3` ở `apps/api/package.json` (như `e5`), ghi `experiments/e3/result.json` (ngày, commit, bốn số đếm của hai chế độ; không có thời gian).
- Ví dụ Scalar cho #1 đến #3 và dữ liệu mẫu `lich-d1` đến `lich-d4` của bảng "Thử trong Scalar" (`api/payments.md`); `pnpm sync:openapi`, link "Tham chiếu" của #1 đến #3.
- Route #1 và #2 vào `ROUTES` của bảng ca cô lập; webhook vào `EXEMPT` kèm lý do.
- Test AC-730, AC-732, AC-739, AC-758 (phần route).

### Xong khi

- [ ] CI của PR xanh.
- [ ] Trên máy chỉ chạy theo mục "Test budget" của `datn-saas/CLAUDE.md`. Script E3 dựng stack nên chỉ chạy khi người dùng cho phép; kết quả ghi vào PR.
- [ ] AC của bước có test; thêm route mà không có ca cô lập làm AC-417 đỏ.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

### Tự quyết (ghi vào PR)

- Tên module, hàng đợi, biến môi trường địa chỉ gọi webhook của processor; số lần thử lại của việc `payment-webhook`.
- Mọi chỗ code buộc khác đặc tả: sửa đặc tả và ghi vào PR.

## D8. Tiền về muộn và hoàn cọc tự động

D8a (đợt song song 2) đã làm `RefundService.createAuto`, job `refund-pay`, thư "Hoàn cọc" không có giờ gợi ý và mã `deposit.refunded`. D8 làm phần còn lại: hai nhánh muộn của webhook, `outcome` `confirmed_late` và `refunded` của #1, giờ gợi ý và link đặt lại trong thư, và gọi `createAuto` từ nhánh hoàn đủ.

### Việc

- Webhook nhánh muộn: còn trống (BR-102.28, thử đặt chỗ cũ về `active` trong savepoint, bắt `23P01`) và hoàn đủ (BR-102.29: hết chỗ, hoặc lịch `cancelled` do khách hủy, không thử đặt lại chỗ); bỏ 501 của D6.
- `RefundService.createAuto(tx, { payment, trigger, amountVnd, actor })`: `refunds` `approved`, `idempotency_key`, nhật ký `deposit.refunded` (người là "Hệ thống" khi không có người), outbox `refund.approved`; `deposit.refunded` vào `AUDIT_ACTIONS` kèm nhãn và `auditDetail` (BR-102.36, BR-102.43).
- Job `refund-pay` (BullMQ, thử lại tối đa 5 lần): khóa dòng `refunds`, kiểm `status`, `provider.refund`, `done`, `done_at`, `provider_ref`, outbox `refund.done`.
- Thư "Hoàn cọc" (mẫu mới, cập nhật `mock/emails.ts`): số tiền, mã hoàn, "1 đến 3 ngày làm việc"; hoàn muộn kèm 3 giờ gần nhất (cùng hàm của `suggestions` ở 409) và link đặt lại (BR-102.39).
- #1 trả `outcome` `confirmed_late` và `refunded` kèm `refund`, `suggestions`.
- Test AC-742 (phần hủy), AC-743 đến AC-749, AC-759 (phần hoàn).

### Xong khi

- [ ] CI của PR xanh.
- [ ] Trên máy chỉ chạy theo mục "Test budget" của `datn-saas/CLAUDE.md`.
- [ ] AC của bước có test; test AC-737 và AC-738 của D6 vẫn xanh.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

### Tự quyết (ghi vào PR)

- Tên hàm, tên mẫu thư; cách tính 3 giờ gợi ý cho lịch nhiều mục; số lần và khoảng cách thử lại của `refund-pay`.
- Mọi chỗ code buộc khác đặc tả: sửa đặc tả và ghi vào PR.

## D9. Hoàn cọc khi hủy

### Việc

- Hàm `paidDepositOf(tx, appointmentId)` (tổng khoản `succeeded`) dùng chung (BR-102.35).
- #8 (khách hủy): mức hoàn theo `refund_rules` đã chốt và `refundPercentOf` (BR-102.33), `RefundService.createAuto` với `trigger = 'customer_cancel'`, người là "Hệ thống".
- Lễ tân hủy (#12) và duyệt nghỉ phép (cách `cancel`): hoàn 100% cọc đã trả với `trigger = 'tenant_cancel'`, người là người làm (BR-102.34); qua module `AppointmentChanges` để một chỗ cho cả hai.
- Không đến (tay, job) không đổi gì về cọc.
- #5 và danh sách (#4) trả `depositPaidVnd`; `cancelPreview` mới (BR-102.40); #2 của lễ tân và #7 của nghỉ phép trả `depositPaidVnd`; sự kiện `appointment.cancelled` mang `depositPaidVnd`, `refundPercent`, `refundVnd`; thư "Bạn đã hủy lịch" và thư hủy của cơ sở nêu số tiền hoàn.
- Sửa kỳ vọng các test cũ theo đặc tả: AC-613, AC-647, AC-518, AC-682.
- Test AC-734, AC-750 đến AC-757; ca cô lập cho #8 với khoản cọc.

### Xong khi

- [ ] CI của PR xanh.
- [ ] Trên máy chỉ chạy theo mục "Test budget" của `datn-saas/CLAUDE.md`.
- [ ] AC của bước có test; test cũ chỉ đổi đúng các kỳ vọng nêu trên.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

### Tự quyết (ghi vào PR)

- Tên hàm; chỗ đặt `paidDepositOf`; cách nêu số tiền trong thư.
- Mọi chỗ code buộc khác đặc tả: sửa đặc tả và ghi vào PR.

## D10. Web: MH-15

D10a (đợt song song 2) đã dựng MH-15 theo hợp đồng, kèm `e2e/deposit-shots.spec.ts` chặn #1, #2 bằng `page.route`. D10b: MH-12 chuyển sang MH-15 khi thân #9 có `deposit`, AC-760 chạy API thật (sau D7), giờ gợi ý và "Chọn giờ khác" của MH-15 mở MH-12 với đúng biến thể theo `rebook` của #1, và sửa chữ phụ của thanh dưới MH-12 bị cắt ở 390.

### Việc

- Route `/book/pay?appointment=` trong nhóm `(site)`, ngoài khung đặt lịch (cơ sở hết gói vẫn xem được, `noindex`); MH-12 chuyển tới đây khi thân #9 có `deposit` (thay mục lịch sử).
- Khối giữ chỗ (`HoldBanner`), QR từ `qrPayload`, ba dòng chép, dòng trạng thái; hỏi #1 mỗi 3 giây bằng TanStack Query (`refetchInterval`, dừng ở trạng thái cuối, tạm dừng khi thẻ ẩn); đếm ngược theo `serverNow`. Ở `expired` và `cancelled` hỏi tiếp tới 30 phút sau `holdExpiresAt` rồi ngừng, hiện "Tiệm sẽ gửi email khi nhận được tiền." và nút "Kiểm tra lại" (một lần hỏi mỗi lần bấm); mở lại sau mốc thì hỏi một lần.
- Các trạng thái `confirmed`, `confirmed_late`, `refunded` (kèm giờ gợi ý, "Đang hoàn"), `expired`, `cancelled`, lỗi 401, 404, 5xx; nút "Giả lập chuyển khoản" và "Tùy chọn demo" khi `simulator`.
- Chữ ở `messages/*.json`; test thành phần cho từng `outcome` và từng lỗi bằng MSW (AC-761); Playwright với axe (AC-762); AC-760; ca "Kiểm tra lại" (AC-768).
- **So với bản vẽ:** `e2e/deposit-shots.spec.ts` chụp ba trạng thái của `KhachTraCoc.dc.html` cùng `confirmed_late`, `expired`, `cancelled`, 1440×900 và 390×844, sáng và tối; ảnh ở `apps/web/.shots/`, không commit; mở từng ảnh, so với bản vẽ; chỗ khác do bảng "Bản vẽ và đặc tả" không phải lỗi.

### Xong khi

- [ ] CI của PR xanh.
- [ ] Trên máy chỉ chạy theo mục "Test budget" của `datn-saas/CLAUDE.md`.
- [ ] AC-760 đến AC-762 và AC-768 có test.
- [ ] Ảnh chụp đã so với bản vẽ ở hai khổ, hai theme.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn, nhất là chỗ khác bản vẽ.

### Tự quyết (ghi vào PR)

- Cách dựng QR (thư viện hay tự vẽ); chu kỳ hỏi khi thẻ ẩn.
- Mọi chỗ khác bản vẽ ngoài bảng "Bản vẽ và đặc tả" của trang màn hình.

## D11. Web: MH-49 và MH-18

D11a (đợt song song 2) đã làm MH-49 và AC-763. D11b (đợt song song 3) đã làm MH-18 và AC-764, tách từ commit hợp đồng `cancelPreview` của D9.

### Việc

- MH-49 (`screens/customer-changes.md`, mục 8 đến 13): ô K, cọc bắt buộc, ba bậc hoàn (giờ của hai bậc đầu, phần trăm của ba bậc), ví dụ theo giá trị gõ, lỗi thứ tự bậc, thanh "Chưa lưu"; #9, #10 mở rộng. Bản vẽ `ChinhSach.dc.html`.
- MH-18: "Đã cọc" và "Chờ cọc" ở bảng thông tin, khối tiền trong hộp hủy theo `cancelPreview` mới (bốn dạng: hoàn một phần, hoàn đủ, không hoàn, chưa trả cọc), toast sau hủy nêu số tiền hoàn; MH-17 chỉ ghi "đã cọc" khi `depositPaidVnd` lớn hơn 0. Bản vẽ `KhachChiTietLich.dc.html`.
- Chữ ở `messages/*.json`; test thành phần bằng MSW; thêm ca axe vào spec e2e có sẵn của hai màn (AC-763, AC-764).
- **So với bản vẽ:** thêm ca chụp vào `e2e/customer-changes-shots.spec.ts` cho MH-49 (có nhóm hoàn cọc) và MH-18 (hộp hủy có cọc), hai khổ, hai theme; so với bản vẽ như ở D2.

### Xong khi

- [ ] CI của PR xanh.
- [ ] Trên máy chỉ chạy theo mục "Test budget" của `datn-saas/CLAUDE.md`.
- [ ] AC-763 và AC-764 có test.
- [ ] Ảnh chụp đã so với bản vẽ ở hai khổ, hai theme.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

### Tự quyết (ghi vào PR)

- Cách tính ví dụ của ba bậc khi giá trị chưa hợp lệ; chữ lỗi thứ tự bậc.
- Mọi chỗ khác bản vẽ ngoài hai bảng "Bản vẽ và đặc tả".

## D12. Web: MH-28, MH-40 và e2e đặt cọc

D12a (đợt song song 3) đã làm MH-28, MH-40 và test thành phần của AC-765. D12b làm phần nhật ký của AC-765 và e2e `deposit.spec.ts` (AC-766, AC-767).

### Việc

- MH-28 (bảng chi tiết và hộp hủy, `screens/front-desk.md`): "Đã cọc" khi `depositPaidVnd` lớn hơn 0, "Chờ cọc" khi `awaiting_deposit`, câu hoàn 100% cọc đã trả hay "Lịch này chưa có cọc đã trả."
- MH-40 (`screens/leave.md`): dòng phụ "đã cọc", câu của trạng thái `done`, hộp "Hủy và báo khách" theo cọc đã trả.
- e2e `deposit.spec.ts` (AC-766, AC-767): cơ sở tạo bằng đăng ký, dữ liệu riêng, simulator bật; đặt Nhuộm có cọc, nhập mã từ Mailpit, "Giả lập chuyển khoản"; một lịch hết giữ chỗ rồi giả lập; một lịch bị đặt trùng rồi giả lập (hoàn); một khách có hai lịch `no_show` dựng thẳng bị bắt buộc cọc. Test thành phần cho hai màn (AC-765).
- **So với bản vẽ:** hai màn đã có ảnh chụp ở spec có sẵn; thêm ca có cọc, so với bản vẽ `LeTanChiTiet` và `NghiPhepXuLy` ở hai khổ, hai theme.

### Xong khi

- [ ] CI của PR xanh.
- [ ] Trên máy chỉ chạy theo mục "Test budget" của `datn-saas/CLAUDE.md`: `deposit.spec.ts` là e2e dựng stack nên chỉ chạy đúng file đó khi người dùng cho phép.
- [ ] AC-765 đến AC-767 có test.
- [ ] Mục "Tự quyết" trong PR liệt kê mọi chỗ tự chọn.

### Tự quyết (ghi vào PR)

- Cách dựng lịch hết giữ chỗ và lịch trùng trong e2e (đẩy `Clock` hay ghi thẳng dòng); chỗ khác bản vẽ.
- Mọi chỗ code buộc khác đặc tả: sửa đặc tả và ghi vào PR.

## Prompt

Prompt của từng bước D1 đến D12 viết ở PR của bước liền trước, như các kế hoạch khác.

## Việc ngoài kế hoạch, chờ quyết định

- Provider thật (payOS, VietQR có callback); khách chuyển sai số tiền; webhook báo thiếu hay thừa.
- Cọc cho lịch tạo ở quầy; lễ tân thu cọc tại quầy; hóa đơn trừ cọc (BR-22), cọc thừa vào ví.
- Ghi sổ cái từ `payment.succeeded` và `refund.done` (BT4).
- Hoàn thủ công có lý do và quản lý duyệt (BR-28, MH-34); xử lý khoản hoàn lỗi hết lần thử.
- Nút "Trả cọc" ở MH-17 và MH-18 cho lịch chờ cọc; thư nhắc trả cọc.
- Mức hoàn cọc ở MH-11 và bước Xác nhận của MH-12 (cần `refundRules` ở #5 của trang đặt lịch).
- Gom `money`, `WEEKDAYS`, `firstName` của các file thư về `apps/api/src/mail/format.ts`; làm cùng PR coding-standards.
- Ở D10b, tách `pay-screen.tsx` mỗi trạng thái một file.
