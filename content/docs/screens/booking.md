---
title: Trang đặt lịch (MH-11, MH-12, MH-13, MH-14)
description: Đặc tả trang cơ sở và luồng đặt lịch của khách trên tên miền con - danh mục, chọn dịch vụ, thợ và giờ, giữ chỗ có đồng hồ đếm ngược, nhập thông tin, mã email, xác nhận, đặt nhiều dịch vụ và đặt nhóm.
---

| | MH-11 Trang cơ sở | MH-12 Luồng đặt lịch (gồm MH-13, MH-14) |
|---|---|---|
| Route | `[tenant].<domain>/` | `[tenant].<domain>/book?step=service\|datetime\|info\|confirm` |
| Người dùng | Khách, không cần đăng nhập | Khách, không cần đăng nhập |
| Mock | `/mock/toc-may` | `/mock/toc-may/book` |
| Bản vẽ | `design/screens/KhachTrangCoSo.dc.html`, `KhachTrangCoSoDesktop.dc.html` | `KhachMotTrang`, `KhachChonTho`, `KhachNhieuDichVu` (MH-13), `KhachDatNhom` (MH-14), `KhachDesktop`, `KhachEmail` (`design/screens/*.dc.html`) |
| Mức | Vẽ | Vẽ |

Nghiệp vụ: [Danh mục công khai, xác nhận lịch và hồ sơ khách](../features/booking-confirm.md), [Tìm giờ và giữ chỗ](../features/booking.md). API: [Đặt lịch (trang khách)](../api/booking.md). Khung chung theo [Danh sách màn hình](./index.md). Lựa chọn giao diện: [D-12](../decisions/d12-first-screens-direction.md) (từng bước, ưu tiên điện thoại, bảng trượt chọn thợ), [D-14](../decisions/d14-confirm-and-free-slot-patterns.md) (giờ trống theo buổi, bước Xác nhận là màn kiểm lại).

Địa chỉ: `{slug}.localhost:3000` khi dev, `{slug}.sapio.vn` khi chạy thật; `proxy.ts` chuyển vào nhóm route `(site)` ([T-16](../decisions/t16-tenant-subdomains.md)). Mock dùng `/mock/{slug}/...` ([Danh sách màn hình](./index.md#quy-ước-route)). Trình duyệt chỉ gọi `/api/*` cùng origin ([T-20](../decisions/t20-same-origin-api.md)).

## Mock và web

| Phần | Ở mock | Ở web |
|---|---|---|
| Dữ liệu | Fixture TypeScript | API #5 đến #7 và #1 |
| Chi nhánh | Chỉ chi nhánh đầu | Cơ sở có từ hai chi nhánh: ô chọn chi nhánh ở bước Dịch vụ, lưu ở `?branch=`, mặc định chi nhánh đầu theo tên |
| Mô tả cơ sở ở MH-11 | Một dòng viết tay | Không có (chưa có cột) |
| Mục nhân viên và "Hôm nay còn giờ từ" ở MH-11 | Có, tính từ lịch mẫu | Không có: #7 cần một biến thể và một ngày. Hồ sơ người làm hiện ở bước Thợ và giờ |
| Dòng "Đang mở · hôm nay 08:00–20:00" | Viết tay | Tính ở trình duyệt từ `openingHours`, `specialDays` và múi giờ chi nhánh |
| Chính sách đặt lịch ở MH-11 | Đặt trước, đổi giờ và hủy, hoàn cọc | Dòng đặt trước ít nhất và xa nhất (`minLeadMinutes`, `maxDaysAhead`) và dòng đổi, hủy "Tự đổi hoặc hủy trước {X} giờ so với giờ hẹn, tối đa {N} lần đổi." từ `changeCutoffMinutes`, `maxReschedules` của #5 (BR-101.47); hoàn cọc không có |
| Dòng "Hủy miễn phí trước 24 giờ" ở thanh tóm tắt | Có | Không có, cùng lý do |
| Bắt đầu giữ chỗ | Lúc chọn giờ | Lúc bấm "Tiếp tục" ở bước Thợ và giờ (#2); chọn giờ khác trước đó không tốn lượt giữ chỗ (BR-97.18) |
| Mã xác nhận | Mã cố định `482193`, không gửi gì | #8 gửi email thật; ô mã ở bước Thông tin, mã được kiểm khi bấm "Xác nhận đặt lịch" (#9) |
| Khách đã có phiên | `useCustomerSession` | #10 và cookie `__Host-sapio_customer` |
| Dùng thử (BR-81) | Banner "Cơ sở chưa nhận đặt lịch online" trên chính `/book`, ai cũng thấy | Tên miền con chỉ hiện trang "chưa nhận đặt lịch online"; xem thử ở `/app/{slug}/preview` ([Dùng thử](#dùng-thử-br-81)) |
| Trả cọc MH-15 (`/book/pay`), dịch vụ có cọc | Có | Có, ở [Trả tiền cọc](./deposit.md); #9 trả `deposit` thì chuyển tới đó (BR-102.12) |
| Dòng "cọc {số tiền}" ở giỏ, tóm tắt và thanh dưới | Có | Có, từ `depositVnd` của #6 và #2 ([Cọc ở MH-12](#cọc-ở-mh-12-br-1024)) |
| Đăng nhập khách MH-16, Lịch của tôi MH-17, chi tiết lịch MH-18 | Có | Có, ở [Khách đăng nhập, lịch của tôi, chính sách](./customer-changes.md). Thanh đầu của MH-11 và MH-12 có "Đăng nhập" khi chưa có phiên khách, "Lịch của tôi" khi có phiên |
| Gói và ví MH-20, thông tin MH-21 | Có | Không có. Màn "Đã đặt" không có "Xem lịch hẹn" |
| Đổi giờ (`?doi=`), "Đặt lại" (`?lai=1`) | Có | Đổi giờ làm ngay trong MH-18, không có `?doi=`. "Đặt lại" mở `/book?step=service&variant=…` (BR-101.12), không có `?lai=` |
| Trợ lý đặt lịch MH-22 (`?giu=1` từ trợ lý) | Có | Không có, giai đoạn 5 |
| Email: trang `/mock/{slug}/emails` | Có, mọi mẫu | Chỉ hai mẫu gửi thật: mã xác nhận và đã đặt lịch. Email "Đã đặt lịch" không có nút "Xem lịch hẹn" |
| Thêm vào lịch điện thoại | Tệp `.ics` dựng ở trình duyệt | Như mock, từ thân của #9; email đính kèm `.ics` |
| Hôm nay | `MOCK_NOW` | Ngày hiện tại của trình duyệt đổi sang múi giờ chi nhánh; máy chủ quyết định giờ nào đặt được |

## Lỗi chung của các lệnh gọi

Áp cho mọi lệnh gọi của MH-11 và MH-12, trừ khi bước ghi khác.

| Khi | Hiển thị |
|---|---|
| 404 `NOT_FOUND` ở #5, slug cũ có `currentSlug` | Chuyển hướng 308 sang tên miền con mới, giữ đường dẫn và query |
| 404 `NOT_FOUND` ở #5, không có `currentSlug` | Trang "Không tìm thấy cơ sở" (MH-10) |
| 403 `TENANT_LOCKED` | Trang cơ sở tạm ngưng, không nói lý do (MH-10, BR-75) |
| 402 `SUBSCRIPTION_EXPIRED`, hoặc `bookingStatus` là `closed` | Trang cơ sở tạm ngưng, không nói lý do (BR-79, BR-82) |
| 429 `RATE_LIMITED` | Hộp thông báo "Bạn thao tác quá nhanh. Thử lại sau {n} giây." theo `Retry-After` |
| 503 `SERVICE_BUSY` | "Hệ thống đang bận. Thử lại sau giây lát." |
| 5xx khác, mất mạng | "Có lỗi xảy ra. Thử lại." kèm mã `requestId` nhỏ bên dưới (BR-79) và nút "Thử lại" |

Khi tải danh mục, vùng nội dung hiện khung xám (skeleton) đúng hình dạng của phần sẽ có; không hiện vòng quay toàn trang.

## MH-11 Trang cơ sở

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Thanh đầu | Link tên cơ sở (logo hoặc chữ viết tắt, tên), nút "Đặt lịch" từ 900px | Nút dẫn tới `/book`. "Đăng nhập" và "Lịch của tôi" chỉ có ở web (xem "Mock và web"); trang xem thử của nhân viên không có |
| 2 | Banner | Nền chuyển màu nhấn kèm logo hoặc chữ viết tắt | Không có ảnh bìa |
| 3 | Tên cơ sở | `h1` | |
| 4 | Địa chỉ và điện thoại | Link "Chỉ đường" mở bản đồ với địa chỉ, link `tel:` | Mỗi chi nhánh một khối khi có từ hai chi nhánh |
| 5 | Tình trạng hôm nay | Chữ | "Đang mở · hôm nay 08:00–20:00" hoặc "Đã đóng cửa hôm nay", theo `openingHours`, `specialDays` (BR-02) |
| 6 | Dịch vụ và giá | Nhóm, rồi dịch vụ: tên, tóm tắt biến thể kèm thời lượng, giá, nút "Đặt". Từ hai chi nhánh: tiêu đề ghi tên chi nhánh đang hiện | Dữ liệu #6 của chi nhánh đầu, hoặc của chi nhánh đang chọn. Nhiều biến thể thì tóm tắt "{tên} {thời lượng} · …"; giá "từ {priceVnd}" khi biến thể có giá khác nhau hoặc dịch vụ nhiều biến thể (BR-98.4). Nút "Đặt" dẫn tới `/book?service={id}` |
| 7 | Giờ mở cửa | Bảng ngày và khung giờ | Gộp các ngày liền nhau cùng giờ ("Thứ Hai đến Thứ Sáu"); ngày đặc biệt trong `maxDaysAhead` ngày ghi dưới (BR-02) |
| 8 | Chính sách đặt lịch | Danh sách | "Đặt trước ít nhất {n} giờ, xa nhất {m} ngày." |
| 9 | Cột phải (từ 900px) | Thẻ dính | "Đặt lịch", địa chỉ, điện thoại, giờ mở cửa |
| 10 | Thanh dưới (dưới 900px) | Thanh cố định | "Đặt lịch online" và nút "Đặt lịch" |
| 11 | Chân trang | Link | "Nhân viên của tiệm? Đăng nhập" tới `/login` của tên miền gốc |

| Khi | Hiển thị |
|---|---|
| Đang tải #5 và #6 | Khung xám cho banner, địa chỉ và danh sách dịch vụ |
| Chi nhánh chưa có dịch vụ nào nhận đặt online | Thay mục 6: "Cơ sở chưa có dịch vụ nhận đặt lịch online." Nút "Đặt lịch" vẫn hiện nhưng `/book` hiện cùng câu này |
| `bookingStatus` là `trial` | Trang "chưa nhận đặt lịch online" thay cả trang ([Dùng thử](#dùng-thử-br-81)) |
| `bookingStatus` là `closed` | Trang cơ sở tạm ngưng |

## MH-12 Luồng đặt lịch

Bốn bước, lưu ở `?step=`: **Dịch vụ** (`service`), **Thợ và giờ** (`datetime`), **Thông tin** (`info`), **Xác nhận** (`confirm`). Màn "Đã đặt" là trạng thái sau khi #9 thành công, không có `?step=` riêng: tải lại trang thì về bước Dịch vụ. Link tới bước mà lựa chọn của nó còn thiếu (chưa chọn dịch vụ, chưa giữ chỗ) về bước Dịch vụ. `?variant=<id>` (lặp 1 đến 4 lần, theo thứ tự) chọn sẵn các biến thể ở bước Dịch vụ khi mở từ "Đặt lại" ở Lịch của tôi (BR-101.12) hay từ giờ gợi ý và "Chọn giờ khác" ở MH-15, cùng một hàm dựng địa chỉ: biến thể không dùng được ở chi nhánh thì bỏ, không còn biến thể nào thì bước Dịch vụ để trống; không mang người làm, giờ hay giá.

Đầu trang có nút "Quay lại", "Bước {n}/4" và thanh tiến độ. Điện thoại: thanh dưới cố định có tổng giá, giờ đã chọn và nút "Tiếp tục". Máy tính (từ 900px): hai cột, cột trái là tóm tắt dính (dịch vụ, người làm, giờ, nút "Tiếp tục"), cột phải là nội dung bước. Mỗi bước có đúng một `h1`; khi chuyển bước, tiêu điểm về `h1` của bước đó.

### Bước 1. Dịch vụ

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Chi nhánh | Ô chọn | Chỉ khi có từ hai chi nhánh; đổi chi nhánh thì xóa lựa chọn dịch vụ |
| 2 | Dịch vụ | Nhóm, rồi dịch vụ, rồi biến thể (chọn nhiều) | Dữ liệu #6. Chọn biến thể nào thì thêm vào giỏ; chọn lại biến thể khác của cùng dịch vụ thì thay; bấm lại biến thể đang chọn thì bỏ. Tối đa 4 dịch vụ (BR-18) |
| 3 | Giỏ dịch vụ | Danh sách xếp thứ tự | Hiện từ một dịch vụ, kèm "{n}/4 dịch vụ". Nút lên, xuống, bỏ. Từ hai dịch vụ có dòng chú: "Dịch vụ sau bắt đầu ngay khi dịch vụ trước xong. Tổng {thời lượng}." (MH-13) |
| 4 | Đặt cho nhiều người | Nút ghost | Chuyển sang chế độ nhóm (MH-14), bên dưới |
| 5 | Tiếp tục | Nút ở thanh dưới | Khóa khi chưa chọn gì. Gọi #7 cho từng mục ở bước sau. Một dịch vụ: tên, biến thể và giá. Từ hai dịch vụ: tổng giá và "{n} dịch vụ · {thời lượng}" |

- Dưới tiêu đề có dòng "Chọn được nhiều dịch vụ, làm lần lượt trong một lần đến." Nút "Đặt cho nhiều người" đứng trên giỏ.
- Giỏ đầy 4 dịch vụ thì biến thể của dịch vụ chưa có trong giỏ khóa.
- Đổi dịch vụ trong giỏ (thêm, bỏ, thay biến thể) thì mọi mục về "Bất kỳ ai"; đổi thứ tự thì người đã chọn đi theo từng dịch vụ.
- `?service={id}` chọn sẵn biến thể đầu của dịch vụ đó (từ nút "Đặt" ở MH-11).
- Dịch vụ có đoạn Chờ ghi chú: "{Dịch vụ} có thời gian chờ; thợ làm cho khách khác trong lúc đó." (`waitMinutes` lớn hơn 0).
- Đang tải #6: khung xám. Lỗi tải: hộp thông báo và "Thử lại". Rỗng: "Cơ sở chưa có dịch vụ nhận đặt lịch online."
- Đổi lựa chọn khi đang có giữ chỗ (quay lại từ bước sau): gọi #4 để trả giữ chỗ cũ, rồi tiếp tục như chưa giữ chỗ.

**Đặt nhóm (MH-14).** "Đặt cho nhiều người" mở bước "Đi mấy người?": ô số người (2 đến 4, BR-19), mỗi người một dịch vụ; người đặt tên "Bạn", người đi cùng nhập "Tên người đi cùng" ("Để thợ gọi tên. Không cần số điện thoại.", 1 đến 60 ký tự). Dòng chú: "Mỗi người một thợ, bắt đầu cùng giờ hoặc lệch nhau không quá 60 phút. Bạn nhận một email xác nhận cho cả nhóm." Nút "Chỉ mình tôi" về chế độ một người, giữ dịch vụ của "Bạn". Tên người đi cùng được giữ ở trình duyệt và gửi ở `guests` của #9; mục thiếu tên hoặc dịch vụ khóa "Tiếp tục".

- Mỗi người một thẻ ("Bạn", "Người thứ {n}"): người đi cùng có ô tên, rồi một biến thể chọn trong cả danh mục. Đã chọn thì thẻ ghi dịch vụ, biến thể, thời lượng, giá và nút "Đổi dịch vụ" mở lại danh sách.
- Ô số người có nút "Bớt một người", "Thêm một người". Nhóm mới có hai người, "Bạn" mang biến thể đầu của giỏ nếu có.
- Thanh dưới ghi "Chưa đủ tên và dịch vụ" cho tới khi đủ, rồi tổng giá và "{n} người · {dịch vụ}".

### Bước 2. Thợ và giờ

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Tóm tắt | Khối | Chỉ trên điện thoại; trên máy tính ở cột trái |
| 2 | Người làm | Điện thoại: một dòng "Bất kỳ ai · Đổi" mở bảng trượt từ dưới lên (D-12); máy tính: danh sách dọc ở cột trái | Dữ liệu #7. "Bất kỳ ai" đứng đầu và chọn sẵn, kèm giờ sớm nhất và giá; mỗi người: tên hiển thị, chức danh, thế mạnh, giá theo cấp, giờ sớm nhất. Người `fullyBooked` làm mờ, ghi "Hết giờ ngày này", không chọn được (BR-14). Không dùng hàng thẻ cuộn ngang. Chuỗi mà các mục có người khác nhau: dòng ghi "Theo từng dịch vụ" và không ai trong danh sách được chọn. Đặt nhóm: không có danh sách chung; một thẻ "Bất kỳ ai" (hoặc "Chọn riêng từng người") kèm nút "Đổi" mở bảng trượt "Thợ cho từng người", mỗi người một thợ khác nhau |
| 3 | Chọn thợ riêng | Chuỗi: link "Chọn thợ riêng từng dịch vụ". Nhóm: nút "Đổi" ở thẻ người làm | Chuỗi: bảng trượt "Thợ cho từng dịch vụ", mỗi dịch vụ một ô chọn ("Bất kỳ ai" và những người làm được, kèm giá). Nhóm: bảng trượt "Thợ cho từng người", mỗi người một ô chọn như vậy, dòng chú "Mỗi người một thợ khác nhau. Chọn trùng người thì không có giờ cùng lúc." Áp dụng bằng "Xong", bỏ bằng "Hủy" |
| 4 | Ngày | Dải 7 ngày từ hôm nay (đến `maxDaysAhead`) | Ngày đóng cửa (`openingHours`, `specialDays`) làm mờ, không chọn được |
| 5 | Buổi | Thanh Sáng, Chiều, Tối kèm số giờ trống mỗi buổi (D-14) | Sáng: giờ bắt đầu trước 12:00; Chiều: từ 12:00 đến trước 17:00; Tối: từ 17:00. Mặc định buổi sớm nhất còn giờ; buổi hết giờ khóa |
| 6 | Giờ | Lưới ô giờ `HH:mm` của buổi đang chọn | Dữ liệu #1. Đặt nhóm: nhãn của lưới là "{n} người cùng giờ" |
| 7 | Giờ lệch nhau | Danh sách chọn một, tối đa 3 mỗi buổi | Chỉ khi đặt nhóm không có giờ chung (`staggered`, BR-19); mỗi dòng "Bạn 10:00 · Hà 10:30" xếp theo giờ bắt đầu, dòng nhỏ "Xong lúc {giờ}". Dòng chú: "Không có giờ chung cho cả nhóm. Mỗi người bắt đầu một lúc, cách nhau không quá 60 phút." Giờ lệch chọn từ gợi ý của 409 nằm thay dòng thứ ba của buổi nếu không có trong ba dòng đầu |
| 8 | Lịch của bạn | Khối | Khi đã chọn giờ cho chuỗi hoặc nhóm: giờ, dịch vụ, người của từng mục, chờ giữa hai mục (MH-13, MH-14). Chuỗi: "{dịch vụ} · {biến thể}", chờ ghi "Chờ {n} phút" ở mục sau. Nhóm: "{tên} · {dịch vụ}", "Bạn" cho người đặt. Người làm ghi "Bất kỳ ai" cho tới khi #2 xếp người; sau đó ghi "{tên}, xếp tự động". Dòng cuối: "Xong khoảng {giờ}." |
| 9 | Tiếp tục | Nút ở thanh dưới | Khóa khi chưa chọn giờ. Một dịch vụ: giờ đã chọn, giá và người. Chuỗi hoặc nhóm: tổng giá, rồi giờ ("09:00–10:30 · ngày", nhóm lệch "Bạn 10:00 · Hà 10:30 · ngày") |

Xử lý:

| Khi | Xử lý |
|---|---|
| Vào bước hoặc đổi ngày, người, dịch vụ | Một mục: #7 cho biến thể; mọi chế độ: #1 với `item` theo thứ tự đã xếp, `mode` là `chain` (một người) hoặc `group` (nhóm). Nhiều mục: danh sách người là giao các kết quả #7 của từng mục, giá là tổng, giờ sớm nhất của mỗi người lấy bằng #1 với chuỗi của người đó |
| Đang tải | Khung xám cho danh sách người và lưới giờ; ô giờ cũ không hiện cho tới khi có kết quả mới |
| Ngày không còn giờ | "Hết giờ trống ngày này." kèm "Ngày gần nhất còn trống: {Thứ dd/mm}." (đọc #1 các ngày kế tiếp trong 7 ngày, dừng ở ngày đầu có giờ); không có thì "Hết giờ trống trong 7 ngày tới. Chọn người khác?" |
| Ngày ngoài khoảng đặt được | Ngày làm mờ, không gọi API |
| Bấm "Tiếp tục" | #2 với `mode`, `start` (hoặc `items[].start` khi `staggered`). Nút khóa và có vòng quay nhỏ khi chờ. 201: đặt `expiresAt` cho đồng hồ, sang bước Thông tin |
| 409 `SLOT_UNAVAILABLE`, `SLOT_TAKEN` | Ở lại bước, hộp thông báo "Giờ này vừa có người đặt. Chọn một giờ gần nhất:" kèm tối đa 3 nút `suggestions` (BR-97.13). Bấm một nút thì chọn giờ đó (đặt `mode` theo `suggestionMode`) mà không giữ chỗ; khách bấm "Tiếp tục" để giữ. Lưới giờ tải lại |
| 403 `BOOKING_NOT_OPEN` | Chỉ xảy ra ở trang xem thử; nút "Tiếp tục" đã khóa ([Dùng thử](#dùng-thử-br-81)) |
| Lỗi chung | Theo [Lỗi chung](#lỗi-chung-của-các-lệnh-gọi) |

### Bước 3. Thông tin

Đồng hồ giữ chỗ hiện ở đầu bước (xem [Đồng hồ giữ chỗ](#đồng-hồ-giữ-chỗ)).

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Họ và tên | Ô nhập | Bắt buộc, tối đa 100 ký tự. Gợi ý "Ví dụ: Nguyễn Minh Thư" |
| 2 | Số điện thoại | Ô nhập kèm +84 | "Để {tên cơ sở} liên hệ khi cần." Lỗi khi rời ô: "Số điện thoại chưa đúng. Ví dụ: 0912 345 678." |
| 3 | Email | Ô nhập | "Mã xác nhận gửi tới email này." Lỗi khi rời ô: "Email chưa đúng. Ví dụ: thu@example.com." Đổi email sau khi đã gửi mã thì ô mã trở về trạng thái chưa gửi |
| 4 | Đồng ý xử lý dữ liệu | Ô tick | "Tôi đồng ý để {tên cơ sở} xử lý dữ liệu cá nhân để đặt lịch." Bắt buộc (BR-64). Ẩn khi `dataConsentAt` của #10 có giá trị; khi đó gửi `true` |
| 5 | Nhận khuyến mãi | Ô tick, mặc định tắt | "Nhận email ưu đãi của {tên cơ sở}." (BR-64) |
| 6 | Gửi mã | Nút | Khi email hợp lệ và chưa gửi. Gọi #8 |
| 7 | Mã 6 số | Ô nhập mã | Hiện sau khi gửi: "Đã gửi mã 6 số tới {email}. Mã hết hạn lúc {HH:mm}." Kèm "Gửi lại mã sau {m:ss}" đếm ngược theo `resendAfter`, hết giờ thì thành nút "Gửi lại mã" |
| 8 | Người đi cùng | Danh sách chữ | Chỉ khi đặt nhóm, sau ô mã: "{tên}: {dịch vụ} · {biến thể}", không sửa ở bước này |
| 9 | Tiếp tục | Nút ở thanh dưới | Bấm được khi: họ tên, số điện thoại, email hợp lệ, đã tick đồng ý, và đã nhập đủ 6 số hoặc có phiên khớp email |

Khách đã có phiên: vào bước thì gọi #10 và điền sẵn họ tên, số điện thoại, email, ô nhận khuyến mãi. Khi `email` của ô bằng email của phiên, ô mã và nút "Gửi mã" ẩn, thay bằng dòng "Bạn đã xác nhận email này. Không cần nhập mã." Đổi email khác thì ô mã hiện lại.

Xử lý:

| Khi | Xử lý |
|---|---|
| Bấm "Gửi mã" | #8. 202: hiện ô mã, đồng hồ gửi lại, tiêu điểm vào ô mã |
| 429 `OTP_RESEND_TOO_SOON` | Nút "Gửi lại mã sau {m:ss}" theo `Retry-After`; không có thông báo lỗi đỏ |
| 429 `RATE_LIMITED` ở #8 | "Đã gửi quá nhiều mã tới email này. Thử lại sau {n} phút." |
| 400 `VALIDATION_FAILED` ở #8 | Lỗi dưới ô email theo `errors[].message` |
| 404 `HOLD_NOT_FOUND`, 409 `HOLD_EXPIRED` | Hộp "Giữ chỗ đã hết hạn" ([Đồng hồ giữ chỗ](#đồng-hồ-giữ-chỗ)) |
| Bấm "Tiếp tục" | Không gọi API: mã chỉ được kiểm ở bước Xác nhận (#9). Bước này chỉ kiểm đủ 6 chữ số |

### Bước 4. Xác nhận

Đồng hồ giữ chỗ hiện ở đầu bước. Màn kiểm lại, không có hộp hỏi thêm (D-14).

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Lịch của bạn | Khối | Chuỗi hoặc nhóm: từng mục như ở bước 2, theo giờ và người của giữ chỗ (#2) |
| 2 | Chi tiết | Bảng hai cột | Một dịch vụ: Dịch vụ, Thời gian, Thợ, Liên hệ, Giá, và Cọc khi `depositVnd` của #2 có giá trị. Chuỗi hoặc nhóm: Liên hệ, Giá, Cọc. Thợ ghi "{tên}, xếp tự động" khi chọn "Bất kỳ ai" |
| 3 | Xác nhận đặt lịch | Nút chính ở thanh dưới | Tiêu đề thanh: giá; phụ đề: giờ. Gọi #9. Có cọc thì phụ đề thêm "cọc {tiền}" ([Cọc ở MH-12](#cọc-ở-mh-12-br-1024)) |

Xử lý #9:

| Khi | Xử lý |
|---|---|
| Đang gửi | Nút khóa kèm vòng quay; bấm lần hai không gửi thêm |
| 200, `deposit` là `null` | Chuyển sang "Đã đặt" ([Màn Đã đặt](#màn-đã-đặt)) |
| 200, `deposit` có giá trị | Chuyển tới MH-15 `/book/pay?appointment={appointmentId}`, thay mục trong lịch sử trình duyệt để "Quay lại" không về bước Xác nhận (BR-102.12). Giữ chỗ đã chuyển thành lịch chờ cọc: đồng hồ của MH-12 không còn |
| 400 `VALIDATION_FAILED` | Về bước Thông tin, lỗi dưới ô theo `errors[].field` (`name`, `phone`, `email`, `dataConsent`, `guests`, `code`) |
| 400 `OTP_INVALID` | Về bước Thông tin, ô mã báo "Mã chưa đúng. Còn {attemptsLeft} lần thử."; xóa ô mã |
| 410 `OTP_EXPIRED` | Về bước Thông tin, ô mã báo "Mã đã hết hạn hoặc đã bị thay. Gửi mã mới." và về trạng thái chưa gửi (nút "Gửi mã", chờ nếu còn trong 60 giây) |
| 410 `OTP_ATTEMPTS_EXCEEDED` | Như trên, báo "Bạn đã nhập sai quá số lần cho phép. Gửi mã mới để thử lại." |
| 404 `HOLD_NOT_FOUND`, 409 `HOLD_EXPIRED` | Hộp "Giữ chỗ đã hết hạn" ([Đồng hồ giữ chỗ](#đồng-hồ-giữ-chỗ)); nếu trước đó có lỗi mạng ở bước này, câu hộp thêm "Nếu bạn đã nhận email xác nhận thì lịch đã được đặt." |
| Mất mạng, 5xx | Hộp thông báo "Chưa chắc lịch đã được đặt. Kiểm tra email; nếu chưa có thư xác nhận thì bấm lại." kèm `requestId`; nút vẫn bấm lại được |
| 402, 403 `TENANT_LOCKED` | Theo [Lỗi chung](#lỗi-chung-của-các-lệnh-gọi) |

### Màn Đã đặt

Tiêu đề "Đã đặt lịch". Dòng "Lịch hẹn đã xác nhận" kèm nhãn trạng thái, "Đã gửi email xác nhận tới {email}.", khối "Lịch của bạn" và bảng chi tiết như bước Xác nhận. Hai nút: "Thêm vào lịch điện thoại" (tải `.ics`) và "Về trang {tên cơ sở}". Không có đồng hồ, không có nút "Quay lại". Trình duyệt có phiên khách của cơ sở này từ lúc xác nhận.

### Cọc ở MH-12 (BR-102.4)

Chỉ hiện cọc của dịch vụ. Cọc bắt buộc sau K lần không đến (BR-10) không hiện ở MH-12 vì chỉ biết sau khi mã đúng (BR-102.10): khách đó thấy cọc ở MH-15.

| Chỗ | Hiển thị |
|---|---|
| Bước Dịch vụ, từng biến thể | Biến thể có `depositVnd` ghi thêm "· cọc {tiền}" ở dòng phụ, sau thời lượng |
| Giỏ dịch vụ (mục 3), nhóm (MH-14) | Dòng "Cọc {tổng}" dưới giỏ khi tổng lớn hơn 0: tổng `depositVnd` của #6 theo từng mục (chuỗi) hay từng người (nhóm); không có dịch vụ cọc thì không có dòng |
| Thanh dưới và phần tóm tắt ở cột trái | "{giá} · cọc {tổng}" sau khi giỏ có cọc; sau khi giữ chỗ (#2) lấy số `depositVnd` của #2 (đã chốt, BR-102.3) |
| Bước Xác nhận | Dòng "Cọc" ở bảng chi tiết và "cọc {tiền}" ở phụ đề nút "Xác nhận đặt lịch"; dòng chú dưới bảng "Sau khi xác nhận, bạn trả cọc trong thời gian giữ chỗ." |

### Đồng hồ giữ chỗ

- Hiện ở bước Thông tin và Xác nhận, tính từ `expiresAt` của #2: "Giữ chỗ còn {m:ss}" kèm giờ và người đã giữ. Dưới 1 phút đổi sang màu cảnh báo và đọc lên bằng vùng `aria-live="polite"` ở mốc 1 phút.
- Hết giờ: banner đổi thành hộp "Giữ chỗ đã hết hạn" với hai nút:
  - **"Giữ lại giờ này"**: gọi #2 với lựa chọn cũ của khách. 201: về đúng bước đang đứng, thông tin và mã đã nhập còn nguyên (mã còn dùng được, BR-98.11), đồng hồ chạy lại. 409: hiện gợi ý như bước Thợ và giờ.
  - **"Chọn giờ khác"**: về bước Thợ và giờ.
- Hết giờ do máy chủ báo (409 `HOLD_EXPIRED`, hoặc 404 `HOLD_NOT_FOUND` khi đang giữ chỗ) cũng hiện hộp này.
- Đồng hồ không dừng khi gửi mã hay nhập mã (BR-98.10).

## Nhiều dịch vụ (MH-13) và đặt nhóm (MH-14)

| Khác với một dịch vụ | Chuỗi (MH-13) | Nhóm (MH-14) |
|---|---|---|
| Bước Dịch vụ | Giỏ tối đa 4 dịch vụ, có thứ tự | Số người 2 đến 4, mỗi người một dịch vụ và tên |
| Chế độ gọi API | `mode = chain` | `mode = group`; không có giờ chung thì `staggered` |
| Chọn người | Một người cho cả chuỗi (phải làm được mọi dịch vụ), hoặc "Chọn thợ riêng từng dịch vụ" ("Thợ cho từng dịch vụ") | Mỗi người một thợ khác nhau, làm cùng lúc, chọn ở bảng trượt "Thợ cho từng người"; chọn trùng người thì không có giờ cùng lúc |
| Giờ | Một giờ bắt đầu cho cả chuỗi | Lưới "{n} người cùng giờ"; không có thì mục "Giờ lệch nhau" |
| Tên người đi cùng | Không | `guests` ở #9 (BR-98.19) |
| Email xác nhận | Một email | Một email cho cả nhóm |

## Dùng thử (BR-81)

| Nơi | Cơ sở đang dùng thử |
|---|---|
| `{slug}.<domain>/` và `/book` | Trang "{tên cơ sở} chưa nhận đặt lịch online." kèm số điện thoại của chi nhánh đầu nếu có; không danh mục, `noindex`. Ai mở cũng thấy trang này |
| `/app/{slug}/preview`, `/app/{slug}/preview/book` | Cùng giao diện MH-11 và MH-12 đọc cùng API #5 đến #7 và #1; chỉ nhân sự đăng nhập của cơ sở vào được (cùng quyền như khu nội bộ). Dải trên đầu "Cơ sở chưa nhận đặt lịch online. Bạn đang xem thử." Có `noindex`. Nút "Tiếp tục" ở bước Thợ và giờ khóa và không gọi #2 |
| API #2, #8, #9 | 403 `BOOKING_NOT_OPEN` (BR-97.1) |

Gói hết hạn (BR-82): trang cơ sở tạm ngưng, không đọc được danh mục ở tên miền con; chủ cơ sở bị chuyển về trang Gói Sapio như mọi trang khu nội bộ.

Cookie nhân sự không tới tên miền con ([T-16](../decisions/t16-tenant-subdomains.md)), nên web không biết người mở trang khách có phải nhân sự hay không; xem thử vì vậy nằm ở khu nội bộ.

## Điện thoại và máy tính

- Dưới 900px: một cột; thanh dưới cố định (giá, giờ, nút "Tiếp tục"); chọn người bằng bảng trượt từ dưới lên; bảng trượt đóng bằng nút "Đóng", phím Esc và bấm ra ngoài, tiêu điểm về dòng "Bất kỳ ai · Đổi".
- Từ 900px: hai cột tối đa 1040px; cột trái dính, có nút "Tiếp tục" ở cuối nên không bị đẩy khỏi màn hình ở 1280×800.
- Mọi nút bấm cao tối thiểu 44px; ô giờ cao tối thiểu 44px.
- Giờ hiển thị theo giờ chi nhánh; dòng "Giờ theo giờ Việt Nam." ở cuối bước Thợ và giờ.
