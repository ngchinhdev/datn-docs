---
title: Danh sách màn hình
description: Toàn bộ màn hình của Sapio theo khu vực và vai trò, kèm route, đợt làm mock, mức độ thiết kế và quy tắc nghiệp vụ liên quan.
---

Danh sách này rút từ [phạm vi làm chắc](../overview/scope.md#31-làm-chắc-bắt-buộc) và [6 vai trò](../overview/scope.md#4-vai-trò-người-dùng) của roadmap. Không thêm tính năng ngoài phạm vi: không có bảng giá hay thu phí nền tảng, kho vật tư, hạng thành viên ([3.3](../overview/scope.md#33-không-làm-đưa-vào-chương-hướng-phát-triển)). Màn hình mới phát sinh thì thêm vào đây trước, rồi mới vẽ hoặc code.

## Cách đọc

**Vai trò:** KH khách hàng · LT lễ tân/thu ngân · KTV kỹ thuật viên · QL quản lý chi nhánh · CCS chủ cơ sở · QTNT quản trị nền tảng. Chủ cơ sở thấy mọi màn của lễ tân và quản lý; quản lý chỉ thấy chi nhánh được giao.

**Đợt** (mock đi trước code một giai đoạn):

| Đợt | Mục tiêu | Phục vụ code ở |
|---|---|---|
| 1 | Tài khoản, khung ứng dụng, cấu hình cơ sở, đặt lịch, ca và nghỉ phép | Giai đoạn 2–3 (nền tảng, lõi đặt lịch) |
| 2 | Tiền: thu tiền, cọc, gói, ví, hóa đơn, hoàn tiền, gói Sapio | Giai đoạn 4 |
| 3 | Hoa hồng, báo cáo, thông báo, chatbot, tổng quan | Giai đoạn 5–6 |

**Mức thiết kế:**

- **Vẽ:** vẽ riêng trên canvas Claude Design rồi mới code. Dành cho màn thể hiện bài toán của đề tài hoặc có tương tác riêng.
- **DS:** dựng từ *mẫu trang danh sách* (MH-08): tiêu đề, nút chính, tìm kiếm, bộ lọc, bảng hoặc thẻ trên điện thoại, phân trang, trạng thái trống. Ghi rõ cột và bộ lọc là đủ.
- **Form:** dựng từ *mẫu trang form* (MH-09): các nhóm trường, lưu, hủy thay đổi, lỗi từng trường. Ghi rõ trường là đủ.
- **Nhẹ:** trang đơn giản theo khung chung, không cần vẽ.

**Trạng thái:** Chưa làm · Đang làm · Đã chốt. Đã chốt nghĩa là màn đã xong đặc tả và mock, dùng làm căn cứ để code; giảng viên xem sau, góp ý thì sửa màn và ghi vào tiến độ. Trạng thái hiện trên trang `/mock/screens` (lấy từ `mock/screens.ts`).

## Quy ước route

Đã chốt ở [T-15](../decisions/t15-web-routes.md); trang khách chạy trên tên miền con theo [T-16](../decisions/t16-tenant-subdomains.md).

- **Tiếng Anh**, chữ thường, nối bằng gạch ngang, danh từ số nhiều cho tập hợp (`/customers/[id]`), cùng từ với [Thuật ngữ](../overview/glossary.md). Lý do: khớp tên trong code và API (`/v1/customers`), không có vấn đề dấu tiếng Việt trong URL, theo thói quen của các sản phẩm SaaS. Chữ hiển thị trên màn hình vẫn là tiếng Việt; tài liệu `/docs` giữ đường dẫn tiếng Việt.
- **Bốn khu:**

| Khu | Tiền tố | Ai dùng |
|---|---|---|
| Công khai của Sapio | `/`, `/signup`, `/login`... | Người chưa đăng nhập |
| Trang khách của một cơ sở | `[tenant].<domain>/...` (T-16); mock: `/mock/[tenant]/...` | Khách hàng |
| Khu nội bộ của một cơ sở | `/app/[tenant]/...` | LT, KTV, QL, CCS |
| Quản trị nền tảng | `admin.<domain>/...` | QTNT |

- `[tenant]` là slug của cơ sở (`toc-may`, `la-sen`). Slug nằm trong URL cả ở khu nội bộ, để mở hai cơ sở ở hai tab không lẫn, và link gửi cho đồng nghiệp mở đúng cơ sở. Quyền vẫn xét theo cặp (cơ sở, vai trò) của tài khoản.
- Slug theo BR-72: chữ thường không dấu, số, gạch ngang, duy nhất, không trùng từ dành riêng (`app`, `admin`, `login`...).
- Trạng thái xem đặt trong query để chia sẻ link và tải lại không mất: `?date=2026-11-07`, `?view=resources`, `?branch=q3`, `?step=time`.
- **Mock** dùng đúng route thật, thêm tiền tố `/mock`: `/mock/toc-may/book`, `/mock/app/toc-may/calendar`. Đổi cơ sở là đổi slug trong URL. Các URL mock cũ (`/mock/dat-lich`, `/mock/le-tan`, `/mock/hom-nay`) chuyển hướng 308 sang route mới; cơ sở lấy từ `?tenant=`.

## A. Tài khoản và đăng ký cơ sở

| Mã | Màn hình | Route | Vai trò | Đợt | Mức | Ghi chú |
|---|---|---|---|---|---|---|
| MH-01 | Trang giới thiệu Sapio | `/` | Ai cũng xem | 1 | Vẽ | **Đã chọn.** Một trang: lời giới thiệu kèm ảnh lịch nhiều cột, tính năng chính, bảng giá hai gói lấy từ dữ liệu (BR-83), nút "Đăng ký cơ sở" và "Đăng nhập" |
| MH-02 | Đăng ký cơ sở | `/signup?step=account\|verify\|business\|done` | CCS | 1 | Vẽ | **Đã chọn.** Tài khoản (mật khẩu BR-73) → mã 6 số qua email → tên, địa chỉ `toc-may.sapio.vn`, chi nhánh đầu, giờ mở cửa, số Ghế, Giường, Phòng → đã tạo, **dùng thử 7 ngày**. BR-72, BR-74, BR-80. [Đặc tả](./signup.md) |
| MH-03 | Đăng nhập | `/login` | Nhân sự | 1 | Vẽ | **Đã chọn.** Email + mật khẩu, "Giữ đăng nhập trên máy này"; sai thì báo chung, từ lần 3 báo số lần còn lại, sai 5 lần tạm khóa 15 phút (BR-76) |
| MH-04 | Quên và đặt lại mật khẩu | `/forgot-password`, `/reset-password` | Nhân sự | 1 | Vẽ | **Đã chọn.** Luôn báo cùng một câu; link 30 phút, dùng một lần, gửi lại sau 60 giây; đặt xong đăng xuất máy khác, vào cơ sở dùng gần nhất (BR-73, BR-77) |
| MH-05 | Nhận lời mời | `/invite/[token]` | LT, KTV, QL | 1 | Vẽ | **Đã chốt.** Thẻ lời mời (vai trò, chi nhánh, người mời, hết hạn). Email chưa có tài khoản: điền tên, tạo mật khẩu; đã có: đăng nhập đúng email đó. Từ chối được; hết hạn, thu hồi, đã nhận, đã từ chối, link lạ có trang riêng (BR-78, BR-95.30 đến 95.38). [Đặc tả](./staff.md) |
| MH-06 | Chọn cơ sở | `/select-workspace` | Nhân sự | 1 | Vẽ | **Đã chốt.** Danh sách cơ sở kèm vai trò, chi nhánh, nhãn "Dùng gần nhất"; cơ sở hết gói ở trạng thái "Tạm dừng"; lời mời đang chờ nhận hoặc từ chối ngay tại đây (BR-79, BR-95.38). [Đặc tả](./select-workspace.md), phần lời mời ở [Nhân sự](./staff.md) |

## B. Khung chung

| Mã | Màn hình | Route | Vai trò | Đợt | Mức | Ghi chú |
|---|---|---|---|---|---|---|
| MH-07 | Khung ứng dụng | mọi route `/app/[tenant]` | Nhân sự | 1 | Vẽ | Thanh bên theo vai trò, đổi chi nhánh, tìm nhanh khách, menu tài khoản, nút sáng/tối. Máy tính: thanh bên; iPad: thu gọn thành icon; điện thoại: thanh điều hướng dưới (như `LeTanDienThoai`). Bộ chọn chi nhánh chỉ liệt kê chi nhánh đang dùng (BR-93.9). Dải báo dùng thử, sắp hết hạn (`Banner`, BR-86); mục ngoài gói có ổ khóa (BR-87) |
| MH-08 | Mẫu trang danh sách | | | 1 | Vẽ | Dùng cho mọi màn mức DS |
| MH-09 | Mẫu trang form | | | 1 | Vẽ | Dùng cho mọi màn mức Form; có thanh "Còn thay đổi chưa lưu". Dưới 900px menu Cài đặt là trang `/settings`: trang đầu mục chỉ có breadcrumb "Cài đặt ›", trang con (chi tiết) có thêm nút "‹ {mục}" |
| MH-10 | Trang lỗi và trạng thái | | Mọi người | 1 | Vẽ | **Đã chọn.** 403 trong khung; 404 nội bộ và 404 tên miền con không có; 500 kèm mã lỗi; cơ sở bị khóa (chủ thấy lý do, nhân viên và khách không); mất kết nối realtime trên lịch (BR-75, BR-79) |

## C. Khách hàng: `[tenant].<domain>`

Route trong bảng là đường dẫn trên tên miền con của cơ sở (ví dụ `/book` là `toc-may.sapio.vn/book`). Mock dùng `/mock/[tenant]/book`.

| Mã | Màn hình | Route | Vai trò | Đợt | Mức | Ghi chú |
|---|---|---|---|---|---|---|
| MH-11 | Trang cơ sở | `/` | KH | 1 | Vẽ | **Đã chọn.** Tên, ảnh, địa chỉ chi nhánh, giờ mở cửa, nhóm dịch vụ và giá, nhân viên (hồ sơ công khai, BR-15), chính sách hủy; nút "Đặt lịch". Dùng thử: xem thử ở `/app/[tenant]/preview` (BR-81). [Đặc tả](./booking.md) |
| MH-12 | Luồng đặt lịch | `/book?step=service\|datetime\|info\|confirm` | KH | 1 | Vẽ | **Đang làm** (D-12, D-13, D-14). BR-03, BR-06, BR-07, BR-13, BR-14, BR-16, BR-17, BR-98. [Đặc tả](./booking.md) |
| MH-13 | Đặt nhiều dịch vụ | trong MH-12 | KH | 1 | Vẽ | **Đã chọn.** BR-18. Thêm dịch vụ vào giỏ, thứ tự làm, cùng hay khác thợ; giờ trống tính cho cả chuỗi (BT1). [Đặc tả](./booking.md#nhiều-dịch-vụ-mh-13-và-đặt-nhóm-mh-14) |
| MH-14 | Đặt nhóm | trong MH-12 | KH | 1 | Vẽ | **Đã chọn.** BR-19. Nhiều người cùng giờ, mỗi người một dịch vụ, người đi cùng chỉ cần tên; không đủ chỗ thì gợi ý giờ lệch nhau. [Đặc tả](./booking.md#nhiều-dịch-vụ-mh-13-và-đặt-nhóm-mh-14) |
| MH-15 | Trả tiền cọc | `/book/pay?appointment=[id]` | KH | 2 | Vẽ | **Đã chốt.** BR-29, BR-102. QR của provider giả lập (D-09), số tiền, nội dung chuyển khoản, đếm ngược giữ chỗ (không gia hạn); hỏi trạng thái mỗi 3 giây; ba kết quả: đã xác nhận, tiền về muộn vẫn xác nhận, đã hoàn kèm giờ gợi ý; nút "Giả lập chuyển khoản" khi bật `PAYMENT_SIMULATOR`; rời trang rồi quay lại vẫn xem được. [Đặc tả](./deposit.md) |
| MH-16 | Đăng nhập khách | `/login` | KH | 1 | Nhẹ | **Đã chốt.** Email → mã 6 số (BR-16, BR-101.1); dùng lại mã và phiên của luồng đặt lịch; phiên gắn với cơ sở; email chưa có hồ sơ nhận cùng câu trả lời, không nhận mã (BR-101.2). [Đặc tả](./customer-changes.md#mh-16-đăng-nhập-khách) |
| MH-17 | Lịch của tôi | `/me` | KH | 1 | Nhẹ | **Đã chốt.** Hai nhóm "Sắp tới" và "Đã qua", chỉ lịch của khách đang đăng nhập (BR-101.9); "Đặt lại" mở MH-12 với cùng dịch vụ (BR-101.12). [Đặc tả](./customer-changes.md#mh-17-lịch-của-tôi) |
| MH-18 | Chi tiết lịch hẹn của khách | `/me/appointments/[id]` | KH | 1 | Vẽ | **Đã chốt.** Đổi giờ cả lịch (BR-08: trước X giờ, tối đa N lần; giữ dịch vụ, biến thể, giá), hủy cả lịch kèm hộp hỏi lại; cọc đã trả và mức hoàn theo chính sách đã chốt, hoàn tự động (BR-101.33, BR-102.40); hết hạn tự đổi hay đủ N lần thì ẩn nút, hiện số điện thoại cơ sở; chế độ đổi giờ cho "Chọn lại giờ" từ MH-64 (BR-101.37 đến 101.40). [Đặc tả](./customer-changes.md#mh-18-chi-tiết-lịch-hẹn-của-khách) |
| MH-19 | (đã bỏ, D-16) | | | | | Không còn đối tượng được phục vụ |
| MH-20 | Gói và ví | `/me/wallet` | KH | 2 | Nhẹ | **Đã chọn.** Số buổi còn và hạn của gói; số dư tiền thật, tiền tặng; lịch sử |
| MH-21 | Thông tin cá nhân | `/me/profile` | KH | 1 | Form | **Đã chọn.** Họ tên, số điện thoại, email; đồng ý nhận quảng cáo (BR-64) |
| MH-22 | Khung chat đặt lịch | nổi trên MH-11, MH-12 | KH | 3 | Vẽ | **Đã chọn.** BT7, BR-92: hỏi giá, giờ; giữ chỗ rồi chuyển sang bước Thông tin liên hệ (OTP); "Gặp lễ tân"; hết lượt (BR-67); điện thoại toàn màn hình, máy tính khung góc phải |
| MH-23 | Email gửi khách | | KH | 1 (OTP), 3 | Nhẹ | **Đã chọn.** Mã OTP, xác nhận lịch, nhắc 24h và 2h, đã đổi, đã hủy, đã hoàn tiền, hỏi ý đổi người hoặc dời giờ (BR-99.36) |
| MH-64 | Khách trả lời đề nghị | `/reply/[token]` | KH | 1 | Nhẹ | **Đã chọn.** Link ký trong thư hỏi ý, không đăng nhập, dùng một lần: xem đề nghị đổi người hoặc dời giờ, "Đồng ý" hoặc "Không đồng ý" trước hạn trả lời; câu hỏi đổi người của lịch lễ tân có "Đồng ý" và "Chọn lại giờ" (BR-100.42), sau "Chọn lại giờ" có nút "Chọn giờ mới" tới MH-18 (BR-101.37); trạng thái hết hạn, đã trả lời, đã đóng, link sai (BR-33, BR-99.27). Mock chưa có. [Đặc tả](./leave.md) |

## D. Lễ tân và thu ngân: `/app/[tenant]`

| Mã | Màn hình | Route | Vai trò | Đợt | Mức | Ghi chú |
|---|---|---|---|---|---|---|
| MH-24 | Lịch | `/app/[tenant]/calendar?view=staff\|resources&date=&branch=` | LT, QL, CCS | 1 | Vẽ | **Đã chốt.** Hai kiểu xem không trộn (Nhân viên mặc định, Tài nguyên); khoảng mờ ngoài ca, ngoài giờ mở cửa, nghỉ phép; bảng chi tiết bên phải, ngăn trượt trên iPad, từng nhân viên bằng tab trên điện thoại; check-in có Hoàn tác, không đến, hủy; cập nhật realtime (D-12, BR-100). [Đặc tả](./front-desk.md) |
| MH-25 | Hôm nay | `/app/[tenant]/today` | LT | 1 | Vẽ | **Đang làm**. Đang làm, chờ thanh toán, sắp đến |
| MH-26 | Tạo lịch hẹn | ngăn trượt trên MH-24; `/app/[tenant]/appointments/new?date=&time=&staff=&branch=` trên điện thoại | LT, QL, CCS | 1 | Vẽ | **Đã chốt.** Tìm khách theo số điện thoại chuẩn hóa (BR-61) hoặc tạo hồ sơ mới, khách lẻ; 1 đến 4 dịch vụ nối tiếp; "Bất kỳ ai" mặc định, tick "Khách yêu cầu đích danh"; giờ lệch lưới; xác nhận ngay, không giữ chỗ; bấm ô trống thì điền sẵn giờ và cột (BR-30, BR-100). Dịch vụ, biến thể và người đọc từ `GET /appointments/catalog` (BR-100.68). [Đặc tả](./front-desk.md) |
| MH-27 | Kéo thả đổi giờ, đổi người | trong MH-24 | LT, QL, CCS | 1 | Vẽ | **Đã chốt.** Chỉ máy tính và tablet. Khoảng thả hợp lệ đọc lúc bắt đầu kéo (ô không hợp lệ tô `danger-soft`); kéo dọc dời cả lịch, kéo ngang đổi người của mục; "Bất kỳ ai" đổi ngay có Hoàn tác 5 giây, đích danh thì hỏi lại và hỏi ý khách bằng thư; nút "Đổi giờ, đổi người" làm được việc tương đương không cần kéo (D-14, BR-32, BR-100). [Đặc tả](./front-desk.md) |
| MH-28 | Chi tiết lịch hẹn | `/app/[tenant]/appointments/[id]` | LT, QL, CCS | 1 | Nhẹ | **Đã chốt.** Trang riêng cho điện thoại; nội dung như bảng chi tiết của MH-24. Kỹ thuật viên xem lịch của mình ở MH-35. [Đặc tả](./front-desk.md) |
| MH-29 | Thu tiền | `/app/[tenant]/checkout/[appointmentId]` | LT, QL, CCS | 2 | Vẽ | **Đã chốt.** Hóa đơn nháp của lịch đã hoàn thành, dòng bán lẻ, giảm tay một lần (quản lý, chủ cơ sở), trừ cọc đã trả, tiền mặt, thẻ, chuyển khoản QR, ví, kết hợp; ví cần khách có hồ sơ, tiền thật trước tiền tặng sau, giữ tiền ví khi chờ chuyển khoản, cọc thừa vào ví; bấm hai lần chỉ ghi một lần; dùng buổi gói ở từng dòng dịch vụ (dòng thành 0, trừ buổi khi thu xong, giữ buổi khi chờ chuyển khoản; mock trừ buổi lúc thu, không có "Đang giữ"). [Đặc tả](./invoices.md), [phần ví](./wallet.md#mh-29-phương-thức-ví), [buổi gói](./packages.md#mh-29-dùng-buổi-gói) |
| MH-30 | Bán gói, nạp ví | `/app/[tenant]/sales/new?type=package\|wallet` | LT, QL, CCS | 2 | Form | **Đã chốt.** Nạp ví và rút ví: chọn khách, phương thức (tiền mặt, thẻ, chuyển khoản QR), số tiền, tiền tặng theo mức của cơ sở, thu tại chỗ không qua MH-29 và không có hóa đơn; bảng ví của khách có sổ ví và "Rút tiền thật" (quản lý, chủ cơ sở). Bán gói (chọn gói, phương thức, thu tại chỗ không qua MH-29 và không có hóa đơn; khối "Gói của khách" có gia hạn và hoàn gói). [Đặc tả nạp ví](./wallet.md), [đặc tả bán gói](./packages.md#mh-30-bán-gói) |
| MH-31 | Hóa đơn | `/app/[tenant]/invoices`, `/invoices/[id]` | LT, QL, CCS | 2 | DS | **Đã chốt.** Lọc theo ngày, phương thức, trạng thái, tìm; dòng tổng; cột: số, giờ, khách, tổng thu, phương thức, trạng thái; chi tiết có các khoản, lịch sử và in; dòng dùng buổi gói ghi "Buổi gói"; nút "Yêu cầu hoàn tiền", "Trả lại buổi", khối "Các khoản hoàn" và trạng thái "Đã hoàn một phần", "Đã hoàn" ([Hoàn tiền](./refunds.md)). [Đặc tả](./invoices.md) |
| MH-32 | Khách hàng | `/app/[tenant]/customers` | LT, CCS | 1 | DS | Tìm theo tên, số điện thoại chuẩn hóa; cột: lần đến gần nhất, số lần, số lần không đến |
| MH-33 | Hồ sơ khách | `/app/[tenant]/customers/[id]` | LT, CCS | 1 (tiền ở 2) | Vẽ | **Đã chọn.** Lịch sử, ghi chú nội bộ (BR-62), gói, ví (khối "Ví của khách" của [MH-30](./wallet.md#bảng-ví-của-khách-và-rút-tiền-thật) và khối "Gói của khách" của [MH-30 bán gói](./packages.md#khối-gói-của-khách) dùng lại; phần còn lại của hồ sơ để sau), số lần không đến trong 6 tháng và có bị bắt buộc cọc ở lần đặt sau không (BR-10, đếm khi xem, không lưu cờ) |
| MH-34 | Hoàn tiền | `/app/[tenant]/refunds` | LT xem, QL/CCS duyệt | 2 | DS | **Đã chọn.** Danh sách "Cần xử lý" (yêu cầu chờ duyệt và khoản kẹt) và "30 ngày gần đây" (cả khoản hoàn tự động, chỉ xem trừ "Thử lại"), bảng bên duyệt và từ chối (từ chối bắt buộc ghi chú), "Chưa hoàn được" kèm "Thử lại", số cần xử lý ở thanh bên; yêu cầu tạo ở MH-31 (lễ tân, quản lý, chủ cơ sở); trả lại buổi gói qua cùng yêu cầu; hoàn cả gói theo BR-27 ghi nhận tại chỗ ở MH-30, không qua màn này (BR-28, BR-107). [Đặc tả](./refunds.md) |

## E. Kỹ thuật viên (ưu tiên điện thoại)

| Mã | Màn hình | Route | Vai trò | Đợt | Mức | Ghi chú |
|---|---|---|---|---|---|---|
| MH-35 | Lịch của tôi | `/app/[tenant]/my/schedule` | KTV | 1 | Vẽ | **Đã chọn.** Chỉ lịch của mình, theo ngày và tuần; cập nhật trạng thái dịch vụ; ghi chú về khách (không thấy số điện thoại nếu cơ sở tắt) |
| MH-36 | Xin nghỉ | `/app/[tenant]/my/time-off` | KTV, người có cột lịch | 1 | Form | **Đã chốt.** Chọn 1 đến 14 ngày liền (ngày đầu tới 12 tuần sau), cả ngày hay vài giờ bước 15 phút, lý do; thấy trước số lịch bị ảnh hưởng; rút đơn chờ duyệt (BR-99). [Đặc tả](./leave.md) |
| MH-37 | Hoa hồng tạm tính | `/app/[tenant]/my/commission` | KTV | 3 | Nhẹ | **Đã chọn.** BR-44. Tạm tính kỳ đang mở của chính mình, các dòng gần đây, khoản thu hồi; tên khách không kèm số điện thoại |

## F. Quản lý chi nhánh

| Mã | Màn hình | Route | Vai trò | Đợt | Mức | Ghi chú |
|---|---|---|---|---|---|---|
| MH-38 | Xếp ca | `/app/[tenant]/shifts?branch=&week=` | QL, CCS | 1 | Vẽ | **Đã chốt.** Lưới tuần × nhân viên đang nhận khách của một chi nhánh (bộ chọn chi nhánh khi có từ hai); nhiều khung mỗi ngày, ngày chưa xếp ca làm theo giờ mở cửa; chỉ sửa ngày từ hôm nay tới 12 tuần sau; áp cho mọi Thứ X trong 1 đến 12 tuần, chép tuần trước rồi lưu cả tuần; hàng "Mở cửa" cảnh báo giờ không ai trực (BR-35, BR-96). Bớt ca mà còn lịch thì cảnh báo: áp dụng khi có lịch hẹn. [Đặc tả](./shifts.md) |
| MH-39 | Đơn nghỉ phép | `/app/[tenant]/time-off?status=&upcoming=&staff=` | QL, CCS | 1 | DS | **Đã chốt.** Cột: nhân viên, thời gian, lý do, số lịch bị ảnh hưởng, trạng thái, gửi lúc; đơn chờ duyệt trước; lọc chờ duyệt, sắp tới, nhân viên; số đơn chờ ở menu (BR-99). [Đặc tả](./leave.md) |
| MH-40 | Xử lý lịch bị ảnh hưởng | `/app/[tenant]/time-off/[id]` | QL, CCS | 1 | Vẽ | **Đã chốt.** BR-11, BR-34: từng lịch bị ảnh hưởng có một cách xử lý (đổi người, dời giờ, hủy và báo khách), gợi ý người thay còn trống, hỏi ý khách bằng email hoặc ghi nhận qua điện thoại; chỉ duyệt được khi mọi lịch đã xử lý, duyệt là một transaction kiểm lại từng cách; từ chối cần lý do (BR-99). Màn "Cần xếp lại" dùng lại sau. [Đặc tả](./leave.md) |

Báo cáo chi nhánh dùng chung MH-55 với bộ lọc chi nhánh.

## G. Chủ cơ sở: `/app/[tenant]`

| Mã | Màn hình | Route | Vai trò | Đợt | Mức | Ghi chú |
|---|---|---|---|---|---|---|
| MH-41 | Tổng quan | `/app/[tenant]` | CCS, QL | 3 | Vẽ | **Đã chọn.** Bốn ô: lịch hôm nay, đã thu hôm nay, lấp đầy hôm nay, không đến 7 ngày (BR-45 đến BR-47). "Việc cần xử lý": đơn nghỉ chờ duyệt, hoàn tiền chờ duyệt, "Cần xếp lại", kỳ hoa hồng hết 7 ngày chưa chốt (BR-42). Lịch đang diễn ra; lấp đầy 7 ngày tới |
| MH-42 | Chi nhánh | `/app/[tenant]/settings/branches` | CCS | 1 | DS | **Đã chọn.** Mẫu danh sách. Cột chi nhánh, địa chỉ, số nhân viên, số tài nguyên, trạng thái; lọc theo trạng thái; thêm chi nhánh trong giới hạn của gói, vượt thì báo (BR-93.2). [Đặc tả](./branch-settings.md) |
| MH-43 | Chi tiết chi nhánh | `/app/[tenant]/settings/branches/[id]` | CCS | 1 | Vẽ | **Đã chọn.** Thông tin, giờ mở cửa nhiều khung mỗi ngày, ngày đặc biệt (BR-02), ngừng dùng chi nhánh. Giá riêng của chi nhánh làm cùng Dịch vụ (MH-45). [Đặc tả](./branch-settings.md) |
| MH-44 | Dịch vụ | `/app/[tenant]/settings/services` | CCS | 1 | DS | **Đã chọn.** Mẫu danh sách. Dịch vụ theo nhóm, tìm theo tên, lọc theo nhóm và trạng thái; nhóm dịch vụ (thêm, đổi tên, xóa, Lên/Xuống); hộp thêm dịch vụ; bật/tắt đặt online; Lên/Xuống trong nhóm; ngừng dùng và dùng lại (BR-94). [Đặc tả](./services.md) |
| MH-45 | Chi tiết dịch vụ | `/app/[tenant]/settings/services/[id]` | CCS | 1 | Vẽ | **Đã chọn. Màn đặc trưng thứ hai.** Biến thể khách tự chọn, tên không trùng, 1 đến 10 biến thể (BR-13, BR-55); trục thời gian theo từng loại tài nguyên, đoạn Chuẩn bị, Làm, Chờ, dọn dẹp theo loại tài nguyên (BR-50 đến BR-52, BR-94); giá gốc và giá riêng chi nhánh (BR-02); cảnh báo chi nhánh thiếu loại tài nguyên; cột phải xem trước trên lịch lễ tân và thẻ khách thấy; lịch đã đặt giữ thời gian, giá cũ (BR-59). Phụ thu theo cấp nhân viên (BR-56) và "Ai làm được" (BR-03) ở [Nhân sự](./staff.md); đặt cọc (BR-29) ở giai đoạn 4, mock có bản nháp. [Đặc tả](./services.md) |
| MH-46 | Tài nguyên | `/app/[tenant]/settings/resources` | CCS | 1 | DS | **Đã chọn.** Nhóm theo loại tài nguyên, chi nhánh, đổi thứ tự, loại tài nguyên (thêm, đổi tên, xóa), tạm ngưng bảo trì, ngừng dùng. Số lịch bị ảnh hưởng áp dụng khi có lịch hẹn. [Đặc tả](./branch-settings.md) |
| MH-47 | Nhân sự | `/app/[tenant]/settings/staff` | CCS, QL | 1 | DS | **Đã chốt.** Mọi thành viên kèm cột "Nhận khách trên lịch", bộ lọc Đang làm, Đã gỡ, lời mời đang chờ (gửi lại, thu hồi, mời lại), hộp "Mời nhân viên", bảng bên "Cấp nhân viên" (chủ cơ sở), gỡ thành viên. Quản lý chỉ thấy chi nhánh của mình và mời Lễ tân, Kỹ thuật viên (BR-78, BR-95). [Đặc tả](./staff.md) |
| MH-48 | Hồ sơ nhân viên | `/app/[tenant]/settings/staff/[id]` | CCS | 1 | Form | **Đã chốt.** Vai trò, chi nhánh được vào, bật tắt nhận khách trên lịch, hai lớp hồ sơ (BR-15), cấp, kỹ năng, gỡ khỏi cơ sở (BR-95). [Đặc tả](./staff.md) |
| MH-49 | Chính sách | `/app/[tenant]/settings/policies` | CCS | 1 | Form | **Đã chốt** cho phần đặt lịch, đổi và hủy, không đến, cọc: đặt trước ít nhất và xa nhất (BR-06), giữ chỗ (BR-07, chỉ hiện), hạn tự đổi X, số lần N (BR-08), không đến sau M (BR-09), bắt buộc cọc sau K lần không đến và cọc bắt buộc (BR-10), mức hoàn cọc ba bậc (BR-23); mỗi trường có câu giải thích bằng ví dụ; lưu vào nhật ký `policy.updated` (BR-101.43 đến 101.46, BR-102.6, BR-102.31). Phần "Ví và tiền tặng" (mức nạp từ X tặng Y%, lưu riêng, nhật ký `wallet.bonus_updated`, BR-105.3). [Đặc tả](./customer-changes.md#mh-49-chính-sách), [phần ví](./wallet.md#mh-49-phần-ví-và-tiền-tặng) |
| MH-50 | Thương hiệu và trang đặt lịch | `/app/[tenant]/settings/branding` | CCS | 1 | Form | **Đã chọn.** Logo, ảnh bìa, màu nhấn (kiểm tương phản 4.5:1 như token `tenant-*`), slug, xem trước MH-11 |
| MH-51 | Gói liệu trình | `/app/[tenant]/settings/packages` | CCS | 2 | Form | **Đã chốt.** Danh sách gói và bảng bên thêm, sửa (tên, dịch vụ áp dụng, số buổi, giá, hạn dùng, đang bán; không xóa), phí hủy gói chung của cơ sở. [Đặc tả](./packages.md#mh-51-gói-liệu-trình) |
| MH-52 | Thanh toán | `/app/[tenant]/settings/payments` | CCS | 2 | Nhẹ | **Đã chọn.** Provider giả lập (D-09), phương thức nhận tại quầy |
| MH-53 | Thông báo | `/app/[tenant]/settings/notifications` | CCS | 3 | Form | **Đã chọn.** Bật/tắt nhắc 24h, 2h; xem trước email |
| MH-54 | Chatbot | `/app/[tenant]/settings/chatbot` | CCS | 3 | Form | **Đã chọn.** Bật/tắt, lời chào, giới hạn lượt |
| MH-55 | Báo cáo | `/app/[tenant]/reports` | CCS, QL | 3 | Vẽ | **Đã chọn.** BR-45 đến BR-47. Năm ô số so với khoảng trước; biểu đồ theo ngày (doanh thu thực hiện và tiền thu vào); bảng theo nhân viên, theo dịch vụ; lọc chi nhánh và khoảng ngày; xuất CSV. Gói Cơ bản khóa (BR-87) |
| MH-56 | Hoa hồng | `/app/[tenant]/commission`, `/commission/periods/[id]` | CCS | 3 | Vẽ | **Đã chọn.** Quy tắc theo phạm vi, cấp, tỉ lệ, ngày hiệu lực; cụ thể hơn thắng (BR-41). Kỳ theo tháng, chốt tay, khoản thu hồi vào kỳ của ngày duyệt hoàn (BR-42). Chi tiết kỳ của một người: từng dòng gắn dòng hóa đơn. Gói Cơ bản khóa (BR-87) |
| MH-57 | Nhật ký thao tác | `/app/[tenant]/audit-log` | CCS | 1 | DS | **Đã chốt.** BR-63; cột giờ, người, thao tác, đối tượng, chi tiết; lọc người, thao tác, khoảng ngày; "Xem thêm" 50 dòng; xuất CSV; dòng "Hệ thống". [Đặc tả](./audit-log.md) |
| MH-61 | Gói Sapio | `/app/[tenant]/settings/plan` | CCS | 2 | Vẽ | Trạng thái gói, hai thẻ gói, chọn kỳ 1/3/12 tháng, thanh toán QR, lịch sử thanh toán (BR-83, BR-84). Hết hạn: mọi route khu nội bộ chuyển về đây, kèm bảng lịch đã đặt sau hạn chỉ để đọc (BR-82). Trang của tính năng bị khóa có bảng tiền nâng gói (BR-85, BR-87) |

## H. Quản trị nền tảng: `/admin`

| Mã | Màn hình | Route | Vai trò | Đợt | Mức | Ghi chú |
|---|---|---|---|---|---|---|
| MH-58 | Khách thuê | `/admin/tenants`, `/admin/tenants/[id]` | QTNT | 1 | Vẽ | **Đã chọn.** Danh sách tìm, lọc theo trạng thái, gói, bị khóa; cột gói, trạng thái (dùng thử, đang dùng, hết hạn) và hạn. Chi tiết chỉ có số tổng, **không** xem dữ liệu khách của cơ sở (BR-89); hộp khóa, mở khóa có lý do (BR-75, BR-90) và gia hạn thủ công (BR-91); nhật ký quản trị của cơ sở |
| MH-59 | (đã bỏ, D-16) | | | | | Không còn gói cấu hình ngành |
| MH-60 | Tổng quan nền tảng | `/admin` | QTNT | 3 | Vẽ | **Đã chọn.** Ô số (cơ sở, trả phí, dùng thử, hết hạn, bị khóa, thu tháng), cơ sở mới, sắp hết hạn (BR-89) |
| MH-63 | Đăng nhập quản trị nền tảng | `/admin/login` trên `admin.<domain>` | QTNT | 2 | Nhẹ | Email + mật khẩu, không có "Giữ đăng nhập", "Quên mật khẩu?" hay "Đăng ký cơ sở"; chỉ tài khoản quản trị vào được, đăng nhập sai cửa báo câu chung của BR-76 và có đếm khóa. Mock: `/mock/admin/login` (T-18) |
| MH-62 | Gói và giá | `/admin/plans` | QTNT | 2 | Vẽ | **Đã chọn.** Tên, giá tháng, dòng mô tả, số chi nhánh tối đa, tính năng của hai gói; % giảm theo kỳ kèm bảng giá kỳ; đổi giá chỉ áp lần thanh toán sau (BR-83, BR-84) |

## Tổng hợp

| Đợt | Vẽ | DS | Form | Nhẹ | Cộng |
|---|---|---|---|---|---|
| 1 | 20 | 8 | 6 | 11 | 45 |
| 2 | 3 | 2 | 3 | 3 | 11 |
| 3 | 4 | 0 | 2 | 2 | 8 |
| **Cộng** | **27** | **10** | **11** | **16** | **64** |

Đợt 1 nhiều nhất vì giai đoạn 2–3 là phần lớn mã nguồn. Trong đợt 1, thứ tự vẽ đề xuất:

1. **Khung và mẫu:** MH-07, MH-08, MH-09.
2. **Đăng ký:** MH-02.
3. **Cấu hình dịch vụ:** MH-45, cùng MH-59 vì dùng chung phần soạn đoạn chiếm dụng.
4. **Nghiệp vụ lịch:** MH-26, MH-27, MH-38, MH-40.
5. **Phía khách:** MH-11, MH-13, MH-14, MH-18.
