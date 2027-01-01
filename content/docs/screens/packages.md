---
title: Gói liệu trình (MH-51, MH-30, MH-29, MH-31)
description: Đặc tả cấu hình gói và phí hủy gói (MH-51), bán gói và khối Gói của khách (MH-30), dùng buổi gói ở màn thu tiền (MH-29) và dòng buổi gói ở hóa đơn (MH-31), kèm gia hạn và hoàn gói.
---

| | MH-51 Gói liệu trình | MH-30 Bán gói | Buổi gói ở MH-29 và MH-31 |
|---|---|---|---|
| Route | `/app/[tenant]/settings/packages` | `/app/[tenant]/sales/new?type=package&customer=` | `/app/[tenant]/checkout/[appointmentId]`, `/app/[tenant]/invoices/[id]` |
| Người dùng | Chủ cơ sở | Lễ tân, quản lý, chủ cơ sở; "Hoàn gói" chỉ quản lý và chủ cơ sở | Lễ tân, quản lý, chủ cơ sở |
| Mock | `/mock/toc-may/app/settings/packages` | `/mock/toc-may/app/sales/new?type=package` | `/mock/toc-may/app/checkout/{lịch}`, `/mock/toc-may/app/invoices/{id}` |
| Bản vẽ | `design/screens/GoiLieuTrinh.dc.html` (phần phí hủy gói không có bản vẽ) | `design/screens/BanGoi.dc.html`; khối "Gói của khách" theo `HoSoKhach.dc.html` | `design/screens/ThuTien.dc.html` (nút "Dùng buổi gói"), `HoaDonChiTiet.dc.html` |
| Mức | Form | Form | Vẽ |
| Trạng thái | **Đã chốt** | **Đã chốt** | **Đã chốt** |

Nghiệp vụ: [Gói liệu trình](../features/packages.md), [Sổ cái](../features/ledger.md). API: [Gói liệu trình](../api/packages.md), [Hóa đơn #12](../api/invoices.md#12-chọn-buổi-gói-cho-dòng), [Hóa đơn #9](../api/invoices.md#9-thu-tiền). Màn thu tiền và hóa đơn: [Hóa đơn (MH-29, MH-31)](./invoices.md). Ví và hộp QR dùng chung với MH-30 nạp ví: [Ví của khách](./wallet.md).

Các màn nằm trong khung quản trị. Gói liệu trình cần tính năng `packages_wallet`: gói Cơ bản thấy ổ khóa và trang giải thích kèm nút nâng cấp, không ẩn hẳn (BR-87); danh sách gói, gói của khách vẫn đọc được và "Hoàn gói" vẫn dùng được (BR-106.4). Trang "Gói và ví" của khách (MH-20) và hồ sơ khách đầy đủ (MH-33) để sau; khối "Gói của khách" dưới đây là phần MH-33 sẽ dùng lại.

## Mock và web

| Phần | Ở mock | Ở web |
|---|---|---|
| Dữ liệu | Bộ nhớ, `MOCK_NOW` | [Gói liệu trình](../api/packages.md) #1 đến #13; MH-29 gọi #10 và [Hóa đơn #12](../api/invoices.md#12-chọn-buổi-gói-cho-dòng) |
| Phí hủy gói | Khối "Phí hủy gói" ở MH-51 (bộ nhớ) | Khối "Phí hủy gói" ở MH-51 ([#4, #5](../api/packages.md#4-đọc-phí-hủy-gói)) |
| Bán gói | Thu tại chỗ: "Thu" ghi ngay gói của khách trong bộ nhớ, không qua MH-29, không có hóa đơn | Thu tại chỗ theo phương thức, không qua MH-29, không có hóa đơn (BR-106.5) |
| Phương thức bán | Không chọn, coi như tiền mặt | Tiền mặt, thẻ, chuyển khoản QR (BR-106.7) |
| Hộp QR, "Giả lập: tiền về" | Không có | Hộp QR khi chuyển khoản; "Giả lập: tiền về" chỉ khi `simulator = true` ở #7, gọi #9 |
| Khối "Gói của khách" | Đọc từ bộ nhớ; không có "Đang giữ"; "Gia hạn" và "Hoàn gói" đổi gói trong bộ nhớ | Đọc #10; "Đang giữ"; "Gia hạn" (#12) và "Hoàn gói" (#13) |
| Dùng buổi ở MH-29 | Chọn gói ở dòng dịch vụ, số buổi trừ lúc thu trong bộ nhớ; không có "Đang giữ" | Chọn gói (#10 và Hóa đơn #12), trừ buổi lúc thu xong, giữ buổi khi chờ chuyển khoản (BR-106.19, BR-106.20) |
| Nút ở đầu danh sách MH-31 | "Bán gói, nạp ví" | "Bán gói, nạp ví" tới MH-30 với `type=package` |
| Nơi vào MH-30 bán gói | Nút ở danh sách hóa đơn và hồ sơ khách | Nút "Bán gói, nạp ví" ở đầu danh sách hóa đơn (MH-31); chọn loại "Bán gói" ở MH-30 |
| Trả lại buổi, hoàn tiền (MH-34) | Có | Có, ở MH-31 và MH-34: [Hoàn tiền](./refunds.md) |

## Bản vẽ và đặc tả

Chỗ nào khác nhau thì theo đặc tả:

| Phần | Bản vẽ | Đặc tả (theo) | Vì sao |
|---|---|---|---|
| Dòng phụ của MH-51 | "Bán ở quầy (MH-30); doanh thu ghi theo buổi dùng (BR-26)" | "Bán ở quầy; doanh thu ghi theo từng buổi dùng" | Câu hiển thị không mang mã |
| Chú dưới bảng bên MH-51 | "… giữ giá lúc mua (BR-27)" | "… giữ giá lúc mua." | Câu hiển thị không mang mã |
| Phí hủy gói | Không có | Khối "Phí hủy gói" dưới bảng | Phí là một mức chung của cơ sở, đặt ở MH-51 (BR-106.3) |
| Khoảng của ô ở bảng bên MH-51 | Không ghi | Chú "Từ 2 đến 100 buổi", "Từ 10.000 đến 50.000.000 ₫, bội của 1.000", "Từ 1 đến 1.095 ngày" | BR-106.1 |
| Gói đắt hơn giá lẻ ở MH-51 | Chỉ có dòng "rẻ hơn" | Thêm dòng cảnh báo khi giá mỗi buổi cao hơn giá lẻ | Gói vẫn lưu được (BR-106.1) |
| Ba ô số của bảng bên MH-51 | Số buổi, Giá gói, Hạn dùng cùng một hàng | "Số buổi" và "Hạn dùng" một hàng, "Giá gói" hàng dưới | Ba ô cộng 440px, bảng bên chỉ rộng 352px |
| Dòng phụ của thẻ gói ở MH-30 | "Gội sấy · hạn 90 ngày", ghi biến thể khi dịch vụ nhiều biến thể | Luôn ghi biến thể: "Gội sấy · Tiêu chuẩn · hạn 90 ngày · giá lẻ 80.000 ₫/buổi" | #1 không trả số biến thể của dịch vụ |
| Tiêu đề MH-30 | "Bán gói, nạp ví" và đường dẫn "Hóa đơn /" | `h1` theo loại ("Bán gói" hay "Nạp ví"), không có đường dẫn; nút chọn loại nằm ở hàng riêng trên ô "Khách" | Bán gói và nạp ví không phải hóa đơn (BR-106.5) |
| Gói chọn sẵn ở MH-30 | Gói đầu tiên chọn sẵn | Không chọn sẵn; nút chính khóa tới khi chọn gói | Tránh thu nhầm gói |
| Nút chính MH-30 | "Thu 700.000 ₫", ghi "Bấm Thu thì sang màn Thu tiền (MH-29) với dòng này" | Thu tại chỗ; có chọn phương thức tiền mặt, thẻ, chuyển khoản | Bán gói không phải hóa đơn, có phương thức riêng (BR-106.5, BR-106.7) |
| "Hết hạn" ở "Tóm tắt" | Ngày cố định 06/05/2027 | Tiền mặt, thẻ: ngày thu cộng số ngày; chuyển khoản: "Tính từ ngày tiền về" | Hạn tính từ ngày tiền về (BR-106.8) |
| Chú ở "Tóm tắt" MH-30 | "… (BR-26). Hoàn gói tính theo BR-27." | Không hiện mã; nói số tiền mỗi buổi chuyển sang doanh thu | Câu hiển thị không mang mã |
| Khối "Ví và gói" của hồ sơ khách | Có dòng "Gói" và nút "Bán gói, nạp ví" | Khối "Gói của khách" riêng ở MH-30, khối "Ví của khách" ở MH-30 nạp ví | Hồ sơ khách đầy đủ để sau |
| Nút "Dùng buổi gói" ở MH-29 | Nút ở dòng dịch vụ | Nút ở dòng dịch vụ mở danh sách gói, có trạng thái khóa kèm lý do | Người dùng thấy vì sao chưa dùng được |
| Trang "Gói và ví" của khách (MH-20) | `KhachGoiVaVi.dc.html` | Không làm ở bước này | Cần đăng nhập khách |

## MH-51 Gói liệu trình

`h1` "Gói liệu trình", dòng phụ "Bán ở quầy; doanh thu ghi theo từng buổi dùng", nút "Thêm gói" (chính) ở đầu trang. Thanh phụ "Cài đặt" có mục "Gói liệu trình".

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Bảng gói | `DataTable` | Cột Gói (tên là liên kết mở bảng bên; dòng phụ "{dịch vụ}" hay "{dịch vụ} · {biến thể}" khi dịch vụ có nhiều biến thể), Số buổi, Giá, Hạn dùng ("180 ngày"), Đã bán ("12 đã bán"), Trạng thái (badge "Đang bán" hay "Ngừng bán"). Gói đang bán trước, rồi theo tên. Chân bảng "{n} gói". Gói có biến thể đã xóa: dòng phụ "Dịch vụ đã xóa" và badge "Không bán được" |
| 2 | Bảng bên "Thêm gói" / tên gói | `aside` (`sp-side`) | Mở bằng "Thêm gói" hay bấm tên gói; đóng bằng nút "Đóng", Esc |
| 3 | Ô "Tên gói" | Ô chữ | 1 đến 100 ký tự |
| 4 | Ô "Dịch vụ áp dụng" | `select` | Mỗi lựa chọn là một biến thể chưa xóa của cơ sở, ghi "{dịch vụ}" hay "{dịch vụ} · {biến thể}"; chú "Một gói dùng cho một biến thể dịch vụ." |
| 5 | Ba ô "Số buổi", "Giá gói", "Hạn dùng" | Ô số | Số buổi 2 đến 100; giá hậu tố ₫, từ 10.000 đến 50.000.000, bội của 1.000; hạn hậu tố "ngày", từ 1 đến 1.095. Chú nhỏ dưới mỗi ô ghi khoảng hợp lệ |
| 6 | Dòng so với giá lẻ | `role="status"` | "{giá mỗi buổi} mỗi buổi, rẻ hơn giá lẻ {giá lẻ} là {x}%." (xanh; x làm tròn một chữ số thập phân, dấu phẩy), "… bằng giá lẻ." khi bằng, "… cao hơn giá lẻ {giá lẻ}. Khách mua gói sẽ trả nhiều hơn mua lẻ." (cảnh báo) khi cao hơn; giá lẻ là giá gốc của biến thể; chưa đủ ô thì không hiện |
| 7 | Công tắc "Đang bán" | `switch` | Mặc định bật. Chú "Tắt thì không bán thêm; gói khách đã mua vẫn dùng tới hết hạn." |
| 8 | Chú | Chữ nhỏ | "Sửa giá hay số buổi chỉ áp cho gói bán từ lúc lưu. {n} gói đã bán giữ giá lúc mua." (hiện khi n lớn hơn 0) |
| 9 | Nút | "Hủy", "Lưu" (tạo mới: "Thêm gói") | Khóa khi chưa đủ hay sai; lưu gửi [#2](../api/packages.md#2-tạo-gói) hay [#3](../api/packages.md#3-sửa-gói); đặt y nguyên thì đóng bảng bên, không báo gì |

Lưu xong: đóng bảng bên, toast "Đã lưu gói {tên}." (tạo mới: "Đã thêm gói {tên}."), bảng tải lại. Lỗi dưới ô theo `errors` của 400: `REQUIRED`, `TOO_LONG`, `OUT_OF_RANGE`, `INVALID_VALUE`.

### Phí hủy gói

Khối riêng dưới bảng, có lưu riêng:

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | `h2` "Phí hủy gói" | Tiêu đề | |
| 2 | Ô "Phí hủy gói" | Ô số, hậu tố ₫ | Từ 0 đến 5.000.000, bội của 1.000; mặc định 0. Chú "Trừ vào số tiền hoàn khi hoàn gói. Đổi phí chỉ áp cho gói bán sau." |
| 3 | Ví dụ | Khối chữ nền nhạt | "Ví dụ: gói 700.000 ₫, dùng 2 buổi giá lẻ 80.000 ₫, phí 50.000 ₫ thì hoàn 490.000 ₫." Số hoàn tính từ ô phí đang nhập bằng hàm thuần `packageRefundOf`; phí bằng 0 thì "… phí 0 ₫ thì hoàn 540.000 ₫." |
| 4 | Nút | "Lưu phí hủy", "Hủy thay đổi" | Gửi [#5](../api/packages.md#5-đặt-phí-hủy-gói); toast "Đã lưu phí hủy gói."; lỗi dưới ô theo `OUT_OF_RANGE`, `INVALID_VALUE` |

### Trạng thái khác và lỗi

| Tình huống | Hiển thị |
|---|---|
| Đang tải | Khung xám cho bảng và khối phí |
| Chưa có gói | "Chưa có gói nào. Thêm gói để bán ở quầy." kèm nút "Thêm gói" |
| Gói Cơ bản | Ổ khóa và trang giải thích phía trên; bảng và phí hủy đọc được; "Thêm gói", ô của bảng bên và "Lưu phí hủy" khóa. Trang hiện khi `features` của cơ sở ([Xác thực #4](../api/auth.md#4-danh-sách-cơ-sở)) không có `packages_wallet`, và cả khi API trả 403 `PLAN_FEATURE_REQUIRED` cho một lệnh ghi. Ở MH-51: "Gói liệu trình có ở gói Chuyên nghiệp" |
| Vai trò khác chủ cơ sở | Trang 403 chung của khung quản trị, không có câu riêng của màn |
| 409 `NAME_TAKEN` | Dưới ô "Tên gói": "Đã có gói đang bán tên này." |
| 409 `PACKAGE_LIMIT` | "Cơ sở đã đủ {max} gói." |
| 404 `NOT_FOUND` ở biến thể | Dưới ô "Dịch vụ áp dụng": "Dịch vụ này không còn." và đọc lại danh sách |
| 400 `VALIDATION_FAILED` | Lỗi dưới ô theo `errors` |
| 402, 403 `TENANT_LOCKED` | Trang gói hết hạn hay trang tạm ngưng theo khung quản trị |
| 429 `RATE_LIMITED` | Giữ trạng thái, thử lại sau `Retry-After` |
| 5xx | Toast kèm `requestId`, nút mở lại |

## MH-30 Bán gói

Hai cột như nạp ví ([Ví của khách](./wallet.md#mh-30-nạp-ví)): bên trái chọn loại, khách, gói và phương thức; bên phải khối "Tóm tắt" (rộng 360), dưới nó khối "Gói của khách". Dưới 900px một cột. Màn có một `h1` "Bán gói".

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | "Loại bán" | Nút chọn (`Segmented`) | "Bán gói" (chọn khi `type=package`), "Nạp ví". Đổi loại đổi `h1` và thân màn, giữ khách và chi nhánh đã chọn, bỏ gói đã chọn; địa chỉ đổi `type` |
| 2 | Ô "Khách" | Ô tìm | Như MH-30 nạp ví: tìm theo số điện thoại hoặc tên, chọn xong hiện tên và số điện thoại, `?customer=` chọn sẵn, khách lẻ không chọn được ("Chọn khách đã có hồ sơ.") |
| 3 | Ô "Chi nhánh" | `select` | Như MH-30 nạp ví: một chi nhánh trong phạm vi thì không hiện |
| 4 | Khối "Chọn gói" | Thẻ chọn (`radio`) | Gói đang bán ([#1](../api/packages.md#1-danh-sách-gói-bán) với `selling=true` và `branchId` của chi nhánh đã chọn; đổi chi nhánh thì đọc lại, giữ gói đang chọn nếu còn bán), mỗi thẻ: tên, dòng phụ "{dịch vụ} · {biến thể} · hạn {n} ngày · giá lẻ {giá}/buổi", giá. Không chọn sẵn. Gói có biến thể đã xóa không hiện. Chú dưới: "Gói và giá cấu hình ở Cài đặt › Gói liệu trình." (chủ cơ sở thấy liên kết tới MH-51) |
| 5 | "Phương thức" | Nút chọn (`Segmented`) | "Tiền mặt" (mặc định), "Thẻ", "Chuyển khoản". Tiền mặt có ô "Khách đưa" (mặc định bằng giá) và dòng "Thối lại {tiền}"; thẻ chỉ ghi tay |
| 6 | Khối "Tóm tắt" | `dl` | "Gói" (tên), "Số buổi", "Hết hạn" (tiền mặt, thẻ: `dd/mm/yyyy` của ngày hôm nay cộng số ngày; chuyển khoản: "Tính từ ngày tiền về"), "Giá lẻ lúc mua" (`retailVnd` của gói ở chi nhánh đã chọn, {giá}/buổi), "Phí hủy" (chỉ khi lớn hơn 0), "Thu" (đậm, bằng giá gói). Chưa chọn gói: các dòng trống |
| 7 | Chú dưới "Tóm tắt" | Chữ nhỏ | "Tiền gói vào tiền trả trước, chưa là doanh thu. Mỗi buổi dùng chuyển {doanh thu buổi} sang doanh thu. Hoàn gói trừ các buổi đã dùng theo giá lẻ lúc mua và phí hủy." Chưa chọn gói thì bỏ số |
| 8 | Nút chính | Nút lớn, rộng hết khung | Tiền mặt và thẻ: "Thu {tiền}"; chuyển khoản: "Hiện mã QR". Khóa khi chưa chọn khách hay gói |
| 9 | Chú dưới nút | Chữ nhỏ | "Bấm hai lần vẫn chỉ ghi một lần bán." |

Bấm "Thu" khóa nút và gửi [#6](../api/packages.md#6-bán-gói) với `priceVnd` là giá của thẻ gói đang chọn và một `idempotencyKey` sinh lúc mở màn và sinh lại khi nội dung đổi (khách, chi nhánh, gói, giá đã thấy, phương thức, tiền khách đưa). Bấm lần hai khi chưa có kết quả dùng lại chính yêu cầu đang chờ; bấm lại sau lỗi mạng hay 5xx gửi cùng khóa. Tiền mặt và thẻ xong ngay: toast "Đã bán {gói} cho {khách}.", khối "Gói của khách" tải lại, gói đã chọn và tiền khách đưa về trống, khóa mới được sinh. Lần bán kết thúc (xong, hủy) cũng sinh khóa mới. 409 `BRANCH_ARCHIVED`: "Chi nhánh này đã ngừng dùng. Chọn chi nhánh khác." và danh sách chi nhánh đọc lại.

### Chuyển khoản

[#6](../api/packages.md#6-bán-gói) trả lần bán `pending`: hiện hộp "Chuyển khoản {tiền}" (`dialog`, rộng 420), giống hộp QR của nạp ví ([Ví của khách](./wallet.md#chuyển-khoản)):

| # | Mục | Ghi chú |
|---|---|---|
| 1 | Mã QR | 148 vuông, nền trắng, `role="img"`, `aria-label` "Mã QR chuyển {tiền}"; dựng từ `transfer.qrPayload` |
| 2 | Thông tin | "Nội dung" ({`transferContent`}), "Người nhận" ({`payeeName`}); không có hạn |
| 3 | Dòng trạng thái | Chấm màu nhấn, "Đang chờ ngân hàng báo. Tiền về thì tự đóng và gói có hiệu lực." |
| 4 | Chú thích | "Đóng hộp này không hủy mã: tiền về sau vẫn được ghi, một lần." |
| 5 | Nút | "Hủy lần bán", "Đóng, chờ ở đây", "Giả lập: tiền về" (chỉ khi `simulator`, kèm "Gửi lặp {n} lần" từ 1 đến 10) |

Trang hỏi [#7](../api/packages.md#7-một-lần-bán) mỗi 3 giây (lần đầu ngay khi hộp mở), tạm dừng khi thẻ trình duyệt ẩn và hỏi ngay một lần khi hiện lại. Khi lần bán đang chờ tiền, các ô "Loại bán", "Chi nhánh", "Chọn gói", "Phương thức" khóa, ô "Khách" không khóa, nút chính vẫn là "Hiện mã QR" và mở lại hộp; hủy lần bán hay tiền về thì mở khóa. Đổi khách thì trang thôi hỏi và thôi hiện lần bán đó: mã không bị hủy, tiền về sau vẫn được ghi một lần. Khi `succeeded`: đóng hộp, toast "Tiền về. Đã bán {gói} cho {khách}." và tải lại khối "Gói của khách". Phím Esc hay bấm ngoài đóng hộp, không hủy mã; mở lại bằng liên kết "Mở mã QR" ở dòng "Đang chờ chuyển khoản" của "Tóm tắt". "Hủy lần bán" hỏi lại:

| Hộp | Nội dung | Nút |
|---|---|---|
| Hủy lần bán | "Hủy lần bán {gói}?" "Mã chuyển khoản {mã} sẽ bị hủy. Nếu khách vẫn chuyển, tiền về sẽ được hoàn đủ." | "Hủy lần bán" (danger), "Đóng" |

## Khối "Gói của khách"

Hiện dưới "Tóm tắt" của MH-30 loại "Bán gói" sau khi chọn khách (loại "Nạp ví" có khối "Ví của khách"); MH-33 sẽ dùng lại nguyên khối. Đọc [#10](../api/packages.md#10-gói-của-một-khách).

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | `h2` "Gói của {khách}" | Tiêu đề | Khách chưa có gói: "Chưa có gói nào." |
| 2 | Mỗi gói | Thẻ (hay hàng) | Tên gói (dòng phụ "{dịch vụ}"); badge theo `state`: "Đang dùng", "Hết buổi", "Hết hạn", "Đã hoàn"; "Còn {n}/{tổng} buổi"; "Hạn {dd/mm/yyyy}"; "Đang giữ {n} buổi" (chú "Dành cho hóa đơn đang chờ chuyển khoản.") chỉ khi lớn hơn 0. Mới nhất trước. Gói đã hoàn ghi thêm "Đã hoàn {tiền} ngày {dd/mm/yyyy}" |
| 3 | "Gia hạn" | Nút phụ nhỏ | Lễ tân, quản lý, chủ cơ sở thấy. Khóa ở gói đã hoàn hay hết buổi, kèm chú "Gói này không gia hạn được." Gói Cơ bản: ổ khóa, mở trang giải thích |
| 4 | "Hoàn gói" | Nút phụ nhỏ | Chỉ quản lý và chủ cơ sở thấy. Khóa ở gói đã hoàn, hết buổi, hay đang giữ buổi, kèm chú lý do ("Gói đã hoàn.", "Gói đã hết buổi, không có gì để hoàn.", "Gói đang giữ {n} buổi cho hóa đơn chờ tiền về."). Gói Cơ bản vẫn dùng được |

### Gia hạn

"Gia hạn" mở hộp "Gia hạn {gói}" (`dialog`, rộng 420):

| # | Mục | Ghi chú |
|---|---|---|
| 1 | Câu mở đầu | "Hạn hiện tại {dd/mm/yyyy}." (gói hết hạn: "Đã hết hạn {dd/mm/yyyy}.") |
| 2 | Số ngày | Chip "7 ngày", "14 ngày", "30 ngày" và ô "Số khác" (hậu tố "ngày", từ 1 đến 90); lỗi dưới ô theo `OUT_OF_RANGE`, `INVALID_VALUE` |
| 3 | Dòng hạn mới | `role="status"`: "Hạn mới {dd/mm/yyyy}." tính như BR-106.25 (còn hạn: cộng vào hạn cũ; đã hết: tính từ hôm nay) |
| 4 | Ô "Lý do" | Nhiều dòng, đếm "{n}/200"; bắt buộc; lỗi `REQUIRED`, `TOO_LONG` |
| 5 | Nút | "Gia hạn" (khóa khi chưa đủ), "Đóng" |

Gửi [#12](../api/packages.md#12-gia-hạn) với `expiresOn` là hạn đã đọc; thành công: toast "Đã gia hạn {gói} tới {dd/mm/yyyy}.", đóng hộp, tải lại khối. 409 `PACKAGE_STALE`: "Hạn của gói vừa được đổi." và đọc lại; 409 `PACKAGE_NOT_EXTENDABLE`: "Gói này không gia hạn được."

### Hoàn gói

"Hoàn gói" mở hộp "Hoàn {gói}" (`dialog`, rộng 420):

| # | Mục | Ghi chú |
|---|---|---|
| 1 | Câu mở đầu | "Đã dùng {n}/{tổng} buổi." |
| 2 | Tính số hoàn | `dl` từ `refundPreview`: "Giá gói", "Trừ {n} buổi đã dùng (giá lẻ {giá lẻ} mỗi buổi)", "Trừ phí hủy", "Hoàn" (đậm), "Cơ sở giữ". "Hoàn" và "Cơ sở giữ" là `refundPreview.amountVnd` và `forfeitedVnd`; hai dòng "Trừ" là số buổi đã dùng nhân `unitPriceVnd` và `cancelFeeVnd` của gói. Số hoàn bằng 0 ghi thêm "Không hoàn tiền; cơ sở giữ phần còn lại." |
| 3 | Ô "Lý do" | Nhiều dòng, đếm "{n}/200"; bắt buộc; lỗi `REQUIRED`, `TOO_LONG` |
| 4 | Nút | "Tiếp tục" (khóa khi chưa đủ), "Đóng" |

"Tiếp tục" mở hộp xác nhận (D-14 mức 1):

| Hộp | Nội dung | Nút |
|---|---|---|
| Hoàn gói | "Hoàn {tiền} cho {khách}?" "Cơ sở giữ {tiền}. Lý do: {lý do}. Hệ thống ghi số tiền đã hoàn; bạn đưa tiền cho khách ngoài hệ thống. Không hoàn tác được." | "Hoàn {tiền}" (danger), "Quay lại" |

Gửi [#13](../api/packages.md#13-hoàn-gói) với `idempotencyKey` sinh lúc mở hộp và `expectedAmountVnd` là số "Hoàn" đang hiện (`refundPreview.amountVnd`); thành công: toast "Đã ghi hoàn {tiền} của {gói}.", đóng hộp, tải lại khối. 409 `PACKAGE_REFUND_CHANGED`: "Số hoàn vừa đổi thành {tiền}. Kiểm lại rồi hoàn." trong hộp, đọc lại gói, hộp hiện số mới, sinh khóa mới, không tự gửi lại. 409 `PACKAGE_HAS_HELD_SESSIONS`: "Gói đang giữ {n} buổi cho hóa đơn chờ tiền về." trong hộp; 403 `FORBIDDEN`: "Chỉ quản lý và chủ cơ sở hoàn gói được."

### Trạng thái khác và lỗi của MH-30 bán gói

| Tình huống | Hiển thị |
|---|---|
| Đang tải | Khung xám cho "Tóm tắt", danh sách gói và khối "Gói của khách" |
| Gói Cơ bản | Ổ khóa và trang giải thích thay phần bán (không có "Chọn gói", "Phương thức", "Tóm tắt"); ô "Khách" và khối "Gói của khách" vẫn dùng được (BR-106.4). Ở MH-30: "Gói liệu trình có ở gói Chuyên nghiệp" |
| Không có gói đang bán | "Chưa có gói nào đang bán." kèm liên kết "Tạo gói" tới MH-51 (chủ cơ sở); vai trò khác: "Nhờ chủ cơ sở tạo gói." |
| Kỹ thuật viên | "Bán gói do lễ tân, quản lý và chủ cơ sở làm." |
| 409 `PACKAGE_NOT_SELLABLE` | "Gói này vừa ngừng bán." và đọc lại danh sách, bỏ gói đã chọn |
| 409 `PACKAGE_PRICE_CHANGED` | "Giá gói vừa đổi thành {giá}. Kiểm lại rồi thu." (`currentPriceVnd`); đọc lại danh sách, giữ gói đang chọn (thẻ hiện giá mới), sinh khóa mới; không tự thu lại |
| 403 `PLAN_FEATURE_REQUIRED` (bán, hủy, giả lập, gia hạn) | Trang giải thích ổ khóa (không bao giờ ở hoàn gói) |
| 404 `NOT_FOUND` | "Không tìm thấy khách này." |
| 409 `PACKAGE_SALE_NOT_PENDING` | Tải lại lần bán; thấy `succeeded` thì toast "Tiền đã về." |
| Gửi lại lần bán chuyển khoản (cùng `idempotencyKey`) khi tiền đã về: #6 trả 200, lần bán `succeeded` | Toast "Tiền đã về." như ở dòng trên, không mở hộp QR; khối "Gói của khách" đọc lại |
| 409 `IDEMPOTENCY_KEY_REUSED` | Sinh khóa mới, hỏi người dùng kiểm lại nội dung rồi gửi lại |
| 400 `VALIDATION_FAILED` | Lỗi dưới ô theo `errors` |
| 402, 403 `TENANT_LOCKED` | Trang gói hết hạn hay trang tạm ngưng theo khung quản trị |
| 429 `RATE_LIMITED` | Giữ trạng thái, bỏ lần hỏi, hỏi lại sau `Retry-After` |
| 5xx, mất mạng khi hỏi #7 | Dòng nhỏ "Chưa cập nhật được trạng thái. Đang thử lại." kèm `requestId` với 5xx; không bao giờ tự đổi trạng thái vì lỗi mạng. Lỗi khi bấm "Thu" hay "Hoàn": toast kèm `requestId`, nút mở lại, gửi lại dùng cùng khóa |

## MH-29: dùng buổi gói

Bảng "Hóa đơn nháp" của MH-29 ([Hóa đơn](./invoices.md#mh-29-thu-tiền)) thêm lựa chọn dùng buổi gói ở **từng dòng dịch vụ**; dòng bán lẻ không có:

| # | Mục | Ghi chú |
|---|---|---|
| 1 | Nút "Dùng buổi gói" | Ở cột thao tác của dòng dịch vụ khi hóa đơn `draft` và không chờ tiền về (điện thoại: dưới chữ của dòng). Đọc gói của khách ([#10](../api/packages.md#10-gói-của-một-khách)) ngay khi hóa đơn có khách, kể cả gói Cơ bản. Hóa đơn khách lẻ: khóa, chú "Khách lẻ không có gói." Đang đọc: khóa, "Đang đọc gói…". Đọc lỗi: khóa, "Chưa đọc được gói." kèm nút "Thử lại"; các phương thức thu khác vẫn dùng được. Khách không có gói nào áp dụng cho dịch vụ của dòng (cùng biến thể, chưa hoàn): khóa, chú "Khách không có gói áp dụng cho {dịch vụ}." Gói Cơ bản: ổ khóa; bấm mở hộp "Dùng buổi gói" chứa trang giải thích ổ khóa, đóng hộp thì những gì đang nhập ở MH-29 còn nguyên |
| 2 | Danh sách gói | Bấm nút mở hộp "Dùng buổi gói" (`dialog`, rộng 420, ở mọi khổ) có danh sách (`listbox`) các gói của khách cùng biến thể với dòng, chưa hoàn. Mỗi gói: tên, dòng phụ "Còn {n} buổi · hạn {dd/mm/yyyy}". Gói không dùng được bị khóa kèm lý do: "Đã hết hạn {dd/mm/yyyy}.", "Hết buổi.", "Đang giữ cho hóa đơn khác." (còn buổi nhưng đang giữ hết), "Đã dùng hết buổi còn lại cho các dòng khác." Chọn một gói gửi [Hóa đơn #12](../api/invoices.md#12-chọn-buổi-gói-cho-dòng) với `version` |
| 3 | Dòng đã chọn | "Đơn giá" gạch ngang, "Thành tiền" 0 ₫ (số của API: `netVnd`); chữ phụ "Dùng buổi gói: {tên gói} · buổi {n}/{tổng}" (n là số nhỏ nhất chưa có buổi chưa trả, cộng thứ tự dòng trong hóa đơn, BR-106.17; khi n lớn hơn tổng, tức dòng không còn buổi, chỉ ghi "Dùng buổi gói: {tên gói}"); nút "Bỏ buổi gói" (tên đọc được "Bỏ buổi gói của {dịch vụ}") gửi `customerPackageId = null`, không cần tính năng |
| 4 | Khối "Thanh toán" | Thêm dòng "Dùng buổi gói" (−{tiền}, khi lớn hơn 0) giữa "Tạm tính" và "Giảm giá" (thứ tự BR-22) |
| 5 | Khối "Giảm giá" | Chú đổi thành "Giảm giá cần quyền quản lý và lý do; ghi vào nhật ký. Tính sau khi trừ buổi gói và trước khi trừ cọc." |
| 6 | Dòng chú dưới bảng | Khách có gói áp dụng: "Giá dịch vụ giữ như lúc đặt. Chọn buổi gói thì dòng thành 0." |

Còn phải thu bằng 0 (buổi gói, giảm giá, cọc phủ hết): nút "Hoàn tất" như MH-29, trừ buổi lúc bấm. Dòng trạng thái và nút chính tính buổi gói như mọi khoản. Có chuyển khoản và buổi gói: hộp QR có thêm câu "{n} buổi gói đã giữ cho hóa đơn này, trừ khi tiền về." và hộp "Đổi phương thức" nói thêm "Buổi gói được nhả lại." Số buổi ở câu đó là số dòng dùng buổi của lần thu đang chờ.

Bảng "Lỗi" của MH-29 có thêm:

| Mã hoặc tình huống | Hiển thị |
|---|---|
| 409 `PACKAGE_NOT_USABLE` (chọn buổi hay lúc thu) | Dưới dòng: theo `reason`: `expired` "Gói đã hết hạn {dd/mm/yyyy}.", `refunded` "Gói đã được hoàn.", `no_sessions` "Gói không còn buổi." (nếu `sessionsHeld` lớn hơn 0: "Gói còn {n} buổi nhưng đang giữ cho hóa đơn khác."), `wrong_service` "Gói này không dùng cho dịch vụ này.", `wrong_customer` "Gói này không phải của khách trên hóa đơn."; đọc lại gói của khách; không tự bỏ chọn; nút "Thu" khóa tới khi bỏ chọn hay chọn gói khác, kèm chú "Bỏ buổi gói này hoặc chọn gói khác rồi mới thu được." Lúc thu, API không nêu dòng nào: lý do hiện dưới dòng chọn gói có số buổi còn và số buổi đang giữ trùng số API báo, không có thì dưới dòng đầu tiên chọn gói |
| 409 `PACKAGE_NEEDS_CUSTOMER` | "Khách lẻ không dùng buổi gói được." và bỏ chọn; nút "Dùng buổi gói" khóa |
| 403 `PLAN_FEATURE_REQUIRED` | Hộp "Dùng buổi gói" chứa trang giải thích ổ khóa; các dòng giữ nguyên chọn, nút "Thu" khóa tới khi bỏ chọn, kèm chú "Gói liệu trình có ở gói Chuyên nghiệp. Bỏ buổi gói để thu." (hóa đơn còn dòng chọn gói mà cơ sở không có tính năng cũng thế) |

Sau khi thu, hủy lần thu hay tiền chuyển khoản về, gói của khách được đọc lại (số buổi còn và "Đang giữ" đổi theo BR-106.20).

## MH-31: buổi gói ở hóa đơn

Danh sách: nút ở đầu trang là "Bán gói, nạp ví" tới MH-30 với `type=package`; chip "Phương thức" không đổi (buổi gói không phải phương thức thu). Chi tiết hóa đơn ([Hóa đơn](./invoices.md#chi-tiết)):

| # | Khối | Thay đổi |
|---|---|---|
| 1 | "Dòng hóa đơn" | Dòng dùng buổi: "Đơn giá" gạch ngang, "Thành tiền" 0 ₫, chữ phụ "Buổi gói: {tên gói} · buổi {n}/{tổng}" (`package.sessionNo` và `package.sessionsTotal` sau khi thu; trước khi thu: "Dùng buổi gói: {tên gói}") |
| 2 | "Tổng" | Thêm dòng "Dùng buổi gói" (−{tiền}, khi lớn hơn 0) giữa "Tạm tính" và "Giảm giá" |
| 3 | Bản in | Có dòng "Dùng buổi gói" ở phần tổng và chữ phụ "Buổi gói: …" ở dòng |

## Điện thoại và trợ năng

- 390×844: MH-51 bảng là thẻ (tên, dòng phụ, badge, giá và số buổi), bảng bên và hộp rộng hết chiều ngang trừ lề; MH-30 một cột, "Tóm tắt" và khối "Gói của khách" xuống dưới ô nhập; hộp QR, gia hạn, hoàn gói rộng hết chiều ngang trừ lề.
- MH-29: hộp "Dùng buổi gói" rộng hết chiều ngang trừ lề; dòng đã chọn xếp tên, chữ phụ, rồi "Bỏ buổi gói".
- Số trạng thái mới và thay đổi trạng thái đọc qua vùng `role="status"`; nút có tên đọc được ("Bỏ buổi gói của Gội sấy", "Gia hạn Gói 10 lần gội sấy", "Hoàn Gói 10 lần gội sấy"); chữ đạt tương phản 4,5 : 1; mọi nút chọn có `aria-pressed`; badge có chữ, không dùng màu làm tín hiệu duy nhất. Không câu hiển thị nào có mã quy tắc.

## Liên quan

- Nghiệp vụ: [Gói liệu trình](../features/packages.md), [Sổ cái](../features/ledger.md)
- API: [Gói liệu trình](../api/packages.md), [Hóa đơn](../api/invoices.md)
- Màn hình: [Hóa đơn (MH-29, MH-31)](./invoices.md), [Ví của khách](./wallet.md), [Danh sách màn hình](./index.md)
