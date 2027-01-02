---
title: Ví của khách (MH-30, MH-29, MH-49)
description: Đặc tả nạp ví (MH-30), bảng ví và rút tiền thật, phương thức Ví ở màn thu tiền (MH-29) và phần "Ví và tiền tặng" của Chính sách (MH-49).
---

| | MH-30 Nạp ví | Phần ví của MH-29 | Phần ví của MH-49 |
|---|---|---|---|
| Route | `/app/[tenant]/sales/new?type=wallet&customer=` | `/app/[tenant]/checkout/[appointmentId]` | `/app/[tenant]/settings/policies` |
| Người dùng | Lễ tân, quản lý, chủ cơ sở; "Rút tiền thật" chỉ quản lý và chủ cơ sở | Lễ tân, quản lý, chủ cơ sở | Chủ cơ sở |
| Mock | `/mock/toc-may/app/sales/new?type=wallet` | `/mock/toc-may/app/checkout/{lịch}` | `/mock/toc-may/app/settings/policies` |
| Bản vẽ | `design/screens/NapVi.dc.html`; sổ ví theo `HoSoKhach.dc.html` | `design/screens/ThuTien.dc.html` (dòng "Ví của khách") | `design/screens/ChinhSach.dc.html` (khung chung; phần ví không có bản vẽ) |
| Mức | Form | Vẽ | Form |
| Trạng thái | **Đã chốt** cho nạp ví và rút ví; bán gói ở [Gói liệu trình](./packages.md#mh-30-bán-gói) | **Đã chốt** | **Đã chốt** |

Nghiệp vụ: [Ví của khách](../features/wallet.md), [Sổ cái](../features/ledger.md). API: [Ví](../api/wallet.md), [Hóa đơn #9](../api/invoices.md#9-thu-tiền). Màn thu tiền và hóa đơn: [Hóa đơn (MH-29, MH-31)](./invoices.md). Chính sách đặt lịch: [Khách tự đổi, hủy và không đến](./customer-changes.md#mh-49-chính-sách).

Cả ba màn nằm trong khung quản trị. Ví cần tính năng `packages_wallet`: gói Cơ bản thấy ổ khóa và trang giải thích kèm nút nâng cấp, không ẩn hẳn (BR-87); số dư vẫn đọc được và "Rút tiền thật" vẫn dùng được (BR-105.2). Hồ sơ khách đầy đủ (MH-33) và trang ví của khách (MH-20) để sau; bảng "Ví của khách" dưới đây là phần MH-33 sẽ dùng lại.

## Mock và web

| Phần | Ở mock | Ở web |
|---|---|---|
| Dữ liệu | Bộ nhớ, `MOCK_NOW` | [Ví](../api/wallet.md) #1 đến #9; MH-29 gọi thêm #3 |
| Nạp ví | Thu tại chỗ: "Thu" ghi ngay vào sổ ví trong bộ nhớ, không qua MH-29 | Thu tại chỗ theo phương thức, không qua MH-29, không có hóa đơn (BR-105.4) |
| Phương thức nạp | Không chọn, coi như tiền mặt | Tiền mặt, thẻ, chuyển khoản QR (BR-105.5) |
| Mức tặng | Mức lưu ở MH-49, phần "Ví và tiền tặng" (bộ nhớ); công tắc tắt thì không tặng; chú dẫn chủ cơ sở tới MH-49 | Mức của cơ sở ([Ví #1](../api/wallet.md#1-đọc-mức-tặng)), sửa ở MH-49, phần "Ví và tiền tặng" |
| Phần "Ví và tiền tặng" của MH-49 | Cuối trang Chính sách, form và nút lưu riêng, ghi một dòng nhật ký khi lưu; không còn ở MH-52 | Cuối trang Chính sách, form riêng ([Ví #1, #2](../api/wallet.md)); cảnh báo rời trang tính cả hai form |
| Phương thức Ví ở MH-29 | Nút "Ví" luôn hiện (khóa kèm chú, ổ khóa ở gói Cơ bản mở hộp giải thích), số mặc định theo quy tắc dưới đây, liên kết "Nạp thêm ví"; ví lấy từ số dư trong bộ nhớ, không có "Đang giữ", hộp QR không có câu về ví | Đọc ví ở [Ví #3](../api/wallet.md#3-ví-của-một-khách) kể cả gói Cơ bản; "Đang giữ"; ba lỗi `WALLET_*`/`PLAN_FEATURE_REQUIRED`; câu về ví ở hộp QR và hộp "Đổi phương thức" |
| MH-31 | Nút "Bán gói, nạp ví" ở danh sách hóa đơn và hồ sơ khách; chi tiết ghi "Ví ({x} thật, {y} tặng)" trong một ô | Nút "Bán gói, nạp ví" ([Gói liệu trình](./packages.md#mh-31-buổi-gói-ở-hóa-đơn)), chip "Phương thức" có "Ví"; chi tiết có chữ phụ "{x} thật, {y} tặng" và dòng "Cọc thừa vào ví" |
| Hộp QR, "Giả lập: tiền về" | Không có | Hộp QR khi chuyển khoản; "Giả lập: tiền về" chỉ khi `simulator = true` ở #6, gọi #8 |
| Bảng "Ví của khách", "Rút tiền thật" | Không có ở MH-30 (sổ ví ở hồ sơ khách) | Dưới "Tóm tắt", nhận `customerId` để MH-33 dùng lại |
| Nơi vào MH-30 | Nút ở hồ sơ khách và danh sách hóa đơn | Nút "Bán gói, nạp ví" ở đầu danh sách hóa đơn (MH-31, mở loại "Bán gói"; nút chọn loại sang "Nạp ví") và liên kết "Nạp thêm ví" ở dòng Ví của MH-29 (mở loại "Nạp ví") |

## Bản vẽ và đặc tả

Chỗ nào khác nhau thì theo đặc tả:

| Phần | Bản vẽ | Đặc tả (theo) | Vì sao |
|---|---|---|---|
| Tiêu đề MH-30 | "Bán gói, nạp ví" với nút chọn "Bán gói" và "Nạp ví" | `h1` theo loại ("Nạp ví" khi `type=wallet`); nút chọn loại ở hàng riêng trên ô "Khách" | Mỗi loại là một màn thu tại chỗ riêng; bán gói ở [Gói liệu trình](./packages.md#mh-30-bán-gói) |
| Đường dẫn đầu trang MH-30 | "Hóa đơn / Bán gói, nạp ví" | Không có đường dẫn | Nạp ví không phải hóa đơn (BR-105.4) |
| Nút chính MH-30 | "Thu 1.000.000 ₫", ghi "Bấm Thu thì sang màn Thu tiền (MH-29)" | Thu tại chỗ; có chọn phương thức tiền mặt, thẻ, chuyển khoản | Nạp ví có phương thức riêng và không có hóa đơn (BR-105.5) |
| Chú thích mức tặng | "Mức tặng cấu hình ở Cài đặt › Thanh toán (MH-52)" | "Mức tặng sửa ở Cài đặt › Chính sách" (chỉ chủ cơ sở thấy liên kết) | Mức tặng ở MH-49 (BR-105.3) |
| Chú thích có mã BR | "Tiền tặng không rút được (BR-25)", "không sửa tay được (BR-20)" | Không hiện mã BR | Câu hiển thị không mang mã quy tắc |
| Số dư sau nạp | 1.300.000 ₫ (ví cũ 200.000 ₫) | Tính từ số dư thật của khách | Số ở bản vẽ chỉ là ví dụ |
| Ô "Khách" | Ô nhập chung hàng với nút "Bán gói", giữ chữ đã chọn, chú "Tìm theo số hoặc tên (BR-61)." | Ô nhập riêng một hàng, chú "Tìm theo số điện thoại hoặc tên. Chọn khách đã có hồ sơ."; chọn xong hiện thẻ tên và số điện thoại kèm nút "Đổi khách" | Khách lẻ không có ví; câu hiển thị không mang mã BR |
| Phương thức nạp | Không có | Nút chọn Tiền mặt, Thẻ, Chuyển khoản, ô "Khách đưa" và dòng "Thối lại" cho tiền mặt | Nạp ví có phương thức riêng (BR-105.5) |
| Trang giải thích ổ khóa | `GoiKhoaTinhNang`: dòng "Gói hiện tại", giá gói, "Còn lại của kỳ này", "Trả thêm hôm nay", nút "So sánh hai gói" và "Nâng cấp, trả 147.000 ₫" | Ổ khóa, tiêu đề, mô tả và một nút "Nâng cấp gói" (chủ cơ sở) hay câu nhờ chủ cơ sở | Số tiền nâng gói và so sánh hai gói thuộc trang Gói Sapio (MH-61), chưa có; nút dẫn tới `settings/plan` |
| Sổ ví ở cột 360 của MH-30 | Bảng bốn cột trong cột rộng (`HoSoKhach`) | Thẻ khi khối hẹp dưới 512px | Bảng bốn cột không vừa cột 360; MH-33 rộng thì là bảng |
| Sổ ví: diễn giải nạp ví | "Nạp ví HĐ-0098, tặng 10%" | "Nạp ví, tặng 100.000 ₫" | Lần nạp không có số hóa đơn |
| Khối "Ví và gói" của hồ sơ khách | Có dòng "Gói", nút "Nạp ví" và "Rút tiền thật" | Khối "Ví của khách" (số dư, đang giữ, sổ ví, hai nút) ở loại "Nạp ví" và khối "Gói của khách" ([Gói liệu trình](./packages.md#khối-gói-của-khách)) ở loại "Bán gói" | Hồ sơ khách để sau |
| Dòng "Ví của khách" ở MH-29 | Số tiền ví cố định, nút bỏ | Số tiền sửa được, mặc định bằng số nhỏ hơn của khả dụng và còn thiếu | Khách có thể trả một phần bằng ví (BR-105.9) |
| Dòng "Ví của khách" ở MH-29: bố cục | Chữ phụ nằm trong cột tên, cạnh số tiền cố định | Chữ phụ, "Đang giữ", "Nạp thêm ví" và câu lỗi chạy hết bề ngang hàng, dưới tên, ô số tiền và nút bỏ; ví đứng trước dòng nhận phần còn lại | Ô số tiền sửa được chiếm cột, chữ phụ dài bị bẻ thành nhiều dòng hẹp |
| Dòng "Ví của khách" ở MH-29: thêm | Không có "Đang giữ", "Nạp thêm ví", câu "Ví chỉ còn …" | Có cả ba | BR-105.10, BR-105.9 |
| Nút "Ví" ở MH-29 | Chỉ hiện khi dùng được | Luôn hiện; khóa kèm chú, ổ khóa ở gói Cơ bản | Người dùng thấy vì sao chưa dùng được (BR-87) |
| Phần ví ở MH-49 | Không có | Phần "Ví và tiền tặng" cuối trang | BR-105.3 |
| Trang ví của khách (MH-20) | `KhachGoiVaVi.dc.html` | Không làm ở bước này | Cần đăng nhập khách |

## MH-30 Nạp ví

Hai cột: bên trái chọn khách, phương thức và số tiền; bên phải khối "Tóm tắt" (rộng 360), dưới nó bảng "Ví của khách". Dưới 900px một cột. Màn có một `h1` "Nạp ví".

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Ô "Khách" | Ô tìm | Tìm theo số điện thoại hoặc tên, cùng nguồn với ô tìm khách của lịch lễ tân ([Lịch lễ tân #3](../api/front-desk.md#3-tìm-khách)); chọn xong hiện tên và số điện thoại. Mở bằng `?customer=` thì đã chọn sẵn. Khách lẻ không chọn được: ô nói "Chọn khách đã có hồ sơ." |
| 2 | "Phương thức" | Nút chọn (`Segmented`) | "Tiền mặt" (mặc định), "Thẻ", "Chuyển khoản". Tiền mặt có ô "Khách đưa" (mặc định bằng số nạp) và dòng "Thối lại {tiền}" khi khách đưa không ít hơn; thẻ chỉ ghi tay |
| 3 | Khối "Số tiền nạp" | Chip và ô số | Chip "200.000 ₫", "500.000 ₫", "1.000.000 ₫", "2.000.000 ₫"; ô "Số khác" có hậu tố ₫ và chú "Từ 10.000 đến 50.000.000 ₫"; lỗi dưới ô theo `OUT_OF_RANGE`, `INVALID_VALUE` |
| 4 | Dòng trạng thái | `role="status"` | Mức tặng bật và số nạp đủ: "Nạp từ 1.000.000 ₫ tặng 10%: thêm 100.000 ₫ tiền tặng." (xanh). Chưa đủ: "Nạp từ 1.000.000 ₫ tặng 10%. Nạp thêm {tiền} để được tặng." Mức tắt: không hiện dòng này. Số tặng làm tròn xuống tới đồng (BR-105.3) |
| 5 | Chú dưới khối | Chữ nhỏ | "Tiền tặng không rút được." Chủ cơ sở thấy thêm liên kết "Sửa mức tặng" tới MH-49 |
| 6 | Khối "Tóm tắt" | `dl` | "Tiền thật" (+số nạp), "Tiền tặng" (+số tặng), "Số dư sau nạp" (tổng số dư hiện tại cộng cả hai), "Thu" (đậm, bằng số nạp) |
| 7 | Chú dưới "Tóm tắt" | Chữ nhỏ | "Ví dùng tiền thật trước, tiền tặng sau." |
| 8 | Nút chính | Nút lớn, rộng hết khung | Tiền mặt và thẻ: "Thu {tiền}"; chuyển khoản: "Hiện mã QR". Khóa khi chưa chọn khách hay số tiền sai |
| 9 | Chú dưới nút | Chữ nhỏ | "Bấm hai lần vẫn chỉ ghi một lần nạp." |
| 10 | Ô "Chi nhánh" | `select` | [Ví #5](../api/wallet.md#5-nạp-ví) cần `branchId`, và lần nạp ghi chi nhánh của người thu. Phạm vi của người dùng có một chi nhánh thì dùng chi nhánh đó và không hiện gì; có nhiều thì hiện ô "Chi nhánh" dưới ô "Khách", cùng danh sách `branches` với ô chọn của lịch lễ tân ([Lịch lễ tân #1](../api/front-desk.md#1-đọc-lịch)); mặc định là chi nhánh của `?branch=`, không có thì chi nhánh đầu |
| 11 | "Loại bán" | Nút chọn (`Segmented`) | Hàng riêng trên ô "Khách": "Bán gói", "Nạp ví" (đang chọn khi `type=wallet`). Bấm "Bán gói" sang loại bán gói ([Gói liệu trình](./packages.md#mh-30-bán-gói)), giữ khách và chi nhánh đã chọn; số tiền nạp và phương thức không mang sang. Gói Cơ bản: hai loại đều là ổ khóa và trang giải thích (cùng tính năng `packages_wallet`) |

Bấm "Thu" khóa nút và gửi #5 với một `idempotencyKey` sinh lúc mở màn và sinh lại khi nội dung đổi (khách, chi nhánh, phương thức, số tiền, tiền khách đưa). Bấm lần hai khi chưa có kết quả dùng lại chính yêu cầu đang chờ, không gửi thêm; bấm lại sau lỗi mạng hay 5xx gửi cùng khóa. Tiền mặt và thẻ xong ngay: toast "Đã nạp {tiền} vào ví của {khách}.", bảng "Ví của khách" tải lại, số tiền về trống và khóa mới được sinh. Lần nạp kết thúc (xong, hủy) cũng sinh khóa mới, vì cùng nội dung sau đó là một lần nạp khác. 409 `BRANCH_ARCHIVED`: "Chi nhánh này đã ngừng dùng. Chọn chi nhánh khác." và danh sách chi nhánh đọc lại.

### Chuyển khoản

#5 trả lần nạp `pending`: hiện hộp "Chuyển khoản {tiền}" (`dialog`, rộng 420) như hộp QR của MH-29 ([Hóa đơn](./invoices.md#chờ-tiền-về)):

| # | Mục | Ghi chú |
|---|---|---|
| 1 | Mã QR | 148 vuông, nền trắng, `role="img"`, `aria-label` "Mã QR chuyển {tiền}"; dựng từ `transfer.qrPayload` |
| 2 | Thông tin | "Nội dung" ({`transferContent`}, ví dụ "SP 6TQ8M"), "Người nhận" ({`payeeName`}); không có hạn |
| 3 | Dòng trạng thái | Chấm màu nhấn, "Đang chờ ngân hàng báo. Tiền về thì tự đóng và nạp vào ví." |
| 4 | Chú thích | "Đóng hộp này không hủy mã: tiền về sau vẫn được nạp vào ví một lần." |
| 5 | Nút | "Hủy lần nạp", "Đóng, chờ ở đây", "Giả lập: tiền về" (chỉ khi `simulator`, kèm "Gửi lặp {n} lần" từ 1 đến 10) |

Trang hỏi #6 mỗi 3 giây (lần đầu ngay khi hộp mở), tạm dừng khi thẻ trình duyệt ẩn và hỏi ngay một lần khi hiện lại. Khi lần nạp đang chờ tiền, ô "Phương thức", "Khách đưa", "Số tiền nạp" và "Chi nhánh" khóa, nút chính vẫn là "Hiện mã QR" và mở lại hộp; hủy lần nạp hay tiền về thì mở khóa. Đổi khách thì trang thôi hỏi #6 và thôi hiện lần nạp đó: mã không bị hủy, tiền về sau vẫn được nạp vào ví một lần. Khi `succeeded`: đóng hộp, toast "Tiền về. Đã nạp {tiền} vào ví của {khách}." và tải lại bảng ví. Phím Esc hay bấm ngoài đóng hộp, không hủy mã; mở lại bằng liên kết "Mở mã QR" ở dòng "Đang chờ chuyển khoản" của khối "Tóm tắt". "Hủy lần nạp" hỏi lại:

| Hộp | Nội dung | Nút |
|---|---|---|
| Hủy lần nạp | "Hủy lần nạp {tiền}?" "Mã chuyển khoản {mã} sẽ bị hủy. Nếu khách vẫn chuyển, tiền về sẽ được hoàn đủ." | "Hủy lần nạp" (danger), "Đóng" |

## Bảng "Ví của khách" và rút tiền thật

Hiện dưới "Tóm tắt" của MH-30 sau khi chọn khách; MH-33 sẽ dùng lại nguyên khối.

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Khối "Ví của {khách}" | `dl` | "Số dư" (tổng), "Tiền thật", "Tiền tặng", và "Đang giữ" chỉ khi lớn hơn 0 (chú: "Dành cho hóa đơn đang chờ chuyển khoản.") |
| 2 | Chú | Chữ nhỏ | "Chỉ rút được tiền thật." |
| 3 | Nút "Rút tiền thật" | Nút phụ nhỏ | Chỉ quản lý và chủ cơ sở thấy. Khóa khi tiền thật khả dụng bằng 0, kèm chú "Ví không có tiền thật để rút." |
| 4 | Bảng "Sổ ví" | Bảng | Cột Ngày, Diễn giải, Tiền thật, Tiền tặng; 5 dòng gần nhất. "Xem thêm" mở hết trang 50 dòng đã đọc, rồi mỗi lần bấm nối 50 dòng theo `nextCursor` cho tới khi hết. Số có dấu "+1.000.000 ₫", "−150.000 ₫", "0 ₫". Khối tự chọn theo bề rộng của chính nó: từ 512px trở lên là bảng, hẹp hơn thì mỗi dòng là một thẻ (diễn giải và ngày bên trái, tiền thật và tiền tặng bên phải) |

Diễn giải theo `kind` ở #4: `wallet_topup`: "Nạp ví, tặng {tiền}" (không tặng: "Nạp ví"); `invoice_paid`: "Trả {số hóa đơn}" (số hóa đơn là liên kết tới chi tiết hóa đơn); `deposit_excess`: "Cọc thừa của {số hóa đơn}"; `invoice_refunded`: "Hoàn tiền {số hóa đơn}" (số hóa đơn là liên kết, tiền dương); `wallet_withdrawal`: "Rút tiền thật". Khách chưa có ví: các số 0 và "Chưa có giao dịch ví." thay bảng.

Bấm "Rút tiền thật" mở hộp "Rút tiền thật của {khách}" (`dialog`, rộng 420):

| # | Mục | Ghi chú |
|---|---|---|
| 1 | Câu mở đầu | "Ví còn {tiền} tiền thật rút được. Tiền tặng không rút." |
| 2 | Ô "Số tiền" | Hậu tố ₫; liên kết nhỏ "Rút hết" điền số khả dụng thật; lỗi dưới ô theo `OUT_OF_RANGE`, `INVALID_VALUE` |
| 3 | Ô "Lý do" | Nhiều dòng, đếm "{n}/200"; bắt buộc; lỗi `REQUIRED`, `TOO_LONG` |
| 4 | Nút | "Tiếp tục" (khóa khi chưa đủ), "Đóng" |

"Tiếp tục" mở hộp xác nhận (D-14 mức 1):

| Hộp | Nội dung | Nút |
|---|---|---|
| Rút tiền thật | "Rút {tiền} tiền thật của {khách}?" "Lý do: {lý do}. Hệ thống ghi số tiền đã rút; bạn đưa tiền cho khách ngoài hệ thống. Không hoàn tác được." | "Rút {tiền}" (danger), "Quay lại" |

Gửi #9 với `idempotencyKey` sinh lúc mở hộp; thành công: toast "Đã ghi rút {tiền} của {khách}.", đóng hộp, tải lại bảng.

### Trạng thái khác và lỗi

| Tình huống | Hiển thị |
|---|---|
| Đang tải | Khung xám cho "Tóm tắt" và bảng ví |
| Gói Cơ bản | Ổ khóa và trang giải thích thay phần nạp (không có "Phương thức", "Số tiền nạp" và "Tóm tắt"); ô "Khách", số dư, sổ ví và "Rút tiền thật" vẫn dùng được (BR-105.2). Trang hiện khi `features` của cơ sở ([Xác thực #4](../api/auth.md#4-danh-sách-cơ-sở)) không có `packages_wallet`, và cả khi API trả 403 `PLAN_FEATURE_REQUIRED` cho một lệnh ghi |
| Trang giải thích ổ khóa | Thành phần dùng chung cho mọi tính năng của gói: ổ khóa, tiêu đề "{tên tính năng} có ở gói Chuyên nghiệp", mô tả, và nút "Nâng cấp gói" tới `/app/[tenant]/settings/plan` (chỉ chủ cơ sở vào được trang đó). Vai trò khác thấy "Chỉ chủ cơ sở nâng được gói. Hãy nhờ chủ cơ sở." thay nút. Ở MH-30: "Ví của khách có ở gói Chuyên nghiệp" |
| Kỹ thuật viên | "Nạp ví do lễ tân, quản lý và chủ cơ sở làm." |
| 403 `FORBIDDEN` ở rút | Trong hộp: "Chỉ quản lý và chủ cơ sở rút tiền thật được." |
| 409 `WALLET_INSUFFICIENT` ở rút | Dưới ô "Số tiền": "Ví chỉ còn {availableRealVnd} tiền thật." và tải lại ví |
| 403 `PLAN_FEATURE_REQUIRED` (nạp, hủy, giả lập; không bao giờ ở rút) | Trang giải thích ổ khóa |
| 404 `NOT_FOUND` | "Không tìm thấy khách này." |
| 409 `WALLET_TOPUP_NOT_PENDING` | Tải lại lần nạp; thấy `succeeded` thì toast "Tiền đã về." |
| 409 `IDEMPOTENCY_KEY_REUSED` | Sinh khóa mới, hỏi người dùng kiểm lại nội dung rồi gửi lại |
| 400 `VALIDATION_FAILED` | Lỗi dưới ô theo `errors` |
| 402, 403 `TENANT_LOCKED` | Trang gói hết hạn hay trang tạm ngưng theo khung quản trị |
| 429 `RATE_LIMITED` | Giữ trạng thái, bỏ lần hỏi, hỏi lại sau `Retry-After` |
| 5xx, mất mạng khi hỏi #6 | Dòng nhỏ "Chưa cập nhật được trạng thái. Đang thử lại." kèm `requestId` với 5xx; không bao giờ tự đổi trạng thái vì lỗi mạng. Lỗi khi bấm "Thu" hay "Rút": toast kèm `requestId`, nút mở lại, gửi lại dùng cùng khóa |

## MH-29: phương thức Ví

Khối "Thanh toán" của MH-29 ([Hóa đơn](./invoices.md#mh-29-thu-tiền)) thêm phương thức **Ví** cạnh Tiền mặt, Thẻ, Chuyển khoản:

| # | Mục | Ghi chú |
|---|---|---|
| 1 | Nút thêm "Ví" | Chỉ khi chưa chọn; luôn hiện, và đọc ví (#3) ngay khi hóa đơn có khách, kể cả gói Cơ bản. Hóa đơn khách lẻ: khóa, chú "Khách lẻ không có ví." Ví hết tiền khả dụng: khóa, chú "Ví không còn tiền." kèm "Nạp thêm ví". Đang đọc ví: khóa, "Đang đọc ví…". Đọc lỗi: khóa, "Chưa đọc được ví." kèm nút "Thử lại"; các phương thức khác vẫn thu được. Gói Cơ bản: ổ khóa; bấm mở hộp "Trả bằng ví" chứa trang giải thích ổ khóa, đóng hộp thì những gì đang nhập ở MH-29 còn nguyên |
| 2 | Dòng "Ví của khách" | Tên, ô số tiền, nút "Bỏ Ví của khách" (có cả khi chỉ còn một dòng: ô số tiền ví luôn sửa được); dưới là chữ phụ "Số dư {khả dụng tổng}: trừ tiền thật {x} trước, rồi {y} tiền tặng" (x, y là hai phần của số tiền đang nhập theo BR-105.9), dòng "Đang giữ", liên kết "Nạp thêm ví", và câu "Ví chỉ còn {tiền}." khi ô nhập quá khả dụng. Số mặc định theo quy tắc ở dưới; sửa được |
| 3 | Dòng "Đang giữ" | Chỉ khi `reserved` lớn hơn 0: "Đang giữ {tiền} cho hóa đơn khác chờ chuyển khoản." Hiện ở dòng Ví khi đã chọn, và dưới các nút thêm khi chưa chọn |
| 4 | Liên kết "Nạp thêm ví" | Mở MH-30 với `?customer=` ở thẻ mới; khi quay lại thẻ cũ thì ví được đọc lại (và đọc lại mỗi khi thẻ hiện ra) |
| 5 | Dòng "Cọc thừa vào ví" | Chỉ khi `totals.depositExcessVnd` lớn hơn 0: "+{tiền}" kèm chú "Phần cọc lớn hơn hóa đơn được nạp vào ví của khách khi thu." Dòng "Đã cọc" hiện `depositAppliedVnd` |

**Số mặc định khi thêm Ví.** Còn thiếu là tổng phải thu trừ các ô đã gõ (hay đã cố định bởi lần chọn phương thức trước). Ví nhận số nhỏ hơn của khả dụng và còn thiếu. Dòng chưa gõ (dòng cuối, đang nhận phần còn lại) đứng sau dòng Ví và nhận phần còn lại; phần còn lại bằng 0 thì bỏ dòng đó và "Khách đưa" của nó. Khi mọi ô đã gõ, dòng Ví đứng cuối và dòng trạng thái nói còn thiếu bao nhiêu. Chọn phương thức khác sau khi có Ví thì phương thức mới nhận phần còn thiếu. Dòng Ví không bao giờ tự nhận phần còn lại, nên không tự vượt khả dụng; người dùng gõ quá thì có câu "Ví chỉ còn {tiền}." dưới dòng Ví, dòng trạng thái nói "Số tiền ví lớn hơn phần ví còn." và nút thu khóa.

Dòng trạng thái và nút chính của MH-29 tính ví như mọi khoản: "Đủ {tiền} từ {n} phương thức." Có ví cùng chuyển khoản: hộp QR có thêm câu "Ví {tiền} đã giữ cho hóa đơn này, trừ khi tiền về." và hộp "Đổi phương thức" nói thêm "Phần ví được nhả lại." Số ví ở câu đó là khoản `wallet` của lần thu đang chờ, không phải ô nhập. Bảng "Lỗi" của MH-29 có thêm:

| Mã hoặc tình huống | Hiển thị |
|---|---|
| 409 `WALLET_INSUFFICIENT` | Dưới dòng Ví: "Ví chỉ còn {availableRealVnd + availableBonusVnd}."; tải lại ví và hạ số tiền ví xuống mức còn lại (bằng 0 thì bỏ dòng Ví); không tự gửi lại; dòng nhận phần còn lại nhận phần ví nhường; gõ lại số ví thì câu mất |
| 409 `WALLET_NEEDS_CUSTOMER` | "Khách lẻ không trả bằng ví được." và bỏ dòng Ví; nút "Ví" khóa |
| 403 `PLAN_FEATURE_REQUIRED` | Hộp "Trả bằng ví" chứa trang giải thích ổ khóa, bỏ dòng Ví, giữ các dòng khác; nút "Ví" thành ổ khóa |

Sau khi thu, hủy lần thu hay tiền chuyển khoản về, ví của khách được đọc lại (số dư và "Đang giữ" đổi theo BR-105.10).

Chi tiết hóa đơn (MH-31) hiện khoản ví: tên "Ví", số tiền, chữ phụ "{x} thật, {y} tặng"; cột "Mã" ghi "—"; chip "Phương thức" của danh sách có thêm "Ví".

## MH-49: phần "Ví và tiền tặng"

Cuối trang Chính sách ([Khách tự đổi, hủy và không đến](./customer-changes.md#mh-49-chính-sách)), chỉ chủ cơ sở; có nút lưu riêng, vì lưu qua [Ví #2](../api/wallet.md#2-đặt-mức-tặng):

| # | Trường | Loại | Ghi chú |
|---|---|---|---|
| 1 | "Tặng tiền khi nạp ví" | Công tắc | Mặc định bật. Tắt thì hai ô dưới khóa nhưng giữ giá trị |
| 2 | "Nạp từ" | Ô số, hậu tố ₫ | Từ 10.000 đến 50.000.000, mặc định 1.000.000. Chú: "Lần nạp từ mức này trở lên được tặng." |
| 3 | "Tặng" | Ô số, hậu tố % | Từ 1 đến 100, mặc định 10 |
| 4 | Ví dụ | Khối chữ nền nhạt | "Ví dụ: nạp 1.000.000 ₫ thì tặng 100.000 ₫." đổi theo hai ô; công tắc tắt: "Cơ sở không tặng tiền khi nạp." |
| 5 | Chú | Chữ nhỏ | "Đổi mức chỉ áp cho lần nạp sau. Tiền tặng không rút được." |
| 6 | Nút | "Lưu mức tặng", "Hủy thay đổi" | Lỗi dưới ô theo `OUT_OF_RANGE`, `INVALID_VALUE`; lưu ghi nhật ký `wallet.bonus_updated`; gói Cơ bản: ổ khóa, ba trường khóa và đọc được |

Phần này là một form riêng, nằm sau form chính sách. Lưu phần này không gửi và không xóa thay đổi chưa lưu của phần chính sách, và ngược lại; cảnh báo rời trang đếm thay đổi của cả hai. Công tắc tắt thì hai ô khóa và giữ giá trị (ô đang sai quay về mức đã lưu), và lưu gửi cả ba trường. Số sai báo dưới ô theo `OUT_OF_RANGE`, `REQUIRED`; 400 của API báo dưới ô nó nêu. Lưu xong, mức MH-30 đọc được đánh dấu cũ, nên MH-30 hỏi lại khi mở. Gói Cơ bản (và 403 `PLAN_FEATURE_REQUIRED` khi lưu): câu "Ví của khách có ở gói Chuyên nghiệp. Mức tặng đọc được, sửa thì cần nâng gói." kèm liên kết "Nâng cấp gói", ba trường khóa, không có nút lưu. Mức không đọc được: "Chưa đọc được mức tặng." kèm "Thử lại", phần chính sách ở trên vẫn dùng được.

## Điện thoại và trợ năng

- 390×844: MH-30 một cột, khối "Tóm tắt" và bảng ví xuống dưới ô nhập; "Sổ ví" là thẻ (khối hẹp dưới 512px, nên ở cột 360 của MH-30 luôn là thẻ); hộp QR và hộp rút rộng hết chiều ngang trừ lề.
- MH-29: dòng Ví xếp tên, các dòng chữ phụ, rồi ô số tiền ở dòng riêng và nút "Bỏ Ví của khách" ở góc; MH-49: hai ô của phần ví xuống dòng khi khung hẹp.
- Số dư mới và thay đổi trạng thái đọc qua vùng `role="status"`; nút xóa khoản có tên đọc được ("Bỏ Ví của khách"); chữ đạt tương phản 4,5 : 1; mọi nút chọn có trạng thái `aria-pressed`.

## Liên quan

- Nghiệp vụ: [Ví của khách](../features/wallet.md), [Sổ cái](../features/ledger.md)
- API: [Ví](../api/wallet.md), [Hóa đơn](../api/invoices.md)
- Màn hình: [Hóa đơn (MH-29, MH-31)](./invoices.md), [Danh sách màn hình](./index.md)
