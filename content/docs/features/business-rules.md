---
title: Quy tắc nghiệp vụ
description: Bảng quy tắc nghiệp vụ BR-xx của phạm vi đồ án. Tài liệu sống; mỗi BR có test tương ứng.
---

**Cách dùng bảng này**

- Mỗi quy tắc có mã cố định. Không đánh lại mã khi xóa; quy tắc bỏ đi ghi "(đã bỏ, lý do...)".
- Test của một quy tắc đặt tên bắt đầu bằng mã, ví dụ `it('BR-05: đoạn chờ giải phóng nhân viên nhưng vẫn giữ ghế', ...)`.
- Các chữ cái X, Y, N, M, K trong quy tắc là tham số **cấu hình theo cơ sở**, có giá trị mặc định khi tạo cơ sở.
- Quy tắc lấy từ Phân tích nghiệp vụ gốc, đã lọc theo phạm vi đồ án ([D-04](../decisions/d04-scope-for-one-person.md)).

## Đặt lịch

| Mã | Quy tắc |
|---|---|
| BR-01 | Không có hai đoạn trạng thái `hold`/`active` chồng nhau trên cùng một tài nguyên |
| BR-02 | Giờ trống chỉ nằm trong giờ mở cửa của chi nhánh; ngày đặc biệt ưu tiên hơn giờ thường lệ. Một ngày có nhiều khung, không chồng nhau. Đổi giờ mở cửa hay thêm ngày đóng cửa mà có lịch nằm ngoài giờ mới thì lưu xong các lịch đó vào "Cần xếp lại" (BR-35), giữ giá. Chi nhánh có giá riêng cho từng biến thể; để trống là giá gốc. Phụ thu theo cấp (BR-56) cộng lên giá đó |
| BR-03 | Nhân viên chỉ được xếp cho dịch vụ thuộc kỹ năng của mình. Kỹ năng sửa ở hồ sơ nhân viên hoặc ở "Ai làm được" của dịch vụ (BR-95.23, BR-95.25) |
| BR-04 | Thời gian chuẩn bị và dọn dẹp chiếm dụng tài nguyên như thời gian làm |
| BR-05 | Đoạn "chờ" giải phóng nhân viên nhưng vẫn chiếm phòng/ghế/giường theo cấu hình dịch vụ |
| BR-06 | Không cho đặt sớm hơn X giờ và xa hơn Y ngày so với hiện tại (cấu hình) |
| BR-07 | Giữ chỗ tồn tại tối đa 10 phút; hết hạn thì tự trả lại |
| BR-08 | Khách tự đổi/hủy phải trước tối thiểu X giờ; tự đổi tối đa N lần mỗi lịch. Khách chỉ đổi giờ hoặc hủy **cả lịch**; bỏ một dịch vụ trong chuỗi hay một người trong nhóm thì qua tiệm. Quá hạn tự đổi thì trang hiện số điện thoại cơ sở. "Chọn lại giờ" khi trả lời đề nghị đổi người (BR-32, BR-33) không tính vào N lần, không áp X, và xếp lại với người khách đã chọn ban đầu. X và N chốt lên lịch lúc xác nhận (BR-38). Chi tiết BR-101.15 đến 101.42 ở [Khách tự đổi, hủy và không đến](./customer-changes.md#quyền-tự-đổi-và-hủy-br-10115-đến-br-10121) |
| BR-09 | Quá giờ hẹn M phút mà chưa check-in thì job chạy mỗi phút đánh dấu "không đến" (lịch `confirmed`); M là tham số của cơ sở, mặc định 15. Chi tiết BR-101.49 đến 101.55 ở [Khách tự đổi, hủy và không đến](./customer-changes.md#job-tự-đánh-dấu-không-đến-br-10149-đến-br-10155) |
| BR-10 | Không đến K lần trong 6 tháng thì lần sau bắt buộc đặt cọc. K là tham số của cơ sở (mặc định 2, 0 là tắt). Lúc khách xác nhận lịch, hệ thống đếm lịch "không đến" của hồ sơ trong 6 tháng tính tới lúc đó; từ K lần trở lên thì lịch phải có cọc, và cọc của lịch là số lớn hơn trong cọc từ dịch vụ và mức cọc bắt buộc của cơ sở (mặc định 100.000 ₫, mức này không vượt tổng giá của lịch). Không lưu cờ, không ghi nhật ký. Chi tiết BR-102.6 đến 102.11 ở [Đặt cọc và hoàn cọc](./deposit.md#bắt-buộc-cọc-sau-k-lần-không-đến-br-1026-đến-br-10211) |
| BR-11 | Duyệt nghỉ phép phải xử lý xong mọi lịch bị ảnh hưởng; khách chọn đích danh phải được hỏi ý trước khi đổi người. Cách xử lý từng lịch: BR-34. Đơn đang chờ duyệt đã chặn đặt lịch mới với người đó trong khoảng xin nghỉ (trang khách và lễ tân); đơn bị từ chối thì mở lại. Chi tiết BR-99.1 đến 99.41 ở [Nghỉ phép](./leave.md#quy-tắc) |
| BR-12 | Lịch đã đặt giữ giá tại thời điểm đặt dù sau đó giá dịch vụ thay đổi (thời lượng cũng vậy, xem BR-59) |
| BR-13 | Dịch vụ có một hoặc nhiều biến thể (giá, thời lượng khác nhau, ví dụ tóc ngắn/dài, liệu trình 60/90 phút). Khách tự chọn biến thể khi đặt; dịch vụ chỉ có một biến thể thì không hỏi |
| BR-14 | Khi khách chọn nhân viên: "Bất kỳ ai" đứng đầu và được chọn sẵn (hệ thống xếp người theo BR-57); chỉ liệt kê nhân viên nhận đặt online và có kỹ năng làm dịch vụ đã chọn (BR-03); người kín lịch trong ngày đang xem vẫn hiện nhưng làm mờ, ghi "Hết giờ ngày này"; chọn một người thì giờ trống lọc theo lịch người đó |
| BR-15 | Trang khách chỉ hiện hồ sơ công khai của nhân viên: tên hiển thị, ảnh (không có thì chữ cái đầu), chức danh, thế mạnh, giờ trống sớm nhất. Họ tên đầy đủ, mã nhân viên, số điện thoại chỉ hiện trong khu quản trị |
| BR-16 | Khách xác nhận lịch bằng mã 6 số gửi qua **email**. Số điện thoại vẫn bắt buộc, làm thông tin liên hệ cho cơ sở, không dùng để xác thực. Mã hết hạn sau X phút; nhập sai N lần thì phải gửi mã mới (cấu hình). Đăng nhập trang khách (MH-16) cũng bằng mã email; phiên riêng cho từng cơ sở; email chưa có hồ sơ nhận cùng câu trả lời như email có hồ sơ và không nhận mã (BR-101.2). Mã hết hạn 10 phút, sai 5 lần thì hủy. Chi tiết BR-98.10 đến 98.25 ở [Xác nhận lịch](./booking-confirm.md#gửi-mã-br-9810-đến-br-9816) |
| BR-17 | Phiên khách gắn với một cơ sở: mã email xác thực ở cơ sở này không dùng được ở cơ sở khác. Thông tin đã lưu (tên, lịch sử, lịch sắp tới) chỉ hiện khi khách đã có phiên |
| BR-18 | **Chuỗi dịch vụ:** một lịch online có tối đa 4 dịch vụ cho cùng một người, làm lần lượt theo thứ tự khách xếp. Dịch vụ sau bắt đầu ngay khi phần khách thấy của dịch vụ trước kết thúc (BR-51); nếu cùng một người làm và dịch vụ sau có đoạn Chuẩn bị thì khách chờ thêm đúng đoạn đó. Khách chọn một người cho cả chuỗi hoặc chọn riêng từng dịch vụ; "Bất kỳ ai" xếp từng dịch vụ theo BR-57, cùng cấp thì ưu tiên người làm dịch vụ trước. Giá, cọc là tổng của từng mục (BR-56) |
| BR-19 | **Đặt nhóm:** một lịch online cho tối đa 4 người (người đặt và người đi cùng), mỗi người một dịch vụ, cùng giờ bắt đầu; mỗi loại tài nguyên phải là tài nguyên khác nhau (khác người làm, khác ghế). Không có giờ chung thì gợi ý giờ lệch nhau, các mục bắt đầu cách nhau không quá 60 phút, xếp theo giờ xong sớm nhất. Người đi cùng chỉ cần tên; một người đặt, một mã OTP, một email xác nhận cho cả nhóm |

## Vận hành lịch: lễ tân, ca, nghỉ phép

| Mã | Quy tắc |
|---|---|
| BR-30 | Lễ tân tạo lịch tại quầy hoặc qua điện thoại: không giữ chỗ, lịch xác nhận ngay. Không áp BR-06 (đặt trước X giờ, xa nhất Y ngày), vẫn áp mọi ràng buộc tài nguyên (BR-01 đến BR-05, BR-50 đến BR-54). Được đặt giờ lệch lưới (BR-58). Khách vãng lai không cần số điện thoại, ghi tên "Khách lẻ". Chi tiết BR-100.14 đến 100.25 ở [Lịch lễ tân](./front-desk.md#tạo-lịch-br-10014-đến-br-10025-br-10068) |
| BR-31 | Mỗi mục lịch hẹn ghi khách **chọn đích danh** hay **"Bất kỳ ai"**. Trên trang khách, chọn một người ở bước chọn thợ là đích danh. Lễ tân tạo lịch thì mặc định "Bất kỳ ai", kể cả khi bấm từ cột của một người; tick "Khách yêu cầu đích danh" mới tính là đích danh (BR-100.18) |
| BR-32 | Đổi giờ, đổi người bằng kéo thả hoặc nút "Đổi giờ, đổi người": lịch "Bất kỳ ai" đổi ngay, có Hoàn tác 5 giây. Mục đích danh mà đổi sang người khác thì hỏi lại; khách có email nhận thư kèm nút "Đồng ý" và "Chọn lại giờ", khách không có email thì lễ tân gọi điện. Khách chưa trả lời thì lịch vẫn đổi và mang dấu "Chưa xác nhận đổi người"; khách bấm "Chọn lại giờ" thì lịch giữ nguyên và mang dấu "Khách muốn đổi giờ". Giá giữ nguyên (BR-12). Tài nguyên cũ bận ở giờ mới thì hệ thống chọn tài nguyên khác cùng loại. Chi tiết BR-100.26 đến 100.46 ở [Lịch lễ tân](./front-desk.md#đổi-giờ-đổi-người-br-10026-đến-br-10037) |
| BR-33 | Khi phải hỏi ý khách (đổi người, dời giờ, nghỉ phép), hạn trả lời là 24 giờ sau khi gửi nhưng không muộn hơn 2 giờ trước giờ hẹn. Quá hạn thì lễ tân gọi điện; hệ thống không tự hủy lịch. Với lịch lễ tân: BR-100.39 |
| BR-34 | Lịch bị ảnh hưởng (nghỉ phép, bớt ca) xử lý theo cách khách đã chọn: "Bất kỳ ai" thì đổi sang người khác cùng giờ; đích danh thì hỏi ý (BR-33); không ai trống thì dời giờ (luôn hỏi ý khách, BR-33) hoặc hủy và báo khách, cơ sở hủy thì hoàn cọc 100% (BR-24). Đơn nghỉ chỉ duyệt được khi mọi lịch đã có cách xử lý; lúc duyệt, hệ thống kiểm lại từng cách, cách nào không còn hợp lệ thì lịch đó trở về "chưa xử lý" và không áp gì. Bớt ca thì ca mới lưu ngay, các lịch vướng vào "Cần xếp lại" (BR-35). Chi tiết BR-99.20 đến 99.33 ở [Nghỉ phép](./leave.md#cách-xử-lý-từng-lịch-br-9920-đến-br-9928) |
| BR-35 | Ca làm có thể có nhiều khung trong một ngày và được bắt đầu trước giờ mở cửa (để chuẩn bị, BR-54). Bớt ca mà còn lịch thì các lịch đó vào danh sách "Cần xếp lại" và xử lý theo BR-34. Khoảng giờ mở cửa không có ai trực thì màn Xếp ca cảnh báo. Chi tiết BR-96.1 đến 96.18 ở [Xếp ca](./shifts.md#quy-tắc): ngày chưa xếp ca thì mọi nhân viên làm theo giờ mở cửa (BR-96.8) |
| BR-37 | Tạm ngưng tài nguyên (bảo trì) theo khoảng giờ, có lý do. Lịch dùng tài nguyên đó trong khoảng ngưng: còn tài nguyên cùng loại trống thì tự chuyển, không báo khách; không còn thì vào "Cần xếp lại" (BR-35) |
| BR-38 | Sửa cấu hình chỉ áp từ lúc lưu: chính sách áp cho lịch đặt sau đó (X và N của BR-08 chốt lên từng lịch, BR-101.15; cọc của dịch vụ chốt lúc giữ chỗ, BR-102.3; mức hoàn cọc chốt lúc xác nhận, BR-102.32); giá, số buổi của gói áp cho gói bán sau đó; ngừng bán gói không ảnh hưởng gói khách đã mua |
| BR-36 | Kỹ thuật viên chỉ thấy lịch của mình, kể cả đoạn chuẩn bị, và tự cập nhật Bắt đầu, Xong. Số điện thoại khách ẩn với kỹ thuật viên, trừ khi cơ sở bật "Kỹ thuật viên thấy số điện thoại khách" ở Chính sách (mặc định tắt) |

## Cấu hình dịch vụ và giờ trống

Chi tiết và ví dụ tính tay ở [Thuật toán tính giờ trống](../architecture/availability-algorithm.md).

| Mã | Quy tắc |
|---|---|
| BR-50 | Một biến thể dịch vụ là dãy đoạn liên tiếp; mỗi đoạn có loại **Chuẩn bị**, **Làm** hoặc **Chờ**, thời lượng và các loại tài nguyên bị chiếm. Đoạn Chuẩn bị chỉ ở vị trí đầu và đoạn liền sau là Làm. Đoạn Chờ chỉ nằm giữa hai đoạn Làm và không chiếm nhân viên (BR-05). Mỗi biến thể có 1 đến 8 đoạn, ít nhất một đoạn Làm, và mọi đoạn Làm chiếm loại nhân viên (BR-53); chi tiết BR-94.22 đến 94.27 |
| BR-51 | Khách thấy giờ hẹn là đầu đoạn Làm đầu tiên, giờ xong là cuối đoạn Làm cuối cùng; đoạn Chờ ở giữa tính vào. Chuẩn bị nằm trước giờ hẹn, dọn dẹp sau giờ xong, khách không thấy hai phần này nhưng chúng vẫn chiếm tài nguyên (BR-04) |
| BR-52 | Dọn dẹp khai theo **từng loại tài nguyên** của biến thể ("dọn ghế 10 phút sau khi dùng"); bắt đầu ngay khi đoạn cuối dùng loại đó kết thúc, không chờ cả dịch vụ xong |
| BR-53 | Một mục lịch hẹn dùng **cùng một tài nguyên** cho mỗi loại từ đầu đến cuối (cùng thợ, cùng ghế) |
| BR-54 | Phần khách thấy nằm trong giờ mở cửa (BR-02). Tài nguyên không phải nhân viên chỉ dùng trong giờ mở cửa, nên dọn dẹp cũng phải xong trước giờ đóng. Nhân viên dùng được trong ca, nên chuẩn bị được phép trước giờ mở cửa |
| BR-55 | Mỗi dịch vụ có từ 1 đến 10 biến thể; tên biến thể không trùng nhau trong một dịch vụ (biến thể đã xóa không tính). Biến thể do khách tự chọn (BR-13) |
| BR-56 | Biến thể có thể đặt **phụ thu theo cấp nhân viên**: giá = giá của chi nhánh (không có thì giá gốc) + phụ thu của cấp người làm. Khách chọn đích danh trả giá theo cấp của người đó; "Bất kỳ ai" trả giá theo cấp thấp nhất trong số người nhận khách có kỹ năng làm dịch vụ ở chi nhánh đó, hệ thống xếp ai cũng giữ giá đó. Chi tiết BR-95.26 đến 95.29 ở [Nhân sự](./staff.md#phụ-thu-theo-cấp-br-9526-đến-br-9529) |
| BR-57 | Phân công "Bất kỳ ai": nhân viên cấp thấp nhất trước, hòa thì người ít phút bận nhất trong ngày, hòa nữa theo thứ tự danh sách. Tài nguyên khác chọn theo thứ tự (Ghế 1 trước Ghế 2) |
| BR-58 | Trang khách chỉ hiện giờ trên lưới g phút theo đồng hồ địa phương (mặc định 15, cấu hình theo chi nhánh, chỉ 15, 30 hoặc 60: BR-97.19). Lễ tân xếp được giờ lệch lưới nếu mọi ràng buộc vẫn đúng |
| BR-59 | Sửa đoạn, thời lượng, giá hay dọn dẹp chỉ áp cho lịch đặt sau khi lưu; lịch đã đặt giữ thời gian và giá cũ |

## Thanh toán, ví, gói

| Mã | Quy tắc |
|---|---|
| BR-20 | Mọi thay đổi số dư phải qua bút toán; không có thao tác sửa số dư. Nợ là số dương, có là số âm, tổng mỗi giao dịch bằng 0; số dư ví là số đối của tổng bút toán; bút toán ghi cùng transaction với nghiệp vụ. Chi tiết BR-104.1 đến 104.19 ở [Sổ cái](./ledger.md#quy-tắc) |
| BR-21 | Mỗi khoản thanh toán chỉ được ghi nhận một lần theo `idempotency_key`. Thu tiền nhiều phương thức: tổng các khoản phải đúng bằng số còn phải thu mới ghi được. Tiền mặt nhập tiền khách đưa, tự tính tiền thối. Chuyển khoản hiện QR, tự ghi khi cổng báo; đóng hộp QR không hủy mã. Thu xong hóa đơn khóa, sửa bằng hoàn tiền. Một lần thu có `idempotencyKey`, tối đa mỗi phương thức một khoản; có chuyển khoản thì mọi khoản chưa ghi sổ cho tới khi chuyển khoản về, mã không hết hạn. Chi tiết BR-103.19 đến 103.31 ở [Hóa đơn và thu tiền](./invoices.md#thu-tiền-br-10319-đến-br-10331) |
| BR-22 | Thứ tự tính hóa đơn: giá theo lịch (BR-12) → dùng buổi gói (dòng thành 0) → giảm giá → trừ cọc → còn phải thu. Giảm giá chỉ là giảm tay (phần trăm hoặc số tiền), cần quyền quản lý và lý do, ghi nhật ký (BR-63). Không có khuyến mãi tự động và voucher trong phạm vi đồ án. Bán lẻ là dòng nhập tay (tên, số lượng, đơn giá), không quản lý kho. Cọc đã trả lớn hơn tổng sau giảm thì phần thừa vào ví thành tiền thật khi thu xong, ghi một bút toán (BR-104.7, BR-105.13), với hóa đơn có hồ sơ khách ở cơ sở có tính năng ví; không thì tổng sau giảm không được thấp hơn cọc đã trả. Giảm giá một lần cho cả hóa đơn, lý do 1 đến 200 ký tự. Chi tiết BR-103.13 đến 103.18 ở [Hóa đơn và thu tiền](./invoices.md#tính-tiền-br-10313-đến-br-10318) |
| BR-23 | Hoàn cọc mặc định khi khách hủy: còn từ 24h hoàn 100%, từ 4h đến dưới 24h hoàn 50%, dưới 4h hoàn 0% (ba bậc giờ và phần trăm, cấu hình được). Mức chốt lên từng lịch lúc xác nhận (BR-38). Không đến thì giữ cọc, không theo mức này. Chỉ tính cọc đã thật sự trả. Hoàn tự động theo quy tắc đã công bố, không cần quản lý duyệt. Chi tiết BR-102.31 đến 102.41 ở [Đặt cọc và hoàn cọc](./deposit.md#hoàn-cọc-br-10231-đến-br-10241) |
| BR-24 | Cơ sở chủ động hủy (lễ tân hủy, nghỉ phép, mọi đường `cancelled_by = 'tenant'`) thì luôn hoàn 100% cọc đã trả |
| BR-25 | Rút tiền ví chỉ hoàn phần tiền thật còn lại, không hoàn tiền tặng. Trả bằng ví thì trừ tiền thật trước, tiền tặng sau. Tiền tặng khi nạp theo mức cấu hình (mặc định nạp từ 1.000.000 ₫ tặng 10%). Rút tiền thật chỉ quản lý hoặc chủ cơ sở làm được. Chi tiết BR-105.1 đến 105.19 ở [Ví của khách](./wallet.md#quy-tắc) |
| BR-26 | Doanh thu gói ghi nhận theo từng buổi sử dụng: giá gói chia số buổi, buổi cuối nhận phần lẻ. Người làm buổi đó có hoa hồng trên doanh thu này (BR-40); hoàn buổi thì thu hồi đúng phần đó |
| BR-27 | Hoàn gói = giá gói − (số buổi đã dùng × giá lẻ tại thời điểm mua) − phí hủy; âm thì bằng 0 |
| BR-28 | Hoàn tiền bắt buộc ghi lý do và cần quyền quản lý; kéo theo thu hồi hoa hồng (vào kỳ của ngày duyệt hoàn, BR-42) và hoàn buổi gói. Yêu cầu tạo từ hóa đơn, chọn khoản đã trả; tiền hoàn về đúng phương thức của khoản đó (ví về ví, giữ tỉ lệ tiền thật, tiền tặng), không vượt số đã thu trừ số đã hoàn. Cọc đã trừ vào dịch vụ đã làm thì hoàn qua khoản khác |
| BR-29 | Cọc theo dịch vụ: dịch vụ có hay không có cọc, cọc của lịch là tổng cọc các mục, chốt lúc giữ chỗ cùng giá (BR-38). Xác nhận lịch có cọc thì lịch chờ cọc (`awaiting_deposit`) và khách trả bằng QR. Giữ chỗ khi trả cọc vẫn là 10 phút tính từ lúc chọn giờ (BR-07); sang trang trả cọc không cộng thêm. Tiền cọc về sau khi hết giữ chỗ: mọi tài nguyên cũ còn trống thì vẫn xác nhận; không còn thì hệ thống tự hoàn đủ; khách đã tự hủy lịch trước khi trả thì không xác nhận lại mà hoàn đủ. Hoàn tự động không cần quản lý duyệt (khác BR-28), gửi thư kèm 3 giờ gần nhất và link đặt lại. Webhook của provider idempotent (BR-21). Chi tiết BR-102.1 đến 102.5 và BR-102.12 đến 102.30 ở [Đặt cọc và hoàn cọc](./deposit.md#quy-tắc) |

## Hoa hồng

| Mã | Quy tắc |
|---|---|
| BR-40 | Hoa hồng tính trên số thực thu của từng dòng hóa đơn sau giảm giá (giảm tay chia cho các dòng theo tỉ lệ giá trị). Dòng dùng buổi gói tính trên doanh thu của buổi đó (BR-26). Dòng bán lẻ tính cho người ghi ở dòng đó lúc thu tiền, mặc định là người làm dịch vụ đầu tiên của hóa đơn, để trống thì không ai có. Bán gói, nạp ví là tiền trả trước, không có hoa hồng |
| BR-41 | Quy tắc hoa hồng gồm phạm vi (mọi dịch vụ, một dịch vụ, hoặc bán lẻ), cấp nhân viên (một cấp hoặc mọi cấp), tỉ lệ % và ngày hiệu lực (không trước hôm nay). Mỗi dòng dùng quy tắc cụ thể nhất đang hiệu lực vào ngày thu tiền hóa đơn: dịch vụ và cấp > dịch vụ > mọi dịch vụ và cấp > mọi dịch vụ. Quy tắc mới chỉ áp cho hóa đơn thu từ ngày hiệu lực, không tính lại dòng cũ. Thêm, sửa quy tắc ghi nhật ký (BR-63) |
| BR-42 | Kỳ hoa hồng theo tháng dương lịch, giờ của chi nhánh. Khoản hoa hồng ghi vào kỳ của ngày thu tiền; khoản thu hồi do hoàn tiền ghi vào kỳ của ngày duyệt hoàn, theo đúng tỉ lệ đã tính cho dòng gốc. Chủ cơ sở chốt kỳ bằng tay sau khi tháng kết thúc; hết tháng 7 ngày chưa chốt thì Tổng quan nhắc. Kỳ đã chốt không thay đổi, chốt kỳ ghi nhật ký |
| BR-43 | (đã bỏ 14/11/2026: mỗi mục lịch chỉ có một người làm, như BT1) |
| BR-44 | Nhân viên chỉ xem được hoa hồng của chính mình: tạm tính của kỳ đang mở, từng dòng và khoản thu hồi. Tên khách không kèm số điện thoại (BR-36). Quy tắc, các kỳ và hoa hồng của người khác chỉ chủ cơ sở xem (cột hoa hồng tạm tính của báo cáo cho cả quản lý) |

## Báo cáo

Số liệu tính theo ngày giờ của chi nhánh, lọc theo chi nhánh và khoảng ngày; ô số so với khoảng liền trước cùng độ dài.

| Mã | Quy tắc |
|---|---|
| BR-45 | **Doanh thu thực hiện** = dòng dịch vụ và bán lẻ của hóa đơn đã thu (sau giảm giá, theo ngày thu) + doanh thu buổi gói đã dùng (BR-26), trừ hoàn tiền của các dòng đó vào ngày duyệt hoàn. Cọc bị giữ khi khách không đến hay hủy muộn không tính vào đây, hiện riêng ở ô Không đến |
| BR-46 | **Tiền thu vào** = mọi khoản tiền về qua tiền mặt, chuyển khoản, thẻ, cổng (gồm cọc, bán gói, nạp ví), trừ tiền đã hoàn ra. Trả bằng ví hay buổi gói không phải tiền vào. **Tiền trả trước còn giữ** (cuối khoảng) = doanh thu các buổi gói chưa dùng + tiền thật trong ví; tiền tặng không tính |
| BR-47 | **Lấp đầy** = phút nhân viên bận cho khách (đoạn Chuẩn bị và Làm của lịch không bị hủy, BR-05) ÷ phút trong ca sau nghỉ phép đã duyệt; đoạn Chờ không tính. **Không đến** = số lịch "không đến" ÷ số lịch đã tới giờ, không tính lịch đã hủy; kèm giá trị lịch mất và tiền cọc giữ lại |

## Dữ liệu, bảo mật, cơ sở

| Mã | Quy tắc |
|---|---|
| BR-60 | Cùng số điện thoại ở hai khách thuê là hai hồ sơ độc lập |
| BR-61 | Số điện thoại được chuẩn hóa (`0912...` và `+84912...` là một) |
| BR-62 | Ghi chú nội bộ không bao giờ hiển thị cho khách |
| BR-63 | Thao tác nhạy cảm (thu tiền, giảm giá, hoàn tiền, rút ví, xuất danh sách khách, đổi giá, chính sách, quyền, duyệt và từ chối nghỉ, việc hệ thống tự làm như tự hoàn cọc) được ghi nhật ký: giờ, người, thao tác, đối tượng, chi tiết. Mỗi thao tác một dòng, ghi cùng transaction với thao tác; người, tên và vai trò chụp lại lúc làm; không bao giờ ghi token, mật khẩu, hash hay mã OTP. Nhật ký chỉ thêm (DB chặn sửa; chỉ script dọn xóa dòng quá 12 tháng), giữ 12 tháng; chỉ chủ cơ sở xem, lọc và xuất CSV. Mỗi cơ sở một nhật ký riêng (BR-68). Chi tiết BR-63.1 đến 63.17 ở [Nhật ký thao tác](./audit-log.md#quy-tắc) |
| BR-64 | Khách đồng ý xử lý dữ liệu cá nhân khi đặt lịch lần đầu; đồng ý nhận quảng cáo là lựa chọn riêng, mặc định tắt. Đổi email đăng nhập phải nhập mã gửi tới email mới |
| BR-65 | Màu nhấn của cơ sở phải đạt tương phản 4,5 : 1 với chữ trắng, không đạt thì không lưu được. Đổi đường dẫn trang đặt lịch thì đường dẫn cũ chuyển hướng 90 ngày |
| BR-66 | Email mã xác nhận, đã đặt lịch, đổi giờ, hủy, hoàn cọc, hỏi ý đổi người là bắt buộc; cơ sở chỉ tắt được email nhắc trước 24 giờ và 2 giờ. Email gửi qua outbox, lỗi thì gửi tối đa 5 lần (lần đầu và 4 lần thử lại) |
| BR-67 | Chatbot có giới hạn lượt theo khách mỗi ngày và cả cơ sở mỗi tháng; hết lượt thì mời khách gọi tiệm hoặc đặt trên trang. Chatbot chỉ nói giá, giờ lấy từ hệ thống |
| BR-68 | Cô lập dữ liệu giữa các cơ sở bằng hai lớp độc lập: ứng dụng lấy cơ sở của request từ phiên hoặc slug, không từ dữ liệu client gửi, và mọi truy vấn của nó có điều kiện `tenant_id`; PostgreSQL chặn bằng RLS (ENABLE và FORCE, `app_user` không có `BYPASSRLS`) trên mọi bảng có `tenant_id` ngoài danh sách bảng toàn cục. Id của cơ sở khác nhận đúng câu trả lời của id không tồn tại. Chi tiết BR-68.1 đến 68.12 ở [Cô lập dữ liệu](../architecture/tenant-isolation.md#quy-tắc) |
| BR-70 | (đã bỏ, D-16: không còn gói cấu hình ngành; cơ sở mới chỉ nhận loại tài nguyên và chính sách mặc định) |
| BR-71 | (đã bỏ, D-16: không còn đối tượng được phục vụ) |
| BR-72 | Slug của cơ sở (cũng là tên miền con, T-16): chữ thường không dấu, số, gạch ngang, 3–40 ký tự, không bắt đầu hoặc kết thúc bằng gạch ngang, duy nhất trên nền tảng, không trùng từ dành riêng (`www`, `app`, `admin`, `api`, `mail`, `status`, `blog`, `cdn`, `signup`, `login`, `logout`, `invite`, `verify-email`, `forgot-password`, `reset-password`, `select-workspace`, `docs`, `mock`, `help`, `about`, `terms`, `privacy`, `static`, `assets`). Đổi slug thì link cũ tự chuyển sang slug mới |
| BR-73 | Mật khẩu nhân sự: 15–128 ký tự, không ép loại ký tự, chặn mật khẩu phổ biến. Chi tiết BR-73.1 đến 73.5 ở [Xác thực nhân sự](./auth.md#br-73-mật-khẩu) |
| BR-74 | Đăng ký cơ sở: mã xác thực email 6 số, hết hạn 10 phút, sai 3 lần thì hủy; mỗi tài khoản tạo cơ sở dùng thử một lần; đăng ký và gửi mã bị giới hạn theo email và theo IP. Chi tiết BR-74.1 đến 74.23 ở [Đăng ký cơ sở](./signup.md#mã-xác-thực-br-741-đến-br-748) |
| BR-75 | Quản trị nền tảng khóa hoặc mở khóa cơ sở vi phạm bất kỳ lúc nào, kèm lý do; bị khóa thì khu quản trị và trang đặt lịch đều dừng, không phụ thuộc gói. Mọi lần khóa, mở khóa, gia hạn thủ công ghi vào `platform_audit_logs`, bảng riêng của quản trị nền tảng, không phải nhật ký của cơ sở (BR-63) |
| BR-76 | Đăng nhập nhân sự: báo một câu chung; sai 5 lần liên tiếp thì khóa email 15 phút; thời hạn phiên. Chi tiết BR-76.1 đến 76.12 ở [Xác thực nhân sự](./auth.md#br-76-đăng-nhập-và-khóa-tạm) |
| BR-77 | Quên mật khẩu: luôn báo cùng một câu; link một lần, 30 phút; đặt xong thu hồi mọi phiên. Chi tiết BR-77.1 đến 77.6 ở [Xác thực nhân sự](./auth.md#br-77-quên-và-đặt-lại-mật-khẩu) |
| BR-78 | Lời mời nhân sự: chủ cơ sở mời được Quản lý, Lễ tân, Kỹ thuật viên; quản lý chỉ mời Lễ tân và Kỹ thuật viên. Lời mời gắn một email, một vai trò, một chi nhánh hoặc tất cả; link dùng một lần, hết hạn sau **7 ngày** tính từ lúc gửi. Gửi lại tạo link mới, link cũ hết hiệu lực; thu hồi thì link báo đã thu hồi. Không mời email đã là thành viên của cơ sở. Email đang có lời mời chờ nhận ở cơ sở đó thì không tạo lời mời thứ hai, dùng Gửi lại; lời mời đã hết hạn hoặc đã thu hồi thì mời mới được. Quản lý chỉ gửi lại, thu hồi lời mời của vai mình mời được. Nhận lời mời: email chưa có tài khoản thì tạo tài khoản (mật khẩu BR-73, email coi như đã xác thực); đã có tài khoản thì đăng nhập đúng email đó, đang đăng nhập email khác phải đăng xuất trước. Mỗi tài khoản có **một vai trò** ở mỗi cơ sở. Kỹ thuật viên luôn nhận khách trên lịch; quản lý, lễ tân chọn được. Người mới nhận khách có cột lịch với hồ sơ trống, chưa có kỹ năng nên chưa nhận khách được (BR-03). Gửi, gửi lại, thu hồi, nhận lời mời ghi nhật ký (BR-63). Chi tiết BR-95.1 đến 95.14 và BR-95.30 đến 95.38 ở [Nhân sự](./staff.md#quy-tắc) |
| BR-79 | Vào cơ sở và trang lỗi: tài khoản thuộc một cơ sở thì vào thẳng; thuộc nhiều cơ sở thì qua trang Chọn cơ sở, cơ sở dùng gần nhất có nhãn; mỗi tab mở một cơ sở (đường dẫn có slug). Cơ sở hết hạn gói (BR-82): chủ cơ sở chỉ vào trang Gói Sapio, nhân viên thấy cơ sở ở trạng thái "Tạm dừng", không vào được. Cơ sở bị khóa (BR-75): chủ cơ sở thấy lý do và thời điểm khóa, nhân viên thấy cùng trang nhưng không kèm lý do và thời điểm khóa. Trang khách của cơ sở bị khóa hoặc hết hạn chỉ báo tạm dừng, không nói lý do; khách vẫn xem và hủy được lịch đã đặt. Mở trang ngoài quyền thì báo "Không có quyền" ngay trong khung, API trả 403 Problem Details. Lỗi máy chủ hiện `requestId` của Problem Details làm mã lỗi. Mất kết nối realtime thì hiện dải báo trên lịch; vẫn tạo, sửa được, hệ thống kiểm trùng khi lưu; nối lại thì tải lịch mới |
| BR-93 | Chi nhánh và tài nguyên, chỉ chủ cơ sở: số chi nhánh đang dùng không vượt giới hạn của gói; giờ mở cửa nhiều khung không chồng nhau và ngày đặc biệt (BR-02); chi nhánh, tài nguyên chỉ ngừng dùng, không xóa và không dùng lại; không ngừng dùng chi nhánh cuối cùng; loại nhân viên không sửa, không xóa; tạm ngưng tài nguyên theo khoảng giờ (BR-37). Chi tiết BR-93.1 đến 93.27 ở [Chi nhánh và tài nguyên](./branch-settings.md#quy-tắc) |
| BR-94 | Dịch vụ, chỉ chủ cơ sở: nhóm dịch vụ (tên không trùng, chỉ xóa khi không còn dịch vụ đang dùng); dịch vụ chỉ ngừng dùng và dùng lại, không xóa hẳn; 1 đến 10 biến thể, xóa biến thể là ẩn; 1 đến 8 đoạn mỗi biến thể theo thứ tự hợp lệ của Chuẩn bị, Làm, Chờ, mọi đoạn Làm có nhân viên, phần khách thấy tối đa 8 giờ (BR-50, BR-51); dọn dẹp theo loại tài nguyên (BR-52); giá gốc và giá riêng chi nhánh (BR-02); sửa chỉ áp cho lịch đặt sau (BR-59). Chi tiết BR-94.1 đến 94.32 ở [Dịch vụ](./services.md#quy-tắc) |
| BR-95 | Nhân sự: chủ cơ sở làm mọi thao tác, quản lý chỉ mời và xem trong chi nhánh của mình (BR-78); một chủ cơ sở mỗi cơ sở; gỡ thành viên chỉ đánh dấu, không xóa; kỹ thuật viên luôn có cột lịch, người khác bật tắt được, mỗi người một cột ở một chi nhánh; cấp nhân viên tối đa 5, thêm và xóa ở cuối; hồ sơ hai lớp (BR-15), kỹ năng (BR-03); phụ thu theo cấp cộng lên giá chi nhánh (BR-56); lời mời giới hạn gửi (BR-78). Chi tiết BR-95.1 đến 95.40 ở [Nhân sự](./staff.md#quy-tắc) |
| BR-96 | Xếp ca, chủ cơ sở và quản lý trong phạm vi: lưới tuần của một chi nhánh, hàng là nhân viên đang nhận khách; mỗi khung một dòng, trong một ngày địa phương, phút chia hết cho 5, tối đa 3 khung mỗi người mỗi ngày, không chồng và không dính liền; ngày chưa lưu ô nào là chưa xếp ca và mọi nhân viên làm theo giờ mở cửa, đã lưu thì ai không có khung là nghỉ; chỉ sửa ngày từ hôm nay tới 12 tuần sau và chi nhánh mở cửa; lặp 1 đến 12 tuần, chép tuần trước; đổi chi nhánh, ngừng nhận khách, gỡ thành viên thì xóa ca chưa bắt đầu (BR-35). Chi tiết BR-96.1 đến 96.18 ở [Xếp ca](./shifts.md#quy-tắc) |
| BR-97 | Tìm giờ và giữ chỗ trên trang khách: API không cần đăng nhập dưới `/v1/sites/{slug}`; giờ trống tính từ giờ mở cửa, ca, tạm ngưng, lịch bận, kỹ năng và cấp; giữ chỗ 10 phút gắn với trình duyệt bằng cookie, một giữ chỗ mỗi trình duyệt; trùng thì 409 kèm 3 giờ gần nhất; dùng thử không tạo được giữ chỗ (BR-81). Chi tiết BR-97.1 đến 97.19 ở [Tìm giờ và giữ chỗ](./booking.md#quy-tắc) |
| BR-98 | Danh mục công khai, xác nhận lịch và hồ sơ khách: người làm hiện hồ sơ công khai kèm giờ sớm nhất và "Hết giờ ngày này"; mã 6 số gửi về email, hết hạn 10 phút, sai 5 lần thì hủy, gửi lại sau 60 giây, tối đa 5 mã mỗi giờ; xác nhận là một transaction; hồ sơ khách theo email, không chọn hồ sơ theo số điện thoại (D-17); phiên khách 30 ngày gắn với một cơ sở (T-24); dùng thử chỉ xem thử. Chi tiết BR-98.1 đến 98.39 ở [Xác nhận lịch](./booking-confirm.md#quy-tắc) |
| BR-99 | Nghỉ phép: thành viên có cột lịch tự gửi đơn (cả ngày 1 đến 14 ngày liền, hoặc vài giờ trong một ngày, bước 15 phút), ngày đầu từ hôm nay tới 12 tuần sau, có lý do; đơn không chồng nhau; đơn chờ duyệt chặn đặt lịch mới, đơn đã duyệt trừ giờ làm; chủ cơ sở duyệt mọi đơn, quản lý duyệt đơn trong phạm vi và không duyệt đơn của chính mình; mỗi lịch bị ảnh hưởng có một cách xử lý (đổi người, dời giờ, hủy và báo khách) lưu thành kế hoạch, lịch thật chưa đổi tới lúc duyệt; hỏi ý khách bằng email có link dùng một lần hoặc ghi nhận qua điện thoại; duyệt là một transaction kiểm lại từng cách, cách nào hỏng thì không áp gì; từ chối cần lý do. Chi tiết BR-99.1 đến 99.41 ở [Nghỉ phép](./leave.md#quy-tắc) |
| BR-100 | Lịch lễ tân: chủ cơ sở, quản lý và lễ tân (trong phạm vi chi nhánh) xem lịch theo nhân viên hoặc theo tài nguyên, kèm khoảng mờ ngoài ca, ngoài giờ mở cửa, nghỉ phép; tạo lịch tại quầy hoặc điện thoại, không giữ chỗ, xác nhận ngay, giờ lệch lưới, 1 đến 4 dịch vụ nối tiếp; kéo thả hay nút "Đổi giờ, đổi người" dời giờ và đổi người, kiểm từng mục bằng `checkStart`, lịch "Bất kỳ ai" đổi ngay có Hoàn tác 5 giây, mục đích danh đổi người thì hỏi lại và hỏi ý khách bằng thư; check-in có hoàn tác, không đến bằng tay sau giờ hẹn, hủy có lý do; khách có email nhận thư báo đổi giờ (trễ 60 giây, hoàn tác thì không gửi) và thư báo hủy; mọi thao tác ghi gửi `version` của lịch hẹn; Socket.IO phát sự kiện chỉ mang id và ngày sau commit qua outbox, cô lập theo cơ sở và chi nhánh. Chi tiết BR-100.1 đến 100.67 ở [Lịch lễ tân](./front-desk.md#quy-tắc) |
| BR-101 | Khách tự đổi, hủy và không đến: đăng nhập khách bằng mã email dùng lại mã và phiên của luồng đặt lịch, email chưa có hồ sơ nhận cùng câu trả lời để không lộ ai là khách; Lịch của tôi chỉ có lịch của khách đang đăng nhập; khách tự đổi giờ cả lịch (giữ dịch vụ, biến thể, giá; cùng thuật toán và lưới giờ như trang đặt lịch, có BR-06 cho giờ mới) và tự hủy cả lịch trước giờ hẹn X giờ, đổi tối đa N lần, X và N chốt lên lịch lúc xác nhận; lịch nhóm chỉ hủy được, đổi giờ qua cơ sở; thư đổi giờ và thư hủy gửi ngay; "Chọn lại giờ" sau câu hỏi đổi người không tính vào X và N; chủ cơ sở sửa X, N, M ở Chính sách và việc này vào nhật ký; job mỗi phút đánh dấu "không đến" lịch `confirmed` quá giờ hẹn M phút; mọi đường ghi tăng `version`, phát realtime, cô lập theo cơ sở và theo khách. Chi tiết BR-101.1 đến 101.60 ở [Khách tự đổi, hủy và không đến](./customer-changes.md#quy-tắc) |
| BR-102 | Đặt cọc và hoàn cọc: chủ cơ sở đặt cọc theo dịch vụ ở trang chi tiết dịch vụ; cọc của lịch là tổng cọc các mục, chốt lúc giữ chỗ cùng giá; khách bị bắt buộc cọc khi có từ K lần không đến trong 6 tháng (đếm lúc xác nhận, không lưu cờ); xác nhận lịch có cọc thì lịch `awaiting_deposit` và một khoản `payments` `pending`, giữ chỗ không gia hạn; `PaymentProvider` với `MockPaymentProvider`, nút giả lập chuyển khoản chỉ khi bật `PAYMENT_SIMULATOR`; webhook ký HMAC-SHA256, một transaction khóa lịch rồi khoản thanh toán, trùng thì không làm gì thêm (BT3, E3); tiền về muộn thì xác nhận nếu đặt chỗ cũ còn trống, không thì hoàn đủ tự động; hoàn cọc theo ba bậc `refund_rules` chốt trên lịch (khách hủy), 100% khi cơ sở hủy, giữ cọc khi không đến, chỉ tính cọc đã trả; hoàn tự động không cần duyệt, ghi nhật ký `deposit.refunded`; cọc về, khoản hoàn, hoàn xong và cọc bị giữ ghi bút toán cùng transaction (BR-104.4, BR-104.5, BR-104.8); sự kiện outbox `payment.succeeded`, `refund.done` không ghi sổ. Chi tiết BR-102.1 đến 102.46 ở [Đặt cọc và hoàn cọc](./deposit.md#quy-tắc) |
| BR-103 | Hóa đơn và thu tiền: lễ tân, quản lý, chủ cơ sở bấm "Hoàn thành và thu tiền" thì lịch `checked_in` hay `in_service` thành `completed` và hóa đơn nháp được tạo trong cùng transaction, không quay lại; số `HĐ-0001` tăng theo từng chi nhánh; dòng dịch vụ lấy từ lịch, dòng bán lẻ nhập tay (tên 1 đến 100 ký tự, số lượng 1 đến 99, đơn giá 1.000 đến 100.000.000 ₫); tạm tính → giảm giá tay một lần (quản lý, chủ cơ sở, có lý do, ghi nhật ký) → trừ cọc đã trả và chưa hoàn → còn phải thu, số nguyên, phần trăm làm tròn xuống; tổng sau giảm không dưới cọc đã trả; một lần thu gồm các khoản tiền mặt, thẻ, chuyển khoản có tổng đúng bằng còn phải thu, idempotent theo `idempotencyKey`, hóa đơn có `version`; có chuyển khoản thì cả lần thu chờ, hóa đơn khóa, mã không hết hạn, webhook về thì mọi khoản và hóa đơn thành công trong một transaction, đổi phương thức hủy lần thu và tiền về sau đó được hoàn đủ; thu xong hóa đơn `paid` không sửa, ghi nhật ký, bút toán (BR-104.6) và sự kiện `invoice.paid`; có thể trả một phần bằng ví (BR-105.9). Chi tiết BR-103.1 đến 103.41 ở [Hóa đơn và thu tiền](./invoices.md#quy-tắc) |
| BR-104 | Sổ cái: sổ kép chỉ thêm, nợ dương và có âm, tổng mỗi giao dịch bằng 0 kiểm lúc commit; mọi đường đổi tiền (cọc về, khoản hoàn, hoàn xong, thu xong hóa đơn, cọc thừa, cọc bị giữ khi không đến hay hủy muộn, nạp và rút ví) ghi bút toán qua một hàm ghi sổ cùng transaction với nghiệp vụ, không ghi từ handler outbox; khóa idempotency suy từ loại nghiệp vụ và id nguồn; số dư ví là số đối của tổng bút toán và không bao giờ âm; E4: 5.000 thao tác ngẫu nhiên, sau mỗi thao tác sổ khớp `payments`, `refunds`, hóa đơn và ví. Chi tiết BR-104.1 đến 104.19 ở [Sổ cái](./ledger.md#quy-tắc) |
| BR-105 | Ví của khách: hai tài khoản tiền thật và tiền tặng; cần tính năng `packages_wallet`, hạ gói thì số dư chỉ đọc; nạp ví không phải hóa đơn (không `HĐ-`, không doanh thu), một phương thức mỗi lần (tiền mặt, thẻ, chuyển khoản QR), mức tặng "nạp từ X tặng Y%" mặc định 1.000.000 ₫ và 10% chốt lúc tạo lần nạp; trả hóa đơn bằng ví kết hợp phương thức khác, tiền thật trước tiền tặng sau, giữ tiền ví khi chờ chuyển khoản; rút chỉ tiền thật, chỉ quản lý và chủ cơ sở, có lý do; cọc thừa vào ví thật; khóa dòng ví sau lịch, hóa đơn, lần thu, khoản. Chi tiết BR-105.1 đến 105.19 ở [Ví của khách](./wallet.md#quy-tắc) |

---

## Gói Sapio và dùng thử

Quyết định ở [D-15](../decisions/d15-trial-and-two-plans.md). Thanh toán qua cổng giả lập (D-09).

| Mã | Quy tắc |
|---|---|
| BR-80 | Cơ sở mới dùng thử **7 ngày**, tính cả ngày tạo, hết lúc 23:59 ngày thứ 7 theo giờ của chi nhánh đầu tiên |
| BR-81 | Trong dùng thử: dùng được mọi tính năng của gói Chuyên nghiệp để **cấu hình** (dịch vụ, tài nguyên, nhân sự, ca, chính sách, thương hiệu) và xem thử trang đặt lịch (chỉ người đã đăng nhập của cơ sở, gắn `noindex`). **Không** nhận đặt lịch online và **không** tạo được lịch hẹn |
| BR-82 | Hết dùng thử mà chưa kích hoạt, hoặc hết kỳ đã trả mà chưa gia hạn: tài khoản **chỉ còn trang Gói Sapio** (và đăng xuất); trang đặt lịch ngừng nhận khách. Trang Gói Sapio hiện chỉ để đọc các lịch hẹn đã đặt sau thời điểm hết hạn (giờ, khách, số điện thoại, dịch vụ, nhân viên) để cơ sở báo khách. Khách vẫn xem và hủy được lịch của mình. Không xóa dữ liệu |
| BR-83 | Có hai gói, giá và tính năng là **dữ liệu** do quản trị nền tảng cấu hình. Mặc định: **Cơ bản** 199.000 ₫/tháng (1 chi nhánh; không có gói liệu trình và ví, hoa hồng, báo cáo đầy đủ, chatbot) và **Chuyên nghiệp** 399.000 ₫/tháng (không giới hạn chi nhánh, đủ tính năng). Không giới hạn nhân viên và lịch hẹn ở cả hai gói. Quản trị nền tảng sửa được tên, giá tháng, dòng mô tả, số chi nhánh tối đa và tính năng của mỗi gói, cùng % giảm theo kỳ (BR-84); không thêm, không xóa gói. Đổi giá hoặc % giảm chỉ áp cho lần thanh toán sau, kỳ đã trả giữ giá cũ. Bật thêm tính năng có hiệu lực ngay; tắt tính năng hoặc giảm số chi nhánh thì phải xác nhận, kèm số cơ sở bị ảnh hưởng, dữ liệu cũ chỉ đọc (BR-87). Mỗi lần lưu ghi nhật ký nền tảng |
| BR-84 | Mua theo kỳ 1, 3 hoặc 12 tháng; 3 tháng giảm 10%, 12 tháng giảm 20%, làm tròn tới nghìn đồng. Gói tính từ lúc thanh toán thành công; ngày dùng thử còn lại không cộng thêm |
| BR-85 | **Nâng gói** có hiệu lực ngay, trả phần chênh = (giá tháng gói mới − giá tháng gói cũ) × số ngày còn lại của kỳ / 30, làm tròn lên tới nghìn đồng; ngày hết kỳ giữ nguyên. **Hạ gói** có hiệu lực từ kỳ sau, và chỉ chọn được khi cơ sở đang nằm trong giới hạn của gói thấp (ví dụ còn 1 chi nhánh hoạt động) |
| BR-86 | Nhắc hết hạn qua email cho chủ cơ sở trước 3 ngày, trước 1 ngày và lúc hết hạn; dải báo trong khu quản trị từ khi còn 3 ngày (cả khi đang dùng thử) |
| BR-87 | Tính năng không có trong gói: API từ chối bằng Problem Details mã `PLAN_FEATURE_REQUIRED` (403, kèm `feature`); việc vượt giới hạn định lượng của gói, như số chi nhánh (BR-93.2), từ chối bằng `PLAN_LIMIT_REACHED` (403, kèm `limit`, `max`). Giao diện hiện ổ khóa và trang giải thích kèm nút nâng cấp, không ẩn hẳn. Dữ liệu cũ của tính năng đó (khi hạ gói) giữ nguyên ở chế độ chỉ đọc. Ngoại lệ: rút tiền thật khỏi ví của khách (BR-105.2) không cần `packages_wallet`, vì là tiền của khách |
| BR-88 | Kích hoạt hoặc gia hạn chỉ được ghi nhận một lần cho mỗi giao dịch, dù webhook gửi lặp; khoản thu ghi vào sổ của nền tảng, chỉ thêm không sửa (quy tắc 6) |
| BR-89 | Quản trị nền tảng chỉ thấy **số tổng** của một cơ sở: số chi nhánh, thành viên, lịch hẹn, khách đã lưu, thanh toán gói, lần đăng nhập gần nhất của chủ cơ sở. Không mở được lịch, khách, hóa đơn của cơ sở và không có đường tắt qua RLS; muốn xem thì chủ cơ sở mời vào như thành viên (BR-78). Trạng thái gói chỉ có Dùng thử, Đang dùng, Hết hạn; bị khóa (BR-75) là cờ riêng, cơ sở bị khóa vẫn giữ gói và hạn |
| BR-90 | Khóa cơ sở (BR-75) phải có lý do ít nhất 20 ký tự; chủ cơ sở thấy lý do trên trang khóa (BR-79) và nhận email kèm lý do. Trong lúc khóa, gói vẫn chạy, không cộng bù ngày; khóa nhầm thì mở khóa rồi gia hạn thủ công (BR-91). Mở khóa cũng phải có lý do (chỉ quản trị thấy) và email báo chủ cơ sở |
| BR-91 | Gia hạn thủ công: thêm 7, 14, 30 ngày hoặc số ngày khác, tối đa **90 ngày** mỗi lần, giữ gói hiện tại. Gói đã hết hạn thì tính từ hôm nay (hôm nay là ngày thứ nhất); còn hạn thì nối vào ngày cuối cũ; đang dùng thử thì kéo dài dùng thử. Lý do bắt buộc, chỉ quản trị thấy. Không tạo khoản thu trong sổ của nền tảng (BR-88) |
| BR-92 | Trợ lý đặt lịch trên trang khách (BT7). **Hiện** khi cơ sở bật chatbot và gói có tính năng chatbot (dùng thử có); không hiện khi trang tạm dừng (BR-79, BR-82); ẩn ở các bước Thông tin liên hệ, Xác nhận, Trả cọc của luồng đặt lịch. **Số liệu:** giá, thời lượng, cọc, giờ trống chỉ hiện trong thẻ lấy từ hệ thống, có dòng nguồn; câu chữ của trợ lý không tự viết số; dịch vụ có nhiều biến thể thì hỏi khách chọn (BR-13); giờ trống theo BR-06, BR-14. **Phạm vi:** một dịch vụ cho một người; nhiều dịch vụ, đặt nhóm, đổi giờ, hủy lịch thì đưa link sang trang đặt lịch hoặc Lịch của tôi. **Giữ chỗ:** chọn giờ trong thẻ thì giữ chỗ 10 phút (BR-07) rồi sang bước Thông tin liên hệ của luồng đặt lịch, đã điền dịch vụ, giờ, thợ; lịch chỉ tạo khi nhập đúng mã email (BR-16), trợ lý không tự đặt lịch. Mỗi khung chat giữ tối đa một chỗ, giữ giờ khác thì trả giờ cũ; hết 10 phút thì báo và đưa giờ còn trống. **Gặp lễ tân:** câu ngoài phạm vi, khách bấm "Gặp lễ tân", hoặc không hiểu hai lần liền thì hiện số điện thoại và giờ mở cửa của chi nhánh (ngoài giờ thì nói giờ mở lại); không có chat trực tiếp với lễ tân. **Lượt (BR-67):** một lượt là một câu khách gửi, kể cả bấm gợi ý; bấm nút trong thẻ không tính. Đếm theo khách khi có phiên, chưa có thì theo trình duyệt; lượt ngày tính lại lúc 00:00 giờ chi nhánh. Hết lượt khách hoặc lượt tháng của cơ sở thì khóa ô nhập, hiện "Đặt trên trang" và "Gọi", không gọi AI. **Lưu:** cuộc trò chuyện còn khi đóng mở khung và tải lại trang trong ngày; lưu 30 ngày để đếm lượt và làm bộ đánh giá BT7; chủ cơ sở chưa có màn đọc lại |

## Tình huống đặc biệt phải có test

| Tình huống | Xử lý | BR liên quan |
|---|---|---|
| Hai khách cùng bấm đặt giờ cuối cùng trong một giây | Đúng 1 người thành công, người kia nhận lỗi kèm gợi ý giờ gần nhất | BR-01, BR-07 |
| Khách thanh toán xong nhưng giữ chỗ đã hết hạn | Giờ còn trống thì xác nhận; đã có người đặt thì tự hoàn đủ, gợi ý giờ gần nhất | BR-07, BR-21, BR-29, BR-102.28, BR-102.29 |
| Khách đã hủy lịch chờ cọc, rồi tiền về | Lịch giữ nguyên `cancelled`, hoàn đủ tự động, thư "Hoàn cọc" kèm giờ gợi ý; không xác nhận lại dù đặt chỗ cũ còn trống | BR-29, BR-102.29 |
| Anh Vàng bị bắt buộc cọc, đặt dịch vụ có cọc 50.000 ₫ khi mức bắt buộc là 100.000 ₫ | Cọc là 100.000 ₫; dịch vụ cọc 200.000 ₫ thì giữ 200.000 ₫ | BR-10, BR-102.9 |
| Anh Vàng không đến 2 lần trong 6 tháng, đặt Cắt tóc không cọc | Khi nhập mã đúng, lịch thành chờ cọc 100.000 ₫ (không vượt tổng giá); trước đó trang không nói gì | BR-10, BR-102.7 đến BR-102.10 |
| Khách hủy lịch đã trả cọc 100.000 ₫ khi còn 10 giờ tới giờ hẹn | Hoàn 50.000 ₫ tự động; cơ sở hủy cùng lịch thì hoàn 100.000 ₫; không đến thì giữ cả cọc | BR-23, BR-24, BR-102.33, BR-102.34 |
| Khách hủy lịch chờ cọc khi chưa trả | Không có gì để hoàn | BR-102.35 |
| Đồng hồ chạy qua 23:59:59 ngày thứ 7 của dùng thử | Từ 00:00:00 mọi trang trừ Gói Sapio bị chuyển hướng, API nghiệp vụ trả 402/403; kiểm bằng `Clock` giả, không chờ job | BR-80, BR-82 |
| Webhook kích hoạt gói gửi 3 lần | Một kỳ gói, một bút toán | BR-88 |
| Nâng gói khi còn 22 ngày | Trả thêm 147.000 ₫ (200.000 × 22/30 làm tròn lên), ngày hết kỳ không đổi | BR-85 |
| Hạ gói khi đang có 3 chi nhánh | Không cho chọn, báo phải tạm dừng bớt chi nhánh | BR-85 |
| Cổng thanh toán báo kết quả hai lần | Chỉ ghi nhận một lần: lần sau trả `duplicate`, `version` của lịch tăng đúng 1, một sự kiện, một thư (10 lần tuần tự và song song) | BR-21, BR-102.25 |
| Dịch vụ kéo dài quá giờ, lấn sang lịch sau | Cảnh báo lễ tân, gợi ý chuyển lịch sau cho nhân viên khác | BR-01 |
| Đổi giá dịch vụ khi đã có lịch đặt trước | Lịch cũ giữ giá cũ | BR-12 |
| Đổi quy tắc hoa hồng giữa tháng | Quy tắc mới chỉ áp từ ngày hiệu lực | BR-41 |
| Hoàn tiền sau khi kỳ hoa hồng đã chốt | Bút toán âm vào kỳ của ngày duyệt hoàn, kỳ cũ giữ nguyên | BR-42, BR-28 |
| Nhuộm có quy tắc "Thợ chính 12% từ 01/12", Mai (thợ chính) nhuộm 30/11 và 01/12 | Hóa đơn 30/11 tính 10%, hóa đơn 01/12 tính 12% | BR-41 |
| Khách mua gói 5 buổi 350.000 ₫ rồi dùng 1 buổi trong tuần | Tiền thu vào 350.000 ₫; doanh thu thực hiện 70.000 ₫; trả trước còn giữ 280.000 ₫ | BR-45, BR-46 |
| Nhân viên nghỉ đột xuất, đã có lịch trong ngày | Liệt kê lịch bị ảnh hưởng; khách chọn đích danh được hỏi ý | BR-11 |
| Gói liệu trình hết hạn khi khách còn lịch đặt trước | Cảnh báo khi đặt; đến ngày, lễ tân chọn gia hạn hoặc tính giá lẻ | BR-26 |
| Cùng số điện thoại đặt ở hai cơ sở khác nhau | Hai hồ sơ độc lập, không cơ sở nào thấy của nhau | BR-60 |
| Chị Hà trả 200.000 ₫ bằng ví khi ví có 150.000 ₫ tiền thật và 100.000 ₫ tiền tặng | Trừ 150.000 ₫ tiền thật rồi 50.000 ₫ tiền tặng; còn 50.000 ₫ tiền tặng, không rút được | BR-25 |
| Hoàn khoản trả bằng ví 200.000 ₫ | Trả lại vào ví 150.000 ₫ tiền thật, 50.000 ₫ tiền tặng | BR-28 |
| Nạp ví 1.000.000 ₫ tiền mặt khi mức tặng là "nạp từ 1.000.000 ₫ tặng 10%" | Ví thêm 1.000.000 ₫ tiền thật và 100.000 ₫ tiền tặng; không hóa đơn, không doanh thu; sổ ghi `cash` +1.000.000, `promotion` +100.000, hai tài khoản ví −1.000.000 và −100.000 | BR-105.3, BR-105.4, BR-104.9 |
| Nạp ví bằng chuyển khoản, rồi cơ sở đổi mức tặng từ 10% sang 15% trước khi tiền về | Tiền về thì tặng 10%, đúng mức lúc tạo lần nạp | BR-105.3, BR-38 |
| Lần nạp chuyển khoản bị hủy, rồi khách vẫn chuyển tiền | Tiền được ghi rồi hoàn đủ tự động; ví không đổi | BR-105.6 |
| Webhook nạp ví gửi 10 lần | Một lần nạp, một bút toán, chín `duplicate` | BR-21, BR-105.6 |
| Hai hóa đơn của một khách cùng muốn tiêu 200.000 ₫ từ ví 250.000 ₫ | Một hóa đơn thu được; hóa đơn kia 409 `WALLET_INSUFFICIENT`, ví không âm | BR-105.15 |
| Hóa đơn trả 200.000 ₫ ví và 320.000 ₫ chuyển khoản; hóa đơn khác của khách muốn dùng ví trước khi tiền về | Hóa đơn sau thấy ví đã giữ; hủy lần thu thì ví nhả lại | BR-105.10 |
| Quản lý rút 200.000 ₫ cùng lúc ví trả hóa đơn, ví chỉ còn đủ một việc | Một việc thành công, việc kia 409 `WALLET_INSUFFICIENT` | BR-105.15 |
| Cọc 100.000 ₫ đã trả, khách không đến | Cơ sở giữ cọc: sổ ghi `customer_deposit` +100.000 và `deposit_forfeited` −100.000; không hoàn | BR-23, BR-104.8 |
| Cọc 100.000 ₫, hóa đơn tạm tính 500.000 ₫ giảm 450.000 ₫ | Tổng sau giảm 50.000 ₫: 50.000 ₫ cọc trừ vào hóa đơn, 50.000 ₫ vào ví thật của khách; còn phải thu 0 | BR-22, BR-105.13 |
| Lễ tân bấm Thu hai lần liền | Chỉ một khoản được ghi | BR-21, BR-103.20 |
| Hai lễ tân cùng thu một hóa đơn, hoặc một người thu trong lúc người kia thêm dòng bán lẻ | Một người thắng; người sau nhận 409 `INVOICE_STALE`, tải lại thấy hóa đơn đã đổi hay đã thu | BR-103.8, BR-103.20, BR-103.35 |
| Khách chuyển khoản sau khi lễ tân đã đổi phương thức sang tiền mặt | Khoản chuyển khoản được ghi nhận rồi hoàn đủ tự động, nhật ký ghi "Hệ thống"; hóa đơn không đổi | BR-103.26, BR-103.28 |
| Webhook chuyển khoản của hóa đơn gửi 10 lần | Một khoản `succeeded`, một sự kiện `invoice.paid`, chín lần `duplicate` | BR-21, BR-103.27 |
| Một khách đặt cho mình và một người bạn cùng lúc | Đặt nhóm, mỗi người một mục; người đi cùng chỉ cần tên | BR-19 |
| Hai người cùng giờ mà chỉ còn một phòng xông rảnh | Không hiện giờ đó cho "cùng giờ"; gợi ý giờ lệch nhau không quá 60 phút (VD15 của BT1) | BR-19 |
| Khách chọn Lan cho cả Cắt rồi Nhuộm | Nhuộm bắt đầu sau khi cắt xong thêm 15 phút pha thuốc; khách thấy khoảng chờ này (VD11 của BT1) | BR-18 |
| Khách bấm "Chọn lại giờ" trong email hỏi ý, lịch đã đổi 2 lần | Vẫn chọn lại được, không tính vào số lần đổi, đăng nhập bằng email của lịch; giờ trống tính với người khách đã chọn ban đầu (Mai), không phải người lễ tân đổi sang (BR-101.37 đến 101.40) | BR-08, BR-33, BR-101.39 |
| Khách đổi giờ lần thứ 3 khi cơ sở cho đổi tối đa 2 lần | 409 `CHANGE_LIMIT_REACHED`; trang ẩn nút "Đổi giờ" và hiện số điện thoại chi nhánh; vẫn hủy được | BR-08, BR-101.17 |
| Cơ sở sửa hạn tự đổi từ 24 giờ xuống 12 giờ khi khách đã có lịch | Lịch đã đặt giữ hạn 24 giờ; lịch đặt sau áp 12 giờ | BR-38, BR-101.15 |
| Khách đổi giờ cùng lúc lễ tân kéo lịch đó | Một bên thành công, bên kia 409 và tải lại; không có hai đặt chỗ trùng | BR-101.59 |
| Khách gõ email chưa từng đặt lịch ở MH-16 | Nhận câu trả lời như email có hồ sơ, không có thư; nhập mã nào cũng không vào | BR-16, BR-101.2 |
| Khách đến muộn 20 phút khi cơ sở đặt "không đến sau" 15 phút | Lịch đã tự chuyển "Không đến", lễ tân không check-in được; tạo lịch mới | BR-09, BR-101.51 |
| Hai bản API cùng chạy job không đến | Mỗi lịch chuyển một lần, `version` tăng 1 | BR-101.54 |
| Thợ có lịch cắt nằm trọn trong đoạn chờ lên màu của khách nhuộm | Cả hai lịch hợp lệ; lịch cắt phải ở ghế khác (VD3 của BT1) | BR-05, BR-53 |
| Lịch nhuộm cuối buổi sáng mà 10 phút dọn ghế lấn qua giờ đóng cửa | Không hiện giờ đó (VD5) | BR-52, BR-54 |
| Chỉ có một bồn ngâm, khách trước đang xông hơi | Khách sau vào bồn ngay khi rửa bồn xong, không chờ khách trước xông xong (VD8) | BR-52 |
| Khách để "Bất kỳ ai" nhưng chỉ thợ cấp cao còn rảnh | Xếp thợ cấp cao, khách vẫn trả giá cấp thấp nhất (VD10) | BR-56, BR-57 |
| Giữ chỗ đã hết hạn nhưng job dọn chưa chạy | Giờ đó vẫn hiện là trống (VD9) | BR-07 |
| Sửa thời lượng nhuộm khi đã có 6 lịch đặt trước | 6 lịch giữ thời lượng và giá cũ | BR-59 |
| Hai biến thể của Nhuộm cùng tên "Tóc dài" | Không cho lưu, báo tên trùng | BR-55 |
| Lễ tân đặt lịch cho khách đang đứng ở quầy, giờ bắt đầu là 5 phút nữa | Được, không vướng "đặt trước ít nhất 2 giờ" | BR-30 |
| Lễ tân bấm ô ở cột Lan để tạo lịch, không tick "đích danh" | Lịch là "Bất kỳ ai"; sau này Lan nghỉ thì đổi người không cần hỏi | BR-31, BR-34 |
| Kéo lịch khách chọn Mai sang cột Lan | Hỏi lại, gửi email báo khách; giá không đổi | BR-32, BR-12 |
| Hai lễ tân cùng thả hai lịch vào một chỗ trống | Một người được, người kia 409 và lịch tải lại | BR-01, BR-100.55 |
| Khách bấm "Chọn lại giờ" trong thư báo đổi người | Lịch giữ nguyên, mang dấu "Khách muốn đổi giờ"; trang hiện số điện thoại chi nhánh | BR-32, BR-100.42 |
| Lễ tân bấm "Không đến" trước giờ hẹn | Không được: 409 `DESK_TOO_EARLY`, nút khóa | BR-100.49 |
| Cơ sở A có lịch mới trong lúc lễ tân của cơ sở B đang mở lịch | Socket của B không nhận sự kiện của A | BR-100.61 |
| Khách không trả lời email hỏi ý, còn 2 giờ tới giờ hẹn | Lễ tân thấy cần gọi; lịch không tự hủy | BR-33 |
| Bớt ca Hùng thành 10:00–15:00 khi còn lịch 16:00 | Lưu thì lịch 16:00 vào "Cần xếp lại" | BR-35, BR-34 |
| Lan gửi đơn nghỉ 10/11, chưa duyệt; khách mở trang đặt lịch ngày 10/11 | Lan không có giờ trống; lịch cũ của Lan vẫn giữ tới khi duyệt | BR-11 |
| Tạm ngưng Ghế 2 khi còn Ghế 1 trống cùng giờ | Lịch tự chuyển sang Ghế 1, không báo khách | BR-37 |
| Chủ Nhật nghỉ trưa 12:00–14:00, đã có lịch 12:30 | Lưu xong lịch 12:30 vào "Cần xếp lại" | BR-02, BR-35 |
| Đã chọn đổi Chị Ngọc sang Lan, trước lúc duyệt Lan có khách mới cùng giờ | Duyệt bị chặn (409), lịch Chị Ngọc trở về "chưa xử lý" kèm lý do, mọi lịch khác của đơn chưa đổi gì | BR-34, BR-99.30 |
| Khách chọn đích danh Lan bấm "Không đồng ý" trong email hỏi ý đổi sang Mai | Lịch trở về "chưa xử lý" kèm ghi chú khách không đồng ý; người duyệt chọn cách khác; lịch thật chưa đổi | BR-33, BR-99.27 |
| Quản lý Hùng tự gửi đơn nghỉ | Hùng không duyệt được đơn của mình; chủ cơ sở duyệt | BR-99.3 |
| Đơn nghỉ 14:00–17:00 của Hùng, khách đặt lịch 13:30 làm 60 phút với Hùng | Không có giờ 13:30 cho Hùng (đoạn Làm chạm 14:00); 13:00 còn | BR-99.13 |
| Đơn nghỉ chờ duyệt đã qua ngày nghỉ mà chưa ai xử lý | Hiện "Hết hạn", không duyệt được, không tính vào số đơn chờ | BR-99.12 |
| Khách của lịch cần dời giờ chưa có email | Không gửi email hỏi ý được; lễ tân gọi rồi bấm "Ghi nhận khách đồng ý" kèm ghi chú | BR-99.25 |
| Nhuộm ngắn giá gốc 500.000 ₫, Quận 7 giá riêng 520.000 ₫, phụ thu Thợ chính 50.000 ₫; khách chọn Mai (Thợ chính) ở Quận 7 | Trả 570.000 ₫ | BR-02, BR-56 |
| Quận 3 có Lan (Thợ) và Mai (Thợ chính) cùng làm Nhuộm; khách để "Bất kỳ ai" | Trả giá cấp Thợ, 500.000 ₫, dù hệ thống xếp Mai | BR-56, BR-57 |
| Chủ cơ sở gỡ thợ Lan khi Lan còn lịch sắp tới | Bị chặn kèm số lịch; đổi người cho các lịch đó trước | BR-95.7 |
| Ngày thứ Tư chưa ai có ca; chủ xếp ca cho Mai 10:00–15:00 | Trước đó Mai, Lan, Hùng cùng làm theo giờ mở cửa; sau đó chỉ Mai làm 10:00–15:00, Lan và Hùng nghỉ | BR-96.8 |
| Hùng là người duy nhất có ca ở một ngày sau này; chủ gỡ Hùng | Ca chưa bắt đầu của Hùng bị xóa; ngày đó vẫn đã xếp ca nên Mai, Lan nghỉ cho tới khi chủ xếp ca | BR-96.8, BR-96.18 |
| Cơ sở thêm ngày đóng cửa vào một ngày đã có ca | Ca giữ nguyên trong DB nhưng ô hiện "Đóng cửa" và không tính giờ; bỏ ngày đặc biệt thì ca tính lại | BR-96.11 |
| Mời lại email của lễ tân đã gỡ | Nhận xong, dòng thành viên cũ mở lại với vai trò và chi nhánh của lời mời mới | BR-95.8 |
| Lời mời gửi cho một email chưa xác thực tài khoản | Nhận lời mời thì đặt mật khẩu mới và coi email đã xác thực | BR-95.36 |

## Câu hỏi nghiệp vụ còn mở

Ghi các điểm chưa rõ ở đây; chốt xong thì chuyển thành BR.

- Email và số điện thoại trỏ tới hai khách khác nhau. Đề xuất ở [ERD](../architecture/erd.md#13-câu-hỏi-còn-mở).
