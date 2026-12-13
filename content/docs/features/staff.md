---
title: Nhân sự
description: Thành viên của cơ sở, lời mời, vai trò, chi nhánh, nhận khách trên lịch, hồ sơ nhân viên, kỹ năng, cấp nhân viên và phụ thu theo cấp.
---

## Phạm vi

| Có trong tính năng này | Ở tính năng khác |
|---|---|
| Danh sách thành viên, gỡ thành viên, đổi vai trò và chi nhánh (MH-47, MH-48) | Ca làm: [Xếp ca](./shifts.md) (MH-38). Nghỉ phép: [Nghỉ phép](./leave.md) (MH-36, MH-39, MH-40) |
| Lời mời: gửi, gửi lại, thu hồi, nhận, từ chối (MH-47, MH-05, MH-06) | Đăng nhập, phiên, quên mật khẩu: [Xác thực nhân sự](./auth.md) |
| Nhận khách trên lịch: có cột trên lịch hay không (BR-78) | Lịch, đặt lịch, giờ trống: lõi đặt lịch, giai đoạn 3 |
| Hồ sơ nhân viên hai lớp (BR-15), kỹ năng (BR-03), cấp nhân viên | Hoa hồng theo cấp: [Quy tắc nghiệp vụ](./business-rules.md) BR-41, MH-56 |
| Phụ thu theo cấp của biến thể (BR-56), "Ai làm được" ở MH-45, cột "Người làm" ở MH-44 | Dịch vụ, biến thể, đoạn, giá gốc, giá chi nhánh: [Dịch vụ](./services.md) |
| Ghi nhật ký khi gửi, thu hồi, nhận lời mời, đổi vai trò, phạm vi, chi nhánh có cột lịch, cấp, gỡ thành viên (BR-63.1) | Xem, lọc, xuất nhật ký: [Nhật ký thao tác](./audit-log.md) (MH-57) |
| Guard theo (cơ sở, vai trò) dùng chung ([Quy ước API](../api/index.md#quyền-theo-cơ-sở-và-vai-trò)) | Chi nhánh, tài nguyên không phải nhân viên: [Chi nhánh và tài nguyên](./branch-settings.md) |

## Để sau

| Việc | Vì sao để sau | Làm cùng |
|---|---|---|
| Nhân viên không đăng nhập (có hồ sơ và cột lịch, không có tài khoản) | Mỗi tài nguyên nhân viên thuộc đúng một thành viên (BR-95.10); thêm loại này cần lời mời gắn vào tài nguyên có sẵn | Sau lõi đặt lịch |
| Một người có cột lịch ở nhiều chi nhánh | Một thành viên có một tài nguyên nhân viên, thuộc một chi nhánh (BR-95.12) | |
| Chuyển quyền chủ cơ sở, chủ cơ sở rời cơ sở | Mỗi cơ sở một chủ (BR-95.4) | |
| Tải ảnh đại diện | Chưa có chỗ lưu tệp; trang khách hiện chữ cái đầu (BR-15) | |
| Lịch sắp tới của người bị gỡ, ngừng nhận khách, đổi chi nhánh, bỏ kỹ năng | Cần lịch hẹn. Hành vi mô tả ở dưới, đánh dấu **áp dụng khi có lịch hẹn** | Lõi đặt lịch, giai đoạn 3 |
| Nút "Xem lịch" của nhân viên ở MH-47, MH-48 | Chưa có lịch | Lõi đặt lịch, giai đoạn 3 |
| Cấp nhân viên ở màn Hoa hồng (BR-41) | Màn Hoa hồng chưa làm | Hoa hồng, giai đoạn 5 |

## Khái niệm

| Tên | Trong code | Nghĩa |
|---|---|---|
| Thành viên | `membership` | Một tài khoản có một vai trò ở cơ sở (BR-78). Có `branch_id` (phạm vi vào), `staff_resource_id` (cột lịch), `disabled_at` |
| Vai trò | `role` | `owner`, `manager`, `receptionist`, `technician` |
| Phạm vi vào | `memberships.branch_id` | Chi nhánh thành viên được vào; rỗng là mọi chi nhánh |
| Nhận khách trên lịch | `staff_resource_id` có giá trị và tài nguyên chưa ngừng dùng | Thành viên có một cột trên lịch và được xếp vào lịch hẹn (BR-03) |
| Nhân viên | tài nguyên `resources` có loại `is_staff` kèm `staff_profiles` | Cột trên lịch của một thành viên |
| Chi nhánh có cột lịch | `resources.branch_id` | Nơi nhân viên nhận khách |
| Đã gỡ | `memberships.disabled_at` có giá trị | Thành viên không vào được cơ sở; dòng và dữ liệu của người đó giữ nguyên |
| Cấp nhân viên | `staff_levels` | Bậc của nhân viên, đánh số từ 1 (BR-56). Cấp 1 là thấp nhất |
| Phụ thu theo cấp | `service_level_surcharges` | Số tiền cộng vào giá của một biến thể khi người làm ở một cấp (BR-56) |
| Lời mời | `invitations` | Gắn một email, một vai trò, một phạm vi; có link dùng một lần (BR-78) |
| Lời mời đang chờ | `status = pending`, chưa quá `expires_at` | Có link dùng được |
| Lời mời hết hạn | `status = pending`, quá `expires_at` | Link không dùng được; gửi lại được. Không có job đổi trạng thái: hết hạn tính từ `Clock` |
| Người làm được | `staff_skills` | Nhân viên có kỹ năng của một dịch vụ (BR-03) |

## Quy tắc

### Quyền và gói (BR-95.1 đến BR-95.3)

| Mã | Quy tắc |
|---|---|
| BR-95.1 | **Chủ cơ sở** làm mọi thao tác. **Quản lý** xem danh sách thành viên và lời mời trong phạm vi của mình, gửi lời mời Lễ tân và Kỹ thuật viên, gửi lại và thu hồi lời mời của hai vai đó (BR-78); không mở hồ sơ (MH-48), không gỡ, không đổi vai trò, cấp hay kỹ năng. **Lễ tân, kỹ thuật viên** không có thao tác nào: 403 `FORBIDDEN`. Tài khoản không phải thành viên đang làm của cơ sở, kể cả người đã gỡ: 404 `NOT_FOUND` |
| BR-95.2 | Gói hết hạn (BR-82) thì mọi thao tác của cơ sở ở đây trả 402 `SUBSCRIPTION_EXPIRED`; cơ sở bị khóa (BR-75) thì trả 403 `TENANT_LOCKED`. Xem, nhận, từ chối lời mời của chính mình (MH-05, MH-06) không bị chặn |
| BR-95.3 | Quản lý có phạm vi một chi nhánh chỉ thấy thành viên có phạm vi đúng chi nhánh đó (kể cả chính mình) và lời mời vào chi nhánh đó, và chỉ mời vào chi nhánh đó. Quản lý có phạm vi "tất cả" thấy mọi thành viên, kể cả chủ cơ sở, và mọi lời mời, và mời vào một chi nhánh bất kỳ hoặc tất cả. Thành viên hoặc lời mời ngoài phạm vi: 404 `NOT_FOUND`; mời ra ngoài phạm vi: 403 `FORBIDDEN` |

### Thành viên và vai trò (BR-95.4 đến BR-95.9)

| Mã | Quy tắc |
|---|---|
| BR-95.4 | Mỗi cơ sở có đúng một chủ cơ sở, là người tạo cơ sở. Chủ cơ sở có phạm vi mọi chi nhánh, không bị gỡ, không đổi vai trò, không được mời. Thao tác vào chủ cơ sở: 409 `OWNER_PROTECTED`. Chủ cơ sở bật hoặc tắt nhận khách cho chính mình ở MH-48 (BR-95.14) |
| BR-95.5 | Phạm vi vào: quản lý và lễ tân một chi nhánh đang dùng hoặc tất cả; kỹ thuật viên đúng một chi nhánh đang dùng (không có "tất cả"). Chi nhánh ngoài cơ sở: 404; chi nhánh đã ngừng dùng: 409 `BRANCH_ARCHIVED` |
| BR-95.6 | Chủ cơ sở đổi vai trò giữa Quản lý, Lễ tân, Kỹ thuật viên; có hiệu lực ngay ở lần gọi API kế tiếp, không thu hồi phiên. Đổi sang Kỹ thuật viên thì tự bật nhận khách (BR-95.10) và phạm vi phải là một chi nhánh. Đổi từ Kỹ thuật viên sang vai khác thì giữ cột lịch. Lời mời quản lý đã gửi giữ nguyên dù người gửi đổi vai trò hay bị gỡ; chủ cơ sở thu hồi được mọi lời mời |
| BR-95.7 | Gỡ thành viên (chỉ chủ cơ sở): đặt `disabled_at`; người đó mất quyền vào cơ sở ngay (BR-95.1), cơ sở biến khỏi Chọn cơ sở của họ, tài khoản Sapio của họ không đổi. Nếu có cột lịch thì tài nguyên ngừng nhận khách (BR-95.14) và các ca chưa bắt đầu của nó bị xóa và các đơn nghỉ đang chờ duyệt của nó thành đã rút, trong cùng transaction (BR-96.18, BR-99.16). Hồ sơ, kỹ năng, cấp, ca đã bắt đầu, dữ liệu cũ giữ nguyên. Gỡ người đã gỡ, hoặc sửa người đã gỡ: 409 `MEMBER_DISABLED`. **Áp dụng khi có lịch hẹn:** còn lịch sắp tới của người đó thì 409 `STAFF_HAS_UPCOMING_APPOINTMENTS` kèm `count`; đổi người cho các lịch đó trước |
| BR-95.8 | Mời lại email của người đã gỡ được. Nhận lời mời thì mở lại dòng thành viên cũ (bỏ `disabled_at`) với vai trò, phạm vi của lời mời mới, không tạo dòng thứ hai. Lời mời có nhận khách thì tài nguyên cũ (nếu có) nhận khách lại theo BR-95.14, chi nhánh có cột lịch theo lời mời; không có tài nguyên cũ thì tạo mới (BR-95.11) |
| BR-95.9 | Chi nhánh bị ngừng dùng (BR-93.9) không gỡ ai. Thành viên có phạm vi là chi nhánh đó, hoặc có cột lịch ở đó, hiện cờ "Chi nhánh đã ngừng dùng" ở danh sách; cột lịch ở đó không nhận khách. Họ vẫn đăng nhập được nhưng không thấy chi nhánh nào cho tới khi chủ cơ sở đổi phạm vi và chi nhánh có cột lịch sang chi nhánh đang dùng (BR-95.13), hoặc gỡ họ |

### Nhận khách trên lịch (BR-95.10 đến BR-95.14)

| Mã | Quy tắc |
|---|---|
| BR-95.10 | Thành viên nhận khách trên lịch khi có `staff_resource_id` và tài nguyên chưa ngừng dùng. Mỗi tài nguyên nhân viên thuộc đúng một thành viên (duy nhất ở DB). Kỹ thuật viên luôn có cột lịch: DB bắt `role = 'technician'` thì `staff_resource_id` không rỗng. Chủ cơ sở, quản lý, lễ tân bật hoặc tắt được. Tắt cho kỹ thuật viên: 409 `TECHNICIAN_MUST_TAKE_BOOKINGS`; muốn dừng thì đổi vai trò hoặc gỡ |
| BR-95.11 | Bật nhận khách lần đầu tạo một tài nguyên loại nhân viên của cơ sở ở chi nhánh có cột lịch và một hồ sơ trống: tên hiển thị là từ cuối của họ tên tài khoản, chức danh và thế mạnh rỗng, không nhận đặt online, cấp 1, không kỹ năng nên chưa nhận khách được (BR-03). Tên tài nguyên trùng tên tài nguyên đang dùng khác cùng chi nhánh thì thêm " 2", " 3"... cho tới khi không trùng |
| BR-95.12 | Mỗi người có cột lịch ở đúng một chi nhánh đang dùng, nằm trong phạm vi vào của họ. Phạm vi một chi nhánh thì cột lịch ở chi nhánh đó. Phạm vi "tất cả" (chủ, quản lý, lễ tân) thì phải chọn chi nhánh có cột lịch: thiếu hoặc ngoài phạm vi thì 400 `VALIDATION_FAILED` ở `staffBranchId`; chi nhánh đã ngừng dùng thì 409 `BRANCH_ARCHIVED` |
| BR-95.13 | Đổi chi nhánh có cột lịch được, khác BR-93.22 của tài nguyên khác: chi nhánh mới đang dùng, nằm trong phạm vi vào, tên hiển thị không trùng tài nguyên đang dùng ở đó (409 `NAME_TAKEN`). Các ca chưa bắt đầu của người đó bị xóa trong cùng transaction (BR-96.18). Đổi phạm vi vào của người có cột lịch mà chi nhánh có cột lịch rơi ra ngoài phạm vi mới thì phải đổi cả hai trong cùng lần lưu. **Áp dụng khi có lịch hẹn:** còn lịch sắp tới của người đó thì 409 `STAFF_HAS_UPCOMING_APPOINTMENTS`. Lịch đã qua giữ chi nhánh của chính lịch đó |
| BR-95.14 | Ngừng nhận khách đặt `archived_at` của tài nguyên, xóa các ca chưa bắt đầu của nó và đặt các đơn nghỉ đang chờ duyệt của nó thành đã rút, trong cùng transaction (BR-96.18, BR-99.16). Hồ sơ, kỹ năng, cấp giữ nguyên; người đó không hiện ở lịch, trang khách, "Ai làm được", không tính vào "Người làm" và "Giá từ". Nhận khách lại bỏ `archived_at`, kiểm chi nhánh đang dùng, nằm trong phạm vi, và tên không trùng (409 `NAME_TAKEN`); ca đã xóa không dựng lại. Đây là quy tắc của nhân viên; BR-93.27 chỉ áp cho tài nguyên khác. **Áp dụng khi có lịch hẹn:** còn lịch sắp tới thì 409 `STAFF_HAS_UPCOMING_APPOINTMENTS` |

### Cấp nhân viên (BR-95.15 đến BR-95.19)

| Mã | Quy tắc |
|---|---|
| BR-95.15 | Cơ sở mới có một cấp, "Cấp 1". Chủ cơ sở thêm cấp ở cuối (cấp = lớn nhất + 1), tối đa 5; thêm khi đủ 5: 409 `STAFF_LEVEL_LIMIT`. Tên 1 đến 40 ký tự, chuẩn hóa như BR-94.3, không trùng tên cấp khác (không phân biệt hoa thường): 409 `NAME_TAKEN` |
| BR-95.16 | Đổi tên cấp bất kỳ được. Không đổi thứ tự: số cấp là thứ tự, và phụ thu (BR-95.26), hoa hồng (BR-41) khóa theo số đó |
| BR-95.17 | Chỉ xóa được cấp cuối. Cấp không phải cuối: 409 `STAFF_LEVEL_NOT_LAST`. Cấp 1 khi chỉ còn một cấp: 409 `STAFF_LEVEL_PROTECTED`. Còn nhân viên của thành viên đang làm ở cấp đó (kể cả người đã ngừng nhận khách), hoặc còn phụ thu của biến thể đang dùng ở cấp đó (kể cả biến thể của dịch vụ đã ngừng dùng): 409 `STAFF_LEVEL_IN_USE` kèm `staffCount` và `surchargeCount`. Không còn hai thứ đó thì xóa dòng. Cùng transaction: hồ sơ của thành viên đã gỡ ở cấp đó về cấp 1, phụ thu của biến thể đã xóa ở cấp đó bị xóa theo; lịch đã đặt không đổi (BR-95.29). Cấp không bị kẹt vì dữ liệu mà giao diện không sửa được |
| BR-95.18 | Cơ sở có đúng một cấp thì giao diện không hiện ô "Cấp" ở hồ sơ, khối "Phụ thu theo cấp" ở MH-45 và cột cấp ở danh sách; dữ liệu vẫn có (mọi người ở cấp 1). Thêm cấp thứ hai thì các phần đó hiện ra |
| BR-95.19 | Mỗi nhân viên có đúng một cấp, mặc định cấp 1. Cấp phải có trong `staff_levels`: 400 `VALIDATION_FAILED` ở `level` |

### Hồ sơ nhân viên và kỹ năng (BR-95.20 đến BR-95.25)

| Mã | Quy tắc |
|---|---|
| BR-95.20 | Hồ sơ có hai lớp (BR-15). Công khai: tên hiển thị 1 đến 40 ký tự, chức danh 0 đến 40 ký tự (chữ tự do), thế mạnh 0 đến 40 ký tự, nhận đặt online. Nội bộ: họ và tên 1 đến 80, mã nhân viên 0 đến 20, số điện thoại không bắt buộc (nếu có thì theo BR-93.5, chuẩn hóa BR-61, lưu E.164). Email hiện ra là email của tài khoản, không sửa ở đây. Ngày vào làm hiện theo `memberships.created_at` |
| BR-95.21 | Tên hiển thị là tên của tài nguyên. Không trùng tên tài nguyên đang dùng khác cùng chi nhánh (không phân biệt hoa thường, bỏ khoảng trắng thừa): 409 `NAME_TAKEN`. Hệ thống tự thêm số chỉ khi tạo hồ sơ (BR-95.11), không khi chủ cơ sở sửa tay |
| BR-95.22 | "Nhận đặt online" mặc định tắt. Bật được khi chưa có kỹ năng; người đó chỉ hiện cho khách khi có ít nhất một kỹ năng (BR-14) |
| BR-95.23 | Kỹ năng là tập dịch vụ đang dùng. Lưu thay cả tập; id không thuộc cơ sở: 404; dịch vụ đã ngừng dùng trong tập: 409 `SERVICE_ARCHIVED`. Dòng kỹ năng của dịch vụ đã ngừng dùng giữ nguyên và không bị lần lưu nào chạm tới |
| BR-95.24 | **Áp dụng khi có lịch hẹn:** bỏ kỹ năng của người còn lịch sắp tới dùng dịch vụ đó vẫn được. Phản hồi báo số lịch bị ảnh hưởng; các lịch đó xử lý như nghỉ phép (BR-34): "Bất kỳ ai" thì đổi người, đích danh thì hỏi ý khách |
| BR-95.25 | Ở MH-45, "Ai làm được" lưu cùng thanh lưu của dịch vụ bằng `staffIds`: có thì thay phía dịch vụ của `staff_skills` (chỉ nhân viên đang nhận khách; dòng của người ngừng nhận khách giữ nguyên); không có thì kỹ năng giữ nguyên. Sửa ở MH-48 hay MH-45 đều là một bảng `staff_skills`. Hai lần lưu chạm cùng dòng chạy cùng lúc xếp hàng, lần sau ghi đè lần trước |

### Phụ thu theo cấp (BR-95.26 đến BR-95.29)

| Mã | Quy tắc |
|---|---|
| BR-95.26 | Mỗi biến thể có thể đặt phụ thu cho từng cấp: số nguyên VND từ 0 đến 100.000.000, bội của 1.000; không đặt là 0. Phụ thu 0 không lưu dòng. Cấp phải có trong `staff_levels`, mỗi cấp một lần. Với mọi chi nhánh đang dùng, giá gốc hoặc giá riêng chi nhánh cộng phụ thu không quá 100.000.000: sai thì 400 `VALIDATION_FAILED` ở `variants.{i}.levelSurcharges.{k}.surchargeVnd`. Biến thể giữ phụ thu có sẵn (lần lưu không gửi `levelSurcharges`) mà giá mới làm tổng vượt thì lỗi ở `variants.{i}.priceVnd` |
| BR-95.27 | Giá của biến thể ở một chi nhánh với người làm ở một cấp = giá riêng chi nhánh (không có thì giá gốc) + phụ thu của cấp đó (không có là 0) (BR-02, BR-56). Hàm `priceAt(variant, branch, level)` là hàm thuần ở `packages/shared`; bỏ `level` thì không có phụ thu, như `priceAt(variant, branch)` của [BR-94.29](./services.md) |
| BR-95.28 | "Bất kỳ ai" (BR-56) trả giá của cấp thấp nhất, theo số cấp, trong số nhân viên đang nhận khách có kỹ năng ở chi nhánh đang tính. "Giá từ" (MH-44) và "Khách thấy" (MH-45) tính giá đó ở từng chi nhánh đang dùng có ít nhất một người làm được, rồi lấy thấp nhất; biến thể có nhiều giá thì lấy thấp nhất của các biến thể. Chưa chi nhánh nào có người làm được thì lấy giá cấp 1 ở mọi chi nhánh đang dùng |
| BR-95.29 | Sửa phụ thu, cấp của nhân viên, hay xóa cấp chỉ áp cho lịch đặt sau (BR-12, BR-59). **Áp dụng khi có lịch hẹn:** lịch đã đặt giữ giá lúc đặt |

### Lời mời (BR-95.30 đến BR-95.38)

BR-78 là quy tắc gốc của lời mời; các quy tắc dưới đây là chi tiết.

| Mã | Quy tắc |
|---|---|
| BR-95.30 | Một lời mời gồm email (chuẩn hóa như [Xác thực nhân sự](./auth.md): bỏ khoảng trắng hai đầu, chữ thường), vai trò (`manager`, `receptionist`, `technician`), phạm vi (một chi nhánh đang dùng hoặc tất cả), nhận khách trên lịch và chi nhánh có cột lịch (BR-95.12). Kỹ thuật viên luôn nhận khách, nên gửi `takesBookings = false` cho kỹ thuật viên là sai, và phạm vi "tất cả" cho kỹ thuật viên là sai: 400 `VALIDATION_FAILED` ở `takesBookings`, `branchId`. Vai trò `owner`: 400 ở `role`. Quản lý mời Quản lý: 403 `FORBIDDEN` |
| BR-95.31 | Email đã là thành viên đang làm: 409 `ALREADY_MEMBER`. Email có lời mời đang chờ ở cơ sở này: 409 `INVITATION_PENDING`, dùng "Gửi lại". Email chỉ có lời mời hết hạn, đã thu hồi, từ chối hay đã nhận (rồi bị gỡ) thì mời mới được; lời mời hết hạn còn lại được đánh dấu `expired`. Hai yêu cầu mời cùng email chạy cùng lúc: một yêu cầu thành công, một yêu cầu 409 `INVITATION_PENDING` (chỉ mục duy nhất trên lời mời đang chờ) |
| BR-95.32 | Gửi lại một lời mời cách lần gửi trước ít nhất 60 giây: 429 `RATE_LIMITED` kèm `Retry-After`. Mỗi cơ sở gửi tối đa 20 lời mời mới mỗi ngày (theo giờ chi nhánh đầu tiên) và có tối đa 50 lời mời đang chờ: vượt thì 409 `INVITATION_LIMIT` kèm `limit` (`daily` hoặc `pending`) và `max`. Gửi lại không tính vào 20 lời mời mỗi ngày. Các endpoint công khai giới hạn theo IP: 20 lần mỗi phút |
| BR-95.33 | Link có dạng `{WEB_ORIGIN}/invite/{token}`; token ngẫu nhiên 32 byte, chỉ lưu bản băm. Hết hạn sau **7 ngày** kể từ lúc gửi hoặc gửi lại. Email lời mời đi qua hàng đợi thư (BR-66) và ghi tên cơ sở, vai trò, chi nhánh, người mời, hạn, nút "Xem lời mời" |
| BR-95.34 | Gửi lại tạo token mới, token cũ không dùng được nữa, và đặt hạn mới 7 ngày; làm được với lời mời đang chờ và lời mời hết hạn (nhãn "Mời lại"). Thu hồi chỉ làm được với lời mời đang chờ. Lời mời đã nhận, từ chối, thu hồi: 409 `INVITATION_NOT_PENDING` cho cả hai thao tác; thu hồi lời mời hết hạn cũng vậy. Quản lý chỉ gửi lại, thu hồi lời mời vai Lễ tân và Kỹ thuật viên: vai khác 403 `FORBIDDEN` |
| BR-95.35 | Trang lời mời (MH-05) đọc lời mời bằng token. Link không dùng được trả 410 `INVITATION_INVALID` kèm `reason`: `expired`, `revoked`, `accepted`, `declined`, hoặc `unknown` (không có token, hoặc token đã bị thay bằng lần gửi lại). Với link có lời mời phía sau, lỗi kèm người mời (`inviter`: tên, email) và, trừ `accepted`, giờ hết hạn (`expiresAt`). Link còn dùng được cho biết cơ sở, vai trò, chi nhánh, người mời, hạn, email có tài khoản đã xác thực hay chưa, và phiên hiện tại (không có, đúng email, email khác) |
| BR-95.36 | Nhận lời mời, trong một transaction: email chưa có tài khoản, hoặc có tài khoản chưa xác thực email, thì nhập họ tên và mật khẩu (BR-73), tạo hoặc ghi đè tài khoản (đăng ký lại tài khoản chưa xác thực, [T-22](../decisions/t22-signup-email-exposure.md)), coi email đã xác thực, và tạo phiên. Tài khoản đã xác thực: đang đăng nhập đúng email thì không cần mật khẩu; chưa đăng nhập thì nhập mật khẩu, đếm sai theo BR-76; đang đăng nhập email khác: 409 `INVITATION_OTHER_ACCOUNT`. Sau đó tạo thành viên (hoặc mở lại, BR-95.8), tạo tài nguyên và hồ sơ trống nếu nhận khách (BR-95.11), đánh dấu `accepted`. Chi nhánh đã ngừng dùng: 409 `BRANCH_ARCHIVED`; đã là thành viên: 409 `ALREADY_MEMBER`. Hai lần nhận cùng link chỉ một lần thành công, lần kia 410 `accepted` |
| BR-95.37 | Từ chối đánh dấu `declined`; link báo đã từ chối. Người mời không nhận thông báo; lời mời biến khỏi danh sách đang chờ |
| BR-95.38 | Chọn cơ sở (MH-06) liệt kê lời mời đang chờ của email tài khoản, kèm tên cơ sở, vai trò, hạn; nhận hoặc từ chối ngay tại đó, không cần mật khẩu. Lời mời của email khác: 404 `NOT_FOUND` |

### Danh sách (BR-95.39, BR-95.40)

| Mã | Quy tắc |
|---|---|
| BR-95.39 | Danh sách thành viên lọc theo trạng thái (đang làm, đã gỡ, tất cả; mặc định đang làm), theo tên hoặc email (chứa chuỗi, không phân biệt hoa thường và dấu) và theo "nhận đặt online". Sắp theo vai trò (chủ cơ sở, quản lý, lễ tân, kỹ thuật viên), rồi theo tên |
| BR-95.40 | Danh sách dịch vụ có `staffCount`: số nhân viên đang nhận khách, có kỹ năng của dịch vụ, ở chi nhánh đang dùng. Không có ai: giao diện ghi "Chưa có ai" |

## Luồng

```mermaid
sequenceDiagram
  actor O as Chủ cơ sở
  actor N as Người được mời
  participant W as Web
  participant A as API
  participant DB as PostgreSQL
  participant Q as Hàng đợi thư
  O->>W: Mời nhân viên (email, vai trò, chi nhánh)
  W->>A: POST /v1/tenants/{slug}/invitations
  A->>DB: một transaction: kiểm giới hạn, lời mời đang chờ, tạo lời mời
  A->>Q: thư có link /invite/{token}
  A-->>W: 201
  N->>W: mở link
  W->>A: POST /v1/invitations/lookup
  A-->>W: thẻ lời mời, tài khoản mới hay có sẵn
  N->>W: tạo mật khẩu hoặc đăng nhập, bấm nhận
  W->>A: POST /v1/invitations/accept
  A->>DB: một transaction: tài khoản, thành viên, tài nguyên và hồ sơ trống, đánh dấu đã nhận
  A-->>W: 200 + cookie phiên + nơi cần đến
```

```mermaid
stateDiagram-v2
  [*] --> DangCho: gửi
  DangCho --> DangCho: gửi lại (token mới, hạn mới)
  DangCho --> HetHan: quá 7 ngày
  HetHan --> DangCho: gửi lại
  DangCho --> DaNhan: nhận
  DangCho --> TuChoi: từ chối
  DangCho --> ThuHoi: thu hồi
  DaNhan --> [*]
  TuChoi --> [*]
  ThuHoi --> [*]
```

```mermaid
stateDiagram-v2
  [*] --> DangLam: nhận lời mời
  DangLam --> DaGo: gỡ
  DaGo --> DangLam: nhận lời mời mới
```

```mermaid
stateDiagram-v2
  [*] --> KhongCot: thành viên không nhận khách
  KhongCot --> CoCot: bật nhận khách
  CoCot --> TamNgung: ngừng nhận khách, hoặc gỡ
  TamNgung --> CoCot: nhận khách lại
```

Lời mời có bốn trạng thái lưu (`pending`, `accepted`, `declined`, `revoked`) và `expired`, được đặt khi một lời mời mới thay lời mời đã quá hạn của cùng email. "Hết hạn" ở giao diện suy ra từ `Clock`. Thành viên có hai trạng thái, đang làm và đã gỡ. Cột lịch có ba: không có, có, tạm ngưng.

## Tiêu chí chấp nhận

Mỗi dòng là ít nhất một test. Tên test bắt đầu bằng mã quy tắc, như ở [Đăng ký cơ sở](./signup.md#tiêu-chí-chấp-nhận). Đồng hồ giả dùng `Clock`. Số thứ tự tiếp từ AC-156. Dữ liệu mẫu:

- `toc-may` (gói `pro`): chủ `chinh@tocmay.vn`; quản lý `hung@tocmay.vn` (phạm vi Quận 3, có cột lịch, cấp 2); kỹ thuật viên `mai@tocmay.vn` (cấp 2) và `lan@tocmay.vn` (cấp 1), cùng Quận 3; lễ tân `linh.pham@email.vn` (Quận 3, không cột lịch); cùng các tài khoản thử đăng nhập của [Xác thực nhân sự](./auth.md). Ba cấp: Thợ, Thợ chính, Thợ cả.
- `la-sen` (gói `basic`): chủ `ha.le@lasen.vn`; quản lý `khoa@lasen.vn`; kỹ thuật viên `thao@lasen.vn`, `ngan@lasen.vn`; lễ tân `linh.pham@email.vn`. Một cấp, "Cấp 1".

### Quyền và gói

| # | Cho | Khi | Thì | Quy tắc |
|---|---|---|---|---|
| AC-157 | Chủ `toc-may` | Gọi từng endpoint #1 đến #12 của [API Nhân sự](../api/staff.md) với dữ liệu hợp lệ | Mỗi endpoint trả mã thành công của nó | BR-95.1 |
| AC-158 | Quản lý `hung@tocmay.vn` | Gọi #1 và #5; mời Lễ tân và Kỹ thuật viên vào Quận 3 (#6); gửi lại, thu hồi lời mời của Lễ tân, Kỹ thuật viên (#7, #8); mời Quản lý; gọi #2, #3, #4, #9 đến #12 | 200; 200; 201; 200; 403 `FORBIDDEN`; 403 `FORBIDDEN`; không có dữ liệu nào đổi | BR-95.1 |
| AC-159 | Phiên của lễ tân, kỹ thuật viên của `toc-may` | Gọi từng endpoint #1 đến #12 | 403 `FORBIDDEN` | BR-95.1 |
| AC-160 | Tài khoản chỉ thuộc `la-sen`; chưa đăng nhập; chưa xác thực email; thành viên của `toc-may` đã gỡ | `GET /v1/tenants/toc-may/members` | 404 `NOT_FOUND` (giống slug `khong-co`); 401 `UNAUTHENTICATED`; 403 `EMAIL_NOT_VERIFIED`; 404 `NOT_FOUND` | BR-95.1, BR-95.7 |
| AC-161 | Gói `toc-may` hết hạn theo `Clock` giả; rồi cơ sở bị khóa | Gọi #1 đến #12; gọi #13 đến #18 | 402 `SUBSCRIPTION_EXPIRED`, sau khi khóa 403 `TENANT_LOCKED`, dữ liệu không đổi; #13 đến #18 không bị chặn | BR-95.2 |
| AC-162 | `toc-may` có Quận 3 và Quận 7; quản lý có phạm vi Quận 3; thành viên và lời mời vào Quận 7 | #1, #5; mời vào Quận 7 và vào "tất cả"; #7 hoặc #8 với lời mời Quận 7 | Chỉ thành viên và lời mời của Quận 3; 403 `FORBIDDEN`; 404 `NOT_FOUND` | BR-95.3 |
| AC-163 | Quản lý có phạm vi "tất cả" | #1; mời Lễ tân vào "tất cả" | Thấy mọi thành viên kể cả chủ; 201 | BR-95.3 |
| AC-164 | Chủ `toc-may` | Đọc, sửa, gỡ bằng id thành viên của `la-sen`; gửi lại, thu hồi bằng id lời mời của `la-sen`; sửa, xóa cấp của `la-sen`; liệt kê | 404 `NOT_FOUND` cho từng id; danh sách chỉ có dòng của `toc-may` | BR-95.1 |

### Thành viên và vai trò

| # | Cho | Khi | Thì | Quy tắc |
|---|---|---|---|---|
| AC-165 | Chủ `toc-may` | Gỡ chủ cơ sở; `PUT` chủ cơ sở với vai `manager`; mời với vai `owner` | 409 `OWNER_PROTECTED`; 409 `OWNER_PROTECTED`; 400 `VALIDATION_FAILED` ở `role`; không đổi gì | BR-95.4 |
| AC-166 | Chủ `toc-may` | `PUT` kỹ thuật viên với `branchId` rỗng; lễ tân với `branchId` rỗng; chủ cơ sở với `branchId` là Quận 3; chi nhánh đã ngừng dùng; chi nhánh của `la-sen` | 400 ở `branchId`; 200; 400 ở `branchId`; 409 `BRANCH_ARCHIVED`; 404 `NOT_FOUND` | BR-95.5 |
| AC-167 | Lễ tân `linh.pham@email.vn` đang đăng nhập | Chủ đổi vai sang Quản lý; Linh gọi một endpoint của quản lý bằng phiên cũ | 200; endpoint của quản lý trả thành công, không cần đăng nhập lại | BR-95.6 |
| AC-168 | Lễ tân chưa có cột lịch, phạm vi Quận 3; lễ tân phạm vi "tất cả" | Đổi sang Kỹ thuật viên; đổi sang Kỹ thuật viên mà không đổi phạm vi | 200, có cột lịch ở Quận 3 và hồ sơ trống; 400 ở `branchId` | BR-95.6, BR-95.10 |
| AC-169 | Kỹ thuật viên Mai có cột lịch | Đổi sang Lễ tân | 200; vẫn có cột lịch | BR-95.6 |
| AC-170 | Lễ tân `linh.pham@email.vn` | Chủ gỡ; Linh `GET /v1/auth/workspaces`; Linh gọi `GET /v1/tenants/toc-may/members` bằng phiên cũ | 200 và `disabledAt` có giá trị, dòng còn trong DB; không còn `toc-may`; 404 `NOT_FOUND` | BR-95.7 |
| AC-171 | Kỹ thuật viên Lan có cột lịch, hồ sơ, hai kỹ năng | Chủ gỡ | 200; tài nguyên có `archivedAt`; hồ sơ và kỹ năng còn nguyên | BR-95.7, BR-95.14 |
| AC-172 | Thành viên đã gỡ | Gỡ lần nữa; `PUT` | 409 `MEMBER_DISABLED`; 409 `MEMBER_DISABLED` | BR-95.7 |
| AC-173 | **Áp dụng khi có lịch hẹn.** Lan có lịch xác nhận sau hôm nay | Gỡ Lan | 409 `STAFF_HAS_UPCOMING_APPOINTMENTS` kèm `count`; không đổi gì | BR-95.7 |
| AC-174 | Linh đã gỡ | Mời lại `linh.pham@email.vn` làm Quản lý Quận 3; Linh nhận | Dòng thành viên cũ có `disabledAt` rỗng, vai `manager`, phạm vi Quận 3; không có dòng thứ hai | BR-95.8 |
| AC-175 | Lan đã gỡ, tài nguyên "Lan" đã ngừng dùng, "Lan" khác đang dùng ở Quận 3 | Mời lại Lan làm Kỹ thuật viên Quận 3; Lan nhận | Tài nguyên cũ bỏ `archivedAt`, tên thành "Lan 2", hồ sơ và kỹ năng giữ nguyên | BR-95.8, BR-95.11 |
| AC-176 | Chi nhánh B ngừng dùng, một quản lý có phạm vi B | #1; người đó đăng nhập; chủ `PUT` đổi phạm vi sang chi nhánh A | `branchArchived` là `true`; đăng nhập được, không thấy chi nhánh nào; 200 | BR-95.9 |

### Nhận khách trên lịch

| # | Cho | Khi | Thì | Quy tắc |
|---|---|---|---|---|
| AC-177 | Chạy bằng role `app_user` | Ghi thẳng một thành viên vai `technician` không có `staff_resource_id`; hai thành viên cùng `staff_resource_id` | Vi phạm `check`; vi phạm khóa duy nhất | BR-95.10 |
| AC-178 | Lễ tân phạm vi "tất cả", không có cột lịch | Bật nhận khách với `staffBranchId` là Quận 3 | 200; tài nguyên loại nhân viên ở Quận 3, tên là từ cuối họ tên; hồ sơ không nhận đặt online, cấp 1, không kỹ năng; `staffCount` của chi nhánh trong [Chi nhánh](../api/branch-settings.md) tăng 1 | BR-95.10, BR-95.11 |
| AC-179 | Quận 3 đã có "Lan" đang dùng | Một thành viên tên "Phạm Thu Lan" bật nhận khách; chủ sửa tay tên hiển thị thành "lan" | Tên tài nguyên là "Lan 2"; 409 `NAME_TAKEN` | BR-95.11, BR-95.21 |
| AC-180 | Lễ tân phạm vi Quận 3 | Bật nhận khách với `staffBranchId` Quận 7; chi nhánh đã ngừng dùng; lễ tân phạm vi "tất cả" không gửi `staffBranchId` | 400 ở `staffBranchId`; 409 `BRANCH_ARCHIVED`; 400 ở `staffBranchId` | BR-95.12 |
| AC-181 | Quản lý có phạm vi "tất cả", cột lịch ở Quận 3 | Đổi chi nhánh có cột lịch sang Quận 7; sang chi nhánh có người cùng tên; sang chi nhánh ngoài phạm vi | 200; 409 `NAME_TAKEN`; 400 ở `staffBranchId` | BR-95.13 |
| AC-182 | **Áp dụng khi có lịch hẹn.** Người có lịch sắp tới | Đổi chi nhánh có cột lịch; ngừng nhận khách | 409 `STAFF_HAS_UPCOMING_APPOINTMENTS` kèm `count` cho cả hai | BR-95.13, BR-95.14 |
| AC-183 | Chủ và quản lý Hùng có cột lịch; kỹ thuật viên Mai | Tắt nhận khách của chủ; của Hùng; của Mai | 200 và `archivedAt` có giá trị, hồ sơ và kỹ năng còn; 200; 409 `TECHNICIAN_MUST_TAKE_BOOKINGS` | BR-95.10, BR-95.14 |
| AC-184 | Hùng đã ngừng nhận khách | Ngừng nhận khách rồi nhận khách lại; nhận lại khi tên trùng người khác đang dùng | 200, `archivedAt` rỗng, kỹ năng còn nguyên; 409 `NAME_TAKEN` | BR-95.14 |
| AC-185 | Hùng đã ngừng nhận khách | `GET` chi tiết dịch vụ; `GET` danh sách dịch vụ | Hùng không có trong `staff`; không tính vào `staffCount` | BR-95.14, BR-95.40 |

### Cấp nhân viên

| # | Cho | Khi | Thì | Quy tắc |
|---|---|---|---|---|
| AC-186 | Cơ sở vừa đăng ký; `toc-may` | `GET` cấp | Một cấp "Cấp 1"; ba cấp Thợ, Thợ chính, Thợ cả, mỗi cấp có `staffCount` | BR-95.15 |
| AC-187 | Chủ `toc-may` | Thêm cấp "Chuyên gia"; thêm "thợ"; thêm tên rỗng, tên 41 ký tự; thêm khi đã có 5 cấp | 201, `level` là 4; 409 `NAME_TAKEN`; 400 `VALIDATION_FAILED` ở `name`; 409 `STAFF_LEVEL_LIMIT` | BR-95.15 |
| AC-188 | Gói không giới hạn, cơ sở có 4 cấp | Hai yêu cầu thêm cấp khác tên chạy cùng lúc | Đúng một 201, yêu cầu kia 409 `STAFF_LEVEL_LIMIT`; có đúng 5 cấp | BR-95.15 |
| AC-189 | Chủ `toc-may` | Đổi tên cấp 2 thành "Thợ giỏi"; đổi thành tên cấp khác; đổi cấp số 9 | 200; 409 `NAME_TAKEN`; 404 `NOT_FOUND` | BR-95.16 |
| AC-190 | `toc-may` có Mai ở cấp 2 và biến thể đang dùng có phụ thu cấp 3 | Xóa cấp 2; xóa cấp 3 khi còn phụ thu; xóa cấp 1 khi chỉ có một cấp; xóa cấp 3 sau khi bỏ phụ thu | 409 `STAFF_LEVEL_NOT_LAST`; 409 `STAFF_LEVEL_IN_USE` kèm `surchargeCount`; 409 `STAFF_LEVEL_PROTECTED`; 204 và dòng mất | BR-95.17 |
| AC-191 | Cấp cuối (a) còn một nhân viên đã ngừng nhận khách của thành viên đang làm và phụ thu của biến thể của dịch vụ đã ngừng dùng; (b) chỉ còn hồ sơ của thành viên đã gỡ và phụ thu của biến thể đã xóa | Xóa cấp đó | (a) 409 `STAFF_LEVEL_IN_USE` kèm `staffCount` và `surchargeCount`; (b) 204, hồ sơ của người đã gỡ về cấp 1, dòng phụ thu của biến thể đã xóa mất, lịch đã đặt giữ giá | BR-95.17, BR-95.29 |
| AC-192 | Một yêu cầu xóa cấp cuối và một `PUT` đặt nhân viên vào cấp đó chạy cùng lúc | Chạy hai yêu cầu | Không nhân viên nào trỏ tới cấp đã xóa: xóa trước thì `PUT` 400 ở `level`, `PUT` trước thì xóa 409 `STAFF_LEVEL_IN_USE`; không 500 | BR-95.17, BR-95.19 |
| AC-193 | Giao diện. Cơ sở có một cấp; rồi thêm cấp thứ hai | Mở MH-48, MH-45, MH-47 | Một cấp: không có ô "Cấp", khối "Phụ thu theo cấp", cột cấp. Hai cấp: có đủ | BR-95.18 |
| AC-194 | Chủ `toc-may` | `PUT` nhân viên với `level` 9; bỏ `level` khi tạo hồ sơ | 400 ở `level`; hồ sơ mới cấp 1 | BR-95.19 |

### Hồ sơ nhân viên và kỹ năng

| # | Cho | Khi | Thì | Quy tắc |
|---|---|---|---|---|
| AC-195 | Chủ `toc-may` | `PUT` Mai với hồ sơ hợp lệ; rồi `GET` | 200; đọc lại đúng, `updatedAt` đổi | BR-95.20 |
| AC-196 | Chủ `toc-may` | `PUT` với tên hiển thị rỗng, 41 ký tự; chức danh 41; thế mạnh 41; họ tên rỗng, 81; mã 21; số điện thoại `123` | Mỗi ca 400 `VALIDATION_FAILED`, `errors` chỉ `profile.displayName`, `profile.title`, `profile.specialty`, `profile.fullName`, `profile.employeeCode`, `profile.phone`; không đổi gì | BR-95.20 |
| AC-197 | Chủ `toc-may` | `PUT` với số `0912 345 678`; số rỗng | Lưu `+84912345678`; lưu rỗng | BR-95.20 |
| AC-198 | Hồ sơ mới tạo, chưa có kỹ năng | `GET`; `PUT` bật `bookableOnline` | `bookableOnline` là `false`; 200 | BR-95.22 |
| AC-199 | Chủ `toc-may` | `PUT` Lan với `serviceIds` là Cắt tóc và Nhuộm tóc; rồi chỉ Cắt tóc; id dịch vụ của `la-sen`; dịch vụ đã ngừng dùng | 200 và đọc lại đúng; kỹ năng Nhuộm tóc mất; 404 `NOT_FOUND`; 409 `SERVICE_ARCHIVED` | BR-95.23 |
| AC-200 | Lan có kỹ năng của dịch vụ X đã ngừng dùng | `PUT` Lan với `serviceIds` khác | Dòng kỹ năng của X còn nguyên | BR-95.23 |
| AC-201 | **Áp dụng khi có lịch hẹn.** Lan có lịch sắp tới dùng Nhuộm tóc | `PUT` bỏ kỹ năng Nhuộm tóc | 200; phản hồi có số lịch bị ảnh hưởng; các lịch đó vào danh sách xử lý như nghỉ phép | BR-95.24 |
| AC-202 | Chủ `toc-may` | `PUT` dịch vụ có `staffIds` là Mai và Lan; chỉ Mai; không có `staffIds`; id tài nguyên không phải nhân viên, của `la-sen`, hoặc người đã ngừng nhận khách | 200 và hai người có kỹ năng; Lan mất kỹ năng; kỹ năng không đổi; 404 `NOT_FOUND` | BR-95.25 |
| AC-203 | Một `PUT` thành viên đổi kỹ năng và một `PUT` dịch vụ đổi `staffIds` cùng người, chạy cùng lúc | Chạy hai yêu cầu | Cả hai 200 theo thứ tự khóa, kết quả đọc lại là của yêu cầu sau; không 500, không khóa chết | BR-95.23, BR-95.25 |
| AC-204 | Chủ `toc-may` | `GET` chi tiết dịch vụ | Có `levels` (ba cấp) và `staff` (mọi nhân viên đang nhận khách: `id`, `displayName`, `title`, `level`, `branchId`, `bookableOnline`, `hasSkill`) | BR-95.25 |

### Phụ thu theo cấp

| # | Cho | Khi | Thì | Quy tắc |
|---|---|---|---|---|
| AC-205 | Chủ `toc-may` | `PUT` biến thể "Tóc ngắn" với `levelSurcharges` cấp 1 là 0, cấp 2 là 50.000, cấp 3 là 100.000; rồi `GET` | 200; đọc lại chỉ có cấp 2 và cấp 3; dòng cấp 1 không có trong DB | BR-95.26 |
| AC-206 | Chủ `toc-may` | `PUT` với phụ thu 150.500, -1.000, 1.5, 100.001.000; cấp trùng trong một biến thể; cấp 9 | Mỗi ca 400 `VALIDATION_FAILED` ở `variants.{i}.levelSurcharges.{k}.surchargeVnd` hoặc `…level`; không đổi gì | BR-95.26 |
| AC-207 | Biến thể giá gốc 99.000.000; Quận 7 giá riêng 99.500.000; chi nhánh ngừng dùng giá 99.900.000 | `PUT` phụ thu 2.000.000; phụ thu 400.000; phụ thu 600.000 | 400 ở `…surchargeVnd`; 200; 400 (Quận 7 vượt). Giá của chi nhánh ngừng dùng không tính | BR-95.26 |
| AC-208 | Biến thể giá gốc 500.000, Quận 7 giá riêng 520.000, phụ thu cấp 2 là 50.000 | `priceAt` (hàm thuần) với (Quận 3, cấp 1), (Quận 3, cấp 2), (Quận 7, cấp 1), (Quận 7, cấp 2) | 500.000; 550.000; 520.000; 570.000 | BR-95.27 |
| AC-209 | Cùng biến thể, phụ thu [0, 50.000, 100.000]; Quận 3 có Lan (cấp 1) và Mai (cấp 2); Quận 7 có Hùng (cấp 3) | `GET` danh sách dịch vụ; Lan bỏ kỹ năng; không ai còn kỹ năng | `priceFromVnd` là 500.000; 550.000; 500.000 (cấp 1 ở chi nhánh rẻ nhất) | BR-95.28 |
| AC-210 | Hàm "Bất kỳ ai" (hàm thuần) | Chi nhánh có người cấp 3, 2; chi nhánh có người cấp 3 | Giá của cấp 2; giá của cấp 3. Phụ thu cấp 1 lớn hơn cấp 2 thì vẫn lấy cấp nhỏ nhất theo số cấp | BR-95.28 |
| AC-211 | **Áp dụng khi có lịch hẹn.** Dịch vụ có 6 lịch sắp tới | Sửa phụ thu, đổi cấp của một nhân viên | 6 lịch giữ giá lúc đặt | BR-95.29 |
| AC-235 | Biến thể giá gốc 99.000.000, phụ thu cấp 2 là 500.000 | `PUT` giá 99.800.000 không gửi `levelSurcharges`; `PUT` giá 99.400.000 | 400 ở `variants.0.priceVnd`; 200 | BR-95.26 |

### Lời mời

| # | Cho | Khi | Thì | Quy tắc |
|---|---|---|---|---|
| AC-212 | Chủ `toc-may` | Mời ` An@X.vn ` làm Lễ tân Quận 3, không nhận khách | 201; `email` là `an@x.vn`, hết hạn sau đúng 7 ngày theo `Clock`; một thư trong Mailpit có link `{WEB_ORIGIN}/invite/…` | BR-95.30, BR-95.33 |
| AC-213 | Chủ `toc-may` | Mời với email sai, rỗng; vai trò lạ; kỹ thuật viên phạm vi "tất cả"; kỹ thuật viên với `takesBookings = false`; nhận khách phạm vi "tất cả" thiếu `staffBranchId`; chi nhánh của `la-sen`; chi nhánh đã ngừng dùng | 400 `VALIDATION_FAILED` ở `email` (hai ca), `role`, `branchId`, `takesBookings`, `staffBranchId`; 404; 409 `BRANCH_ARCHIVED`; không tạo gì, không thư | BR-95.30 |
| AC-214 | `toc-may` | Mời `mai@tocmay.vn` (đang làm); mời email có lời mời chờ nhận; mời email có lời mời đã hết hạn; có lời mời đã thu hồi | 409 `ALREADY_MEMBER`; 409 `INVITATION_PENDING`; 201 và lời mời cũ thành `expired`; 201 | BR-95.31 |
| AC-215 | Gói không giới hạn | Hai yêu cầu mời cùng email chạy cùng lúc | Đúng một 201, yêu cầu kia 409 `INVITATION_PENDING` (không 500) | BR-95.31 |
| AC-216 | Lời mời gửi lúc 10:00:00 | Gửi lại lúc 10:00:30; lúc 10:01:00; mở link cũ; mở link mới | 429 `RATE_LIMITED` kèm `Retry-After`; 200 với token mới, `sentAt` và `expiresAt` mới; 410 `INVITATION_INVALID` với `reason = unknown`; link mới dùng được | BR-95.32, BR-95.34 |
| AC-217 | Lời mời đã quá hạn | Gửi lại | 200; lời mời đang chờ trở lại | BR-95.34 |
| AC-218 | `toc-may` đã gửi 20 lời mời mới hôm nay (giờ chi nhánh); đang có 50 lời mời chờ | Mời thêm; gửi lại một lời mời | 409 `INVITATION_LIMIT` với `limit = daily`, `max = 20`; 409 với `limit = pending`, `max = 50`; gửi lại không bị chặn | BR-95.32 |
| AC-219 | Lời mời đang chờ; đã thu hồi; đã nhận; hết hạn; vai Quản lý | Thu hồi; thu hồi lần nữa, thu hồi đã nhận, đã hết hạn; quản lý thu hồi lời mời vai Quản lý | 200 và link báo `revoked`; 409 `INVITATION_NOT_PENDING`; 403 `FORBIDDEN` | BR-95.34 |
| AC-220 | Lời mời cho email chưa có tài khoản; cho email có tài khoản chưa xác thực; cho email có tài khoản đã xác thực | `lookup` không phiên; với phiên đúng email; với phiên email khác | 200 với thẻ lời mời và `account = new`; `account = new`; `account = existing` và `session = none`, `same`, `other` | BR-95.35 |
| AC-221 | Lời mời hết hạn (đồng hồ giả); thu hồi; đã nhận; đã từ chối; token lạ | `lookup` | 410 `INVITATION_INVALID` với `reason` là `expired`, `revoked`, `accepted`, `declined`, `unknown`; bốn `reason` đầu có `inviter`, ba `reason` `expired`, `revoked`, `declined` có `expiresAt`, `unknown` không có hai trường đó | BR-95.35 |
| AC-222 | Email chưa có tài khoản | Nhận với họ tên và mật khẩu hợp lệ; mật khẩu 14 ký tự, trong danh sách phổ biến; họ tên rỗng | 200, tài khoản đã xác thực email, thành viên đúng vai và phạm vi, cookie phiên, `redirectTo` theo vai; 400 `VALIDATION_FAILED` ở `password` (`TOO_SHORT`, `TOO_COMMON`) và `fullName`, lời mời vẫn nhận được | BR-95.36, BR-73.1, BR-73.3 |
| AC-223 | Tài khoản chưa xác thực email, có mật khẩu và tên cũ | Nhận | Tên và mật khẩu theo lần nhận, email đã xác thực, mã xác thực cũ hết hiệu lực, có phiên | BR-95.36 |
| AC-224 | Tài khoản đã xác thực, chưa đăng nhập | Nhận với mật khẩu đúng; sai 4 lần rồi sai lần 5 | 200 và phiên; 401 `INVALID_CREDENTIALS` rồi 423 `LOGIN_LOCKED` (đếm chung BR-76) | BR-95.36, BR-76.2 |
| AC-225 | Đang đăng nhập đúng email; đang đăng nhập email khác | Nhận chỉ với `token`; nhận | 200 không cần mật khẩu; 409 `INVITATION_OTHER_ACCOUNT`, lời mời không đổi | BR-95.36 |
| AC-226 | Lời mời Kỹ thuật viên Quận 3; lời mời Lễ tân không nhận khách | Nhận cả hai | Kỹ thuật viên: thành viên, tài nguyên loại nhân viên ở Quận 3 và hồ sơ trống (cấp 1, không nhận đặt online); Lễ tân: thành viên, không tài nguyên | BR-95.36, BR-95.11 |
| AC-227 | Một lời mời | Hai yêu cầu nhận cùng lúc; nhận khi chi nhánh vừa ngừng dùng; nhận bởi người đã là thành viên | Đúng một 200 và một thành viên, yêu cầu kia 410 `accepted`; 409 `BRANCH_ARCHIVED`; 409 `ALREADY_MEMBER` | BR-95.36 |
| AC-228 | Lời mời đang chờ | Từ chối; mở link; liệt kê lời mời đang chờ | 200; 410 với `reason = declined`; lời mời không còn trong danh sách đang chờ | BR-95.37 |
| AC-229 | Email có lời mời của `toc-may` (đang chờ) và `la-sen` (hết hạn) | `GET /v1/auth/invitations`; nhận lời mời `toc-may` bằng id; nhận lời mời của email khác; từ chối | Một lời mời, đủ tên cơ sở, vai trò, chi nhánh, hạn; 200 và `redirectTo`; 404 `NOT_FOUND`; 200 | BR-95.38 |
| AC-230 | Một IP | Gọi #13 đến #15 hơn 20 lần trong một phút | Yêu cầu vượt hạn nhận 429 `RATE_LIMITED` kèm `Retry-After` | BR-95.32 |

### Danh sách

| # | Cho | Khi | Thì | Quy tắc |
|---|---|---|---|---|
| AC-231 | `toc-may` có thành viên đã gỡ | `GET` danh sách mặc định; `status=disabled`; `status=all`; `q=hung`; `q=HÙNG`; `online=1` | Chỉ thành viên đang làm; chỉ đã gỡ; cả hai; cả hai `q` trả Hùng; chỉ người có hồ sơ nhận đặt online. Sắp theo chủ, quản lý, lễ tân, kỹ thuật viên rồi tên | BR-95.39 |
| AC-232 | Chủ `toc-may` | `GET` chi tiết Lễ tân chưa có cột; chi tiết Mai | `staff` rỗng; `staff` có hồ sơ, `level`, `serviceIds` | BR-95.39 |
| AC-233 | `toc-may` có Mai, Lan, Hùng đang nhận khách, kỹ năng khác nhau; Lan ở chi nhánh ngừng dùng | `GET` danh sách dịch vụ | `staffCount` chỉ đếm người đang nhận khách, có kỹ năng, ở chi nhánh đang dùng; dịch vụ chưa ai làm được có `staffCount = 0` | BR-95.40 |
| AC-234 | Chủ `toc-may` | Gửi hơn 60 yêu cầu ghi trong một phút, hoặc hơn 300 yêu cầu đọc, vào #1 đến #12 | Yêu cầu vượt hạn nhận 429 `RATE_LIMITED` kèm `Retry-After` | [giới hạn theo phiên](../api/staff.md#giới-hạn-theo-phiên) |

## Liên quan

- Ca làm: [Xếp ca](./shifts.md) (BR-96.18 xóa ca chưa bắt đầu khi đổi chi nhánh có cột lịch, ngừng nhận khách, gỡ thành viên; AC-284 đến AC-288)
- Màn hình: [Nhân sự, hồ sơ, lời mời](../screens/staff.md) (MH-47, MH-48, MH-05, phần MH-06, phần MH-44 và MH-45), [Danh sách màn hình](../screens/index.md)
- API: [Nhân sự](../api/staff.md), [Quy ước API](../api/index.md#quyền-theo-cơ-sở-và-vai-trò)
- Bảng: `memberships`, `invitations`, `staff_levels`, `staff_profiles`, `staff_skills`, `service_level_surcharges`, `resources` trong [ERD](../architecture/erd.md)
- Quyết định: [T-07](../decisions/t07-row-level-security.md), [T-22](../decisions/t22-signup-email-exposure.md), [D-16](../decisions/d16-beauty-only-scope.md)
