---
title: Hoàn tiền (MH-34, MH-31)
description: Đặc tả màn Hoàn tiền (danh sách, bảng bên duyệt và từ chối, thử lại khoản kẹt) và phần hoàn tiền ở chi tiết hóa đơn (hộp yêu cầu hoàn tiền, trả lại buổi gói, khối các khoản hoàn, trạng thái đã hoàn).
---

| | MH-34 Hoàn tiền | Hoàn tiền ở MH-31 Hóa đơn |
|---|---|---|
| Route | `/app/[tenant]/refunds` (`?view=pending\|recent`, `?id=` mở bảng bên) | `/app/[tenant]/invoices/[id]`, `/app/[tenant]/invoices` |
| Người dùng | Lễ tân xem; quản lý, chủ cơ sở xem, duyệt, từ chối, thử lại; kỹ thuật viên: 403 | Lễ tân, quản lý, chủ cơ sở tạo yêu cầu; kỹ thuật viên: 403 |
| Mock | `/mock/toc-may/app/refunds` | `/mock/toc-may/app/invoices/{id}` |
| Bản vẽ | `design/screens/HoanTien.dc.html` | `design/screens/HoanTienTao.dc.html` (hộp yêu cầu), `HoaDonChiTiet.dc.html` |
| Mức | DS | Hộp và khối trong chi tiết hóa đơn |
| Trạng thái | **Đã chọn** | **Đã chọn** |

Nghiệp vụ: [Hoàn tiền](../features/refunds.md). API: [Hoàn tiền](../api/refunds.md). Khung chung theo [Danh sách màn hình](./index.md).

Cả hai nằm trong khung quản trị (thanh bên, chọn cơ sở và chi nhánh). Mục "Hoàn tiền" của thanh bên nằm sau "Hóa đơn", hiện cho lễ tân, quản lý, chủ cơ sở, kèm số khoản cần xử lý của chi nhánh đang chọn, gồm yêu cầu chờ duyệt và khoản hoàn bị kẹt (ẩn khi bằng 0), hỏi [#2](../api/refunds.md#2-số-cần-xử-lý) mỗi 60 giây và khi người dùng quay lại thẻ trình duyệt. Kỹ thuật viên không có mục này, mở thẳng thì thấy trang 403 chung của khung quản trị; tài khoản không thuộc cơ sở, kể cả người đã gỡ, thấy 404. Gói hết hạn chuyển về Gói Sapio, cơ sở bị khóa chuyển về trang khóa. Cả hai gói Sapio dùng được, kể cả hoàn về ví và trả lại buổi gói.

## Mock và web

| Phần | Ở mock | Ở web |
|---|---|---|
| Dữ liệu | Bộ nhớ, `MOCK_NOW` | [Hoàn tiền #1 đến #4](../api/refunds.md) |
| Tạo yêu cầu | Đổi tại chỗ | [#5](../api/refunds.md#5-tạo-yêu-cầu) với `idempotencyKey` sinh lúc mở hộp |
| Duyệt, từ chối | Đổi tại chỗ | [#6](../api/refunds.md#6-duyệt), [#7](../api/refunds.md#7-từ-chối); `REFUND_NOT_PENDING` tải lại |
| Hoàn về ví | Tách thật và tặng bằng `walletRefundSplit` của `packages/shared` | Máy chủ tách lúc duyệt; bảng bên hiện `preview` của [#3](../api/refunds.md#3-chi-tiết-một-khoản-hoàn) |
| Chuyển khoản | Duyệt xong là "Đã hoàn"; có một hàng mẫu "Chưa hoàn được" kèm "Thử lại" | Duyệt là "Đang hoàn", job `refund-pay` đặt "Đã hoàn"; lỗi hết 5 lần là "Chưa hoàn được"; "Thử lại" gọi [#8](../api/refunds.md#8-thử-lại) |
| Khoản hoàn tự động | Vài hàng mẫu, chỉ xem | Đọc từ #1, chỉ xem (thử lại được khi kẹt) |
| Trả lại buổi | Có | Có |
| Số cần xử lý ở thanh bên | Đếm trong bộ nhớ | #2 mỗi 60 giây |
| Hoàn gói | Ở MH-30, không có ở MH-34 | Ở MH-30 ([Gói liệu trình #13](../api/packages.md#13-hoàn-gói)) |
| Thu hồi hoa hồng | Không có | Không có; `refund.manual_approved` chưa có người đọc |

## Bản vẽ và đặc tả

Chỗ nào khác nhau thì theo đặc tả:

| Phần | Bản vẽ | Đặc tả (theo) | Vì sao |
|---|---|---|---|
| Dòng phụ của MH-34 | "… duyệt được (BR-28)" | "… duyệt được." | Câu hiển thị không mang mã quy tắc |
| Hàng hoàn gói ("Gói 10 lần gội sấy · dùng 3", Từ chối) | Có | Không có | Hoàn gói ghi nhận tại chỗ ở MH-30, không qua màn này (BR-106.28) |
| Badge của yêu cầu đã duyệt | "Đã duyệt" | "Đã hoàn" (tiền mặt, thẻ, ví, trả lại buổi), "Đang hoàn" (chuyển khoản chờ nhà cung cấp), "Chưa hoàn được" (nhà cung cấp lỗi hết lần) | Duyệt tiền mặt, thẻ, ví là xong ngay (BR-107.9, BR-107.10); chuyển khoản qua job (BR-107.11) |
| Lý do của khoản tự động | "Giờ đã có người đặt (BR-29)" | "Giờ đã có người đặt" | Câu hiển thị không mang mã quy tắc |
| Khối "Duyệt thì": dòng đầu | "Ghi bút toán đảo 80.000 ₫, hóa đơn thành "Đã hoàn"." | "Ghi hoàn 80.000 ₫ vào sổ, hóa đơn thành "{Đã hoàn một phần \| Đã hoàn}"." | Hoàn một phần không phải bút toán đảo nguyên vẹn (BR-107.14) |
| Khối "Duyệt thì": dòng hoa hồng | "Thu hồi hoa hồng của Lan: −8.000 ₫ vào kỳ 11/2026 đang mở (BR-42)." | Không có | Hoa hồng để sau |
| Khối "Duyệt thì": dòng nhật ký | "Ghi nhật ký thao tác (BR-63)." | "Ghi nhật ký thao tác." | Câu hiển thị không mang mã quy tắc |
| Bảng bên của khoản kẹt, khoản đang hoàn, khoản tự động | Không có | Có: "Chưa hoàn được" kèm "Thử lại"; "Đang hoàn"; "Hệ thống tự hoàn" | BR-107.11, BR-107.12, BR-102.36 |
| Hộp yêu cầu: "Hoàn từ khoản nào" | Ba ô chọn nhiều | Ba nút chọn một (`radio`) | Mỗi yêu cầu một khoản (BR-107.2) |
| Hộp yêu cầu: chữ phụ của khoản ví | "Trả lại vào ví: tiền thật 150.000 ₫, tiền tặng 50.000 ₫" | "Trả lại vào ví theo tỉ lệ tiền thật và tiền tặng của khoản" | Phần thật và tặng tính lúc duyệt theo số cộng dồn (BR-107.10) |
| Hộp yêu cầu: thứ tự ô và "Tối đa" | "Số tiền" (Tối đa 320.000 ₫) rồi "Cho dòng" | "Cho dòng" rồi "Số tiền" (Tối đa {số nhỏ hơn của khoản và dòng}) | Trần phụ thuộc cả khoản lẫn dòng (BR-107.4) |
| Hộp yêu cầu: chú dưới "Lý do" | "Bắt buộc. Quản lý thấy lý do khi duyệt (BR-28)." | "Bắt buộc. Quản lý thấy lý do khi duyệt." | Câu hiển thị không mang mã quy tắc |
| Nút "Yêu cầu hoàn tiền" ở chi tiết hóa đơn | Luôn bấm được | Khóa kèm chú khi không có khoản nào để hoàn hay đã hoàn hết | BR-107.3, BR-107.4 |
| Khối "Các khoản hoàn" ở chi tiết hóa đơn | Không có | Có | BR-107.20 |
| Nút "Trả lại buổi" ở dòng dùng buổi gói | Không có | Có | BR-107.16 |
| Badge "Đã hoàn một phần", "Đã hoàn" ở MH-31 | Có | Có, kèm bộ lọc "Trạng thái" | BR-107.20 |
| Dòng lịch sử "Hoa hồng của Mai ghi vào kỳ 11/2026" | Có | Không có | Hoa hồng để sau |

## MH-34 Hoàn tiền

`h1` "Hoàn tiền"; dòng phụ "{n} khoản cần xử lý · Chỉ quản lý và chủ cơ sở duyệt được." ("Không có khoản nào cần xử lý" khi n bằng 0). Thanh công cụ có hai chip: "Cần xử lý {n}" (mặc định, `view=pending`: yêu cầu chờ duyệt và khoản hoàn bị kẹt, mọi ngày) và "30 ngày gần đây" (`view=recent`). Chi nhánh lấy từ khung quản trị.

| # | Mục | Loại | Ghi chú |
|---|---|---|---|
| 1 | Bảng | `DataTable` | Cột Lúc tạo ("Hôm qua 19:40", "dd/mm HH:mm"), Khách và hóa đơn, Số tiền, Hoàn về, Lý do, Người tạo, Trạng thái. Bấm hàng mở bảng bên (hàng là nút, không có liên kết trong hàng) |
| 2 | Cột "Khách và hóa đơn" | Hai dòng | Dòng chính: tên khách ("Khách lẻ" khi không có; "Khách đặt online" ở hoàn cọc không có hồ sơ). Dòng phụ: yêu cầu tiền "{số hóa đơn} · {dòng}"; trả lại buổi "{gói} · buổi {n}/{tổng}"; khoản tự động "Cọc lịch {HH:mm} · khách hủy", "· cơ sở hủy", "· tiền về muộn", "{số hóa đơn} · tiền chuyển khoản về muộn", "Nạp ví · tiền về muộn", "Mua gói · tiền về muộn" |
| 3 | Cột "Số tiền" | Số | `{tiền}`; yêu cầu trả lại buổi ghi "Trả lại buổi" |
| 4 | Cột "Hoàn về" | Chữ | "Tiền mặt", "Thẻ", "Chuyển khoản", "Ví"; trả lại buổi "Buổi gói" |
| 5 | Cột "Người tạo" | Chữ | Tên người tạo; khoản tự động "Tự động" |
| 6 | Cột "Trạng thái" | `sp-badge` | "Chờ duyệt" (`pending`), "Đang hoàn" (`confirmed`), "Chưa hoàn được" (`no-show`), "Đã hoàn" (`completed`), "Từ chối" (`cancelled`); badge có chữ, không dùng màu làm tín hiệu duy nhất |
| 7 | Chân bảng | `sp-table-foot` | "{n} yêu cầu"; có `nextCursor` thì nút "Xem thêm" |

Trạng thái rỗng: `pending` "Không có khoản nào cần xử lý."; `recent` "Không có khoản hoàn nào trong 30 ngày gần đây." Điện thoại: mỗi khoản là một thẻ ("{khách} · {tiền}", "{giờ} · {hóa đơn hay gói} · {người tạo}", badge).

### Bảng bên

Bấm một hàng mở bảng bên (`aside`, rộng 340; điện thoại là trang phủ hết khung) và ghi `?id=` vào địa chỉ. Tiêu đề: yêu cầu `requested` "Hoàn {tiền} cho {khách}?" (trả lại buổi: "Trả lại buổi {n}/{tổng} cho {khách}?"); khoản khác "Hoàn {tiền} cho {khách}".

| # | Mục | Ghi chú |
|---|---|---|
| 1 | `dl` | "Hóa đơn" ({số} · {dòng} {thành tiền}, liên kết tới MH-31), "Đã thu" ({tiền} {phương thức}), "Đã hoàn trước đó" ({tiền}), "Hoàn về" (tiền mặt: "Tiền mặt, như lúc trả"; thẻ: "Thẻ, như lúc trả"; chuyển khoản: "Chuyển khoản về tài khoản đã trả"; ví: "Ví, tiền thật {x} và tiền tặng {y}" theo `preview.wallet`, hay theo `wallet` khi đã duyệt; trả lại buổi bỏ dòng "Đã thu" và "Đã hoàn trước đó"), "{Tên} tạo" (giờ), "{Tên} duyệt" hay "{Tên} từ chối" (giờ) khi đã xử lý, "Mã hoàn" (`providerRef`) khi chuyển khoản đã hoàn |
| 2 | "Lý do" | Lý do của người tạo; yêu cầu bị từ chối thêm "Ghi chú từ chối" |
| 3 | Khối "Duyệt thì" | Chỉ yêu cầu `requested`; danh sách ở bảng dưới |
| 4 | Ô "Ghi chú khi từ chối" | Chỉ với quản lý, chủ cơ sở và yêu cầu `requested`; "(bắt buộc nếu từ chối)"; đếm "{n}/200" |
| 5 | Nút | "Từ chối" (phụ), "Duyệt, hoàn {tiền}" (chính; trả lại buổi: "Duyệt, trả lại buổi"); bấm một lần khóa cả hai tới khi có kết quả |

Khối "Duyệt thì" (không mã quy tắc, không dòng về hoa hồng):

| Loại | Các dòng |
|---|---|
| Tiền mặt, thẻ | "Ghi hoàn {tiền} vào sổ, hóa đơn thành "{Đã hoàn một phần \| Đã hoàn}"." "Trả {tiền} {tiền mặt \| qua thẻ} tại quầy." "Ghi nhật ký thao tác." |
| Ví | "Ghi hoàn {tiền} vào sổ, hóa đơn thành "…"." "Ví của {khách} nhận lại {thật} tiền thật và {tặng} tiền tặng." "Ghi nhật ký thao tác." |
| Chuyển khoản | "Ghi hoàn {tiền} vào sổ, hóa đơn thành "…"." "Gửi lệnh hoàn {tiền} qua chuyển khoản. Lỗi thì yêu cầu ở lại "Chưa hoàn được" để thử lại." "Ghi nhật ký thao tác." |
| Trả lại buổi | "Trả lại buổi {n}/{tổng} của {gói}: doanh thu {tiền} của buổi bị đảo." "Gói còn {m} buổi." "Ghi nhật ký thao tác." |

Bảng bên của từng trạng thái:

| Trạng thái | Hiển thị |
|---|---|
| `requested`, quản lý hay chủ cơ sở | Khối "Duyệt thì", ô ghi chú, hai nút |
| `requested`, lễ tân | Không có ô ghi chú và nút; chú "Chỉ quản lý và chủ cơ sở duyệt được." |
| `approved`, chưa kẹt | "Đang hoàn qua chuyển khoản. Xong thì trạng thái tự đổi." Bảng bên hỏi [#3](../api/refunds.md#3-chi-tiết-một-khoản-hoàn) mỗi 5 giây, tạm dừng khi thẻ trình duyệt ẩn |
| `approved`, kẹt (`stuck`) | Dòng cảnh báo "Chưa hoàn được. Nhà cung cấp chưa nhận lệnh hoàn sau 5 lần thử." và nút "Thử lại" (quản lý, chủ cơ sở); lễ tân chỉ thấy dòng cảnh báo. Áp cho cả khoản hoàn cọc tự động |
| `done` | Dòng "{Tên} duyệt lúc {giờ}." kèm "Mã hoàn {mã}" khi chuyển khoản |
| `rejected` | "{Tên} từ chối lúc {giờ}: {ghi chú}." |
| Khoản tự động | "Hệ thống tự hoàn; không cần quản lý duyệt." |

Duyệt thành công: toast "Đã hoàn {tiền} cho {khách}." (trả lại buổi: "Đã trả lại buổi {n}/{tổng} cho {khách}."; chuyển khoản: "Đã duyệt. Đang hoàn {tiền} qua chuyển khoản."), đóng bảng bên, hàng đổi trạng thái, số chờ duyệt ở thanh bên và chip giảm 1. Từ chối thành công: toast "Đã từ chối yêu cầu hoàn của {khách}."

### Trạng thái khác và lỗi

| Tình huống | Hiển thị |
|---|---|
| Đang tải | Khung xám cho bảng |
| Kỹ thuật viên | Trang 403 chung của khung quản trị |
| 409 `REFUND_NOT_PENDING` | Toast "Yêu cầu này vừa được xử lý. Đã tải lại."; đọc lại bảng và bảng bên với trạng thái hiện tại; không tự gửi lại |
| 409 `REFUND_EXCEEDS_LIMIT` | Trong bảng bên: "Phần còn lại của khoản chỉ còn {maxVnd}. Từ chối yêu cầu này rồi tạo yêu cầu mới."; đọc lại |
| 409 `REFUND_SESSION_UNAVAILABLE` | Trong bảng bên theo `reason`: `package_refunded` "Gói đã được hoàn, không trả lại buổi được. Hãy từ chối yêu cầu này."; `already_returned` "Buổi này đã được trả lại."; `request_open` "Buổi này đã có yêu cầu trả lại khác đang chờ."; `not_a_session_line` "Dòng này không dùng buổi gói."; đọc lại |
| 409 `REFUND_NOT_STUCK` | Toast "Khoản này không cần thử lại."; đọc lại |
| 400 `VALIDATION_FAILED` ở `note` | Lỗi dưới ô ghi chú theo `errors` (`REQUIRED`, `TOO_LONG`) |
| 403 `FORBIDDEN` ở duyệt, từ chối, thử lại | "Chỉ quản lý và chủ cơ sở làm được việc này." |
| 404 `NOT_FOUND` | "Không tìm thấy khoản hoàn này." kèm nút "Về danh sách" |
| 402, 403 `TENANT_LOCKED` | Trang gói hết hạn hay trang tạm ngưng theo khung quản trị |
| 429 `RATE_LIMITED` | Giữ trạng thái, bỏ lần hỏi, hỏi lại sau `Retry-After` |
| 5xx, mất mạng | Dòng nhỏ "Chưa cập nhật được. Đang thử lại." kèm `requestId` với 5xx; lỗi khi bấm "Duyệt", "Từ chối" hay "Thử lại": toast kèm `requestId`, nút mở lại |

## Hoàn tiền ở MH-31 Hóa đơn

### Nút và hộp yêu cầu hoàn tiền

Chi tiết hóa đơn ([Hóa đơn](./invoices.md#chi-tiết)) có nút "Yêu cầu hoàn tiền" (phụ) cạnh "In", chỉ khi hóa đơn đã thu (`paid`, `partially_refunded`, `refunded`); hóa đơn chưa thu không có nút. Nút khóa kèm chú dưới tên nút khi `options.canRequest` là `false`: "Hóa đơn này không có khoản nào để hoàn." (chỉ trả bằng cọc hay tổng 0) hay "Đã hoàn hết hoặc đang chờ duyệt hết các khoản." Bấm nút đọc [Hoàn tiền #4](../api/refunds.md#4-khoản-hoàn-của-một-hóa-đơn) rồi mở hộp "Yêu cầu hoàn tiền · {số}" (`dialog`, rộng 480, ở mọi khổ):

| # | Mục | Ghi chú |
|---|---|---|
| 1 | "Hoàn từ khoản nào" | Các nút chọn một (`radio`), mỗi khoản một hàng: "{Phương thức} {tiền}" (ví dụ "Tiền mặt 320.000 ₫"); khoản đã hoàn một phần ghi "còn {tiền}". Chữ phụ: tiền mặt "Hoàn tiền mặt tại quầy"; thẻ "Hoàn lại thẻ tại quầy"; chuyển khoản "Hoàn qua chuyển khoản về tài khoản đã trả"; ví "Trả lại vào ví theo tỉ lệ tiền thật và tiền tặng của khoản". Khoản cọc khóa, chữ phụ "Cọc đã trừ vào dịch vụ đã làm; hoàn qua khoản khác"; khoản đã hoàn hết khóa, chữ phụ "Đã hoàn hết". Không chọn sẵn khi có hơn một khoản chọn được; chỉ một khoản thì chọn sẵn |
| 2 | "Cho dòng" | Ô chọn các dòng còn phần (`remainingVnd` lớn hơn 0), mỗi dòng "{dòng} · còn {tiền}"; dòng dùng buổi gói không có (dùng "Trả lại buổi") |
| 3 | "Số tiền" | Ô số, hậu tố ₫, nguyên từ 1; mặc định bằng trần; chú "Tối đa {tiền}" là số nhỏ hơn của khoản và dòng đang chọn |
| 4 | "Lý do" | Nhiều dòng, đếm "{n}/200"; bắt buộc; chú "Bắt buộc. Quản lý thấy lý do khi duyệt." |
| 5 | Chú cuối | "Yêu cầu chờ quản lý duyệt. Tiền chưa ra khỏi quầy cho tới lúc đó." |
| 6 | Nút | "Hủy" (phụ), "Gửi yêu cầu" (chính; khóa khi chưa đủ hay số ngoài khoảng) |

"Gửi yêu cầu" gửi [#5](../api/refunds.md#5-tạo-yêu-cầu) với `idempotencyKey` sinh lúc mở hộp; bấm lần hai khi chưa có kết quả gửi lại cùng khóa. Thành công: đóng hộp, toast "Đã gửi yêu cầu hoàn {tiền}." (quản lý, chủ cơ sở thêm liên kết "Mở Hoàn tiền"), khối "Các khoản hoàn" đọc lại.

| Mã hoặc tình huống | Hiển thị trong hộp |
|---|---|
| 409 `REFUND_EXCEEDS_LIMIT` | Dưới "Số tiền": "Phần còn lại chỉ còn {maxVnd}."; đọc lại #4, đổi trần |
| 409 `REFUND_PAYMENT_NOT_REFUNDABLE` | `deposit`: "Cọc đã trừ vào dịch vụ đã làm; hoàn qua khoản khác."; `not_collected`: "Khoản này chưa ghi sổ hay đã hủy, không hoàn được."; đọc lại #4 |
| 409 `REFUND_INVOICE_NOT_PAID` | "Hóa đơn chưa thu, chưa hoàn được."; đọc lại hóa đơn |
| 409 `IDEMPOTENCY_KEY_REUSED` | Sinh khóa mới, nhắc kiểm lại nội dung rồi gửi lại |
| 400 `VALIDATION_FAILED` | Lỗi dưới ô theo `errors` |
| 403 `FORBIDDEN` | "Bạn không có quyền tạo yêu cầu hoàn tiền." |
| 404 `NOT_FOUND` | "Không tìm thấy hóa đơn này." |
| 5xx, mất mạng | Toast kèm `requestId`; nút mở lại; gửi lại dùng cùng khóa |

### Trả lại buổi

Dòng dùng buổi gói của hóa đơn đã thu có nút "Trả lại buổi" (phụ, nhỏ; tên đọc được "Trả lại buổi của {dịch vụ}") ở chữ phụ "Buổi gói: {gói} · buổi {n}/{tổng}". Nút khóa theo `session.returnable` kèm chú: "Buổi này đã được trả lại." (`already_returned`), "Đang chờ duyệt trả lại buổi." (`request_open`), "Gói đã hoàn." (`package_refunded`). Dòng đã trả ghi thêm "Đã trả lại". Bấm nút mở hộp "Trả lại buổi · {gói}" (`dialog`, rộng 420):

| # | Mục | Ghi chú |
|---|---|---|
| 1 | Câu mở đầu | "Buổi {n}/{tổng} của {gói}. Được duyệt thì khách dùng lại được buổi này." Hộp không có số tiền hay số buổi còn; những số đó ở [bảng bên của MH-34](#bảng-bên) |
| 2 | Chú hết hạn | Khi `session.expired`: "Gói đã hết hạn. Gia hạn gói để khách dùng tiếp." |
| 3 | "Lý do" | Như hộp yêu cầu hoàn tiền |
| 4 | Chú cuối | "Yêu cầu chờ quản lý duyệt." |
| 5 | Nút | "Đóng" (phụ), "Gửi yêu cầu" (chính) |

Gửi [#5](../api/refunds.md#5-tạo-yêu-cầu) với `kind = 'session'`. Lỗi `REFUND_SESSION_UNAVAILABLE`: `already_returned` "Buổi này đã được trả lại."; `request_open` "Buổi này đã có yêu cầu trả lại đang chờ duyệt."; `package_refunded` "Gói đã được hoàn, không trả lại buổi được."; `not_a_session_line` "Dòng này không dùng buổi gói."; đọc lại #4. Thành công: toast "Đã gửi yêu cầu trả lại buổi."

### Khối "Các khoản hoàn"

Khi hóa đơn có ít nhất một khoản hoàn, chi tiết thêm khối "Các khoản hoàn" sau "Thanh toán" (hóa đơn chưa có khoản nào thì không có khối):

| # | Mục | Ghi chú |
|---|---|---|
| 1 | Bảng | Cột Giờ, Hoàn về, Số tiền, Dòng, Lý do, Người, Trạng thái. Yêu cầu tiền: "Tiền mặt" / "Thẻ" / "Chuyển khoản" / "Ví ({x} thật, {y} tặng)"; trả lại buổi: "Buổi gói", số tiền "Trả lại buổi", dòng "{gói} · buổi {n}/{tổng}". Người là người tạo (duyệt hay từ chối ghi ở dòng phụ "{Tên} duyệt lúc {giờ}", "{Tên} từ chối: {ghi chú}"). Trạng thái là badge như MH-34 |
| 2 | Chú | Yêu cầu chờ duyệt: "Yêu cầu chờ quản lý duyệt." kèm liên kết "Mở Hoàn tiền" cho quản lý và chủ cơ sở |

Khối "Tổng" thêm dòng "Đã hoàn" (−{`refundedVnd`}) khi lớn hơn 0. "Lịch sử" thêm: "{HH:mm} {Tên} yêu cầu hoàn {tiền}: {lý do}", "{HH:mm} {Tên} duyệt hoàn {tiền}", "{HH:mm} {Tên} từ chối yêu cầu hoàn {tiền}: {ghi chú}", "{HH:mm} Đã hoàn {tiền} qua chuyển khoản"; với trả lại buổi: "… yêu cầu trả lại buổi {n}/{tổng} của {gói}", "… duyệt trả lại buổi …", "… từ chối yêu cầu trả lại buổi …". Bản in có dòng "Đã hoàn" ở phần tổng, không có khối "Các khoản hoàn" và "Lịch sử".

### Danh sách và bộ lọc

Chip "Trạng thái" của danh sách ([Hóa đơn](./invoices.md#danh-sách)) có thêm "Đã hoàn một phần" và "Đã hoàn" (giá trị `status=partially_refunded`, `refunded`); bộ lọc "Đã thu" (`paid`) không gồm hóa đơn đã hoàn. Badge: "Đã hoàn một phần" (`confirmed`), "Đã hoàn" (`checked-in`). Mục "Mở hóa đơn" ở bảng chi tiết lịch ([Lịch lễ tân](./front-desk.md#bảng-chi-tiết)) hiện ở cả ba trạng thái đã thu.

## Điện thoại và trợ năng

- 390×844: MH-34 là thẻ, bảng bên là trang phủ hết khung; hộp yêu cầu, hộp trả lại buổi rộng hết chiều ngang trừ lề; khối "Các khoản hoàn" là thẻ.
- Kết quả duyệt, từ chối, thử lại, trạng thái mới đọc qua vùng `role="status"`; hộp và bảng bên là `dialog` hay `aside` có tiêu đề, tiêu điểm vào tiêu đề và trả về nút mở; nút có tên đọc được ("Yêu cầu hoàn tiền của HĐ-0187", "Trả lại buổi của Gội sấy", "Thử lại hoàn {tiền}"); các lựa chọn khoản là `radio` trong một `fieldset` có chú thích; chữ đạt tương phản 4,5 : 1 ở nền sáng và tối; badge có chữ. Không câu hiển thị nào có mã quy tắc.

## Liên quan

- Nghiệp vụ: [Hoàn tiền](../features/refunds.md); API: [Hoàn tiền](../api/refunds.md)
- Màn khác: [Hóa đơn](./invoices.md) (MH-29, MH-31), [Gói liệu trình](./packages.md) (hoàn gói, buổi gói), [Đặt cọc và hoàn cọc](./deposit.md)
- Quyết định: [D-14](../decisions/d14-confirm-and-free-slot-patterns.md)
- Bản vẽ: `design/screens/HoanTien.dc.html`, `HoanTienTao.dc.html`, `HoaDonChiTiet.dc.html`
