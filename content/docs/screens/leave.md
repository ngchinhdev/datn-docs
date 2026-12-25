---
title: Nghỉ phép (MH-36, MH-39, MH-40, MH-64)
description: Đặc tả bốn màn hình của nghỉ phép (kỹ thuật viên xin nghỉ, danh sách đơn, xử lý lịch bị ảnh hưởng, trang khách trả lời đề nghị, dùng cả cho câu hỏi đổi người của lịch lễ tân), gồm trạng thái rỗng, lỗi, điện thoại và trợ năng.
---

| | MH-36 Xin nghỉ | MH-39 Đơn nghỉ phép | MH-40 Xử lý lịch bị ảnh hưởng | MH-64 Khách trả lời đề nghị |
|---|---|---|---|---|
| Route | `/app/[tenant]/my/time-off` | `/app/[tenant]/time-off?status=&upcoming=&staff=` | `/app/[tenant]/time-off/[id]` | `[tenant].<domain>/reply/[token]` |
| Người dùng | Người có cột lịch (KTV) | Chủ cơ sở, quản lý | Chủ cơ sở, quản lý | Khách, không đăng nhập |
| Mock | `/mock/app/toc-may/my/time-off` | `/mock/app/toc-may/time-off` | `/mock/app/toc-may/time-off/[id]` | Chưa có (thư hỏi ý ở `/mock/toc-may/emails`) |
| Bản vẽ | `design/screens/KtvXinNghi.dc.html` | `design/screens/NghiPhepDanhSach.dc.html` | `design/screens/NghiPhepXuLy.dc.html` | Không có |
| Mức | Form | DS | Vẽ | Nhẹ |
| Trạng thái | **Đã chốt** | **Đã chốt** | **Đã chốt** | Đã chọn |

Nghiệp vụ: [Nghỉ phép](../features/leave.md) (MH-64 còn dùng cho [Lịch lễ tân](../features/front-desk.md)). API: [Nghỉ phép](../api/leave.md). Khung chung (thanh bên, breadcrumb, thanh tab dưới) và mẫu trang danh sách theo [Danh sách màn hình](./index.md) (MH-07, MH-08, MH-09). Trạng thái chung (đang tải, lỗi tải) theo [Chi nhánh và tài nguyên](./branch-settings.md#trạng-thái-chung).

MH-39 và MH-40 nằm ở mục "Nghỉ phép" của nhóm Nhân sự trên thanh bên, chỉ cho chủ cơ sở và quản lý; mục có số đơn chờ duyệt trong phạm vi của người xem (BR-99.40, API #6). Lễ tân và kỹ thuật viên mở thẳng thì thấy trang 403 trong khung; tài khoản không thuộc cơ sở, kể cả người đã gỡ, thấy 404; quản lý mở đơn ngoài phạm vi thấy 404 (MH-10, BR-79, BR-99.2). Gói hết hạn chuyển về Gói Sapio, cơ sở bị khóa chuyển về trang khóa. MH-36 nằm ở mục "Xin nghỉ" của mọi thành viên có cột lịch (kỹ thuật viên: thanh tab dưới); thành viên không có cột lịch thấy 403 trong khung.

## Mock và web

| Phần | Ở mock | Ở web |
|---|---|---|
| MH-36: chọn ngày | Dải 7 ngày kế tiếp; mỗi ngày chọn thành một đơn riêng | Dải 7 ngày kế tiếp và "Ngày khác" mở hộp hai ô ngày ("Từ ngày", "Đến ngày"); một khoảng 1 đến 14 ngày là **một** đơn (BR-99.6) |
| MH-36: giờ | Hai ô gõ chữ `14:00` | Hai ô chọn bước 15 phút (BR-99.6) |
| MH-36: lý do | Không giới hạn độ dài | 1 đến 200 ký tự, có bộ đếm (BR-99.10) |
| MH-36: rút đơn | Không có | Nút "Rút đơn" ở đơn chờ duyệt (BR-99.4) |
| MH-39: "Cần xếp lại" | Hộp ở đầu trang cho lịch mất người làm (bớt ca, giờ mở cửa, tạm ngưng) | Không có; làm cùng danh sách "Cần xếp lại" ([Nghỉ phép, Để sau](../features/leave.md#để-sau)) |
| MH-39: trạng thái | Chờ duyệt, Đã duyệt, Từ chối | Thêm Đã rút, Hết hạn (BR-99.12) |
| MH-39: lọc | Trong bộ nhớ trang | `?status=&upcoming=&staff=`, API #5, 50 đơn mỗi trang |
| MH-40: cách xử lý | Chỉ `swap`, `asked`, `agreed`, `move`, `cancel` cùng hai loại do khách tự làm (`rescheduled`, `customer_cancelled`) | Ba cách `swap`, `move`, `cancel` và bốn trạng thái hỏi ý (BR-99.20); lịch khách tự đổi hay hủy rời danh sách (BR-99.18) |
| MH-40: dời giờ | Một nút "Dời sang {giờ}, {Tên}" lưu ngay | Hỏi ý khách trước, qua hộp "Hỏi ý khách" (BR-99.24) |
| MH-40: thư hỏi ý | Hai nút "Đồng ý", "Chọn lại giờ" (mock `emails`) | Hai nút "Đồng ý", "Không đồng ý" tới MH-64 (BR-99.25); "Chọn lại giờ" chỉ ở thư của lịch lễ tân ([Lịch lễ tân](../features/front-desk.md), BR-100.41) |
| Dữ liệu | Hôm nay là 07/11/2026, lưu trong bộ nhớ trang | API #1 đến #14, ngày của `Clock` theo giờ chi nhánh |
| Chọn vai trò xem bằng `?role=` | Có | Không có: vai trò theo tài khoản |

## Bản vẽ và đặc tả

Chỗ nào khác nhau thì theo đặc tả:

| Phần | Bản vẽ | Đặc tả (theo) | Vì sao |
|---|---|---|---|
| MH-39: dòng phụ | "2 đơn chờ duyệt · Chi nhánh Quận 3" | Thêm tên chi nhánh chỉ khi phạm vi của người xem là một chi nhánh | Chủ cơ sở xem mọi chi nhánh (BR-99.2) |
| MH-39: trạng thái | Ba trạng thái | Năm trạng thái, thêm "Đã rút" và "Hết hạn" | BR-99.4, BR-99.12 |
| MH-40: nút phụ của lịch | "Người khác" | "Cách khác" mở hộp có ba lựa chọn (đổi người, dời giờ, hủy) | Bản vẽ không có chỗ chọn dời giờ cho lịch đã có gợi ý đổi người |
| MH-40: dời giờ | "Dời sang 18:00, Hùng" lưu ngay | Mở hộp "Hỏi ý khách" trước khi lưu | Dời giờ luôn cần hỏi ý (BR-99.24) |
| MH-40: lịch đã hỏi ý | Chỉ "Gọi khách" và "Ghi nhận khách đồng ý" | Thêm "Hoàn tác" | Đổi cách khi khách chưa trả lời (BR-99.28) |
| MH-40: dòng phụ cọc | "đã cọc 100.000 ₫" ở dòng Chị Quyên | "đã cọc {tiền}" chỉ khi `depositPaidVnd` lớn hơn 0; lịch mẫu của #7 chưa có khoản `succeeded` nên không có dòng | Chỉ cọc đã trả mới được hoàn (BR-102.34, BR-102.35) |
| MH-36: dải ngày | Bảy ngày | Bảy ngày kèm "Ngày khác" | Ngày đầu xa tới 12 tuần (BR-99.8) |
| MH-36: danh sách đơn | Không có | Mục "Đơn của bạn" dưới nút "Gửi đơn" | Rút đơn (BR-99.4) |

## MH-39 Đơn nghỉ phép

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Tiêu đề, dòng dưới | `h1`, chữ | "Nghỉ phép"; "{n} đơn chờ duyệt" (thêm " · {Chi nhánh}" khi phạm vi một chi nhánh). `n` là `pendingCount` |
| 2 | Chờ duyệt | Chip bật tắt, kèm số | Lưu `?status=pending`; chỉ đơn chờ duyệt, không gồm "Hết hạn" |
| 3 | Sắp tới | Chip bật tắt | Lưu `?upcoming=1`; chỉ đơn có khoảng nghỉ chưa qua |
| 4 | Nhân viên | Chip có menu | "Tất cả" hoặc một người có cột lịch trong phạm vi; lưu `?staff=` (id tài nguyên) |
| 5 | Bảng đơn | `DataTable` | Cột bên dưới. Đơn chờ duyệt trước, rồi đơn khác theo ngày giảm dần (API #5) |
| 6 | Xem thêm | Phân trang | 50 đơn mỗi trang; chân bảng "{n} đơn" |
| 7 | Chú thích | Chữ | "Đơn chỉ duyệt được khi mọi lịch bị ảnh hưởng đã có cách xử lý (BR-11). Từ chối thì nhân viên nhận thông báo kèm lý do." |

Ô ở mục 5:

| Cột | Nội dung |
|---|---|
| Nhân viên | Ảnh chữ cái đầu (`sp-avatar--sm`) và tên hiển thị, là liên kết tới MH-40 của đơn |
| Thời gian | `Thứ Ba 10/11, cả ngày` hoặc `Thứ Bảy 14/11, 14:00–17:00`, số căn thẳng (`sp-num`); nhiều ngày `Thứ Ba 10/11 – Thứ Sáu 13/11, cả ngày` |
| Lý do | Chữ của người gửi (BR-99.10) |
| Lịch bị ảnh hưởng | Số, căn phải (`sp-table__num`); "–" ở đơn đã rút |
| Trạng thái | Badge: "Chờ duyệt" (`sp-badge--pending`), "Đã duyệt" (`sp-badge--confirmed`), "Từ chối" và "Đã rút" (`sp-badge--cancelled`), "Hết hạn" (`sp-badge--no-show`) |
| Gửi lúc | `dd/MM HH:mm` theo giờ chi nhánh của người nghỉ (`sp-num`) |
| (Thao tác) | Nút "Xử lý" (ghost) ở đơn chờ duyệt, có tên đầy đủ cho trình đọc màn hình ("Xử lý đơn nghỉ của Lan, Thứ Ba 10/11, cả ngày"). Đơn khác: để trống, bấm tên để xem |

### Trạng thái

| Trạng thái | Hiển thị |
|---|---|
| Có dữ liệu | Bảng như trên |
| Đang tải lần đầu | Khung bảng giữ nguyên chỗ, ba dòng xám; ba chip chưa bấm được |
| Đang tải lại khi đổi bộ lọc | Các dòng cũ mờ đi cho tới khi có dòng mới |
| Rỗng, chưa có đơn nào | Khi không lọc: "Chưa có đơn nghỉ nào." |
| Rỗng do bộ lọc | "Không có đơn nào khớp. Thử bỏ bộ lọc." kèm nút "Bỏ lọc" |
| Lỗi tải (5xx, mất mạng) | Dải báo ở đầu trang: "Chưa tải được dữ liệu, thử lại sau." kèm "Thử lại"; 5xx có `requestId` thì thêm "Mã lỗi: {requestId}" (BR-79) |
| Lỗi 429 | Dải báo "Thao tác quá nhanh, thử lại sau giây lát." |

### Điện thoại

Bảng thành danh sách thẻ (`cards`): tiêu đề "{Tên} · {Thời gian}", dòng phụ "{Lý do} · {n} lịch · {Gửi lúc}", badge trạng thái và mũi tên bên phải; bấm thẻ mở MH-40. Ba chip xuống dòng khi hết chỗ. Không cuộn ngang cả trang.

## MH-40 Xử lý lịch bị ảnh hưởng

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Đường dẫn | Breadcrumb | Nghỉ phép › "{Tên}, {dd/mm}" |
| 2 | Tiêu đề, dòng dưới, badge | `h1`, chữ, `sp-badge` | "{Tên} xin nghỉ {Thứ dd/mm}, {cả ngày \| HH:mm–HH:mm}"; "Lý do: {lý do} · gửi {dd/mm HH:mm}"; badge trạng thái đơn |
| 3 | Tiêu đề khối | `h2` | "{n} lịch bị ảnh hưởng · {m} đã xử lý"; chú thích "Khách để "Bất kỳ ai": đổi người không cần hỏi. Khách chọn đích danh: phải hỏi ý (BR-11)." |
| 4 | Tiến độ | `sp-progress` (`role="progressbar"`) | `aria-label` "Đã xử lý {m} trên {n} lịch" |
| 5 | Danh sách lịch | `AffectedList` | Mỗi lịch một dòng như bảng bên dưới; theo giờ |
| 6 | Thanh duyệt | `sp-savebar` | Chữ trạng thái; nút "Từ chối đơn" (ghost) và "Duyệt nghỉ" (primary) |

Một dòng lịch:

| Phần | Nội dung |
|---|---|
| Giờ | `HH:mm` giờ bắt đầu của lịch, `sp-num` |
| Tiêu đề | "{Khách} · {Dịch vụ (tên ngắn)}" kèm badge: "Bất kỳ ai" hoặc "Chọn đích danh {Tên người nghỉ}" |
| Dòng phụ | "{Ghế, giường…} · {tổng tiền}" và " · đã cọc {tiền}" khi cọc đã trả (`depositPaidVnd`, BR-102.35) |
| Dòng cách xử lý | Chữ theo bảng "Các trạng thái của một lịch" |
| Nút | Theo bảng "Các trạng thái của một lịch" |

Dưới 640px các nút xuống dòng dưới nội dung.

### Các trạng thái của một lịch

| Trạng thái (API) | Dòng cách xử lý | Nút |
|---|---|---|
| `unhandled`, khách "Bất kỳ ai", có người thay | "Gợi ý: {Tên} trống {HH:mm–HH:mm}{, Ghế 3 vẫn dùng được}" | "Cách khác", "Đổi sang {Tên}" (primary) |
| `unhandled`, khách chọn đích danh, có người thay | "Gợi ý: hỏi ý khách, đề nghị đổi sang {Tên} (trống {HH:mm–HH:mm}{, …})" | "Hủy và báo khách", "Cách khác", "Gửi email hỏi ý" (primary). Khách chưa có email: "Gửi email hỏi ý" khóa, thêm "Khách chưa có email. Gọi khách rồi ghi nhận." và nút "Ghi nhận khách đồng ý" |
| `unhandled`, không ai trống cùng giờ | "Không ai trống {HH:mm}: {lý do}. Gần nhất: {HH:mm} với {Tên}." (chữ đỏ, `sp-affected__fix--bad`) | "Hủy và báo khách", "Hỏi ý dời sang {HH:mm}, {Tên}" (primary); không có giờ dời thì chỉ "Hủy và báo khách" |
| `waiting` | "Đã gửi email hỏi ý {dd/mm HH:mm}, đề nghị {đổi sang {Tên} \| dời sang {HH:mm}, {Tên}}. Chờ trả lời đến {dd/mm HH:mm}; quá hạn thì gọi khách." | "Gọi khách", "Ghi nhận khách đồng ý", "Hoàn tác" |
| `overdue` | "Quá hạn trả lời. Gọi khách." (chữ đỏ) | "Gọi khách", "Ghi nhận khách đồng ý", "Hủy và báo khách", "Hoàn tác" |
| `declined` | "Khách không đồng ý {đổi sang {Tên} \| dời sang {HH:mm}}. Chọn cách khác." (chữ đỏ) | Như `unhandled` có gợi ý |
| `done` | "Đã đổi sang {Tên}, cùng giờ, {Ghế}"; "Khách đã đồng ý đổi sang {Tên}, cùng giờ"; "Đã dời sang {HH:mm}, {Tên}"; "Đã hủy, báo khách{; hoàn cọc {tiền} (BR-24)}" (phần trong ngoặc khi cọc đã trả) | "Hoàn tác" (`data-done`, nền `surface`) |

"Gọi khách" là liên kết `tel:` kèm tên cho trình đọc màn hình ("Gọi khách Chị Quyên"); không có số điện thoại thì ẩn. "Hoàn tác" gọi API #10.

### Thanh duyệt

| Trạng thái | Chữ | Nút |
|---|---|---|
| Còn lịch chưa xử lý | "Còn {k} lịch chưa xử lý. Duyệt được khi cả {n} lịch đã có cách xử lý." | "Duyệt nghỉ" khóa |
| Mọi lịch `done` | "Mọi lịch đã có cách xử lý. Duyệt nghỉ để áp dụng." | "Duyệt nghỉ" bấm được |
| Không có lịch bị ảnh hưởng | Khối lịch hiện "Không có lịch nào bị ảnh hưởng."; thanh "Duyệt nghỉ" bấm được | |
| Đơn của chính quản lý (`canDecide = false`) | "Đơn của bạn. Chủ cơ sở duyệt." | Không có nút |
| Đơn đã quyết | Không có thanh; khối "Đã duyệt" ("{n} lịch bị ảnh hưởng đã được xử lý khi duyệt.") hoặc "Đã từ chối" ("Lý do từ chối: {lý do}.") thay danh sách |

### Hộp thoại

| Hộp | Mở từ | Nội dung | Nút |
|---|---|---|---|
| Hủy lịch | "Hủy và báo khách" | "Hủy lịch {HH:mm} của {khách} và báo khách?" Có cọc đã trả: "Cơ sở hủy nên hoàn 100% cọc đã trả: {tiền} (BR-24)." Chưa trả cọc hay không cọc: "Lịch này chưa có cọc đã trả." | "Hủy và báo khách" (danger), "Đóng" |
| Cách khác | "Cách khác" | Ba lựa chọn đánh dấu một: "Đổi sang người khác, cùng giờ" (danh sách `candidates`: tên, "Trống, {Ghế}" hoặc lý do), "Dời giờ" (danh sách `moves`: giờ, người), "Hủy và báo khách". Chọn "Đổi sang" cho lịch cần hỏi ý hoặc "Dời giờ" thì sang hộp "Hỏi ý khách" | "Tiếp tục", "Đóng" |
| Hỏi ý khách | "Gửi email hỏi ý", "Hỏi ý dời sang…", "Ghi nhận khách đồng ý" ở lịch chưa hỏi | "Hỏi ý {khách}: đề nghị {đổi sang {Tên} \| dời sang {HH:mm}, {Tên}}." Hai lựa chọn: "Gửi email hỏi ý" (khóa khi chưa có email, kèm lý do); "Ghi nhận khách đã đồng ý" kèm ô ghi chú (bắt buộc, tối đa 200 ký tự) | "Gửi", "Đóng" |
| Ghi nhận khách đồng ý | "Ghi nhận khách đồng ý" ở lịch đã hỏi | Ô ghi chú (bắt buộc, "Ví dụ: khách đồng ý qua điện thoại lúc 10:15") | "Ghi nhận", "Đóng" |
| Từ chối đơn | "Từ chối đơn" | "Từ chối đơn nghỉ của {Tên}?" "Nhân viên nhận thông báo kèm lý do này." Ô "Lý do từ chối" (bắt buộc, tối đa 200 ký tự), lỗi "Nhập lý do để nhân viên biết." | "Từ chối đơn" (danger), "Đóng" |

### Kết quả duyệt và lỗi

| Tình huống | Hiển thị |
|---|---|
| Duyệt thành công (200) | Về danh sách; thông báo "Đã duyệt nghỉ của {Tên} {Thứ dd/mm}. {n} lịch đã được xử lý." |
| 409 `LEAVE_NOT_READY` | Tải lại đơn; thông báo "Còn {k} lịch chưa xử lý xong, chưa duyệt được."; dưới dòng cách xử lý của mỗi lịch trong `appointments` một dòng đỏ theo `reason`: `UNHANDLED` "Chưa có cách xử lý.", `AWAITING_CUSTOMER` "Đang chờ khách trả lời.", `DECLINED` "Khách không đồng ý. Chọn cách khác.", `HOLDING` "Có khách đang giữ chỗ lúc {HH:mm}. Thử lại sau vài phút."; dòng đó mất khi lịch có cách xử lý mới. Không điều hướng |
| 409 `LEAVE_HANDLING_FAILED` | Thông báo "{k} lịch không còn xử lý được theo cách đã chọn. Chọn lại cách xử lý rồi duyệt." Các lịch đó về `unhandled`, dòng cách xử lý bắt đầu bằng chữ đậm "Cách xử lý trước không còn áp được:" kèm lý do (`NOT_FREE`: "người đó không còn trống"; `UNSKILLED`: "người đó không làm được dịch vụ"; `CHANGED`: "lịch đã đổi") |
| 409 `LEAVE_HANDLING_INVALID` ở một lịch | Dải báo ở đầu hộp thoại (hoặc thông báo khi lưu từ nút của dòng), theo `reason`: `NOT_FREE` "Cách này không còn áp được vì người đó không còn trống. Chọn cách khác."; `UNSKILLED` "Cách này không còn áp được vì người đó không làm được dịch vụ. Chọn cách khác."; tải lại đơn |
| 409 `LEAVE_APPROVE_RETRY` | Thông báo "Có thao tác khác đang xử lý cùng lúc. Thử duyệt lại sau giây lát."; không tải lại, các cách xử lý còn nguyên |
| 409 `LEAVE_NOT_PENDING` | Tải lại đơn; khối "Đã duyệt", "Đã từ chối" hay "Đã hết hạn" thay danh sách, thông báo theo `leaveStatus`: "Đơn này đã được duyệt rồi.", "Đơn này đã bị từ chối rồi.", "Nhân viên đã rút đơn này.", "Đơn này đã hết hạn." |
| 409 `LEAVE_ENDED` | Tải lại đơn; khối "Đã hết hạn"; thông báo "Khoảng nghỉ của đơn đã qua, nên đơn không còn duyệt hay từ chối được." |
| 409 `LEAVE_OWN_REQUEST` | Tải lại đơn; thanh duyệt thành "Đơn của bạn. Chủ cơ sở duyệt."; thông báo "Bạn không xử lý được đơn của chính mình." |
| 409 `LEAVE_CONSENT_NOT_ASKED` | Dải báo trong hộp "Ghi nhận khách đồng ý": "Lịch này chưa gửi hỏi ý khách. Đã tải lại trạng thái mới."; tải lại đơn |
| 404 ở một lịch (lịch hay người thay không còn) | Dải báo trong hộp, hoặc thông báo: "Không tìm thấy lịch hoặc người này nữa. Đã tải lại danh sách."; tải lại đơn |
| 409 `LEAVE_NO_CUSTOMER_EMAIL`, `LEAVE_ASK_TOO_LATE` | Dải báo trong hộp "Hỏi ý khách": "Khách chưa có email. Gọi khách rồi ghi nhận." / "Còn quá ít thời gian để gửi email. Gọi khách rồi ghi nhận." |
| 404 | Trang "Không tìm thấy đơn này. Về danh sách nghỉ phép" |
| Đang tải, 5xx, 429 | Như MH-39 |

### Trợ năng

Danh sách lịch là `ul` với tên cho trình đọc màn hình ("Lịch bị ảnh hưởng"); mỗi nút có tên đầy đủ gồm giờ và khách. Hộp thoại bẫy tiêu điểm, đóng bằng phím Esc và trả tiêu điểm về nút đã mở. Vòng xoay và dải báo có `role="status"` hoặc `role="alert"`. Thanh tiến độ có `role="progressbar"`. Chữ trên nền sáng và tối đạt tương phản 4,5 : 1 (Playwright với axe, AC-539).

## MH-36 Xin nghỉ

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Tiêu đề, dòng dưới | `h1`, chữ | "Xin nghỉ"; "{Tên hiển thị} · quản lý duyệt sau khi xử lý xong lịch của bạn" |
| 2 | Ngày nghỉ | Nhóm `fieldset`, dải ngày (`sp-dates`), "Ngày khác" | Bảy ngày từ hôm nay; bấm một ngày rồi ngày thứ hai để chọn khoảng, ngày thứ ba bắt đầu lại. Dải không đánh dấu ngày chi nhánh đóng cửa, vì người xin nghỉ không đọc được giờ mở cửa; ngày đó vẫn chọn được (BR-99.8). "Ngày khác" mở hộp có hai ô ngày "Từ ngày", "Đến ngày", nút "Áp dụng"; ngày nhỏ nhất là hôm nay, lớn nhất hôm nay cộng 84 ngày; khoảng tối đa 14 ngày. Chữ hướng dẫn "Nghỉ nhiều ngày: chọn ngày đầu rồi ngày cuối." |
| 3 | Thời gian nghỉ | Nút chọn một (`sp-segmented`) | "Cả ngày" (mặc định), "Vài giờ". "Vài giờ" chỉ nhận một ngày: đang chọn nhiều ngày thì giữ ngày đầu và hiện "Nghỉ vài giờ chỉ chọn một ngày." |
| 4 | Từ, Đến | Hai ô chọn giờ | Chỉ khi "Vài giờ". Bước 15 phút, từ `00:00` đến `24:00`; mặc định `14:00` và `17:00` |
| 5 | Lý do | `textarea` 2 dòng, bộ đếm `{n}/200` | Chữ phụ "Quản lý và chủ cơ sở thấy lý do; khách không thấy." |
| 6 | Lịch bị ảnh hưởng | Khối (`sp-panel`) | Hiện khi đã chọn ngày: "{n} lịch của bạn trong {ngày \| những ngày} này" hoặc "Không có lịch nào bị ảnh hưởng"; chú thích "Quản lý sẽ đổi người hoặc hỏi ý khách trước khi duyệt (BR-11). Bạn không cần tự báo khách."; mỗi dòng "{HH:mm} · {Khách} · {Dịch vụ}" kèm badge "Chọn bạn" khi khách chọn đích danh; nhiều ngày thì thêm "{Thứ dd/mm} · " ở đầu. Không có số điện thoại (BR-99.19) |
| 7 | Gửi đơn | Nút chính, cao 48 | "Gửi đơn" |
| 8 | Đơn của bạn | Danh sách (`sp-panel`) | 5 đơn mới nhất: "{Thứ dd/mm}, {cả ngày \| HH:mm–HH:mm}", lý do, badge trạng thái. Đơn chờ duyệt có nút "Rút đơn" |

Kiểm trên máy và lỗi (sau lần bấm "Gửi đơn" đầu tiên, rồi kiểm lại khi sửa):

| Trường | Lỗi | Chữ |
|---|---|---|
| Ngày | Chưa chọn | "Chọn ngày nghỉ." |
| Từ, Đến | Đến không sau Từ | "Nhập giờ bắt đầu trước giờ kết thúc. Ví dụ: 14:00 đến 17:00." |
| Lý do | Rỗng; quá 200 ký tự | "Nhập lý do nghỉ."; "Lý do tối đa 200 ký tự." |
| API 409 `LEAVE_OVERLAP` | | Dưới ô ngày: "Bạn đã có đơn nghỉ trong khoảng này." |
| API 409 `LEAVE_DATE_PAST`, `LEAVE_DATE_TOO_FAR` | | Dưới ô ngày: "Ngày nghỉ đã qua." / "Chỉ xin nghỉ được trong 12 tuần tới." |
| API 400 | | Về đúng ô theo `errors[].field` |
| API 5xx, 429 | | Dải báo như MH-39 |

Gửi xong: thông báo "Đã gửi đơn nghỉ {Thứ dd/mm \| n ngày}. Quản lý sẽ xử lý các lịch bị ảnh hưởng.", xóa form, đơn hiện đầu "Đơn của bạn". "Rút đơn" mở hộp xác nhận "Rút đơn nghỉ {Thứ dd/mm}?" với nút "Rút đơn" và "Đóng"; thành công thì badge thành "Đã rút".

### Trạng thái

| Trạng thái | Hiển thị |
|---|---|
| Đang tải xem trước | Khối "Lịch bị ảnh hưởng" giữ chỗ, ba dòng xám |
| Chưa có đơn nào | Không có khối "Đơn của bạn" |
| Lỗi tải xem trước | Dải báo trong khối: "Chưa tải được lịch của bạn. Gửi đơn vẫn được." kèm "Thử lại" |
| Đang gửi | Nút "Gửi đơn" có vòng xoay, khóa |
| Thành viên không có cột lịch | Trang 403 trong khung |

### Điện thoại

Thiết kế cho 390 px (bản vẽ): một cột, dải ngày cuộn ngang được bằng bàn phím, nút "Gửi đơn" rộng hết khung, thanh tab dưới "Lịch của tôi · Xin nghỉ · Hoa hồng · Tài khoản" (đang ở "Xin nghỉ"). Từ 640 px trở lên khung cao tối đa 640.

### Trợ năng

Dải ngày là nhóm nút `aria-pressed` có tên "Ngày"; hộp "Ngày khác" bẫy tiêu điểm, đóng bằng Esc. Lỗi dưới ô gắn `aria-describedby`; bộ đếm lý do không đọc từng ký tự. Chữ đạt tương phản 4,5 : 1 (AC-546).

## MH-64 Khách trả lời đề nghị

Trang của khách, dùng khung của trang cơ sở ([T-16](../decisions/t16-tenant-subdomains.md)): đầu trang có tên và màu của cơ sở, không có thanh bên, không đăng nhập. Trang có `noindex`. Một khung ở giữa, rộng tối đa 480.

Trang có hai nguồn câu hỏi, đọc từ `source` của API #13: `leave` (đề nghị của nghỉ phép, các bảng dưới đây) và `desk` (lịch đã được lễ tân đổi người, mục "Câu hỏi của lịch lễ tân"). Khung, trạng thái, lỗi và trợ năng dùng chung.

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Tiêu đề | `h1` | `swap`: "Lịch của bạn cần đổi người"; `move`: "Lịch của bạn cần dời giờ" |
| 2 | Lịch hiện tại | Khối chữ | "{Thứ dd/mm} lúc {HH:mm} · {Dịch vụ} · {Người hiện tại}" |
| 3 | Đề nghị | Khối nổi (`sp-panel`) | `swap`: "{Tên} làm thay, cùng giờ {HH:mm}, giữ giá {tiền}."; `move`: "Dời sang {HH:mm}, {Tên}, giữ giá {tiền}." |
| 4 | Hạn trả lời | Chữ | "Vui lòng trả lời trước {HH:mm}, {Thứ dd/mm}. Sau thời hạn này tiệm sẽ gọi cho bạn; lịch không tự hủy." |
| 5 | Đồng ý | Nút chính | Gọi API #14 `agree` |
| 6 | Không đồng ý | Nút phụ (`ghost`) | Gọi API #14 `decline` |
| 7 | Liên hệ | Liên kết `tel:` | "Gọi {tên chi nhánh}: {số điện thoại}" |

Sau khi trả lời (khung đổi nội dung, giữ tiêu đề và mục 2):

| Trả lời | Chữ |
|---|---|
| Đồng ý | "Cảm ơn bạn. Tiệm đã ghi nhận bạn đồng ý. Lịch chỉ đổi khi tiệm xác nhận xong, bạn sẽ nhận thư báo." |
| Không đồng ý | "Tiệm đã ghi nhận. Tiệm sẽ liên hệ bạn để chọn cách khác." |

### Trạng thái

| `state` hoặc lỗi | Hiển thị |
|---|---|
| Đang tải | Khung giữ chỗ, ba dòng xám |
| `open` | Như bảng trên |
| `answered` | "Bạn đã trả lời: Đồng ý." hoặc "Bạn đã trả lời: Không đồng ý."; khi tiệm ghi nhận qua điện thoại: "Tiệm đã ghi nhận bạn đồng ý qua điện thoại." |
| `expired` | "Đã quá hạn trả lời. Tiệm sẽ gọi cho bạn." kèm số điện thoại; không có nút trả lời |
| `closed` | "Tiệm đã xử lý việc này. Bạn sẽ nhận thư báo." |
| 410 `REPLY_LINK_INVALID` | "Link không còn dùng được. Nếu bạn cần giúp, hãy liên hệ {tên cơ sở}." |
| 409 `REPLY_NOT_OPEN` khi bấm | Tải lại trạng thái và hiện theo `state` mới |
| 403 `TENANT_LOCKED` | Trang cơ sở tạm ngưng (MH-10) |
| 404 slug sai | Trang "Không tìm thấy cơ sở" (MH-10) |
| 5xx, mất mạng | Dải báo "Chưa tải được dữ liệu, thử lại sau." kèm "Thử lại"; 5xx thêm "Mã lỗi: {requestId}" (BR-79) |
| 429 | Dải báo "Thao tác quá nhanh, thử lại sau giây lát." |

Nút "Đồng ý" và "Không đồng ý" khóa và có vòng xoay trong lúc gửi, nên bấm hai lần chỉ gửi một lần.

### Câu hỏi của lịch lễ tân (`source = 'desk'`)

Lịch đã đổi sang người mới; khách xác nhận hoặc xin chọn lại giờ ([Lịch lễ tân](../features/front-desk.md), BR-100.42).

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Tiêu đề | `h1` | "Lịch của bạn đã đổi người" |
| 2 | Lịch hiện tại | Khối chữ | "{Thứ dd/mm} lúc {HH:mm} · {Dịch vụ} · {Người mới}" |
| 3 | Thay đổi | Khối nổi (`sp-panel`) | "Trước đó: {Người cũ}, {HH:mm}. Nay: {Người mới}, {HH:mm}, giữ nguyên giá." Giờ không đổi thì không nhắc giờ: "Trước đó: {Người cũ}. Nay: {Người mới}, giữ nguyên giá." Không nêu số tiền: #13 của nguồn này không trả giá |
| 4 | Hạn trả lời | Chữ | "Vui lòng trả lời trước {HH:mm}, {Thứ dd/mm}. Sau thời hạn này tiệm sẽ gọi cho bạn; lịch không tự hủy." |
| 5 | Đồng ý | Nút chính | Gọi API #14 `agree` |
| 6 | Chọn lại giờ | Nút phụ (`ghost`) | Gọi API #14 `reschedule` (lịch mang dấu "Khách muốn đổi giờ", BR-100.42), rồi hiện mục 8 |
| 7 | Liên hệ | Liên kết `tel:` | "Gọi {tên chi nhánh}: {số điện thoại}" |
| 8 | Chọn giờ mới | Nút chính, liên kết | Hiện sau khi chọn lại giờ, và khi mở lại link đã trả lời "Chọn lại giờ", với điều kiện `canReschedule` của #13 là `true`. Tới `/me/appointments/{appointmentId}?reschedule=1` (MH-18); chưa đăng nhập thì qua MH-16 rồi quay lại ([Khách tự đổi, hủy và không đến](../features/customer-changes.md#chọn-lại-giờ-sau-câu-hỏi-đổi-người-br-10137-đến-br-10142), BR-101.37, BR-101.38) |

Sau khi trả lời (khung đổi nội dung, giữ tiêu đề và mục 2):

| Trả lời | Chữ |
|---|---|
| Đồng ý | "Cảm ơn bạn. Tiệm đã ghi nhận bạn đồng ý." |
| Chọn lại giờ, `canReschedule` là `true` | "Tiệm đã ghi nhận bạn muốn đổi giờ. Lịch giữ nguyên cho tới khi bạn chọn giờ mới." kèm nút "Chọn giờ mới", dưới là "Hoặc gọi {tên chi nhánh}: {số điện thoại}." với liên kết `tel:`; dưới nút có dòng "Dùng email nhận thư này để đăng nhập. Lần đổi này không tính vào số lần đổi và xếp lại với {Người cũ}, người bạn đã chọn." |
| Chọn lại giờ, `canReschedule` là `false` | "Tiệm đã ghi nhận bạn muốn đổi giờ. Lịch giữ nguyên cho tới khi tiệm xếp lại với bạn. Hãy gọi {tên chi nhánh}: {số điện thoại}." kèm liên kết `tel:` |

Trạng thái theo bảng "Trạng thái", với các chữ riêng của nguồn này:

| `state` | Hiển thị |
|---|---|
| `answered` | "Bạn đã trả lời: Đồng ý." hoặc "Bạn đã trả lời: Chọn lại giờ." kèm số điện thoại chi nhánh khi chọn lại giờ (và nút "Chọn giờ mới" khi `canReschedule` là `true`); tiệm ghi nhận qua điện thoại: "Tiệm đã ghi nhận bạn đồng ý qua điện thoại."; khách đã tự chọn giờ mới (`answer = 'rescheduled'`): "Bạn đã chọn lại giờ. Lịch mới: {Thứ dd/mm} lúc {HH:mm}." |
| `expired` | "Đã quá hạn trả lời. Tiệm sẽ gọi cho bạn. Lịch giữ như đã đổi." kèm số điện thoại; không có nút trả lời và không có "Chọn giờ mới" (đổi giờ theo luật thường ở MH-18, BR-101.41) |
| `closed` | "Tiệm đã xử lý việc này. Cần giúp, hãy gọi {tên chi nhánh}: {số điện thoại}." |

### Điện thoại và trợ năng

Thiết kế cho điện thoại: hai nút xếp dọc, cao 48, rộng hết khung. Kết quả sau khi bấm nằm trong vùng `role="status"` để trình đọc màn hình đọc ngay. Trang dùng tiêu điểm ở tiêu đề khi tải; chữ đạt tương phản 4,5 : 1 ở nền sáng và tối (AC-546).

## Liên quan

- Nghiệp vụ: [Nghỉ phép](../features/leave.md); API: [Nghỉ phép](../api/leave.md)
- Màn hình liên quan: [Xếp ca](./shifts.md) (MH-38, ô "Nghỉ phép"), [Nhật ký thao tác](./audit-log.md) (MH-57, `leave.approved`, `leave.rejected`), [Lịch lễ tân](./front-desk.md) (nguồn `desk` của MH-64)
