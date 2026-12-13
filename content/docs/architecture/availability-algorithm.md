---
title: Thuật toán tính giờ trống (BT1)
description: Bài toán, mô hình dữ liệu, mã giả, 15 ví dụ tính tay cho salon tóc và spa, thuật toán vét cạn đối chứng cho E1.
---

> **Đã chốt 08/11/2026** cùng màn MH-45. Quy tắc tương ứng: BR-50 đến BR-59. Trang này là đầu vào cho `packages/scheduling-core` ở giai đoạn 3.

## 1. Bài toán

Cho một chi nhánh, một ngày và **một mục đặt lịch** (một biến thể dịch vụ cho một khách, có thể kèm nhân viên khách chọn). Tìm mọi **giờ bắt đầu** mà khách được phép chọn. Mỗi giờ phải kèm một **phương án gán**: tài nguyên cụ thể nào làm từng phần.

Giờ bắt đầu hợp lệ khi đồng thời thỏa:

- Phần khách thấy nằm trong giờ mở cửa của chi nhánh. Ngày đặc biệt thay giờ thường lệ (BR-02).
- Mỗi loại tài nguyên mà dịch vụ cần có ít nhất một tài nguyên rảnh trong **mọi** khoảng nó bị chiếm, kể cả lúc chuẩn bị và dọn dẹp (BR-04).
- Đoạn chờ không chiếm nhân viên, nhưng vẫn chiếm ghế, giường, phòng (BR-05). Không có hai đoạn `hold`/`active` chồng nhau trên cùng một tài nguyên (BR-01).
- Nhân viên có kỹ năng làm dịch vụ (BR-03). Đặt online thì nhân viên phải bật "nhận đặt online". Khách chọn đích danh thì chỉ xét người đó (BR-14).
- Giờ bắt đầu không sớm hơn `now + X` giờ và không xa hơn `now + Y` ngày (BR-06).
- Giữ chỗ đã hết hạn (`expiresAt ≤ now`) coi như không có, kể cả khi job dọn chưa chạy (BR-07).

Phần mở rộng (chuỗi dịch vụ nối tiếp, đặt nhóm) ở [mục 6](#6-mở-rộng-chuỗi-dịch-vụ-và-đặt-nhóm).

## 2. Mô hình

### 2.1. Thời gian

- Lõi dùng **phút tính từ mốc Unix (UTC)**, số nguyên. Đổi sang giờ địa phương chỉ ở rìa: khi dựng giờ mở cửa, ca và lưới giờ, và khi trả kết quả. Cách này vẫn tránh được DST như T-05 muốn. Nó còn tính được ca qua nửa đêm và một yêu cầu trải nhiều ngày ([mục 7](#7-đã-chốt), ý F).
- Mọi khoảng là nửa mở `[start, end)`. Hai khoảng chạm nhau (`[9:00, 9:45)` và `[9:45, 10:30)`) không chồng nhau.
- Trong trang này, giờ viết theo giờ Việt Nam cho dễ đọc.

### 2.2. Dịch vụ: các đoạn theo một gốc

Một biến thể dịch vụ là dãy đoạn liên tiếp tính từ **gốc** `t0` (đầu đoạn đầu tiên). Mỗi đoạn có:

- loại: `prep` (chuẩn bị), `work` (làm) hoặc `wait` (chờ);
- thời lượng;
- tập loại tài nguyên bị chiếm, ít nhất một loại. Đoạn `work` có loại nhân viên, đoạn `wait` không có (BR-94.26).

Dãy đoạn hợp lệ khi có ít nhất một đoạn `work`; `prep` chỉ ở đầu và liền sau là `work`; `wait` nằm giữa hai đoạn `work` (BR-94.23 đến 94.25).

Ngoài ra, mỗi loại tài nguyên có một thời gian **dọn sau khi dùng** `c_k`. Việc dọn bắt đầu ngay khi đoạn cuối dùng loại đó kết thúc, không chờ cả dịch vụ xong (BR-52). Nhờ vậy bồn ngâm được rửa trong lúc khách còn xông hơi.

Từ đó tính được:

- `prepLen`: thời lượng đoạn `prep` ở vị trí đầu, 0 nếu không có (BR-94.23).
- **Phần khách thấy** `[prepLen, visibleEnd)`, với `visibleEnd` là cuối đoạn `work` cuối cùng. Giờ khách thấy `T = t0 + prepLen`.
- **Mẫu chiếm dụng** của loại `k`: `O_k = normalize(các đoạn dùng k ∪ [lastEnd_k, lastEnd_k + c_k))`. Đây là danh sách khoảng tương đối so với `t0`.

**Ví dụ: Nhuộm ngắn của Tóc Mây** (theo bảng MH-45)

| Đoạn | Loại | Phút từ gốc | Chiếm |
|---|---|---|---|
| Pha thuốc | prep | 0–15 | Thợ |
| Bôi thuốc | work | 15–45 | Thợ, Ghế cắt |
| Chờ lên màu | wait | 45–90 | Ghế cắt |
| Xả thuốc, gội | work | 90–105 | Thợ, Giường gội |
| Sấy, tạo kiểu | work | 105–120 | Thợ, Ghế cắt |
| Dọn ghế | (dọn Ghế cắt 10′) | 120–130 | Ghế cắt |

- `prepLen = 15`, phần khách thấy `[15, 120)`, tức 1 giờ 45.
- `O_Thợ = [0,45) ∪ [90,120)`
- `O_Ghế = [15,90) ∪ [105,130)`
- `O_Gội = [90,105)`

**Ví dụ: Ngâm bùn, xông hơi của Spa Lá Sen**

| Đoạn | Loại | Phút từ gốc | Chiếm |
|---|---|---|---|
| Ngâm bùn | work | 0–30 | Nhân viên, Bồn ngâm |
| Xông hơi | wait | 30–75 | Phòng xông |
| Thoa dưỡng thể | work | 75–90 | Nhân viên |
| Rửa bồn | (dọn Bồn 10′) | 30–40 | Bồn ngâm |
| Dọn phòng xông | (dọn Phòng xông 5′) | 75–80 | Phòng xông |

- `prepLen = 0`, phần khách thấy `[0, 90)`.
- `O_NV = [0,30) ∪ [75,90)`
- `O_Bồn = [0,40)`
- `O_Xông = [30,80)`

Biến thể nào được dùng thì đã chọn xong trước khi gọi thuật toán: khách tự chọn (BR-13).

### 2.3. Tài nguyên: thời gian rảnh

Với mỗi tài nguyên `r`:

- **Khả dụng** `avail_r`:
  - Nhân viên: giờ của nhân viên trong ngày (`staffHours`, [BR-96.8](../features/shifts.md#quy-tắc)) trừ khoảng nghỉ của mọi đơn nghỉ `pending` hoặc `approved` của người đó chồng lên ngày ([BR-99.13, BR-99.14](../features/leave.md#giờ-trống-br-9913-đến-br-9916)). Đơn chờ duyệt chỉ chặn tìm giờ và giữ chỗ mới: lịch đã có của người đó vẫn nằm trong `busy_r`, và giữ chỗ lập trước khi gửi đơn vẫn xác nhận được vì xác nhận không tính lại giờ trống. Khoảng nghỉ đổi sang phút từ mốc Unix ở rìa như mục 2.1, nửa mở `[từ, đến)`. Ngày **đã xếp ca** (chi nhánh có dòng `rota_days` cho ngày đó): các khung ca của người đó, và người không có khung là nghỉ. Ngày **chưa xếp ca** (không có dòng `rota_days`): giờ mở cửa của ngày, cho mọi nhân viên nhận khách của chi nhánh. Ngày đóng cửa: rỗng.
  - Tài nguyên khác: giờ mở cửa trừ thời gian tạm ngưng (bảo trì).
- **Bận** `busy_r`: các `resourceBooking` của `r` có trạng thái `active`, cộng các `hold` còn hạn (`expiresAt > now`).
- **Rảnh** `free_r = subtract(avail_r, busy_r)`.

Gợi ý đổi người và dời giờ của [Nghỉ phép](../features/leave.md#cách-xử-lý-từng-lịch-br-9920-đến-br-9928) (BR-99.21, BR-99.22) dùng đúng đầu vào này, với `busy_r` đã bỏ các đặt chỗ của lịch đang xử lý và thêm các đặt chỗ sau các cách đã chọn cho lịch khác của cùng đơn; khoảng nghỉ của chính đơn đang xử lý vẫn được trừ.

Mỗi tài nguyên thuộc đúng một loại. Trong một mục, mỗi loại dùng **đúng một tài nguyên suốt mục đó**: cùng một thợ, cùng một ghế ([mục 7](#7-đã-chốt), ý A).

Ca không bị cắt theo giờ mở cửa: ca được bắt đầu trước giờ mở cửa và kết thúc sau giờ đóng cửa (BR-54, BR-96.7). Giờ mở cửa giới hạn phần khách thấy ở bước 1 của mục 3. Ca không qua nửa đêm (BR-96.6), nên ca của một nhân viên trong một ngày là một đến ba khoảng nửa mở `[từ, đến)` trong ngày đó; đổi sang phút từ mốc Unix ở rìa như mục 2.1.

### 2.4. Phép "vừa" (fit)

Gốc `t` đặt được khoảng tương đối `[a, b)` vào khoảng rảnh `[u, v)` khi `u ≤ t + a` và `t + b ≤ v`, tức `u − a ≤ t ≤ v − b`.

```
erode(free, [a, b)) = ∪ { [u − a, v − b] : [u, v) ∈ free, v − u ≥ b − a }   // tập gốc, đầu cuối tính cả
fit(free, O)        = ∩ { erode(free, x) : x ∈ O }                          // gốc mà mọi khoảng của O đều vừa
```

Tập gốc là khoảng **đóng** hai đầu, khác với khoảng thời gian. Trong code nên biểu diễn bằng nửa mở `[u − a, v − b + 1)` trên phút nguyên, để dùng lại `intersect` và `union` đã có.

## 3. Thuật toán

```
findSlots(req):                        // now = req.now
  v = req.variant
  P = prepLen(v)

  // 1. Giờ mở cửa giới hạn phần khách thấy (BR-02)
  F = fit(openHours(req.branch, req.day), { [P, visibleEnd(v)) })

  // 2. Từng loại tài nguyên, độc lập với nhau
  for k in resourceTypes(v):
    O_k = occupation(v, k)
    R_k = eligible(k, req)             // kỹ năng, nhận đặt online, người khách chọn
    for r in R_k:
      free_r = subtract(avail_r, active_r ∪ { h ∈ holds_r : h.expiresAt > now })
      Fit[r] = fit(free_r, O_k)
    F = intersect(F, union(Fit[r] for r in R_k))
    if F empty: return []

  // 3. Chính sách đặt trước (BR-06), quy về gốc
  F = intersect(F, [now + X − P, now + Y − P])

  // 4. Lưới giờ theo đồng hồ địa phương (bước g, mặc định 15′)
  slots = []
  for T in grid(req.day, g) where T − P ∈ F:
    assign = { k: pick({ r ∈ R_k : T − P ∈ Fit[r] }) for k in resourceTypes(v) }
    slots.push({ start: T, assignment: assign })
  return slots
```

**Vì sao xét từng loại riêng được:** mỗi tài nguyên thuộc một loại, và mỗi loại chỉ dùng một tài nguyên trong mục. Nên chọn ghế không ảnh hưởng tới chọn thợ. Gốc `t` đặt được cả mục khi và chỉ khi mỗi loại có ít nhất một tài nguyên vừa ở `t`. Điều này không còn đúng khi đặt nhiều mục cùng lúc ([mục 6](#6-mở-rộng-chuỗi-dịch-vụ-và-đặt-nhóm)).

**`pick` (phân công "Bất kỳ ai"), đề xuất ([mục 7](#7-đã-chốt), ý E):**
- Nhân viên: chọn cấp thấp nhất trước, vì khách trả giá cấp thấp nhất. Hòa thì chọn người có ít phút bận nhất trong ngày, hòa nữa thì theo thứ tự trong danh sách.
- Tài nguyên khác: theo thứ tự (Ghế 1 trước Ghế 2).

**Độ phức tạp:** mỗi tài nguyên tốn `O(|free_r| · |O_k|)` cho phép vừa. Một ngày có vài chục tài nguyên, mỗi tài nguyên vài chục khoảng rảnh, mẫu chiếm dụng dưới 5 khoảng. Một lần gọi dưới 1 ms, không cần chỉ mục hay bộ nhớ đệm.

**Lễ tân xếp tay:** giờ lệch lưới (09:05) được kiểm bằng chính `Fit[r]`. Lưới chỉ áp cho trang khách.

**Gợi ý giờ gần nhất khi trùng (BT2):** khi giữ chỗ bị exclusion constraint chặn hoặc kiểm lại thấy giờ không còn, tính lại giờ trống của cùng ngày, cùng chế độ và trả 3 giờ gần giờ khách chọn nhất ([BR-97.13](../features/booking.md#giữ-chỗ-br-979-đến-br-9717)).

## 4. Mười ví dụ tính tay

### Bối cảnh A: Salon Tóc Mây, Thứ Bảy 07/11/2026

- Giờ mở cửa 08:00–12:00 và 13:30–20:00. Lưới 15′.
- `now` = 20:00 ngày 06/11, trừ khi ví dụ ghi khác. Đặt trước ít nhất 2 giờ, xa nhất 30 ngày.
- Nhân viên:

  | Thợ | Cấp | Ca | Kỹ năng |
  |---|---|---|---|
  | Mai | Thợ chính | 08:00–17:00 | Cắt, Nhuộm, Gội sấy |
  | Lan | Thợ | 12:00–20:00 | Cắt, Nhuộm, Gội sấy |
  | Hùng | Thợ chính | 08:00–20:00 | Cắt, Gội sấy (không Nhuộm) |

- Tài nguyên khác: Ghế 1, Ghế 2, Giường gội 1, rảnh theo giờ mở cửa.
- Dịch vụ:
  - **Cắt ngắn:** `[0,45)` Thợ + Ghế.
  - **Nhuộm ngắn:** như mục 2.2.
  - **Gội sấy:** `[0,30)` Thợ + Gội.

Các khoảng gốc dưới đây là khoảng đóng (mục 2.4). `T` là giờ khách thấy.

### VD1. Cắt ngắn, "Bất kỳ ai", ngày trống

- Thợ, `O = [0,45)`:
  - Mai `[08:00, 16:15]`, Lan `[12:00, 19:15]`, Hùng `[08:00, 19:15]`.
  - Hợp lại: `[08:00, 19:15]`.
- Ghế (cả hai ghế như nhau): `[08:00, 11:15] ∪ [13:30, 19:15]`.
- Giờ mở cửa cho phần khách thấy: giống Ghế.
- **Kết quả:** 08:00…11:15 (14 giờ) và 13:30…19:15 (24 giờ). Không có giờ nào trong khoảng 11:30–13:15, vì tiệm nghỉ trưa (BR-02).

### VD2. Cắt ngắn, chọn Mai, Mai đã có lịch 09:00–09:45 ở Ghế 1

- Mai rảnh `[08:00, 09:00) ∪ [09:45, 17:00)`. Với `[0,45)`: `[08:00, 08:15] ∪ [09:45, 16:15]`.
- Ghế 2 rảnh cả ngày, nên Ghế không làm mất giờ nào.
- **Kết quả:** 08:00, 08:15, rồi 09:45…11:15, rồi 13:30…16:15 (21 giờ).
- 08:15 hợp lệ vì `[08:15, 09:00)` chỉ chạm lịch 09:00, không chồng. 08:30 thì không: `[08:30, 09:15)` chồng lên lịch 09:00.

### VD3. Nhuộm ngắn, chọn Mai: thợ nhận khách khác trong lúc chờ

Mai có lịch Cắt 09:30–10:15 ở Ghế 2. Mai rảnh `[08:00, 09:30) ∪ [10:15, 17:00)`.

- **Thợ (Mai):**
  - `[0,45)` cho `[08:00, 08:45] ∪ [10:15, 16:15]`.
  - `[90,120)` cho `[06:30, 07:30] ∪ [08:45, 15:00]`.
  - Giao lại: `{08:45} ∪ [10:15, 15:00]`.
- **Ghế (Ghế 1 rảnh cả ngày):**
  - `[15,90)` cho `[07:45, 10:30] ∪ [13:15, 18:30]`.
  - `[105,130)` cho `[06:15, 09:50] ∪ [11:45, 17:50]`.
  - Giao lại: `[07:45, 09:50] ∪ [13:15, 17:50]`.
- **Gội** `[90,105)`: `[06:30, 10:15] ∪ [12:00, 18:15]`.
- **Giờ mở cửa** cho `[15,120)`: `[07:45, 10:00] ∪ [13:15, 18:00]`.
- **Giao tất cả:** gốc `{08:45} ∪ [13:15, 15:00]`. **Kết quả:** 09:00, rồi 13:30…15:15 (9 giờ).

Giải thích: với giờ 09:00, Mai bận 08:45–09:30 (pha, bôi thuốc). Mai rảnh 09:30–10:15 đúng lúc khách chờ lên màu, nên làm được lịch cắt. Mai quay lại 10:15–10:45 để gội và sấy. Lịch cắt phải ngồi Ghế 2, vì Ghế 1 vẫn giữ cho khách nhuộm suốt lúc chờ (BR-05).

Giờ 09:15 thì không được: Mai phải bận 09:00–09:45, chồng lên lịch cắt.

### VD4. Nhuộm ngắn, chọn Mai, ngày trống: đoạn chuẩn bị chặn giờ sớm nhất

- **Thợ (Mai):**
  - `[0,45)` cho `[08:00, 16:15]`.
  - `[90,120)` cho `[06:30, 15:00]`.
  - Giao lại: `[08:00, 15:00]`.
- Giờ mở cửa cho phép gốc từ 07:45, tức khách vào lúc 08:00.
- Nhưng gốc 07:45 cần Mai pha thuốc từ 07:45, trước ca của Mai. Nên giờ sớm nhất là **08:15**.
- Nếu ca Mai bắt đầu 07:45 thì 08:00 hợp lệ: chuẩn bị được phép trước giờ mở cửa, vì khách không có mặt ([mục 7](#7-đã-chốt), ý C).

### VD5. Nhuộm ngắn, chọn Mai, buổi sáng: dọn dẹp phải xong trước giờ đóng cửa

Vẫn là ngày trống như VD4.

- Giờ mở cửa buổi sáng cho phép gốc tới 10:00, tức `T` tới 10:15: khách xong lúc 12:00.
- Ghế phải dọn xong trước 12:00: `t0 + 130 ≤ 12:00`, nên `t0 ≤ 09:50`, tức `T ≤ 10:05`. Trên lưới là **10:00**.
- **Kết quả buổi sáng:** 08:15…10:00 (8 giờ). 10:15 bị loại chỉ vì 10 phút dọn ghế.
- Nếu không có dọn dẹp, 10:15 hợp lệ ([mục 7](#7-đã-chốt), ý B).

### VD6. Nhuộm ngắn, chọn Mai: giường gội là nút thắt

Giường gội 1 đã có lịch Gội sấy 10:00–10:30 (Hùng làm).

- Gội rảnh `[08:00, 10:00) ∪ [10:30, 12:00) ∪ …`. Với `[90,105)` buổi sáng: `[06:30, 08:15] ∪ [09:00, 10:15]`.
- Giao với Thợ `[08:00, 15:00]`, Ghế `[07:45, 09:50]` và giờ mở cửa `[07:45, 10:00]`: gốc `[08:00, 08:15] ∪ [09:00, 09:50]`.
- **Kết quả buổi sáng:** 08:15, 08:30, 09:15, 09:30, 09:45, 10:00.
- So với VD5, mất 08:45 và 09:00: lúc khách cần gội (10:00–10:15, 10:15–10:30), giường đang bận. Thợ và ghế đều rảnh nhưng vẫn không đặt được.

### Bối cảnh B: Spa Lá Sen, Thứ Bảy 07/11/2026

- Giờ mở cửa 08:00–18:00. Thảo và Ngân làm ca 08:00–18:00, đều có kỹ năng Ngâm bùn, xông hơi.
- Tài nguyên: Bồn 1, Bồn 2, Phòng xông 1, Phòng xông 2.
- Dịch vụ: Ngâm bùn, xông hơi như mục 2.2.

### VD7. Phòng xông là nút thắt

Phòng xông 1 bận 09:30–10:30, Phòng xông 2 bận 10:00–11:00 (hai khách khác đang xông). Nhân viên và bồn rảnh.

- **Phòng xông** `[30,80)`:
  - Phòng xông 1: `[07:30, 08:10] ∪ [10:00, 16:40]`.
  - Phòng xông 2: `[07:30, 08:40] ∪ [10:30, 16:40]`.
  - Hợp lại: `[07:30, 08:40] ∪ [10:00, 16:40]`.
- **Nhân viên:** `[08:00, 16:30]`. **Bồn:** `[08:00, 17:20]`. **Giờ mở cửa** cho `[0,90)`: `[08:00, 16:30]`.
- **Kết quả:** 08:00, 08:15, 08:30, rồi 10:00…16:30.
- 08:45…09:45 bị loại dù nhân viên và bồn rảnh. Ví dụ giờ 08:45 cần phòng xông 09:15–10:05: phòng 1 bận từ 09:30, phòng 2 bận từ 10:00.

### VD8. Rửa bồn song song với lúc xông

Chỉ có Bồn 1, hai phòng xông rảnh. Khách A ngâm bùn lúc 09:00 ở Bồn 1 với Thảo:

- Bồn 1 bận `[09:00, 09:40)`: ngâm, rồi rửa bồn.
- Phòng xông 1 bận `[09:30, 10:20)`.
- Thảo bận `[09:00, 09:30) ∪ [10:15, 10:30)`.

Tính cho khách B:

- **Bồn** `[0,40)`: `[08:00, 08:20] ∪ [09:40, 17:20]`.
- **Phòng xông 2:** `[07:30, 16:40]`. **Ngân:** `[08:00, 16:30]`.
- **Kết quả:** 08:00, 08:15, rồi 09:45…16:30.
- Khách B vào bồn lúc 09:45 trong khi khách A còn đang xông. Nếu dọn dẹp là đoạn cuối của cả dịch vụ, Bồn 1 sẽ bận tới 10:40 và khách B phải đợi tới 10:45. Đây là lý do tách dọn dẹp theo từng loại tài nguyên (BR-52).

### VD9. Đặt trước tối thiểu và giữ chỗ hết hạn (bối cảnh A)

`now` = 10:20 ngày 07/11. Khách đặt Cắt ngắn, "Bất kỳ ai".

- Lịch thật: Mai + Ghế 2, 13:30–14:15.
- Giữ chỗ H1: Lan + Ghế 1, 13:30–14:15, hết hạn 10:25. Còn hạn, nên tính là bận.
- Giữ chỗ H2: Hùng + Ghế 1, 14:15–15:00, hết hạn 10:10. Đã hết hạn, nên bỏ qua dù job dọn chưa chạy (BR-07).

Tính:

- Đặt trước ít nhất 2 giờ: `T ≥ 12:20`. Buổi sáng không còn giờ, chiều mở 13:30.
- Ghế 1 bận 13:30–14:15 (H1), Ghế 2 bận 13:30–14:15. Nên 13:30, 13:45, 14:00 hết ghế.
- **Kết quả:** 14:15…19:15. Ở 14:15 hệ thống gán Ghế 1 (H2 không còn), thợ theo `pick`.
- Nếu khách mở trang lúc 10:26, H1 đã hết hạn và 13:30 hiện lại với Ghế 1.

### VD10. "Bất kỳ ai", kỹ năng và giá theo cấp (bối cảnh A)

Khách đặt Nhuộm ngắn, "Bất kỳ ai". Mai kín lịch 13:30–17:00. Lan và Hùng rảnh cả ngày.

- `R_Thợ = {Mai, Lan}`. Hùng không có kỹ năng Nhuộm nên không được xét, dù rảnh (BR-03).
- Bước chọn thợ của khách (BR-14): "Bất kỳ ai" đứng đầu, rồi Mai (sớm nhất 08:15) và Lan (sớm nhất 13:30). Hùng không hiện.
- **Giờ 09:00:** chỉ Mai vừa, vì Lan vào ca 12:00. Gán Mai.
- **Giờ 14:00:** chỉ Lan vừa. Gán Lan. Gốc 13:45 cần Lan `[13:45, 14:30) ∪ [15:15, 15:45)`.
- **Giá:** cả hai giờ đều 500.000 ₫, là giá cấp thấp nhất làm được (Lan, cấp Thợ). Khách được gán Mai lúc 09:00 vẫn trả 500.000 ₫. Nếu khách chọn đích danh Mai thì trả 550.000 ₫.

## 5. Đối chứng vét cạn cho E1

Thuật toán đối chứng không dùng phép vừa. Nó kiểm từng phút, nên khác hẳn về cách làm:

```
bruteSlots(req):                       // now = req.now
  for T in grid(req.day, g):
    t0 = T − prepLen(v)
    if not inPolicy(T, req): continue
    if not everyMinuteIn([T, T + visibleLen), openHours): continue
    ok = true
    for k in resourceTypes(v):
      ok = ok and exists r in R_k:
             for every minute m in O_k shifted by t0:
               m in avail_r and m not in any busy interval of r
    if ok: yield T
```

- **Thuộc tính kiểm (fast-check):** `findSlots` và `bruteSlots` trả cùng một tập giờ. `pnpm test` chạy 1.000 kịch bản mỗi thuộc tính; thực nghiệm E1 (`pnpm --filter @datn/scheduling-core e1`) chạy 10.000 kịch bản và ghi `experiments/e1/result.json`.
- Với mỗi giờ, phương án gán của `findSlots` dùng toàn tài nguyên đúng loại, được xét, và rảnh ở mọi phút; trong số đó nó chọn theo `pick`. Kiểm bằng cách đếm phút độc lập.
- Bộ sinh ngẫu nhiên tạo:
  - giờ mở cửa của ngày, 1–3 khung (ngày đặc biệt đã đổi thành khung trước khi vào lõi);
  - ca;
  - lịch đã có;
  - giữ chỗ còn và hết hạn;
  - dịch vụ có 1–5 đoạn, có chờ, chuẩn bị, dọn;
  - 1–4 tài nguyên mỗi loại;
  - cả hai kênh, có và không có nhân viên khách chọn.

  Dịch vụ mẫu của Salon Tóc Mây và Spa Lá Sen luôn được đưa vào.
- **Thuộc tính phụ:**
  - Thêm một lịch bận thì tập giờ chỉ nhỏ đi, không lớn thêm.
  - Bỏ một giữ chỗ hết hạn khỏi đầu vào thì kết quả không đổi.
  - Với giờ trên lưới, `checkStart(T)` khác `null` khi và chỉ khi `T` có trong `findSlots`. Với giờ bất kỳ, nó khớp bản vét cạn.

Mười ví dụ ở mục 4 là mười test cụ thể (`examples.spec.ts`), đặt tên theo quy tắc: `it('BR-05: đoạn chờ cho thợ nhận khách khác (VD3)', ...)`. Mỗi test kiểm danh sách giờ và, khi ví dụ nêu người hoặc tài nguyên được gán, kiểm cả phương án gán; mỗi test còn đòi `bruteSlots` ra đúng danh sách đó.

## 6. Mở rộng: chuỗi dịch vụ và đặt nhóm

Khi một lịch có nhiều mục, các loại tài nguyên không còn độc lập: một thợ có thể làm hai mục, và ghế mục trước dùng thì mục sau không dùng được trong lúc đó. Mỗi lịch có tối đa 4 mục (BR-18, BR-19), nên duyệt quay lui là đủ.

Mỗi mục vẫn theo mục 2 và 3: cùng một tài nguyên cho mỗi loại suốt mục (BR-53), người được xét theo kỹ năng, kênh và người khách chọn **của mục đó**. Các mục của một lịch chung kênh, chính sách đặt trước, `now` và danh sách tài nguyên.

### 6.1. Hai tài nguyên dùng chung giữa các mục

Một tài nguyên được dùng cho nhiều mục khi phần chiếm dụng của các mục đó trên nó không chồng nhau, kể cả dọn dẹp. Khi đã chọn tài nguyên cho một mục, phần chiếm dụng đó được trừ khỏi `free` của tài nguyên trước khi tính mục sau.

### 6.2. Thứ tự thử (phân công "Bất kỳ ai" khi có nhiều mục)

Các mục được xếp theo thứ tự trong yêu cầu. Với mỗi mục:

1. Nhân viên thử theo: cấp thấp nhất, rồi (chỉ với chuỗi) người làm mục liền trước, rồi ít phút bận nhất trong ngày, rồi thứ tự danh sách (BR-18, BR-57). Phút bận là phút bận có sẵn trong ngày; các mục của chính lịch đang xếp không tính.
2. Với mỗi nhân viên, các loại tài nguyên khác thử theo thứ tự dùng đầu tiên trong biến thể, mỗi loại theo thứ tự danh sách.

Một giờ đặt được khi **có** một phương án gán hợp lệ cho mọi mục. Phương án trả về là phương án hợp lệ **đầu tiên** theo thứ tự trên: không có cách nào gán khác làm mục trước "tốt hơn" theo BR-57 mà vẫn xếp được các mục sau. Với một mục, thứ tự này cho đúng `pick` của mục 3.

### 6.3. Chuỗi dịch vụ (BR-18)

Một khách, 1 đến 4 mục làm lần lượt. Gọi `Tᵢ` là giờ khách thấy của mục `i`, `Pᵢ` là `prepLen`, `Lᵢ = visibleEnd − prepLen` là độ dài phần khách thấy.

- `T₁` nằm trên lưới, trong `day` và trong chính sách đặt trước (BR-06). Chỉ `T₁` cần nằm trên lưới.
- `Tᵢ₊₁ = Tᵢ + Lᵢ`, cộng thêm `Pᵢ₊₁` khi mục `i + 1` cùng nhân viên với mục `i`. Khác nhân viên thì đoạn chuẩn bị của mục sau chồng lên cuối mục trước, khách không phải chờ. Không có khoảng chờ nào khác: tài nguyên khác chưa rảnh đúng lúc đó thì phương án đó không hợp lệ.
- Phần khách thấy của từng mục nằm trong giờ mở cửa (BR-02). Chuỗi không vắt qua giờ nghỉ trưa.
- Vì `Tᵢ₊₁` phụ thuộc vào người làm mục `i`, giờ của mục sau được tính trong lúc quay lui, không tính trước.

### 6.4. Đặt nhóm cùng giờ (BR-19)

2 đến 4 người, mỗi người một mục, cùng một `T` trên lưới.

- Mỗi loại tài nguyên dùng các tài nguyên **khác nhau** giữa các mục, kể cả khi phần chiếm dụng không chồng nhau (BR-19): hai người không dùng chung thợ, chung ghế.
- Thứ tự thử theo 6.2, không có ưu tiên "người làm mục liền trước". Người đặt là mục đầu tiên.

### 6.5. Gợi ý giờ lệch nhau (BR-19)

Khi ngày đang xem không có giờ chung, trang khách gợi ý giờ lệch nhau.

- Một gợi ý gán cho mỗi mục một giờ `sᵢ` trên lưới, trong `day` và trong chính sách đặt trước, với `max sᵢ − min sᵢ ≤ 60` phút.
- Khác 6.4, các mục lệch giờ nên **dùng chung được** tài nguyên theo 6.1: một thợ làm xong người này rồi làm người kia.
- Giờ xong của gợi ý là `max (sᵢ + Lᵢ)`.
- Với mỗi giờ `S` trên lưới, gợi ý của `S` là gợi ý tốt nhất có `min sᵢ = S`: giờ xong sớm nhất, hòa thì dãy `(s₁, s₂, …)` nhỏ nhất theo thứ tự từ điển. Thứ tự thử tài nguyên theo 6.4.
- Lõi trả mọi gợi ý của ngày, sắp theo giờ xong rồi theo `S`. Trang khách quyết định hiện bao nhiêu.

### 6.6. Lễ tân xếp tay

Như mục 3, lễ tân kiểm một giờ bất kỳ (kể cả lệch lưới) bằng cùng phép tính cho chuỗi (`T₁`) và cho nhóm (`T`). Kênh `desk` không áp chính sách đặt trước (BR-30).

### 6.7. Năm ví dụ tính tay

Bối cảnh A và B như mục 4, ngày trống trừ khi ví dụ ghi khác. Mọi ví dụ đã được kiểm bằng một bản vét cạn viết riêng thử mọi tổ hợp gán (06/12). Thợ chính là cấp 2, Thợ là cấp 1; Thảo và Ngân cùng cấp 1.

#### VD11. Chuỗi Cắt ngắn rồi Nhuộm ngắn, chọn Lan cho cả hai

- Cùng một người, Nhuộm có 15′ chuẩn bị, nên `T₂ = T₁ + 45 + 15`. Khách chờ 15′ giữa hai dịch vụ, và thấy khoảng chờ này (BR-18).
- Lan vào ca 12:00, buổi sáng tiệm đóng lúc 12:00, nên không có giờ buổi sáng.
- Ghế phải dọn xong trước 20:00: `T₂ + 105 + 10 ≤ 20:00`, nên `T₂ ≤ 18:05`, tức `T₁ ≤ 17:05`.
- **Kết quả:** 13:30…17:00 (15 giờ). Ví dụ 13:30: Lan cắt 13:30–14:15 ở Ghế 1, pha thuốc 14:15–14:30, khách nhuộm từ 14:30 cũng ở Ghế 1, gội ở Giường gội 1.

#### VD12. Chuỗi Cắt ngắn rồi Nhuộm ngắn, "Bất kỳ ai": chuẩn bị chồng lên mục trước

Lan kín lịch 12:00–20:00, Mai có lịch 09:00–10:00.

- Mục 1 (Cắt): Mai và Hùng cùng cấp; Hùng ít phút bận hơn, nên thử Hùng trước.
- Mục 2 (Nhuộm): chỉ Mai làm được (Hùng không có kỹ năng Nhuộm). Khác người làm mục 1, nên `T₂ = T₁ + 45`; Mai pha thuốc trong lúc Hùng còn cắt.
- Buổi sáng: Mai bận 09:00–10:00, còn Nhuộm bắt đầu từ 10:00 thì xong sau 12:00. Không có giờ.
- Mai hết ca 17:00: phần của thợ kết thúc ở gốc + 120, nên `T₂ ≤ 15:15`, tức `T₁ ≤ 14:30`.
- **Kết quả:** 13:30…14:30 (5 giờ). Ví dụ 13:30: Hùng cắt 13:30–14:15 ở Ghế 1; Mai pha thuốc 14:00–14:15; khách nhuộm từ 14:15, vẫn Ghế 1 vì Cắt ngắn không có dọn ghế.

#### VD13. Chuỗi Cắt ngắn rồi Gội sấy, "Bất kỳ ai": ưu tiên người làm mục trước

Hùng có lịch 08:00–08:45, Mai có lịch 15:00–16:00 (Mai bận 60′, Hùng bận 45′).

- **Giờ 08:00:** Hùng bận nên Mai cắt 08:00–08:45. Mục 2: Mai và Hùng cùng cấp; Mai là người làm mục trước nên được chọn trước, dù bận nhiều phút hơn. Mai gội sấy 08:45–09:15.
- **Giờ 08:45:** cả hai rảnh. Mục 1 chọn Hùng (ít phút bận hơn), mục 2 chọn Hùng (làm mục trước).
- **Kết quả:** 08:00…10:45 và 13:30…18:45 (34 giờ). Chuỗi dài 75′, nên buổi sáng tới 10:45.

#### VD14. Nhóm hai người Cắt ngắn, "Bất kỳ ai"

Ghế 1 có lịch 09:00–09:45.

- Hai người cần hai thợ khác nhau và hai ghế khác nhau.
- 08:30…09:30 chỉ còn Ghế 2, nên mất. Buổi sáng chỉ có Mai và Hùng.
- **Kết quả:** 08:00, 08:15, 09:45…11:15, 13:30…19:15 (33 giờ).
- Phương án gán: sáng Mai và Hùng; chiều Lan (cấp 1) cho người thứ nhất, Mai cho người thứ hai. Từ 16:30, Mai không còn đủ ca (hết 17:00), nên người thứ hai là Hùng.

#### VD15. Nhóm hai người Ngâm bùn, xông hơi: không có giờ chung, gợi ý giờ lệch nhau

Phòng xông 2 tạm ngưng cả ngày.

- Mỗi người cần một phòng xông khác nhau ở cùng giờ, chỉ còn một phòng. **Không có giờ chung.**
- Gợi ý lệch nhau: người thứ hai xông `[s₂ + 30, s₂ + 80)` sau người thứ nhất (`[s₁ + 30, s₁ + 80)`, đã gồm 5′ dọn phòng), nên cần `s₂ − s₁ ≥ 50`, trên lưới là 60.
- Gợi ý đầu: 08:00 và 09:00, xong 10:30. Người thứ nhất: Thảo, Bồn 1, Phòng xông 1. Người thứ hai: Ngân (Thảo đang thoa dưỡng thể cho người thứ nhất 09:15–09:30), vẫn Bồn 1 và Phòng xông 1.
- Các gợi ý sau: 08:15 và 09:15 (xong 10:45), 08:30 và 09:30 (xong 11:00)… tới 15:30 và 16:30 (xong 18:00). Tổng 31 gợi ý.

### 6.8. Đối chứng

Bản vét cạn của chuỗi, nhóm và giờ lệch nhau kiểm từng phút như mục 5, nhưng thử **mọi tổ hợp gán** theo thứ tự 6.2 và lấy tổ hợp hợp lệ đầu tiên; với giờ lệch nhau, nó thử mọi dãy `sᵢ` cách nhau không quá 60′. Thuộc tính kiểm:

- Chuỗi, nhóm, giờ lệch nhau: cùng tập giờ (hay cùng danh sách gợi ý) và cùng phương án gán với bản vét cạn.
- Chuỗi một mục, nhóm một người và giờ lệch nhau một người cho đúng kết quả của `findSlots`.
- Phương án gán đúng loại, người được xét, rảnh ở mọi phút; trong một nhóm cùng giờ, không loại nào dùng một tài nguyên hai lần; trong chuỗi và giờ lệch nhau, không tài nguyên nào có hai phần chiếm dụng chồng nhau.
- Thêm một lịch bận thì tập giờ không lớn thêm.
- `checkChainStart` và `checkGroupStart` khớp bản vét cạn ở mọi phút của ngày, kể cả giờ lệch lưới; với giờ trên lưới, chúng khác `null` khi và chỉ khi giờ có trong danh sách.
- `checkStaggeredStarts` khớp `bruteStaggeredStarts` với mọi dãy giờ, kể cả giờ lệch lưới; mỗi gợi ý của `findStaggeredGroupSlots` qua được với đúng các giờ của nó và cho đúng gợi ý đó.
- Cùng một giờ cho mọi mục: nhóm cùng giờ đặt được thì `checkStaggeredStarts` cũng đặt được, cùng `start` và `finish`. Hai kết quả bằng nhau khi phương án của giờ lệch nhau không dùng chung tài nguyên nào; giờ lệch nhau cho dùng chung tài nguyên mà phần chiếm dụng không chồng nhau (một ghế mục này dùng ở cuối, mục kia ở đầu), nhóm cùng giờ thì không.
- Các dòng của `bookingRows` ở mọi mục của một `MultiSlot` không chồng nhau trên một tài nguyên và nằm trong thời gian rảnh của nó; trên mỗi tài nguyên của mục, các dòng phủ đúng phần chiếm dụng của mục (mục 2.2).

`pnpm test` chạy 300 kịch bản mỗi thuộc tính. Thực nghiệm E1 chạy thêm 2.000 kịch bản cho mỗi phần chuỗi, nhóm và giờ lệch nhau, và ghi từng phần ở `experiments/e1/result.json`. Bộ sinh lấy dịch vụ mẫu của Tóc Mây, Ngâm bùn xông hơi hoặc dịch vụ ngẫu nhiên, 1–3 mục, 1–3 tài nguyên mỗi loại, lưới 15–60 phút.

Năm ví dụ ở 6.7 là năm test (`multi-examples.spec.ts`), đặt tên theo quy tắc như mục 5. Mỗi test kiểm danh sách giờ (với VD15: số gợi ý, gợi ý đầu và cuối) và phương án gán mà ví dụ nêu, và đòi bản vét cạn ra đúng kết quả đó.

## 7. Đã chốt

- **A.** Một mục dùng cùng một tài nguyên cho mỗi loại từ đầu đến cuối (BR-53).
- **B.** Tài nguyên không phải nhân viên chỉ dùng trong giờ mở cửa, nên dọn dẹp cũng phải xong trước giờ đóng (BR-54, VD5).
- **C.** Chuẩn bị chỉ cần nhân viên có ca, được phép trước giờ mở cửa (BR-54, VD4).
- **D.** Lưới giờ 15′ theo đồng hồ địa phương, cấu hình theo chi nhánh; lễ tân xếp tay được giờ lệch lưới (BR-58).
- **E.** Phân công "Bất kỳ ai": cấp thấp nhất trước, rồi ít phút bận nhất trong ngày, rồi theo thứ tự danh sách (BR-57).
- **F.** Thời gian trong lõi là phút từ mốc Unix (UTC) ([T-05](../decisions/t05-scheduling-core.md)).
- **G.** Nhiều mục: phương án trả về là phương án hợp lệ đầu tiên theo thứ tự thử ở mục 6.2; với chuỗi, cùng cấp thì ưu tiên người làm mục liền trước, trước cả số phút bận (BR-18, VD13).
- **H.** Chuỗi không có khoảng chờ nào ngoài đoạn chuẩn bị khi cùng người làm (BR-18); mục sau không đợi ghế hay giường rảnh.
- **I.** Nhóm cùng giờ dùng tài nguyên khác nhau cho mỗi loại; gợi ý giờ lệch nhau thì dùng chung được nếu không chồng nhau, mỗi giờ bắt đầu sớm nhất cho một gợi ý, sắp theo giờ xong (BR-19, VD15).

## Đầu vào và đầu ra của `packages/scheduling-core`

Lõi chỉ gồm hàm thuần, cho **một mục** (một biến thể cho một khách) hoặc cho **1 đến 4 mục** của một lịch (mục 6). Nó nhận dữ liệu đã dựng sẵn, không đọc DB, không biết múi giờ, không gọi đồng hồ hệ thống. Mọi thời điểm là số phút nguyên từ mốc Unix (UTC); mọi khoảng là `Interval` nửa mở `{ start, end }`. Phần dựng đầu vào làm tròn các khoảng bận ra phút nguyên (đầu xuống, cuối lên); giữ chỗ đã quá hạn so với `now` chính xác đến mili giây bị bỏ trước khi làm tròn.

**Hàm**

| Hàm | Việc |
|---|---|
| `variantShape(variant)` | `prepLen`, `visibleEnd` và mẫu chiếm dụng `O_k` của từng loại, tính từ gốc (mục 2.2). Biến thể không có đoạn `work` thì ném `RangeError` |
| `erode(free, [a, b))`, `fit(free, O)` | Phép vừa (mục 2.4); `fit` với `O` rỗng chấp nhận mọi gốc |
| `findSlots(req)` | Mọi giờ trên lưới `day.start + k·step` nằm trong `day` mà mục đặt được, sắp theo `start` (mục 3) |
| `checkStart(req, start)` | `Slot` nếu mục đặt được ở `start`, ngược lại `null`. Không đòi lưới, cho cả hai kênh; `start` vẫn phải nằm trong `day`. Dùng cùng phép vừa với `findSlots` |
| `findChainSlots(req)` | Mọi giờ `T₁` trên lưới mà chuỗi đặt được, sắp theo `start`; trả `MultiSlot[]` (mục 6.3) |
| `findGroupSlots(req)` | Mọi giờ `T` trên lưới mà cả nhóm cùng bắt đầu được, sắp theo `start` (mục 6.4) |
| `findStaggeredGroupSlots(req)` | Mỗi giờ `S` trên lưới có một gợi ý giờ lệch nhau tốt nhất, sắp theo `finish` rồi theo `start`; mỗi mục có `start` riêng (mục 6.5) |
| `checkChainStart(req, start)`, `checkGroupStart(req, start)` | `MultiSlot` nếu chuỗi hay nhóm đặt được ở `start`, ngược lại `null`. Không đòi lưới, cho cả hai kênh; `start` vẫn phải nằm trong `day` (mục 6.6) |
| `checkStaggeredStarts(req, starts)` | `MultiSlot` nếu các mục đặt được ở đúng các giờ `starts` (mỗi mục một giờ, mục 6.5), ngược lại `null`; `start` là giờ sớm nhất. Không đòi lưới, như hai hàm trên; mỗi giờ phải nằm trong `day` và trong `policy`, và giờ muộn nhất trừ giờ sớm nhất không quá 60 phút; phương án gán theo thứ tự 6.2, như gợi ý của `findStaggeredGroupSlots` có cùng các giờ. Số giờ khác số mục thì ném `RangeError` |
| `bookingRows(variant, slot)` | Các đoạn chiếm dụng thật của một mục đã gán, `BookingRow[]` gồm `resourceId`, `kind` và `interval` tính từ `slot.origin`: mỗi đoạn một dòng trên từng tài nguyên đoạn đó chiếm, `kind` là `prep`, `work` hoặc `wait`, cùng một dòng `cleanup` cho mỗi loại tài nguyên có dọn dẹp (BR-52), bắt đầu khi đoạn cuối dùng loại đó kết thúc. Dọn dẹp của loại không đoạn nào dùng không có dòng. `slot.assignment` thiếu một loại mà biến thể dùng thì ném `RangeError`. Giữ chỗ ghi các dòng này vào `resource_bookings` |

`bruteSlots(req)` (file `brute.ts`, mục 5) và `bruteChainSlots`, `bruteGroupSlots`, `bruteStaggeredSlots`, `bruteChainStart`, `bruteGroupStart`, `bruteStaggeredStarts` (file `brute-multi.ts`, mục 6.8) không thuộc API của lõi; test và E1 dùng chúng.

**`SlotRequest`**

| Trường | Ý nghĩa |
|---|---|
| `serviceId` | Dịch vụ; nhân viên phải có nó trong `skills` (BR-03) |
| `variant` | `segments` (`kind`: `prep`, `work`, `wait`; `minutes`; `resourceTypeIds`) và `cleanups` (`resourceTypeId`, `minutes`) |
| `resources` | Theo thứ tự danh sách (BR-57). Mỗi tài nguyên có `id`, `typeId`, `avail` (rìa đã tính, mục 2.3), `bookings` và, nếu là nhân viên, `staff` (`level`, `skills`, `bookableOnline`) |
| `openHours`, `day` | Giờ mở cửa của ngày; `[00:00, 24:00)` của ngày theo giờ chi nhánh |
| `step` | `branches.slot_step_minutes`; số nguyên dương, không thì ném `RangeError` |
| `staffId` | Nhân viên khách chọn đích danh (BR-14); không có nghĩa là "Bất kỳ ai" |
| `channel`, `policy` | `online` hoặc `desk`; `policy` (`minNoticeMinutes`, `maxAdvanceDays`) chỉ áp cho `online` (BR-06) |
| `now` | Thời điểm hiện tại, để biết giữ chỗ nào đã hết hạn và để áp `policy` |

**`Slot`**: `start` (giờ khách thấy), `origin` (gốc `t0`, bằng `start − prepLen`), `assignment` (loại tài nguyên → `id` tài nguyên).

**`MultiRequest`**: các trường của `SlotRequest` trừ `serviceId`, `variant` và `staffId`, cộng `items`.

| Trường | Ý nghĩa |
|---|---|
| `items` | 1 đến 4 `ItemRequest`, theo thứ tự khách xếp; ngoài khoảng đó mọi hàm của mục 6 ném `RangeError`. Mục đầu là người đặt (mục 6.4) |
| `ItemRequest` | `serviceId`, `variant` và `staffId` như ở `SlotRequest`, của riêng từng mục: kỹ năng và người được chọn xét theo từng mục |
| `resources`, `openHours`, `day`, `step`, `channel`, `policy`, `now` | Dùng chung cho mọi mục. Ba hàm `find…` ném `RangeError` khi `step` không phải số nguyên dương |

**`MultiSlot`**: `start` (`T₁` của chuỗi, `T` của nhóm, hoặc `S` của gợi ý giờ lệch nhau), `finish` (giờ xong muộn nhất của phần khách thấy: `max(start của mục + độ dài phần khách thấy)`), `items` (`Slot` của từng mục, theo thứ tự yêu cầu; mỗi mục có `start` riêng).

**Quy tắc**

- Nhân viên được xét khi có `staff` và `skills` chứa `serviceId`; kênh `online` còn đòi `bookableOnline` (BR-95.22); có `staffId` thì chỉ người đó. Tài nguyên không có `staff` thì mọi cái đúng loại đều được xét.
- Bận là lịch `active` và giữ chỗ `hold` có `expiresAt > now`. Giữ chỗ hết hạn coi như không có (BR-07); giữ chỗ không có `expiresAt` không bao giờ hết hạn.
- `online` với `policy`: `now + minNoticeMinutes ≤ T ≤ now + maxAdvanceDays·1440`. `desk` không áp `policy` và không xét `bookableOnline` (BR-30).
- `pick` (BR-57): nhân viên theo cấp thấp nhất, hòa thì ít phút bận nhất trong `day` (lịch `active` và giữ chỗ còn hạn), hòa nữa theo thứ tự trong `resources`; tài nguyên khác theo thứ tự trong `resources`.

**Quy tắc cho nhiều mục** (mục 6)

- Người làm một mục là các tài nguyên có `staff` trong phương án gán của mục đó. Hai mục cùng người khi có chung một tài nguyên như vậy: chuỗi cộng đoạn chuẩn bị của mục sau, và xếp người làm mục liền trước lên trước (mục 6.2, 6.3).
- Mục có nhiều loại nhân viên thì thử các loại nhân viên trước, theo thứ tự dùng đầu tiên, rồi mới đến loại khác.
- Nhóm cùng giờ không dùng một tài nguyên cho hai mục, kể cả khi phần chiếm dụng không chồng nhau. Chuỗi và giờ lệch nhau dùng chung được khi phần chiếm dụng không chồng nhau, kể cả dọn dẹp (mục 6.1).
- Chuỗi chỉ đòi `T₁` nằm trên lưới (`findChainSlots`), trong `day` và trong `policy`. Giờ của các mục sau chỉ phải để phần khách thấy nằm trong giờ mở cửa. Nhóm đòi `T` như vậy; giờ lệch nhau đòi từng `sᵢ`, và `max sᵢ − min sᵢ ≤ 60` phút.
- Một mục không đặt được ở bất kỳ giờ nào thì `find…` trả danh sách rỗng, `check…` trả `null`.
