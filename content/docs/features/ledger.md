---
title: Sổ cái
description: Sổ cái kép chỉ thêm, gồm dấu, tài khoản, bút toán của cọc, hoàn, thu hóa đơn, cọc thừa, cọc bị giữ, nạp và rút ví, bán gói, dùng buổi, hoàn gói, hoàn tiền thủ công và đảo buổi gói; ghi cùng transaction với nghiệp vụ, chống ghi hai lần, bất biến E4.
---

## Phạm vi

| Có trong tính năng này | Ở tính năng khác |
|---|---|
| Bảng `ledger_accounts`, `ledger_transactions`, `ledger_entries`; trigger chỉ thêm, tổng bằng 0 lúc commit | Nghiệp vụ của gói liệu trình (bán, dùng buổi, hết hạn, hoàn gói, BR-26, BR-27): [Gói liệu trình](./packages.md) |
| Hàm ghi sổ chung, ghi cùng transaction với nghiệp vụ ([T-25](../decisions/t25-ledger-in-transaction.md)) | Hoa hồng, `commission_payable` (BR-40 đến BR-42): Hoa hồng |
| Bút toán của cọc, hoàn cọc, tiền về muộn, thu xong hóa đơn, cọc thừa, cọc bị giữ, nạp ví, rút ví, bán gói, dùng buổi gói, hoàn gói, hoàn tiền thủ công và đảo buổi gói (BR-104.21) | Yêu cầu, duyệt, từ chối hoàn tiền (BR-28, MH-34): [Hoàn tiền](./refunds.md) |
| Chống ghi hai lần theo khóa idempotency suy từ nghiệp vụ | Báo cáo doanh thu, tiền thu vào, tiền trả trước còn giữ (BR-45, BR-46): Báo cáo |
| Bất biến E4: 5.000 thao tác ngẫu nhiên | API đọc sổ chung: sổ ví của một khách ở [API Ví](../api/wallet.md#4-sổ-ví) |

Sổ cái là việc của mọi cơ sở, mọi gói Sapio: bút toán luôn được ghi (BR-87 chỉ khóa các thao tác của ví, [Ví](./wallet.md)).

## Để sau

| Việc | Vì sao để sau | Làm cùng |
|---|---|---|
| `commission_payable` và `commission_period_id` (BR-42) | Chưa có hoa hồng; cột có sẵn, để rỗng | Hoa hồng (MH-56) |
| Tách `cash` theo phương thức hay chi nhánh | Phương thức đọc từ `payments`, chi nhánh từ hóa đơn và lần nạp | Báo cáo |
| Bảng số dư tổng hợp | Số dư tính bằng tổng bút toán là đủ cho quy mô đồ án | |

## Hạn chế

| Hạn chế | Hệ quả |
|---|---|
| "Không đến" không hoàn tác được (BR-100.49, BR-101.50) | Cọc bị giữ không có bút toán đảo; `reverses_entry_id` chỉ dùng cho đảo buổi gói (BR-107.15) |
| Hoàn tiền thủ công một phần không đảo từng bút toán (BR-107.14) | `invoice_paid` giữ nguyên; `invoice_refunded` là giao dịch mới theo số tiền hoàn |
| Không có bút toán cho tiền đã ghi trước khi có sổ | Khoản `succeeded`, khoản hoàn và hóa đơn `paid` có từ trước không có bút toán, nên E4 và số dư sổ chỉ đúng với dữ liệu ghi sau migration (BR-104.18); dữ liệu dev dựng lại bằng `db:seed -- --reset` |
| Một tài khoản `cash` cho cả cơ sở | Tiền mặt, thẻ, chuyển khoản không tách trong sổ; đọc `payments` |
| Khoản hoàn `done` do job `refund-pay` ghi, sau commit của lúc tạo (BR-102.37) | Giữa `approved` và `done` tiền nằm ở `refund_payable`, chưa rời `cash` (BR-104.5) |
| Kết quả E4 5.000 thao tác ở `experiments/e4/result.json` gồm chín điều và chưa có thao tác gói liệu trình | Thao tác gói và điều 10 được kiểm ở bản 300 thao tác (`pnpm test:integration`); bản 5.000 chạy lại khi người dùng yêu cầu |

## Khái niệm

| Tên | Trong code | Nghĩa |
|---|---|---|
| Sổ cái | `ledger_*` | Ba bảng chỉ thêm: tài khoản, giao dịch, bút toán |
| Tài khoản | `ledger_accounts` | Một dòng cho mỗi `(kind, khách, nhân viên, gói)`; ví của khách có hai tài khoản |
| Giao dịch | `ledger_transactions` | Một việc nghiệp vụ, có `kind`, nguồn (`ref_type`, `ref_id`) và khóa idempotency |
| Bút toán | `ledger_entries` | Một dòng của giao dịch: tài khoản và số tiền có dấu (nợ dương, có âm) |
| Số dư tự nhiên | `naturalBalance(kind, sum)` | Số dư đọc theo bản chất của tài khoản: `cash`, `promotion` là tổng; tài khoản còn lại là số đối của tổng (BR-104.1) |
| Hàm ghi sổ | `LedgerService.post` | Nơi duy nhất ghi `ledger_*`; nhận bút toán đã dựng bằng hàm thuần (BR-104.2) |
| Cọc của khách | `customer_deposit` | Tiền khách đã trả mà cơ sở chưa dùng, chưa hoàn, chưa giữ (BR-104.3) |
| Cọc bị giữ | `deposit_forfeited` | Tiền cọc cơ sở giữ vì khách không đến hay hủy muộn (BR-104.8) |
| Tiền tặng | `promotion` | Chi phí của phần tiền tặng khi nạp ví (BR-105.3) |
| Doanh thu hoãn | `deferred_revenue` | Tiền một gói đã thu, chưa là doanh thu; mỗi gói của khách một tài khoản, giảm dần khi dùng buổi (BR-106.12, BR-106.13) |
| Phần giữ của gói | `package_forfeited` | Phần tiền chưa dùng mà cơ sở giữ khi hoàn gói; không tính vào doanh thu (BR-106.14) |

## Quy tắc

### Dấu, tài khoản, nơi ghi (BR-104.1 đến BR-104.3)

| Mã | Quy tắc |
|---|---|
| BR-104.1 | **Dấu.** Nợ là số dương, có là số âm; tổng các bút toán của một giao dịch bằng 0. Số dư tự nhiên của `cash` và `promotion` là tổng bút toán; của mọi tài khoản còn lại là số đối của tổng. **Số dư ví bằng số đối của tổng bút toán** của tài khoản ví, nên nạp ví ghi số âm vào tài khoản ví và số dư ví tăng. Không có cột số dư; không thao tác nào sửa số dư (BR-20) |
| BR-104.2 | **Ghi cùng transaction.** Mọi đường đổi tiền ở BR-104.10 gọi `LedgerService.post` trong `tx` của chính nghiệp vụ, không ghi từ handler outbox. Ghi sổ lỗi thì cả nghiệp vụ lùi (500 `INTERNAL_ERROR`, như BR-63.8). Sự kiện outbox `payment.succeeded`, `refund.done`, `invoice.paid` giữ nguyên cho hoa hồng và thư; handler của chúng không ghi sổ ([T-25](../decisions/t25-ledger-in-transaction.md)). Domain dựng bút toán bằng hàm thuần (không import Nest hay Drizzle); `post` chỉ kiểm, tìm hay tạo tài khoản và `INSERT` |
| BR-104.3 | **Tài khoản.** `kind` thuộc: `cash` (mọi tiền thật vào và ra, mọi phương thức), `customer_wallet_real`, `customer_wallet_bonus` (ví của khách, tiền thật và tiền tặng), `customer_deposit` (tiền khách đã trả, chưa dùng), `deposit_forfeited` (cọc bị giữ), `promotion` (tiền tặng), `revenue`, `refund_payable` (khoản hoàn đã tạo, chưa chi), `deferred_revenue` (tiền một gói đã thu, chưa là doanh thu, BR-106.12), `package_forfeited` (phần tiền chưa dùng mà cơ sở giữ khi hoàn gói, BR-106.14) và `commission_payable` (chưa dùng ở bước này). Tài khoản hệ thống (`cash`, `customer_deposit`, `deposit_forfeited`, `promotion`, `revenue`, `refund_payable`, `package_forfeited`) mỗi cơ sở một dòng; tài khoản ví mỗi khách hai dòng, có `customer_id`; tài khoản `deferred_revenue` mỗi gói của khách một dòng, có `customer_id` và `customer_package_id`. Dòng tài khoản được tạo khi cần bằng `INSERT … ON CONFLICT DO NOTHING` và không bao giờ sửa hay xóa |

### Bút toán theo nghiệp vụ (BR-104.4 đến BR-104.9, BR-104.20, BR-104.21)

| Mã | Quy tắc |
|---|---|
| BR-104.4 | **Tiền về chưa dùng** (`kind = payment_received`, khóa `payment_received\|{payment_id}`): nợ `cash`, có `customer_deposit`, bằng `payments.amount_vnd`, cùng transaction với việc khoản thành `succeeded`. Áp cho: cọc về đúng hạn và muộn, kể cả khi hoàn đủ (BR-102.27 đến BR-102.29); khoản chuyển khoản của hóa đơn về cho lần thu đã hủy hay khi hóa đơn đã `paid` (BR-103.28); khoản chuyển khoản của lần nạp ví đã hủy (BR-105.6). Khoản của lần thu hóa đơn và của lần nạp còn hiệu lực không đi qua đây: chúng ghi ở BR-104.6 và BR-105.5 |
| BR-104.5 | **Hoàn.** Khoản hoàn tạo ở `approved` (BR-102.36, BR-102.38, BR-103.28): `refund_approved`, nợ `customer_deposit`, có `refund_payable`, bằng `refunds.amount_vnd`, khóa `refund_approved\|{refund_id}`, cùng transaction với việc tạo khoản hoàn. Hoàn xong (`done`, BR-102.37): `refund_paid`, nợ `refund_payable`, có `cash`, khóa `refund_paid\|{refund_id}`, cùng transaction với việc đặt `done`. Giữa hai bước tiền nằm ở `refund_payable`: không còn là cọc của khách, chưa rời `cash`. Khoản hoàn tiền thủ công bằng chuyển khoản (BR-107.11) tạo ở `approved` với `invoice_refunded` (nợ `revenue`, có `refund_payable`, BR-104.21) thay cho `refund_approved`, rồi `done` dùng cùng `refund_paid` |
| BR-104.6 | **Thu xong hóa đơn** (`invoice_paid`, khóa `invoice_paid\|{invoice_id}`), trong transaction của BR-103.30: nợ `cash` bằng tổng các khoản tiền mặt, thẻ và chuyển khoản; nợ `customer_wallet_real` và `customer_wallet_bonus` bằng phần ví thật và tặng của khoản `wallet` (BR-105.9); nợ `customer_deposit` bằng `deposit_vnd` của hóa đơn (cọc đã trừ vào hóa đơn); có `revenue` bằng tổng sau giảm (`total_vnd`). Hàm dựng đòi `cash + ví thật + ví tặng + cọc = tổng sau giảm`, không thì lỗi lập trình (không ghi). Dòng bằng 0 bỏ đi; hóa đơn không có dòng nào khác 0 (tổng 0 và không cọc) thì không có giao dịch. Phần ví tính bằng khoản `wallet` lúc ghi, kể cả khi lần thu chờ chuyển khoản (BR-105.10) |
| BR-104.7 | **Cọc thừa** (`deposit_excess`, khóa `deposit_excess\|{invoice_id}`), cùng transaction với BR-104.6 khi `invoices.deposit_excess_vnd` lớn hơn 0 (BR-105.13): nợ `customer_deposit`, có `customer_wallet_real`, bằng phần thừa. Sau BR-104.6 và BR-104.7, `customer_deposit` của lịch đó đã trả hết số cọc đã nhận |
| BR-104.8 | **Cọc bị giữ** (`deposit_forfeited`, khóa `deposit_forfeited\|{payment_id}`): nợ `customer_deposit`, có `deposit_forfeited`. Hai đường: (a) lịch thành `no_show` bằng tay (BR-100.49) hay bằng job (BR-101.49): toàn bộ cọc đã trả (BR-102.35); (b) khách tự hủy (BR-102.34): phần cọc không hoàn, `cọc đã trả − khoản hoàn` (BR-102.33), khi lớn hơn 0, cùng transaction với `refund_approved` của lần hủy đó (nếu có). Cơ sở hủy hoàn 100% nên không có phần giữ. Lịch chưa trả cọc không có bút toán nào. Mỗi khoản cọc có tối đa một giao dịch giữ |
| BR-104.9 | **Ví.** Nạp ví (`wallet_topup`): nợ `cash` bằng số nạp và nợ `promotion` bằng tiền tặng, có `customer_wallet_real` và `customer_wallet_bonus`; rút ví (`wallet_withdrawal`): nợ `customer_wallet_real`, có `cash`. Chi tiết, khóa và điều kiện ở BR-105.5 và BR-105.12 |
| BR-104.20 | **Gói liệu trình.** Bán gói (`package_sold`): nợ `cash` bằng giá gói, có `deferred_revenue` của gói của khách đó; dùng một buổi (`package_session_used`): nợ `deferred_revenue`, có `revenue` bằng doanh thu của buổi (giá gói chia số buổi, buổi cuối nhận phần lẻ, BR-26); hoàn gói (`package_refunded`): nợ `deferred_revenue` bằng phần còn lại, có `cash` bằng số hoàn và có `package_forfeited` bằng phần giữ. Mỗi giao dịch cùng transaction với nghiệp vụ của nó (BR-104.2). Hết hạn gói không ghi bút toán. Buổi đã dùng bị đảo nguyên vẹn khi trả lại (BR-104.21), nên doanh thu các buổi chưa trả vẫn bằng giá gói khi dùng hết. Chi tiết, khóa và điều kiện ở BR-106.12 đến BR-106.14, BR-106.21 và BR-106.27 |
| BR-104.21 | **Hoàn tiền thủ công và đảo buổi.** Duyệt yêu cầu hoàn tiền (`invoice_refunded`, khóa `invoice_refunded\|{refund_id}`, nguồn `refund`): nợ `revenue` bằng số hoàn; có `cash` (tiền mặt, thẻ), có `customer_wallet_real` và `customer_wallet_bonus` (ví, tách theo BR-107.10), hay có `refund_payable` (chuyển khoản; `refund_paid` ghi khi `done`). Trả lại buổi gói (`package_session_reversed`, khóa `package_session_reversed\|{refund_id}`, nguồn `refund`): đảo nguyên vẹn giao dịch `package_session_used` của buổi, mỗi bút toán có số tiền đối và `reverses_entry_id` (BR-104.12): nợ `revenue`, có `deferred_revenue` của gói. Cả hai ghi cùng transaction với việc duyệt (BR-104.2), `occurred_at` là giờ duyệt (BR-45). Chi tiết ở BR-107.14, BR-107.15 |

Bảng tóm tắt (nợ dương, có âm; mỗi dòng có ví dụ số ở mục sau):

| Nghiệp vụ | `kind` | Nợ (+) | Có (−) |
|---|---|---|---|
| Cọc về; tiền về cho lần thu hay lần nạp đã hủy | `payment_received` | `cash` | `customer_deposit` |
| Khoản hoàn được tạo (`approved`) | `refund_approved` | `customer_deposit` | `refund_payable` |
| Hoàn xong (`done`) | `refund_paid` | `refund_payable` | `cash` |
| Thu xong hóa đơn | `invoice_paid` | `cash`, `customer_wallet_real`, `customer_wallet_bonus`, `customer_deposit` (cọc đã trừ) | `revenue` (tổng sau giảm) |
| Cọc thừa của hóa đơn | `deposit_excess` | `customer_deposit` | `customer_wallet_real` |
| Cọc bị giữ (không đến, hủy muộn: phần không hoàn) | `deposit_forfeited` | `customer_deposit` | `deposit_forfeited` |
| Nạp ví; tiền tặng kèm | `wallet_topup` | `cash`; `promotion` | `customer_wallet_real`; `customer_wallet_bonus` |
| Rút ví | `wallet_withdrawal` | `customer_wallet_real` | `cash` |
| Bán gói | `package_sold` | `cash` | `deferred_revenue` (của gói) |
| Dùng một buổi gói | `package_session_used` | `deferred_revenue` (của gói) | `revenue` |
| Hoàn gói; phần giữ | `package_refunded` | `deferred_revenue` (phần còn lại của gói) | `cash` (số hoàn); `package_forfeited` (phần giữ) |
| Duyệt hoàn tiền thủ công (tiền mặt, thẻ; ví; chuyển khoản) | `invoice_refunded` | `revenue` | `cash`; `customer_wallet_real` và `customer_wallet_bonus`; `refund_payable` |
| Trả lại buổi gói (đảo nguyên vẹn) | `package_session_reversed` | `revenue` | `deferred_revenue` (của gói) |

### Mọi đường đổi tiền, chống ghi hai lần (BR-104.10, BR-104.11)

| Mã | Quy tắc |
|---|---|
| BR-104.10 | **Các đường ghi sổ**, và không đường nào khác: webhook cọc (`confirmed`, `confirmed_late`, `refunded`); webhook khoản hóa đơn (`collected` ghi BR-104.6, `refunded` ghi BR-104.4); thu hóa đơn không chuyển khoản và "Hoàn tất" khi còn phải thu 0; webhook lần nạp (`collected` ghi BR-105.5, `refunded` ghi BR-104.4); webhook lần bán gói (`collected` ghi BR-106.12, `refunded` ghi BR-104.4); `RefundService.createAuto` (BR-104.5); `RefundPayService` khi đặt `done` (BR-104.5); `AppointmentChanges.cancel` (phần giữ, BR-104.8); đánh dấu "không đến" của lễ tân và của job (BR-104.8); nạp ví bằng tiền mặt và thẻ; rút ví; bán gói bằng tiền mặt và thẻ (BR-106.12); trừ buổi gói lúc hóa đơn thu xong, ở thu không chuyển khoản, "Hoàn tất" và webhook `collected` (BR-106.13); hoàn gói (BR-106.14); duyệt hoàn tiền thủ công và duyệt trả lại buổi gói (BR-104.21). Không ghi sổ: khoản `pending`; hủy lần thu, lần nạp hay lần bán gói (khoản `pending` thành `cancelled`); hết hạn giữ chỗ (khoản cọc giữ `pending`); `appointments.deposit_vnd` (số phải trả, chưa là tiền); chọn buổi gói và giữ buổi; gói hết hạn hay gia hạn; tạo và từ chối yêu cầu hoàn tiền (chưa có tiền đổi chỗ). Bút toán đảo chỉ có ở trả lại buổi gói (BR-104.21): không đường nào khác đảo lại một bút toán đã ghi |
| BR-104.11 | **Chống ghi hai lần.** Mỗi giao dịch có `idempotency_key` suy từ loại nghiệp vụ và id nguồn, duy nhất theo cơ sở: `payment_received\|{payment_id}`, `refund_approved\|{refund_id}`, `refund_paid\|{refund_id}`, `invoice_paid\|{invoice_id}`, `deposit_excess\|{invoice_id}`, `deposit_forfeited\|{payment_id}`, `wallet_topup\|{topup_id}`, `wallet_withdrawal\|{withdrawal_id}`, `package_sold\|{sale_id}`, `package_session_used\|{usage_id}`, `package_refunded\|{refund_id}`, `invoice_refunded\|{refund_id}`, `package_session_reversed\|{refund_id}`. `post` gặp khóa đã có thì không ghi gì và báo `written = false`; khóa đã có mà bút toán khác thì lỗi lập trình. Lớp thứ nhất là trạng thái nghiệp vụ (khoản đã `succeeded` thì `duplicate`, BR-102.25): khóa idempotency là lớp thứ hai |

### Chỉ thêm, tổng bằng 0, cô lập (BR-104.12 đến BR-104.15)

| Mã | Quy tắc |
|---|---|
| BR-104.12 | **Chỉ thêm** (quy tắc 6). `app_user` có `SELECT` và `INSERT` trên ba bảng, không có `UPDATE`, `DELETE`, `TRUNCATE`; riêng `ledger_accounts` có thêm `UPDATE (kind)`, chỉ để `SELECT … FOR UPDATE` khóa được dòng ví (BR-105.14, PostgreSQL đòi quyền `UPDATE` trên ít nhất một cột). Trigger chặn mọi `UPDATE` với mọi role (SQLSTATE `LG001`), nên quyền `UPDATE (kind)` không sửa được gì. Trigger chặn `DELETE` trừ khi `current_user = 'datn_owner'` (dọn dữ liệu mẫu, xóa cơ sở). Cột `reverses_entry_id` trỏ bút toán bị đảo: bút toán đảo có số tiền đối của bút toán gốc, mỗi bút toán bị đảo tối đa một lần (chỉ mục duy nhất) và cùng cơ sở. Điều chỉnh luôn bằng bút toán đảo, không sửa |
| BR-104.13 | **Kiểm lúc commit** bằng constraint trigger hoãn: tổng `amount_vnd` của mỗi giao dịch bằng 0 (`LG002`); mỗi giao dịch có ít nhất hai bút toán (`LG003`); tổng bút toán của một tài khoản ví hay `deferred_revenue` không dương, tức số dư không âm (`LG004`). Cả ba tính trên các dòng đã commit cộng dòng của chính transaction, theo thứ tự `LG003`, `LG002`, `LG004` (một bút toán lẻ luôn lệch tổng, nên ra `LG003`). `check (amount_vnd <> 0)` chặn bút toán 0 |
| BR-104.14 | **Số nguyên.** `amount_vnd` là `bigint` đồng (quy tắc 1). Hàm dựng bỏ bút toán bằng 0 trước khi ghi; giao dịch không còn bút toán nào thì không ghi và không dùng khóa idempotency |
| BR-104.15 | **Cô lập.** Ba bảng có `tenant_id`, RLS ENABLE và FORCE, khóa ngoại kèm `tenant_id` (tài khoản, giao dịch, bút toán, khách, nhân viên); `isolation-world.ts` có dòng của hai cơ sở; `ledger_accounts` có chỉ mục duy nhất `(tenant_id, kind, customer_id, staff_resource_id, customer_package_id)` coi `NULL` là bằng nhau |

### Khóa, đọc, dữ liệu có trước, E4 (BR-104.16 đến BR-104.19)

| Mã | Quy tắc |
|---|---|
| BR-104.16 | **Khóa.** Tài khoản hệ thống không bị khóa: ghi sổ chỉ thêm dòng, nên hai transaction ghi cùng lúc không chờ nhau. Ngoại lệ: lần đầu một cơ sở tạo một tài khoản hệ thống, transaction khác cùng tạo tài khoản đó phải chờ chỉ mục duy nhất tới khi bên kia commit; chỉ xảy ra một lần cho mỗi tài khoản. Chỉ dòng tài khoản ví bị khóa (`FOR UPDATE`), sau lịch, hóa đơn, lần thu, khoản và dòng `customer_packages` (BR-105.14, BR-106.30). Tài khoản `deferred_revenue` của một gói không bị khóa: bút toán vào nó ghi dưới khóa dòng gói |
| BR-104.17 | **Đọc.** Bước này không có endpoint đọc sổ chung. Số dư và sổ của một khách đọc qua [API Ví](../api/wallet.md) (#3, #4); báo cáo (BR-45, BR-46) đọc sổ ở bước Báo cáo |
| BR-104.18 | **Dữ liệu có trước.** Migration chỉ tạo ba bảng: không kiểm dữ liệu cũ, không dựng lại sổ. Tiền ghi trước khi có sổ không có bút toán (mục "Hạn chế"). Dữ liệu dev dựng lại bằng `db:seed -- --reset` sau khi migrate; dữ liệu mẫu ở `seed.ts` và test đi qua đúng các đường của BR-104.10 |
| BR-104.19 | **E4.** Test thuộc tính chạy 5.000 thao tác ngẫu nhiên trên PostgreSQL thật (bản 300 thao tác ở `pnpm test:integration`, bản đủ bằng `pnpm --filter @datn/api e4`, kết quả ở `experiments/e4/result.json`). Thao tác: cọc về đúng hạn, muộn và hết chỗ; khách hủy và cơ sở hủy; không đến; hoàn xong; thu hóa đơn (tiền mặt, thẻ, ví, kết hợp, chuyển khoản, đổi phương thức, tiền về muộn); cọc thừa; nạp ví (ba phương thức, hủy, tiền về muộn); rút ví; bán gói (ba phương thức, hủy, tiền về muộn); dùng buổi gói (thu thường, có chuyển khoản, "Hoàn tất" tổng 0); hoàn gói; tạo, duyệt và từ chối yêu cầu hoàn tiền (tiền mặt, thẻ, ví nhiều lần, chuyển khoản kể cả nhà cung cấp lỗi rồi thử lại); trả lại buổi gói và dùng lại buổi đã trả. Sau **mỗi** thao tác phải đúng mười điều ở bảng dưới; số lần sai bằng 0 |

Mười điều của E4 (`σ(x)` là tổng bút toán của tài khoản `x`):

| # | Bất biến |
|---|---|
| 1 | Tổng mọi bút toán của cơ sở bằng 0, và tổng của từng giao dịch bằng 0 |
| 2 | Không ví nào âm: `σ(customer_wallet_real) ≤ 0` và `σ(customer_wallet_bonus) ≤ 0` của mọi khách; số dư khả dụng (trừ phần đang giữ, BR-105.1) không âm |
| 3 | `cash` = tổng khoản `succeeded` không phải `wallet` (kể cả khoản bán gói) − tổng khoản hoàn `done` của khoản không phải `wallet` (tự động và thủ công) − tổng khoản rút ví − tổng số hoàn của `package_refunds` |
| 4 | `refund_payable` (số dư tự nhiên) = tổng khoản hoàn `approved` chưa `done` (tự động và thủ công) |
| 5 | `customer_deposit` (số dư tự nhiên) = tổng, qua mọi khoản cọc `succeeded` và khoản của lần thu, lần nạp hay lần bán gói đã hủy, của (số tiền − khoản hoàn tự động − phần cọc bị giữ − cọc trừ vào hóa đơn `paid` − cọc thừa đã vào ví); khoản hoàn thủ công không thuộc khoản cọc nên không có mặt |
| 6 | `revenue` (số dư tự nhiên) = tổng `total_vnd` của hóa đơn `paid` + tổng `revenue_vnd` của `package_usages` chưa trả lại − tổng `amount_vnd` của khoản hoàn tiền thủ công `approved` và `done`; `deposit_forfeited` = tổng phần cọc giữ |
| 7 | Ví thật của một khách = tổng nạp + tổng cọc thừa − phần thật đã trả bằng ví − tổng rút + tổng `wallet_real_vnd` của khoản hoàn thủ công `done`; ví tặng = tổng tiền tặng − phần tặng đã trả + tổng `wallet_bonus_vnd` của khoản hoàn thủ công `done` |
| 8 | `promotion` = tổng tiền tặng của lần nạp `succeeded` |
| 9 | Mỗi hóa đơn `paid` có đúng một `invoice_paid` (trừ hóa đơn tổng 0 không cọc), mỗi khoản cọc hay khoản của lần thu hay lần nạp đã hủy `succeeded` đúng một `payment_received`, mỗi lần nạp `succeeded` đúng một `wallet_topup`, mỗi khoản hoàn tự động `approved` đúng một `refund_approved`, mỗi khoản hoàn thủ công bằng tiền `approved` hay `done` đúng một `invoice_refunded`, mỗi khoản hoàn chuyển khoản `done` và mỗi khoản hoàn tự động `done` đúng một `refund_paid` (khoản `done` ngay của tiền mặt, thẻ, ví không có `refund_paid`), mỗi dòng `package_usages` đã trả lại đúng một `package_session_reversed`, mỗi lần bán gói `succeeded` đúng một `package_sold`, mỗi dòng `package_usages` đúng một `package_session_used`, mỗi dòng `package_refunds` đúng một `package_refunded` (trừ khi mọi bút toán của nó bằng 0) |
| 10 | `deferred_revenue` (số dư tự nhiên, cộng mọi gói) = tổng giá của gói đã bán (`package_sales` `succeeded`) − tổng `revenue_vnd` của `package_usages` chưa trả lại − tổng phần còn lại của gói đã hoàn (`amount_vnd + forfeited_vnd` của `package_refunds`); số dư của từng gói bằng giá gói trừ doanh thu các buổi chưa trả lại (0 khi đã hoàn) và không âm; `package_forfeited` = tổng `forfeited_vnd` của `package_refunds` |

## Ví dụ chạy tay

Chị Lê Thu Hà ở `toc-may`. Bốn giao dịch theo thứ tự, ghi tổng bút toán của từng tài khoản (nợ +, có −) và số dư tự nhiên sau mỗi giao dịch. Cột "Ví thật" và "Ví tặng" là số dư ví (số đối của tổng).

| # | Ngày | Nghiệp vụ | Bút toán | Số dư tự nhiên sau |
|---|---|---|---|---|
| T1 | 01/10 | Nạp ví 1.000.000 ₫ tiền mặt, tặng 10% (BR-105.3) | `cash` +1.000.000; `promotion` +100.000; `customer_wallet_real` −1.000.000; `customer_wallet_bonus` −100.000 | `cash` 1.000.000; `promotion` 100.000; ví thật 1.000.000; ví tặng 100.000 |
| T2 | 12/10 | HĐ-0121 tạm tính 850.000 ₫, không cọc, trả hết bằng ví (phần thật) | `customer_wallet_real` +850.000; `revenue` −850.000 | ví thật 150.000; `revenue` 850.000 |
| T3 | 05/11 | Cọc 100.000 ₫ của lịch 07/11 về | `cash` +100.000; `customer_deposit` −100.000 | `cash` 1.100.000; `customer_deposit` 100.000 |
| T4 | 07/11 | HĐ-0187 tạm tính 620.000 ₫, cọc 100.000 ₫, còn phải thu 520.000 ₫: ví 200.000 ₫ (150.000 ₫ thật, 50.000 ₫ tặng) và tiền mặt 320.000 ₫ | `cash` +320.000; `customer_wallet_real` +150.000; `customer_wallet_bonus` +50.000; `customer_deposit` +100.000; `revenue` −620.000 | `cash` 1.420.000; ví thật 0; ví tặng 50.000; `customer_deposit` 0; `revenue` 1.470.000 |

Tổng theo tài khoản sau T4: `cash` +1.420.000, `promotion` +100.000, ví thật −1.000.000 + 850.000 + 150.000 = 0, ví tặng −100.000 + 50.000 = −50.000, `customer_deposit` −100.000 + 100.000 = 0, `revenue` −850.000 − 620.000 = −1.470.000; cộng lại 1.420.000 + 100.000 + 0 − 50.000 + 0 − 1.470.000 = 0. `cash` bằng tiền nạp 1.000.000 + cọc 100.000 + tiền mặt 320.000 (bất biến 3).

Cọc 100.000 ₫ của một lịch khác, khách hủy khi còn 10 giờ (hoàn 50%):

| # | Nghiệp vụ | Bút toán | Số dư tự nhiên sau |
|---|---|---|---|
| C1 | Cọc về | `cash` +100.000; `customer_deposit` −100.000 | `cash` 100.000; `customer_deposit` 100.000 |
| C2 | Hủy: hoàn 50.000 ₫ `approved`, phần giữ 50.000 ₫ | `customer_deposit` +50.000, `refund_payable` −50.000; `customer_deposit` +50.000, `deposit_forfeited` −50.000 | `customer_deposit` 0; `refund_payable` 50.000; `deposit_forfeited` 50.000 |
| C3 | Hoàn xong | `refund_payable` +50.000; `cash` −50.000 | `refund_payable` 0; `cash` 50.000 |

Cọc thừa: lịch có cọc 100.000 ₫, tạm tính 500.000 ₫, giảm giá số tiền 450.000 ₫, tổng sau giảm 50.000 ₫, khách có hồ sơ, cơ sở có ví. Cọc trừ vào hóa đơn 50.000 ₫, thừa 50.000 ₫, còn phải thu 0:

| # | Nghiệp vụ | Bút toán | Số dư tự nhiên sau |
|---|---|---|---|
| E1 | Cọc về | `cash` +100.000; `customer_deposit` −100.000 | `cash` 100.000; `customer_deposit` 100.000 |
| E2 | "Hoàn tất": thu xong | `customer_deposit` +50.000; `revenue` −50.000 | `customer_deposit` 50.000; `revenue` 50.000 |
| E3 | Cọc thừa vào ví | `customer_deposit` +50.000; `customer_wallet_real` −50.000 | `customer_deposit` 0; ví thật 50.000 |

Gói liệu trình: chị Hà mua "Gói 10 lần gội sấy" (700.000 ₫, giá lẻ lúc mua 80.000 ₫, phí hủy chốt 50.000 ₫), dùng hai buổi, rồi cơ sở hoàn gói. `deferred_revenue` là tài khoản của gói đó:

| # | Nghiệp vụ | Bút toán | Số dư tự nhiên sau |
|---|---|---|---|
| P1 | Bán gói bằng tiền mặt 700.000 ₫ | `cash` +700.000; `deferred_revenue` −700.000 | `cash` 700.000; `deferred_revenue` 700.000; `revenue` 0 |
| P2 | HĐ-0190: Gội sấy dùng buổi 1, dầu xả 120.000 ₫ trả tiền mặt (`invoice_paid` và `package_session_used`) | `cash` +120.000; `revenue` −120.000. `deferred_revenue` +70.000; `revenue` −70.000 | `cash` 820.000; `deferred_revenue` 630.000; `revenue` 190.000 |
| P3 | Hóa đơn khác chỉ có Gội sấy dùng buổi 2, tổng 0 (chỉ `package_session_used`) | `deferred_revenue` +70.000; `revenue` −70.000 | `cash` 820.000; `deferred_revenue` 560.000; `revenue` 260.000 |
| P4 | Hoàn gói: đã dùng 2 buổi, hoàn 700.000 − 2 × 80.000 − 50.000 = 490.000, giữ 70.000 | `deferred_revenue` +560.000; `cash` −490.000; `package_forfeited` −70.000 | `cash` 330.000; `deferred_revenue` 0; `revenue` 260.000; `package_forfeited` 70.000 |

Tổng theo tài khoản sau P4: `cash` +330.000, `deferred_revenue` −700.000 + 70.000 + 70.000 + 560.000 = 0, `revenue` −120.000 − 70.000 − 70.000 = −260.000, `package_forfeited` −70.000; cộng lại 330.000 + 0 − 260.000 − 70.000 = 0. `cash` bằng tiền bán gói 700.000 + tiền mặt 120.000 − số hoàn 490.000 (điều 3 của E4); `revenue` bằng 120.000 của hóa đơn + 140.000 của hai buổi (điều 6); `deferred_revenue` về 0 vì 700.000 − 140.000 đã dùng − 560.000 còn lại khi hoàn (điều 10).

Hoàn tiền thủ công (tính từng lần ở [Hoàn tiền](./refunds.md#ví-dụ-chạy-tay)): tiếp sau T4, năm yêu cầu của HĐ-0187 duyệt lần lượt. `revenue` giảm theo số hoàn; tiền mặt ra khỏi `cash`; khoản ví về hai tài khoản ví theo số cộng dồn:

| # | Nghiệp vụ | Bút toán | Số dư tự nhiên sau |
|---|---|---|---|
| H1 | Hoàn tiền mặt 120.000 ₫ (dòng Dầu xả) | `revenue` +120.000; `cash` −120.000 | `cash` 1.300.000; `revenue` 1.350.000 |
| H2 | Hoàn ví 99.999 ₫ (74.999 thật, 25.000 tặng) | `revenue` +99.999; `customer_wallet_real` −74.999; `customer_wallet_bonus` −25.000 | ví thật 74.999; ví tặng 75.000; `revenue` 1.250.001 |
| H3 | Hoàn ví 50.001 ₫ (37.501 thật, 12.500 tặng) | `revenue` +50.001; `customer_wallet_real` −37.501; `customer_wallet_bonus` −12.500 | ví thật 112.500; ví tặng 87.500; `revenue` 1.200.000 |
| H4 | Hoàn ví 50.000 ₫ (37.500 thật, 12.500 tặng) | `revenue` +50.000; `customer_wallet_real` −37.500; `customer_wallet_bonus` −12.500 | ví thật 150.000; ví tặng 100.000; `revenue` 1.150.000 |
| H5 | Hoàn tiền mặt 200.000 ₫ (dòng Nhuộm) | `revenue` +200.000; `cash` −200.000 | `cash` 1.100.000; `revenue` 950.000 |

Tổng theo tài khoản sau H5: `cash` +1.100.000, `promotion` +100.000, ví thật −1.000.000 + 850.000 + 150.000 − 150.000 = −150.000, ví tặng −100.000 + 50.000 − 50.000 = −100.000, `customer_deposit` 0, `revenue` −950.000; cộng lại 1.100.000 + 100.000 − 150.000 − 100.000 + 0 − 950.000 = 0. Hoàn chuyển khoản 100.000 ₫ của một hóa đơn trả chuyển khoản: K1 `revenue` +100.000, `refund_payable` −100.000 khi duyệt; K2 `refund_payable` +100.000, `cash` −100.000 khi job hoàn xong.

Trả lại buổi: sau P3, chị Hà được trả lại buổi 2 của "Gói 10 lần gội sấy" (70.000 ₫). `package_session_reversed` đảo đúng giao dịch `package_session_used` của buổi đó:

| # | Nghiệp vụ | Bút toán | Số dư tự nhiên sau |
|---|---|---|---|
| P5 | Trả lại buổi 2 | `deferred_revenue` của gói −70.000 (đảo +70.000, có `reverses_entry_id`); `revenue` +70.000 (đảo −70.000, có `reverses_entry_id`) | `deferred_revenue` 630.000; `revenue` 190.000; gói đã dùng 1 buổi |

Tổng `deferred_revenue` của gói sau P5: −700.000 + 70.000 + 70.000 − 70.000 = −630.000; tổng `revenue`: −120.000 − 70.000 − 70.000 + 70.000 = −190.000. Hoàn gói ngay sau P5: đã dùng 1 buổi, hoàn 700.000 − 80.000 − 50.000 = 570.000 ₫, phần còn lại 630.000 ₫, giữ 60.000 ₫.

## Luồng

```mermaid
sequenceDiagram
  participant S as Service nghiệp vụ
  participant D as Domain (hàm thuần)
  participant L as LedgerService.post
  participant DB as PostgreSQL
  S->>DB: BEGIN, khóa lịch, hóa đơn, lần thu, khoản, (dòng ví)
  S->>DB: đổi payments, refunds, hóa đơn
  S->>D: dựng bút toán (tổng bằng 0)
  D-->>S: danh sách bút toán
  S->>L: post(tx, kind, ref, khóa, bút toán)
  L->>DB: tìm hay tạo tài khoản, INSERT giao dịch (ON CONFLICT DO NOTHING), INSERT bút toán
  S->>DB: nhật ký, sự kiện outbox, COMMIT (kiểm tổng 0, số dư ví không âm)
```

## Tiêu chí chấp nhận

Mỗi dòng là ít nhất một test; tên test bắt đầu bằng mã quy tắc (`it('BR-104.6: ...')`). Cột "Bước" là bước làm ra dòng đó ([kế hoạch](../../../sessions/plans/ledger-wallet.md)). Số thứ tự tiếp từ AC-823. Đồng hồ giả dùng `Clock`.

**Dữ liệu:** `toc-may` và `la-sen` như ở [Nhân sự](./staff.md#tiêu-chí-chấp-nhận); `Clock` là Thứ Bảy 07/11/2026 10:45 giờ Việt Nam; chi nhánh Quận 3. Chị Lê Thu Hà là khách có hồ sơ; lịch mẫu của chị như ở [Hóa đơn và thu tiền](./invoices.md#tiêu-chí-chấp-nhận): Nhuộm tóc (Tóc ngắn 500.000 ₫) với Mai, cọc đã trả 100.000 ₫ khi nói có cọc. Số dư tài khoản nói ở dạng tự nhiên (BR-104.1) trừ khi ghi "tổng".

### Bảng, hàm thuần, ràng buộc (L1a)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-823 | Ba bảng; hai cơ sở; `app_user` và `datn_owner` | Kiểm cột, ràng buộc, quyền; chèn thẳng: bút toán 0; giao dịch một bút toán; giao dịch tổng 100; ví thành dương (tổng bút toán ví lớn hơn 0); `UPDATE` và `DELETE` bằng `app_user`; `UPDATE` và `DELETE` bằng `datn_owner`; hai khóa idempotency giống nhau; tài khoản `kind` ngoài danh sách; tài khoản ví không có `customer_id`; tài khoản trùng `(kind, khách)`; hai yêu cầu cùng lúc tạo tài khoản ví của một khách; bút toán trỏ giao dịch của cơ sở khác | `check` chặn bút toán 0; lúc commit: một bút toán `LG003`, tổng lệch `LG002`, ví dương `LG004`; `app_user` chỉ có `SELECT`, `INSERT` (mọi lệnh kia `42501`), riêng `ledger_accounts` có thêm `UPDATE (kind)`: `UPDATE` cột `kind` bằng `app_user` ra `LG001`, cột khác `42501`, và `SELECT … FOR UPDATE` trên `ledger_accounts` bằng `app_user` chạy được; `UPDATE` bằng `datn_owner` `LG001`; `DELETE` bằng `datn_owner` được, bằng `app_user` `42501`; `kind` lạ và ví thiếu `customer_id` bị `check` chặn; khóa trùng và tài khoản trùng bị chỉ mục duy nhất chặn (kể cả `customer_id` rỗng ở tài khoản hệ thống), hai yêu cầu song song ra đúng một dòng tài khoản; khóa ngoại kèm `tenant_id` và RLS chặn dòng của cơ sở khác (`42501`); RLS ENABLE và FORCE | BR-104.3, BR-104.12, BR-104.13, BR-104.14, BR-104.15 | L1a |
| AC-824 | Hàm thuần dựng bút toán và `naturalBalance` ở `packages/shared`; mỗi dòng ở "Bảng tóm tắt" | Gọi với ví dụ của mục "Ví dụ chạy tay"; đầu vào bằng 0; đầu vào không cân; test thuộc tính (fast-check): cọc, tiền mặt, ví thật, ví tặng, tổng sau giảm bất kỳ cân nhau | Đúng từng số của T1 đến T4, C1 đến C3, E1 đến E3; dòng bằng 0 bị bỏ; giao dịch rỗng trả danh sách rỗng; đầu vào không cân (`cash + ví + cọc` khác tổng) ném lỗi, không bao giờ ra giao dịch lệch; với mọi đầu vào hợp lệ tổng bút toán bằng 0, không bút toán 0, mọi số nguyên; `naturalBalance` đúng dấu cho từng `kind`; hàm không đọc `Clock`, không import Nest hay Drizzle | BR-104.1, BR-104.6, BR-104.9, BR-104.14 | L1a |

### Bút toán theo nghiệp vụ (L1b đến L3b)

| # | Cho | Khi | Thì | Quy tắc | Bước |
|---|---|---|---|---|---|
| AC-825 | Lịch `awaiting_deposit` cọc 100.000 ₫, khoản `pending`, `Clock` 08:05 còn hạn | `POST` webhook đúng | 200 `confirmed`; một giao dịch `payment_received` với `ref_id` là khoản, khóa `payment_received\|{id}`, hai bút toán `cash` +100.000 và `customer_deposit` −100.000, tạo cùng `tx` với việc khoản `succeeded` (đọc trong cùng transaction trước commit thấy cả hai); `cash` 100.000, `customer_deposit` 100.000; không bút toán nào do handler outbox ghi | BR-104.2, BR-104.4 | L1b |
| AC-826 | Cọc về muộn: lịch `expired` còn giờ trống; lịch `expired` hết chỗ; lịch đã tự hủy; khoản hoàn `approved` rồi `done` qua `refund-pay` | Webhook; chạy job `refund-pay` | Còn giờ trống (`confirmed_late`): một `payment_received`, không bút toán hoàn. Hết chỗ và lịch đã hủy (`refunded`): `payment_received`, rồi `refund_approved` (`customer_deposit` +100.000, `refund_payable` −100.000) cùng transaction với webhook, rồi `refund_paid` (`refund_payable` +100.000, `cash` −100.000) khi job đặt `done`; sau cùng `cash` 0, `customer_deposit` 0, `refund_payable` 0; trong lúc `approved` `refund_payable` là 100.000; gọi lại job không thêm giao dịch | BR-104.4, BR-104.5 | L1b |
| AC-827 | Bốn lịch có cọc 100.000 ₫ đã trả: khách hủy còn 30 giờ, khách hủy còn 10 giờ, khách hủy còn 2 giờ, lễ tân hủy; một lịch `awaiting_deposit` chưa trả bị hủy; khách có phần hoàn lẻ (cọc 100.000 ₫, mức 33%) | Hủy từng lịch; chạy `refund-pay` | Còn 30 giờ: `refund_approved` 100.000, không phần giữ. Còn 10 giờ: `refund_approved` 50.000 và `deposit_forfeited` 50.000. Còn 2 giờ (0%): không `refund_approved`, `deposit_forfeited` 100.000. Lễ tân hủy: hoàn 100.000, không phần giữ. Lịch chưa trả: không giao dịch nào. 33%: hoàn 33.000, giữ 67.000. Sau `refund-pay`: `cash` còn đúng số cọc bị giữ; `customer_deposit` của mỗi lịch về 0; hai giao dịch của một lần hủy cùng `tx` với việc đặt `cancelled` | BR-104.5, BR-104.8 | L1b |
| AC-828 | Lịch `confirmed` cọc đã trả 100.000 ₫ quá M phút; lịch khác lễ tân bấm "Không đến"; lịch không cọc; lịch `awaiting_deposit` | Job `no-show-sweep` chạy; lễ tân bấm "Không đến"; chạy job lần hai | Mỗi lịch có cọc một giao dịch `deposit_forfeited` (`customer_deposit` +100.000, `deposit_forfeited` −100.000, khóa theo `payment_id`) cùng `tx` với việc đặt `no_show`; `customer_deposit` về 0, `cash` giữ 100.000; lịch không cọc không giao dịch; job chạy hai bản cùng lúc: một giao dịch; không có bút toán đảo (lịch `no_show` không quay lại) | BR-104.8, BR-104.10 | L1b |
| AC-829 | HĐ-0187 tạm tính 620.000 ₫, cọc 100.000 ₫; hóa đơn không cọc 500.000 ₫ giảm 10%; hóa đơn khách lẻ 300.000 ₫; hóa đơn tổng sau giảm 0 ₫ và không cọc | Thu: tiền mặt 320.000 ₫ và thẻ 200.000 ₫ (khách đưa 500.000 ₫); tiền mặt 450.000 ₫; thẻ 300.000 ₫; "Hoàn tất" | `invoice_paid` với `cash` +520.000, `customer_deposit` +100.000, `revenue` −620.000 (tiền khách đưa và tiền thối không vào sổ); hóa đơn giảm 10%: `cash` +450.000, `revenue` −450.000; khách lẻ: `cash` +300.000, `revenue` −300.000; tổng 0 và không cọc: không giao dịch; mỗi giao dịch cùng `tx` với việc hóa đơn `paid`; `revenue` bằng tổng `total_vnd` của hóa đơn `paid` | BR-104.6, BR-104.14 | L1c |
| AC-830 | Lần thu `pending` của hóa đơn có cọc 100.000 ₫ và tạm tính 620.000 ₫ (AC-793): tiền mặt 100.000 ₫ và chuyển khoản 420.000 ₫ | Tạo lần thu; webhook; webhook lặp 10 lần tuần tự rồi 10 lần song song trên một hóa đơn mới | Lúc tạo: không giao dịch, `cash` không đổi; webhook: một `invoice_paid` với `cash` +520.000 (cả khoản tiền mặt), `customer_deposit` +100.000 và `revenue` −620.000, cùng `tx` với hóa đơn `paid`; mười lần lặp: đúng một giao dịch, chín `duplicate` không ghi gì, không 500, không khóa chết | BR-104.6, BR-104.11 | L1c |
| AC-831 | Lần thu đã `cancelled` với khoản chuyển khoản 420.000 ₫ | Webhook; chạy `refund-pay` | `payment_received` (`cash` +420.000, `customer_deposit` −420.000), `refund_approved`, rồi `refund_paid`; hóa đơn, lần thu và khoản tiền mặt của nó không có bút toán; `cash` 0 sau cùng; hóa đơn vẫn `draft` | BR-104.4, BR-104.5 | L1c |
| AC-832 | Lịch có cọc 100.000 ₫ đã trả, tạm tính 500.000 ₫, giảm giá số tiền 450.000 ₫ (tổng sau giảm 50.000 ₫); khách có hồ sơ; cơ sở có ví | "Hoàn tất" | `invoice_paid`: `customer_deposit` +50.000, `revenue` −50.000; `deposit_excess`: `customer_deposit` +50.000, `customer_wallet_real` −50.000; hai giao dịch cùng `tx`; `customer_deposit` của lịch về 0, ví thật 50.000 | BR-104.7 | L3b |
| AC-833 | Mã nguồn `apps/api/src`; test quét mã | Tìm mọi chỗ đặt `payments.status` thành `succeeded`, tạo hay đặt `done` cho `refunds`, đặt `invoices.status` thành `paid`, đặt `appointments.status` thành `no_show`, hàm đặt lịch `cancelled` mà đọc cọc đã trả, nạp ví `succeeded`, rút ví, bán gói `succeeded`, dòng `package_usages` và hoàn gói | Mỗi chỗ nằm trong hàm gọi `LedgerService.post` (hay hàm dựng của nó) bằng cùng `tx`; không file nào ngoài `ledger/` `INSERT` vào `ledger_*`; handler `payment.succeeded`, `refund.done`, `invoice.paid` không import `LedgerService`; thêm một đường đổi tiền không ghi sổ làm test đỏ (có ca mã giả cho khoản nạp, khoản rút, hủy lịch có cọc, bán gói, trừ buổi và hoàn gói) | BR-104.2, BR-104.10 | L1d, L2a, L3b, G1a, G1b, G2a, G2b |
| AC-834 | Một giao dịch đã ghi | Gọi lại `post` cùng khóa và cùng bút toán; cùng khóa khác bút toán; 10 lời gọi song song cùng khóa | Lần hai: `written = false`, số dòng `ledger_*` không đổi; khác bút toán: lỗi, không ghi; song song: một giao dịch, các lời gọi còn lại `written = false`, không vi phạm ràng buộc lọt ra ngoài; webhook cọc lặp 10 lần (E3, AC-736 đến AC-748) vẫn một giao dịch | BR-104.11 | L1a |
| AC-835 | Một bút toán của cơ sở A; một bút toán của cơ sở B | Chèn bút toán đảo (số tiền đối, `reverses_entry_id`) trong giao dịch cân; đảo lần hai; đảo bút toán của B từ A; đảo với số tiền khác | Lần đầu được, giao dịch cân; lần hai bị chỉ mục duy nhất chặn; cơ sở khác bị khóa ngoại và RLS chặn; số tiền không đối bị chặn (`check_violation`, constraint `ledger_entries_reversal_amount_check`); sửa bút toán gốc: `app_user` `42501`, `datn_owner` `LG001`; xóa nó: `app_user` `42501`, `datn_owner` bị khóa ngoại của bút toán đảo giữ (`23503`) | BR-104.12 | L1a |
| AC-836 | PostgreSQL thật, `Clock` giả, hạt giống ghi lại; 5.000 thao tác ngẫu nhiên ở BR-104.19 trên nhiều khách và lịch | Chạy `pnpm --filter @datn/api e4` (bản 300 thao tác ở integration) | Sau **mỗi** thao tác đúng các điều của E4 (mười điều; thao tác gói ở [AC-906](./packages.md#tiêu-chí-chấp-nhận)); số lần sai bằng 0; thao tác không hợp lệ (ví thiếu tiền, lần thu đã khóa, gói hết buổi) bị từ chối và không đổi gì; `result.json` ghi hạt giống, số thao tác từng loại và số lần kiểm | BR-104.19 | L1d, L3b, L5, G2b |
| AC-837 | Bảng `ledger_transactions` có trigger tạm báo lỗi mọi `INSERT` (xóa sau test) | Webhook cọc; `RefundService.createAuto`; `refund-pay`; thu hóa đơn; hủy lịch có cọc; không đến; nạp ví | Mỗi thao tác 500 `INTERNAL_ERROR` hay job lỗi; dữ liệu nghiệp vụ y nguyên (khoản còn `pending`, khoản hoàn không có, hóa đơn còn `draft`, lịch còn trạng thái cũ, không nhật ký, không sự kiện outbox); không giao dịch nào | BR-104.2 | L1d, L3a |
| AC-838 | Hai cơ sở có tài khoản, giao dịch, bút toán; mọi nhãn của B mang `MARK_B` | Bộ ca cô lập (AC-400 đến AC-409); sổ ví của khách A bằng phiên chủ A; id khách B bằng phiên A | `ledger_accounts`, `ledger_transactions`, `ledger_entries` có `ENABLE` và `FORCE` và policy đúng BR-68.6; thân của A không có `MARK_B`; khách B ở A: 404; `isolation-world.ts` có dòng của cả hai cơ sở | BR-104.15 | L1a |
| AC-839 | CSDL có khoản `payments` `succeeded`; CSDL rỗng | Chạy migration của sổ cái | Cả hai chạy qua; CSDL có khoản `succeeded`: ba bảng tạo xong, không giao dịch hay bút toán nào, khoản `succeeded` y nguyên | BR-104.18 | L1a |
| AC-840 | Chuỗi T1 đến T4 của "Ví dụ chạy tay", dựng bằng đường thật (nạp ví, thu hóa đơn bằng ví, webhook cọc); chuỗi C1 đến C3; chuỗi E1 đến E3 | Đọc tổng bút toán và số dư tự nhiên từng tài khoản sau mỗi bước | Đúng từng số ở bảng: sau T4 `cash` 1.420.000, ví thật 0, ví tặng 50.000, `customer_deposit` 0, `revenue` 1.470.000, tổng mọi bút toán 0; sau C3 `cash` 50.000 và `deposit_forfeited` 50.000; sau E3 ví thật 50.000 | BR-104.1 | L3b |
| AC-841 | 20 hóa đơn của 20 khách khác nhau, thu tiền mặt cùng lúc bằng 20 kết nối; hai ca: các tài khoản hệ thống đã có sẵn, và một cơ sở mới chưa có tài khoản nào | Thu song song | Mỗi hóa đơn một `invoice_paid`; `cash` bằng tổng các khoản; không 500, không `40P01`. Tài khoản đã có sẵn: không có câu `FOR UPDATE` nào trên dòng `cash` hay `revenue` (kiểm bằng `pg_locks` hay `pg_stat_activity` lúc chạy: không giao dịch nào chờ khóa tài khoản hệ thống). Cơ sở mới: mỗi tài khoản hệ thống đúng một dòng; chỉ lần tạo đầu tiên của mỗi tài khoản có chờ chỉ mục duy nhất | BR-104.16 | L1c |
| AC-842 | Mọi route của API | Duyệt `ROUTES` và OpenAPI | Không route nào đọc sổ chung (`/ledger`, `/accounts`); sổ ví chỉ ở #3 và #4 của API Ví; thêm route đọc sổ làm test báo | BR-104.17 | L2a |

## Liên quan

- Ví: [Ví của khách](./wallet.md); API: [Ví](../api/wallet.md). Gói liệu trình: [Gói liệu trình](./packages.md); API: [Gói liệu trình](../api/packages.md)
- Bảng: `ledger_accounts`, `ledger_transactions`, `ledger_entries` ở [ERD mục 8.2](../architecture/erd.md#82-sổ-cái)
- Nguồn tiền: [Đặt cọc và hoàn cọc](./deposit.md), [Hoàn tiền](./refunds.md), [Hóa đơn và thu tiền](./invoices.md), [Khách tự đổi, hủy và không đến](./customer-changes.md), [Lịch lễ tân](./front-desk.md)
- Quy tắc gốc: BR-20, BR-21, BR-22, BR-23, BR-24, BR-25, BR-45, BR-46, BR-63 trong [Quy tắc nghiệp vụ](./business-rules.md); quyết định: [T-25](../decisions/t25-ledger-in-transaction.md), [T-04](../decisions/t04-backend-nestjs.md), [T-09](../decisions/t09-queue-outbox-realtime.md)
