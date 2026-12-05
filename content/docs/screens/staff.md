---
title: Nhân sự (MH-47, MH-48, MH-05, MH-06)
description: Đặc tả danh sách nhân sự và lời mời, hồ sơ nhân viên, trang nhận lời mời, lời mời ở Chọn cơ sở, và phần cấp, phụ thu theo cấp, "Ai làm được", "Người làm" ở hai màn dịch vụ.
---

| | MH-47 Nhân sự | MH-48 Hồ sơ nhân viên | MH-05 Nhận lời mời |
|---|---|---|---|
| Route | `/app/[tenant]/settings/staff?status=&q=&online=&page=&size=` | `/app/[tenant]/settings/staff/[id]` (`id` là id thành viên) | `/invite/[token]` |
| Người dùng | Chủ cơ sở; quản lý (không có "Cấp nhân viên", không sửa, không gỡ) | Chủ cơ sở | Người được mời, chưa cần đăng nhập |
| Mock | `/mock/app/toc-may/settings/staff` | `/mock/app/toc-may/settings/staff/acc-mai` | `/mock/invite/moi-thao` |
| Bản vẽ | `design/screens/MoiNhanVien.dc.html` | Mẫu form (MH-09) | `design/screens/NhanLoiMoi.dc.html`, `NhanLoiMoiCoTaiKhoan.dc.html` |
| Mức | DS | Form | Nhẹ |

Nghiệp vụ: [Nhân sự](../features/staff.md). API: [Nhân sự](../api/staff.md). Khung chung (thanh bên, breadcrumb, thanh lưu) theo [Danh sách màn hình](./index.md) (MH-07 đến MH-09). Trạng thái rỗng, đang tải, lỗi tải và lỗi chung của các nút ghi (402, 403, 404, 429, mạng, 5xx) theo [Chi nhánh và tài nguyên](./branch-settings.md#trạng-thái-chung).

MH-47 và MH-48 nằm trong Cài đặt của chủ cơ sở, mở được cả hai. Quản lý mở MH-47 từ mục "Nhân viên" của nhóm Nhân sự ở thanh bên; mở MH-48 thì thấy trang 403 trong khung. Lễ tân và kỹ thuật viên mở cả hai thì thấy 403; tài khoản không thuộc cơ sở, kể cả người đã gỡ, thấy 404 (MH-10, BR-79, BR-95.1). Gói hết hạn chuyển về Gói Sapio, cơ sở bị khóa chuyển về trang khóa (BR-95.2).

## Mock và web

| Phần | Ở mock | Ở web |
|---|---|---|
| Nút "Xem lịch" ở danh sách và hồ sơ | Có | Khi có lịch, giai đoạn 3 |
| Chọn vai trò xem bằng `?role=` | Có | Không có: vai trò theo tài khoản |
| Link "hộp thư mẫu" dưới bảng lời mời | Có: thư mời ở `/mock/mailbox` | Thư gửi qua Mailpit khi dev |
| Số lịch sắp tới ở các cảnh báo gỡ, ngừng nhận khách, đổi chi nhánh, bỏ kỹ năng | Có, đếm từ dữ liệu mẫu | **Áp dụng khi có lịch hẹn** |
| Ảnh đại diện | Chữ cái đầu, không có nút tải ảnh | Như mock |
| Cột "Cấp" ở danh sách khi quản lý xem | Có | Không: chỉ chủ cơ sở đọc được danh sách cấp (API #9) |
| Tiêu đề thẻ ở Chọn cơ sở và dòng phụ | "Lời mời chờ bạn", "Mời làm {vai trò}" | "Lời mời đang chờ", "{vai trò} · hết hạn {dd}/{mm}" |
| Bảng "Phụ thu theo cấp" ở MH-45 | Trước "Giá riêng chi nhánh" | Sau "Giá riêng chi nhánh", đúng thứ tự mục 19, 20 |

## MH-47 Nhân sự

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Đường dẫn | Breadcrumb | Cài đặt › Nhân sự; quản lý không có đường dẫn |
| 2 | Tiêu đề, dòng dưới | `h1`, chữ | "Nhân sự"; "Ai làm ở {tên cơ sở}, vai trò và chi nhánh" |
| 3 | Cấp nhân viên | Nút phụ | Chỉ chủ cơ sở. Mở bảng bên "Cấp nhân viên" |
| 4 | Mời nhân viên | Nút chính | Chủ cơ sở và quản lý. Mở hộp "Mời nhân viên" |
| 5 | Tìm nhân viên | Ô tìm | Gợi ý "Tên hoặc email"; không phân biệt hoa thường và dấu; lưu ở `?q=` |
| 6 | Nhận đặt online | Chip bật tắt | Chỉ người có hồ sơ nhận đặt online; lưu ở `?online=1` |
| 7 | Trạng thái | Bộ lọc | Nhãn khi bỏ lọc là "Đang làm"; các lựa chọn "Đã gỡ", "Tất cả"; lưu ở `?status=` |
| 8 | Bảng thành viên | `DataTable` | Cột: Nhân viên, Vai trò, Chi nhánh, Nhận khách trên lịch, Cấp (chỉ chủ cơ sở thấy, và chỉ khi cơ sở có từ hai cấp), Thao tác. Sắp theo chủ, quản lý, lễ tân, kỹ thuật viên rồi tên (BR-95.39) |
| 9 | Chân bảng | Chữ, phân trang | "Hiển thị {a}–{b} trong {n} nhân viên"; 20, 50, 100 mỗi trang; lưu ở `?page=`, `?size=` |
| 10 | Lời mời đang chờ | Bảng | Tiêu đề "Lời mời đang chờ". Cột: Email, Vai trò, Chi nhánh, Gửi lúc ("{ngày giờ} · {người mời}"), Trạng thái, Thao tác |
| 11 | Ghi chú dưới bảng lời mời | Chữ | "Quản lý chỉ mời được Lễ tân và Kỹ thuật viên; mời Quản lý thì cần chủ cơ sở. Link lời mời dùng một lần, hết hạn sau 7 ngày." |

Ô ở mục 8:

| Cột | Nội dung |
|---|---|
| Nhân viên | Chữ cái đầu, tên (tên hiển thị khi có hồ sơ, không thì họ tên tài khoản), dòng phụ "{chức danh} · {email}" (không có chức danh thì chỉ email). Với chủ cơ sở, tên là link tới MH-48; quản lý thấy tên không là link. Thành viên đã gỡ có nhãn "Đã gỡ" |
| Vai trò | Chủ cơ sở, Quản lý, Lễ tân, Kỹ thuật viên |
| Chi nhánh | Tên chi nhánh phạm vi, hoặc "Tất cả chi nhánh". Chi nhánh đã ngừng dùng: nhãn "Ngừng dùng" cạnh tên (BR-95.9) |
| Nhận khách trên lịch | "Có" kèm tên chi nhánh có cột lịch khi phạm vi là "tất cả"; "Không" chữ mờ; "Không" kèm dòng phụ "Đã ngừng nhận khách" cho tài nguyên đã ngừng dùng; "Không" kèm dòng phụ "Chi nhánh đã ngừng dùng" khi chi nhánh có cột lịch đã ngừng dùng |
| Cấp | Chỉ chủ cơ sở thấy: quản lý không đọc được danh sách cấp nên không có cột này. Tên cấp của nhân viên; trống với người không có cột lịch |
| Thao tác | Chủ cơ sở xem: "Sửa" (link tới MH-48) và "Gỡ" (không có ở dòng chủ cơ sở); với người đã gỡ chỉ có "Mời lại". "Xem lịch" ở mock (có hồ sơ và đang nhận khách). Quản lý xem: không có thao tác nào |

Nút "Mời lại" ở dòng người đã gỡ và ở dòng lời mời hết hạn: ở dòng người đã gỡ mở hộp "Mời nhân viên" với email đã điền sẵn (BR-95.8); ở dòng lời mời hết hạn gửi lại ngay (BR-95.34).

Ô ở mục 10:

| Ô | Nội dung |
|---|---|
| Trạng thái | Đang chờ: "Chờ nhận, còn {n} ngày" (đếm ngày đã bắt đầu, 6 ngày 23 giờ là 7). Hết hạn: nhãn "Hết hạn" |
| Thao tác | Đang chờ: "Gửi lại", "Thu hồi". Hết hạn: "Mời lại". Quản lý chỉ thấy nút ở lời mời vai Lễ tân và Kỹ thuật viên; chủ cơ sở thấy ở mọi lời mời (BR-95.34) |

Rỗng:

| Khi | Hiển thị |
|---|---|
| Bộ lọc không khớp | "Không có nhân viên nào khớp. Thử bỏ bộ lọc hoặc đổi từ khóa." kèm nút "Bỏ lọc" |
| Lọc "Đã gỡ" mà không có | "Chưa gỡ ai khỏi cơ sở." |
| Không có lời mời đang chờ | "Không có lời mời nào đang chờ." |

### Xử lý

| Khi | Xử lý |
|---|---|
| Bấm "Gửi lại" | API #7, không hỏi lại. 200: hộp thông báo "Đã gửi lại lời mời cho {email}; link cũ hết hiệu lực." Lời mời hết hạn: "Đã mời lại {email}." 429: hộp thông báo "Vừa gửi xong, thử lại sau {Retry-After} giây." 409 `INVITATION_NOT_PENDING`: tải lại bảng, hộp thông báo "Lời mời này không còn chờ nữa." |
| Bấm "Thu hồi" | Hộp "Thu hồi lời mời của {email}?" với nội dung "Link trong email sẽ báo đã thu hồi. Muốn mời lại thì gửi lời mời mới." Nút "Thu hồi" (loại nguy hiểm) và "Quay lại". API #8. 200: hộp thông báo "Đã thu hồi lời mời của {email}." 409: như trên |
| Bấm "Gỡ" | Hộp "Gỡ {tên} khỏi {cơ sở}?" với nội dung "{tên} không vào được cơ sở này nữa. Hồ sơ, kỹ năng và lịch sử giữ nguyên; mời lại cùng email để mở lại. Tài khoản Sapio của {tên} không bị xóa." Nút "Gỡ" (nguy hiểm) và "Quay lại". API #4. 200: hộp thông báo "Đã gỡ {tên}."; dòng chuyển sang "Đã gỡ". 409 `STAFF_HAS_UPCOMING_APPOINTMENTS`: hộp thông báo "Còn {count} lịch sắp tới của {tên}. Đổi người cho các lịch đó trước." 409 `MEMBER_DISABLED`: tải lại |
| Bấm "Cấp nhân viên" | Mở bảng bên (bên dưới) |
| Quản lý có phạm vi một chi nhánh | Danh sách và lời mời chỉ có phần của chi nhánh đó (BR-95.3) |

### Hộp "Mời nhân viên"

| # | Mục | Loại | Bắt buộc | Ghi chú |
|---|---|---|---|---|
| 1 | Email | Ô nhập | Có | Gợi ý dưới ô "Người được mời nhận link qua email này; link dùng một lần, hết hạn sau 7 ngày." |
| 2 | Vai trò | Nhóm nút chọn | Có | Kỹ thuật viên (mặc định), Lễ tân, Quản lý; mỗi lựa chọn có dòng mô tả quyền. Quản lý chỉ thấy Kỹ thuật viên và Lễ tân. Mô tả: Kỹ thuật viên "Xem lịch của mình, xin nghỉ, xem hoa hồng của mình."; Lễ tân "Lịch cả tiệm, tạo lịch, check-in, thu tiền, tạo yêu cầu hoàn tiền."; Quản lý "Như lễ tân, thêm xếp ca, duyệt nghỉ, duyệt hoàn tiền, giảm giá, báo cáo." |
| 3 | Nhận khách trên lịch | Ô tick | | Kỹ thuật viên: tick sẵn và khóa. Gợi ý "Có cột riêng trên lịch. Kỹ thuật viên luôn có; quản lý, lễ tân chọn được." |
| 4 | Chi nhánh | Ô chọn | Có | Các chi nhánh đang dùng trong phạm vi của người mời, và "Tất cả chi nhánh" (chỉ cho quản lý, lễ tân khi người mời có phạm vi tất cả). Mặc định chi nhánh đầu tiên |
| 5 | Chi nhánh có cột lịch | Ô chọn | Có | Chỉ hiện khi mục 3 tick và mục 4 là "Tất cả chi nhánh"; các chi nhánh đang dùng |
| 6 | Ghi chú | Chữ | | "Nhận xong, người mới có trong danh sách với hồ sơ trống; điền kỹ năng, cấp và ca ở trang hồ sơ trước khi nhận khách." |
| 7 | Lỗi chung | `Notice` loại danger | | Ẩn |
| 8 | Hủy, Gửi lời mời | Hai nút | | |

| Khi | Xử lý |
|---|---|
| Bấm "Gửi lời mời" | Kiểm trên máy trước, con trỏ vào mục lỗi đầu tiên và không gọi API: mục 1 trống "Nhập email người được mời."; sai định dạng "Email chưa đúng. Ví dụ: an@email.vn."; đã là thành viên đang làm "Email này đã là nhân viên của cơ sở.". Hết lỗi thì API #6 |
| API trả 201 | Đóng hộp, hộp thông báo "Đã gửi lời mời tới {email}."; lời mời hiện đầu bảng mục 10 |
| API trả 400 `VALIDATION_FAILED` | `email` là mục 1, `role` là mục 2, `branchId` là mục 4, `staffBranchId` là mục 5 |
| Lỗi 409, 403 | Theo bảng ở [API #6](../api/staff.md#6-gửi-lời-mời) |

### Bảng bên "Cấp nhân viên"

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Danh sách cấp | Danh sách | Mỗi dòng: "Cấp {n} · {tên}", "{k} người" (thành viên đang làm, kể cả người ngừng nhận khách), nút "Đổi tên". Dòng cuối có thêm nút "Xóa". Cấp không có nút nào khác: không đổi thứ tự (BR-95.16) |
| 2 | Thêm cấp | Ô nhập và nút "Thêm cấp" | Tối đa 40 ký tự; gợi ý trong ô "Ví dụ: Thợ chính". Đủ 5 cấp thì ô và nút khóa, dòng gợi ý "Tối đa 5 cấp." |
| 3 | Ghi chú | Chữ | "Cấp 1 là cấp thấp nhất: khách chọn "Bất kỳ ai" trả giá của cấp thấp nhất làm được dịch vụ (BR-56). Phụ thu theo cấp đặt ở từng dịch vụ." |
| 4 | Đóng | Nút | |

| Khi | Xử lý |
|---|---|
| Bấm "Thêm cấp" | Trống: "Nhập tên cấp." Trùng cấp khác (không phân biệt hoa thường): "Đã có cấp tên này." Hết lỗi thì API #10; 201: cấp mới hiện cuối danh sách, hộp thông báo "Đã thêm cấp {tên}." |
| Bấm "Đổi tên" | Tên thành ô nhập với "Lưu" và "Hủy"; lỗi như dòng trên. API #11 |
| Bấm "Xóa" ở dòng cuối | Nút khóa khi chỉ có một cấp, hoặc khi còn người ở cấp (dòng phụ "Còn {k} người ở cấp này.") hoặc còn phụ thu (dòng phụ "Còn phụ thu của cấp này ở {m} biến thể."). Còn lại: hộp "Xóa cấp {tên}?" với nút "Xóa" (nguy hiểm) và "Quay lại"; có hồ sơ của người đã gỡ ở cấp đó thì thêm nội dung "Hồ sơ của {k} người đã gỡ ở cấp này chuyển về Cấp 1." Người đã gỡ và phụ thu của biến thể đã xóa không chặn nút. API #12. 204: hộp thông báo "Đã xóa cấp {tên}." |
| API trả 409 `STAFF_LEVEL_IN_USE`, `STAFF_LEVEL_NOT_LAST`, `STAFF_LEVEL_PROTECTED` | Tải lại bảng bên; hộp thông báo theo [API #12](../api/staff.md#12-xóa-cấp) |

### Điện thoại

Bảng thành danh sách thẻ: chữ cái đầu, tên, "{vai trò} · {có hay không có cột trên lịch}", nhãn "Đã gỡ" nếu có. Thẻ của chủ cơ sở xem mở MH-48 khi bấm; quản lý xem thẻ không bấm được. Bộ lọc nằm trên danh sách; bảng lời mời thành thẻ có hai nút. Bảng bên "Cấp nhân viên" là bảng trượt từ dưới lên; hộp "Mời nhân viên" và hộp xác nhận là hộp giữa màn.

## MH-48 Hồ sơ nhân viên

Một biểu mẫu, một thanh lưu cho cả thành viên (API #3).

| # | Mục | Loại | Bắt buộc | Mặc định | Ghi chú |
|---|---|---|---|---|---|
| 1 | Đường dẫn | Breadcrumb | | | Cài đặt › Nhân sự › {tên} |
| 2 | Tiêu đề, dòng dưới | `h1`, chữ | | Tên hiển thị (không có hồ sơ thì họ tên); "{vai trò} · {chi nhánh} · làm từ {MM/YYYY}" | Đã gỡ: "Đã gỡ" thêm vào dòng dưới |
| 3 | Gỡ khỏi cơ sở | Nút phụ, góc phải đầu trang | | | Không hiện ở chủ cơ sở và người đã gỡ. Mở hộp xác nhận như ở MH-47 |
| 4 | Xem lịch của {tên} | Link dạng nút | | | Chỉ ở mock; khi người đó có cột lịch đang dùng |
| 5 | Dải chỉ đọc | `Notice` loại note | | Ẩn | Người đã gỡ: "{tên} đã được gỡ khỏi cơ sở. Bạn chỉ xem được." kèm nút "Mời lại" (mở MH-47 với hộp mời điền sẵn email). Mọi ô bị khóa, không có thanh lưu |
| | **Thẻ "Vai trò và chi nhánh"** | | | | |
| 6 | Tài khoản | Chữ | | Họ tên và email của tài khoản | Gợi ý "Email thuộc tài khoản Sapio của {tên}, không sửa ở đây." |
| 7 | Vai trò | Ô chọn | Có | Vai trò hiện tại | Quản lý, Lễ tân, Kỹ thuật viên, kèm dòng mô tả quyền như ở hộp mời. Chủ cơ sở: chữ "Chủ cơ sở", khóa (BR-95.4). Đổi sang Kỹ thuật viên thì mục 9 tự tick và khóa |
| 8 | Chi nhánh được vào | Ô chọn | Có | Phạm vi hiện tại | Các chi nhánh đang dùng và "Tất cả chi nhánh" (không có cho kỹ thuật viên). Chủ cơ sở: "Tất cả chi nhánh", khóa. Phạm vi hiện tại là chi nhánh đã ngừng dùng: hiện lỗi "Chi nhánh {tên} đã ngừng dùng. Chọn chi nhánh khác." và khóa "Lưu" tới khi đổi |
| 9 | Nhận khách trên lịch | Công tắc | | Giá trị hiện tại | Kỹ thuật viên: bật, khóa, gợi ý "Kỹ thuật viên luôn có cột trên lịch. Đổi vai trò nếu {tên} không nhận khách." Người khác: bật tắt được; tắt khi đang nhận khách hiện gợi ý "Hồ sơ và kỹ năng giữ nguyên; bật lại thì dùng tiếp." Bật lần đầu: các thẻ bên dưới hiện hồ sơ trống |
| 10 | Chi nhánh có cột lịch | Ô chọn | Có | Chi nhánh hiện tại | Chỉ hiện khi mục 9 bật và mục 8 là "Tất cả chi nhánh"; các chi nhánh đang dùng. Khi mục 8 là một chi nhánh thì cột lịch ở chi nhánh đó, không có ô này |
| | **Thẻ "Hồ sơ công khai"** (khi mục 9 bật) | | | | |
| 11 | Ảnh | Chữ cái đầu | | | Không có nút tải ảnh. Gợi ý "Chưa có ảnh nên hiện chữ cái đầu của tên." |
| 12 | Tên hiển thị | Ô nhập | Có | Tên hiện tại | Tối đa 40 ký tự; gợi ý "Khách thấy tên này ở trang đặt lịch." |
| 13 | Chức danh | Ô nhập | Không | | Tối đa 40 ký tự; gợi ý "Ví dụ: Thợ chính, Chuyên viên da." |
| 14 | Thế mạnh | Ô nhập | Không | | Tối đa 40 ký tự, hiện dưới tên khi khách chọn |
| 15 | Nhận đặt online | Công tắc | | Tắt | Gợi ý "Tắt thì khách không chọn được {tên}, lễ tân vẫn xếp được." Bật mà chưa tick kỹ năng nào: thêm "Chưa có kỹ năng nên chưa hiện cho khách." (BR-95.22) |
| | **Thẻ "Thông tin nội bộ"** (khi mục 9 bật) | | | | |
| 16 | Họ và tên | Ô nhập | Có | Họ tên tài khoản | Tối đa 80 ký tự |
| 17 | Mã nhân viên | Ô nhập | Không | | Tối đa 20 ký tự |
| 18 | Số điện thoại | Ô nhập | Không | | Số Việt Nam, hiện `0912 345 678` |
| | **Thẻ "Cấp và kỹ năng"** (khi mục 9 bật) | | | | |
| 19 | Cấp | Ô chọn | | Cấp hiện tại | Chỉ hiện khi cơ sở có từ hai cấp (BR-95.18). "Cấp {n} · {tên}". Gợi ý "Dịch vụ có phụ thu theo cấp lấy giá của cấp này." |
| 20 | Kỹ năng | Danh sách ô tick | | Không tick | Một ô cho mỗi dịch vụ đang dùng. Dòng phụ: "Gồm đoạn {tên đoạn chờ}, {tên} được rảnh trong đoạn đó" khi có đoạn Chờ; **áp dụng khi có lịch hẹn:** bỏ tick khi còn lịch thì "Còn {n} lịch sắp tới dùng kỹ năng này; cần đổi người trước khi bỏ" |
| 21 | Thanh lưu | `SaveBar` | | Ẩn khi chưa đổi | "{n} thay đổi chưa lưu"; "Bỏ thay đổi", "Lưu". Còn lỗi thì "Còn lỗi cần sửa trước khi lưu." và "Lưu" khóa |

### Kiểm trên máy

Lỗi hiện dưới ô của nó khi ô đã được chạm hoặc đã bấm "Lưu":

| Ô | Lỗi |
|---|---|
| Tên hiển thị trống | "Nhập tên hiển thị. Khách thấy tên này khi chọn." |
| Tên hiển thị trùng người khác cùng chi nhánh | "Đã có người tên này ở chi nhánh này." |
| Chức danh, thế mạnh quá dài | "Rút xuống còn {max} ký tự. Đang có {n}." |
| Họ và tên trống | "Nhập họ và tên đầy đủ." |
| Mã nhân viên quá dài | "Rút xuống còn 20 ký tự. Đang có {n}." |
| Số điện thoại sai | "Số điện thoại chưa đúng. Ví dụ: 0912 345 678." |
| Phạm vi là chi nhánh đã ngừng dùng | "Chi nhánh {tên} đã ngừng dùng. Chọn chi nhánh khác." |

### Xử lý

| Khi | Xử lý |
|---|---|
| Sửa bất kỳ ô nào | Chưa gọi API; thanh lưu hiện và đếm thay đổi. Rời trang khi còn thay đổi hỏi "Rời trang này?" |
| Đổi mục 7 hoặc 8 làm mục 8, 9, 10 không còn hợp lệ | Tự sửa: đổi sang Kỹ thuật viên thì mục 9 bật, mục 8 là một chi nhánh (đang là "Tất cả" thì chọn chi nhánh đầu tiên đang dùng); đổi mục 8 sang một chi nhánh thì mục 10 bỏ và cột lịch theo chi nhánh đó |
| Bấm "Lưu" | Còn lỗi thì không gọi API, con trỏ tới mục lỗi đầu tiên. Hết lỗi thì API #3 |
| API trả 200 | Thanh lưu ẩn, hộp thông báo "Đã lưu hồ sơ {tên}." Hiện lại dữ liệu từ phản hồi |
| API trả 400 `VALIDATION_FAILED` | Mỗi phần tử của `errors` báo dưới ô có `field`: `role` là mục 7, `branchId` mục 8, `staffBranchId` mục 10, `profile.displayName` mục 12, `profile.title` mục 13, `profile.specialty` mục 14, `profile.fullName` mục 16, `profile.employeeCode` mục 17, `profile.phone` mục 18, `level` mục 19, `serviceIds` mục 20 |
| API trả 409, 404 | Theo bảng ở [API #3](../api/staff.md#3-lưu-thành-viên) |
| Bấm mục 3 | Hộp xác nhận; còn thay đổi chưa lưu thì thêm "Thay đổi chưa lưu sẽ mất." API #4. 200: về MH-47 với hộp thông báo "Đã gỡ {tên}." |

### Điện thoại

Tiêu đề nằm trong thanh trên cùng cùng nút quay về Nhân sự. Các khối xếp dọc theo thứ tự mục; thanh lưu nằm trên thanh điều hướng dưới.

## MH-05 Nhận lời mời

Bố cục `AuthPage` như [Đăng nhập](./login.md): khối giới thiệu bên trái, nội dung bên phải, rộng tối đa 480px. Mở được khi chưa đăng nhập.

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Tiêu đề | `h1` | "Bạn được mời vào {tên cơ sở}" |
| 2 | Dòng dẫn | Chữ | Chỉ khi `account = existing`: "Email này đã có tài khoản Sapio. Đăng nhập để nhận; cơ sở mới sẽ có trong danh sách cơ sở của bạn." Đang đăng nhập đúng email thì "Bạn đã đăng nhập bằng email này. Bấm Nhận để vào cơ sở." |
| 3 | Thẻ lời mời | Thẻ | Chữ cái đầu và tên cơ sở, `{slug}.sapio.vn`; các dòng Vai trò, Chi nhánh ("Tất cả chi nhánh" khi phạm vi tất cả), Người mời, Hết hạn ("{giờ}:{phút}, {ngày}/{tháng}/{năm}") |
| 4 | Email | Ô nhập, chỉ đọc | Gợi ý khi tài khoản mới "Lời mời gắn với email này, không đổi được." |
| 5 | Họ và tên | Ô nhập | Chỉ khi `account = new`; bắt buộc |
| 6 | Mật khẩu | Ô mật khẩu | `account = new`: "Tạo mật khẩu", gợi ý "Ít nhất 15 ký tự. Một câu dễ nhớ là đủ." (BR-73). `existing` chưa đăng nhập: "Mật khẩu". Đang đăng nhập đúng email: không có ô này |
| 7 | Nút chính | Nút | `new`: "Tạo tài khoản và nhận lời mời". `existing` chưa đăng nhập: "Đăng nhập và nhận lời mời". Đã đăng nhập đúng email: "Nhận lời mời" |
| 8 | Quên mật khẩu? | Link | Chỉ khi `existing` chưa đăng nhập; tới `/forgot-password?email=` |
| 9 | Từ chối lời mời | Nút chữ | Luôn có |
| 10 | Đang đăng nhập email khác | Thẻ báo, thay mục 4 đến 8 | "Lời mời này gửi cho {email}" và "Bạn đang đăng nhập bằng {email khác}. Đăng xuất để nhận lời mời." kèm nút "Đăng xuất" |

| Khi | Xử lý |
|---|---|
| Mở trang | API #13. 200: hiện theo `account`, `session`. 410: trang "Link không dùng được" theo `reason` |
| Bấm mục 7, `account = new` | Kiểm trên máy: họ tên trống "Nhập họ và tên."; mật khẩu theo BR-73. Hết lỗi thì API #14 |
| Bấm mục 7, `existing` | API #14. Sai mật khẩu: dưới mục 6 câu của đăng nhập, kèm số lần còn lại từ lần sai thứ 3; khóa: câu khóa của đăng nhập (BR-76) |
| API #14 trả 200 | Hộp thông báo "Đã vào {tên cơ sở}." và chuyển tới `redirectTo` |
| Bấm mục 9 | API #15; 204: hộp thông báo "Đã từ chối lời mời vào {tên cơ sở}." và hiện trang "Lời mời đã bị từ chối" |
| Bấm "Đăng xuất" ở mục 10 | Gọi đăng xuất rồi mở lại trang |
| API trả 409 `ALREADY_MEMBER`, `BRANCH_ARCHIVED` | `Notice` theo bảng ở [API #14](../api/staff.md#14-nhận-lời-mời-bằng-link) |

Trang "Link không dùng được" theo `reason` (BR-95.35): tiêu đề, dòng dẫn, nút chính, nút "Về đăng nhập".

| `reason` | Tiêu đề | Dòng dẫn | Nút chính |
|---|---|---|---|
| `expired` | "Lời mời đã hết hạn" | "Lời mời này hết hạn lúc {giờ}. Nhờ người mời gửi lại một lời mời mới." | "Liên hệ {người mời}" |
| `revoked` | "Lời mời đã bị thu hồi" | "Người mời đã thu hồi lời mời này. Liên hệ họ nếu bạn nghĩ đây là nhầm lẫn." | "Liên hệ {người mời}" |
| `accepted` | "Lời mời đã được nhận" | "Mỗi lời mời chỉ dùng một lần. Đăng nhập để vào cơ sở." | "Đăng nhập" |
| `declined` | "Lời mời đã bị từ chối" | "Cần tham gia thì nhờ người mời gửi lời mời mới." | "Liên hệ {người mời}" |
| `unknown` | "Không tìm thấy lời mời" | "Link có thể đã cũ, gõ sai, hoặc đã được thay bằng link mới hơn. Mở link trong email mới nhất, hoặc hỏi người mời." | "Liên hệ hỗ trợ" |

Với `unknown` không có tên người mời nên nút chính là "Liên hệ hỗ trợ"; các trường hợp còn lại, nút chính mở thư tới người mời, và tên, email người mời cùng giờ hết hạn lấy từ thân lỗi 410 của [API #13](../api/staff.md#13-xem-lời-mời). Thiếu `inviter` thì bỏ nút "Liên hệ".

### Điện thoại

Một cột; không có khối giới thiệu. Thanh trên cùng có tên "Sapio".

## MH-06 Chọn cơ sở: lời mời đang chờ

[Chọn cơ sở](./select-workspace.md) thêm một thẻ dưới danh sách cơ sở khi API #16 trả có lời mời.

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Thẻ "Lời mời đang chờ" | Thẻ, `h2` | Ẩn khi không có lời mời |
| 2 | Một lời mời | Dòng | Chữ cái đầu và tên cơ sở; dòng phụ "{vai trò} · hết hạn {dd}/{mm}" |
| 3 | Từ chối | Nút nhỏ | API #18 |
| 4 | Nhận | Nút nhỏ phụ | API #17 |

| Khi | Xử lý |
|---|---|
| Bấm "Nhận" | API #17, không cần mật khẩu. 200: hộp thông báo "Đã vào {tên cơ sở}." và chuyển tới `redirectTo`. 410: dòng biến mất, hộp thông báo "Lời mời này không còn dùng được." 409 `BRANCH_ARCHIVED`: hộp thông báo "Chi nhánh trong lời mời không còn." |
| Bấm "Từ chối" | API #18. 204: dòng biến mất, hộp thông báo "Đã từ chối lời mời vào {tên cơ sở}." |
| Tài khoản chưa có cơ sở nào mà có lời mời | Thẻ lời mời hiện, dòng "Chưa có cơ sở nào." vẫn hiện ở danh sách cơ sở |

Dòng cơ sở ở danh sách hiện chi nhánh của thành viên ("{vai trò} · Chi nhánh {tên}") khi phạm vi là một chi nhánh.

## MH-44 và MH-45: phần của Nhân sự

### MH-44

| Mục | Nội dung |
|---|---|
| Cột "Người làm" | Số nhân viên đang nhận khách, có kỹ năng của dịch vụ, ở chi nhánh đang dùng (`staffCount`, BR-95.40). 0 thì chữ mờ "Chưa có ai" |
| Cột "Giá từ" | Theo BR-95.28 (`priceFromVnd`) |

### MH-45

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Dòng dưới tiêu đề | Chữ | "{n} biến thể · {m} người làm được"; {m} tính theo bản nháp ở thẻ "Ai làm được" |
| 2 | Phụ thu theo cấp | Bảng, trong thẻ "Giá · {biến thể}" | Chỉ hiện khi cơ sở có từ hai cấp (BR-95.18). Cột: Cấp ("Cấp {n} · {tên}"), Phụ thu (ô nhập số, tiền tố "+", hậu tố ₫, gợi ý "0"), Người ở cấp này (tên hiển thị của nhân viên đang nhận khách ở cấp, hoặc "Chưa có ai"). Ô trống là 0. Gợi ý trên bảng: "Giá của một người = giá chi nhánh (hoặc giá gốc) cộng phụ thu của cấp người đó. Cấp đặt trong hồ sơ nhân viên." Không có công tắc |
| 3 | Dòng giải thích dưới bảng | Chữ | "Khách chọn "Bất kỳ ai" trả giá của cấp thấp nhất làm được dịch vụ ({giá}), hệ thống xếp ai cũng giữ giá đó. Khách chọn đích danh {tên} thì trả {giá}." Chỉ khi có phụ thu khác 0 và có người làm được |
| | **Thẻ "Ai làm được"** | | |
| 4 | Danh sách nhân viên | Ô tick | Mỗi nhân viên đang nhận khách của cơ sở một ô: "{tên hiển thị} · {chức danh}". Dòng phụ: "{chi nhánh} · {Nhận đặt online / Không nhận đặt online}" và, khi có phụ thu và có từ hai cấp, " · trả {giá} khi khách chọn {tên}"; **áp dụng khi có lịch hẹn:** bỏ tick khi còn lịch thì " · còn {n} lịch sắp tới của {tên}, cần đổi người". Mô tả thẻ: "Chỉ người được tick mới được xếp cho dịch vụ này (BR-03). Sửa ở đây hay trong hồ sơ nhân viên đều như nhau." |
| 5 | Chưa có nhân viên nhận khách | Chữ, link | "Chưa có nhân viên nào nhận khách trên lịch. Thêm ở Nhân sự." link tới MH-47 |
| 6 | Khối "Khách thấy" | Khối bên phải | Giá của mỗi biến thể theo BR-95.28 |
| 7 | Giá ở bảng biến thể | Chữ | Một số khi giá thấp nhất bằng cao nhất; không thì "{thấp nhất} – {cao nhất}". Thấp nhất theo BR-95.28; cao nhất là giá lớn nhất ở mọi chi nhánh đang dùng với mọi cấp của người làm được ở chi nhánh đó (chưa ai làm được thì bằng thấp nhất) |

| Khi | Xử lý |
|---|---|
| Sửa phụ thu | Kiểm trên máy: "Nhập phụ thu từ 0 đến 100.000.000 ₫, bội của 1.000." Giá gốc hoặc giá chi nhánh đang dùng cộng phụ thu vượt 100.000.000: "Giá {giá} cộng phụ thu vượt 100.000.000 ₫." (BR-95.26) |
| Tick, bỏ tick "Ai làm được" | Chưa gọi API; thanh lưu đếm. Bấm "Lưu" gửi `levelSurcharges` và `staffIds` cùng cả dịch vụ ([Dịch vụ #9](../api/services.md#9-lưu-cả-dịch-vụ)) |
| API #9 trả 400 | `variants.{i}.levelSurcharges.{k}.surchargeVnd` báo dưới ô phụ thu của cấp `k` (cấp theo thứ tự trong bảng); `…level` là dòng đó. Các lỗi của dịch vụ giữ như ở [Dịch vụ](./services.md) |
| API #9 trả 404 ở `staffIds` | Hộp thông báo "Dữ liệu vừa đổi ở nơi khác, tải lại trang." |
| Dịch vụ đã ngừng dùng | Mọi ô bị khóa như phần còn lại của trang |

Điện thoại: bảng trượt "Sửa giá" có thêm khối phụ thu theo cấp (khi có từ hai cấp) dưới giá riêng chi nhánh; thẻ "Ai làm được" nằm sau thẻ "Biến thể".
