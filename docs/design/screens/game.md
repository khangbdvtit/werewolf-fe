# Màn hình ván: đêm, ngày, bỏ phiếu, kết thúc

Mobile (390px) trước. Câm lặng: [../components/silenced.md](../components/silenced.md). Khán giả: [spectator.md](spectator.md).

## Bố cục chung

"Danh sách thẻ" là lưới thẻ của **màn hình trò chơi**: lúc bắt đầu ván, lưới thẻ úp để mỗi người lật nhận vai (xem [card-dealing.md](card-dealing.md)). Dòng quản trò nằm ngay **dưới lưới thẻ**, trên thanh hành động. Khi mọi người đã nhận vai, vùng lưới chuyển thành lưới ô người chơi ([player-tile.md](../components/player-tile.md)) và dòng quản trò vẫn ở dưới lưới. Cả hai lưới dùng cùng quy tắc 1, 2, 3, 4 cột như màn Phân vai.

```
┌──────────────────────────────┐
│ ☀ Ngày 2 · Thảo luận   ⏱ 2:10 │
├──────────────────────────────┤
│ ▓▓▓▓▓▓▓ ▓▓▓▓▓▓▓ ▓▓▓▓▓▓▓       │
│ ▓▓▓▓▓▓▓ ▓▓▓▓▓▓▓ ▓▓▓▓▓▓▓       │  ← lưới thẻ (đầu ván) hoặc lưới ô người chơi
├──────────────────────────────┤
│ ☾ QUẢN TRÒ                    │
│ Trời sáng rồi. Đêm qua, An đã │  ← gõ ra từng ký tự, có con trỏ nhấp nháy
│ không thể thức dậy▌           │
├──────────────────────────────┤
│ [🎤] [💬 3] [Vai tôi]       │
└──────────────────────────────┘
```

## Thanh pha (`PhaseBar`) và thanh hành động (`ActionBar`)

- PhaseBar (trên, `--header-h`): icon pha ☾/☀ + "Đêm 2" + tên bước + đồng hồ đếm ngược. Đồng hồ có `aria-live="polite"` chỉ đọc mốc 30s/10s.
- ActionBar (dưới, `--action-bar-h`, cố định trên mobile): trái là nút mic, phải là **một** nút chính của pha (`variant=default`, màu `--primary`). Hành động phá huỷ (rời phòng, đuổi người) dùng `--destructive` và có xác nhận.

## Đêm — người có hành động (ví dụ Sói)

```
┌──────────────────────────┐
│ 🌙 Đêm 2        ⏱ 0:24    │
│ Chọn người để tấn công    │  ← 1 dòng hướng dẫn
├──────────────────────────┤
│ ▓▓▓▓▓▓▓▓ ▓▓▓▓▓▓▓▓ ▓▓▓▓▓▓  │  avatar mờ, chạm để chọn
│ Lan      Minh ◎   Hà      │  ◎ = đang chọn (viền --primary)
│ ▓▓▓▓▓▓▓▓ ▓▓▓▓▓▓▓▓ ▓▓▓▓▓▓  │  đồng đội Sói có huy hiệu nhỏ 🐺
│ ...                       │  (chỉ Sói thấy)
├──────────────────────────┤
│ Đồng đội: Hà→Minh          │  ← lựa chọn của đồng đội Sói
│ [   Xác nhận: Minh    ]   │
└──────────────────────────┘
```

Người không có hành động: màn hình "Làng đang ngủ…" + đồng hồ, cùng bố cục, không có lưới chọn (để người ngồi cạnh không đoán được ai đang thao tác).

## Ngày — thảo luận

```
Mobile                                  Desktop
┌──────────────────────────┐            ┌─────────────────────────────────┬─────────────┐
│ ☀ Ngày 2  Thảo luận ⏱2:10│            │ ☀ Ngày 2 · Thảo luận   ⏱ 2:10   │ Nhật ký     │
├──────────────────────────┤            ├─────────────────────────────────┤ Đêm 1: An   │
│ Đêm qua: An đã bị loại    │            │ ▓▓▓▓ ▓▓▓▓ ▓▓▓▓ ▓▓▓▓ ▓▓▓▓          │ bị loại     │
├──────────────────────────┤            │ ▓▓▓▓ ▓▓▓▓ ▓▓▓▓ ▓▓▓▓ ▓▓▓▓          │             │
│ ▓▓▓▓▓▓▓▓ ▓▓▓▓▓▓▓▓ ▓▓▓▓▓▓  │            │ ▓▓▓▓ ▓▓▓▓ ░░░░ ▓▓▓▓               │─────────────│
│ ...       (người nói: viền│            │      (░ = đã chết, xám)         │ Chat        │
│ ▓▓▓▓▓▓▓▓  xanh --speaking)│            │                                 │             │
├──────────────────────────┤            │ [🎤]           [Vai tôi] │             │
│ [🎤]          [Vai tôi]    │            └─────────────────────────────────┴─────────────┘
└──────────────────────────┘
```

## Dòng quản trò (`NarratorLine`)

- Hiển thị từng ký tự, tốc độ `--dur-type` (28ms/ký tự, tức khoảng 35 ký tự/giây); dấu chấm câu dừng thêm 120ms. Con trỏ `▌` nhấp nháy khi đang gõ, biến mất khi xong.
- Hàng đợi: câu mới chờ câu trước gõ xong. Chạm vào dòng = gõ xong ngay (bỏ qua hiệu ứng).
- Tối đa 3 dòng trên điện thoại; câu cũ mờ dần và chuyển vào "Nhật ký quản trò" (sheet mở bằng chạm vào tiêu đề QUẢN TRÒ).
- Tiêu đề có icon ☾/☀ theo pha, chữ vàng nhỏ hoa; nền `--card`, viền `--border`, chữ `--foreground`, font `--font-title` cho câu quản trò.
- **Tin riêng** (ví dụ kết quả của Tiên tri): khung viền `--moon`, nhãn "🔒 Chỉ mình bạn thấy", không vào nhật ký chung.
- Trợ năng: phần chữ đang gõ là `aria-hidden`; bản **đầy đủ** của câu nằm trong vùng ẩn `aria-live="polite"` để trình đọc không đọc từng chữ. Giảm chuyển động: hiện cả câu bằng mờ dần 120ms, không gõ.
- Quản trò không bao giờ nói điều lộ vai ngoài những gì luật cho phép; nội dung câu do máy chủ gửi, giao diện chỉ hiển thị.

## Chat ngày (`DayChat`)

- Mở bằng nút 💬 (kèm số tin chưa đọc) ở thanh hành động: sheet từ dưới lên trên điện thoại; panel bên phải trên máy tính (cùng chỗ với Nhật ký).
- Chỉ mở trong pha **Ngày** (thảo luận và bỏ phiếu). Ban đêm: kênh chung đóng, hiện "Làng đang ngủ"; Ma Sói có kênh chat riêng ban đêm; người đã chết dùng kênh người chết.
- **Người bị câm lặng không chat được và không làm được gì cả ngày hôm sau** (Kam xác nhận). Vẫn đọc được tin nhắn. Ô nhập bị khoá, nền `--silenced-surface`, icon khoá, placeholder "Bạn bị câm lặng, không thể chat". Nút gửi `aria-disabled`.

```
┌──────────────────────────────┐
│ Chat ngày                  ✕  │
│ Lan: tôi nghĩ Hà đáng ngờ     │
│ Minh: tại sao?                │
├──────────────────────────────┤
│ 🔇 Bạn bị câm lặng, không thể  │  ← người bị câm: ô nhập bị thay bằng dòng này
│    chat                       │
└──────────────────────────────┘
```

- Tin nhắn mới có avatar nhỏ, tên, giờ; tối đa 200 ký tự, chặn gửi liên tiếp dưới 1 giây.
- Máy chủ cũng từ chối tin của người bị câm; giao diện chỉ hiển thị lý do.

## Ngày — bỏ phiếu (bố cục)

```
┌──────────────────────────┐
│ ☀ Bỏ phiếu      ⏱ 0:30    │
│ Chạm vào người bạn nghi   │
├──────────────────────────┤
│ ▓▓▓▓▓▓▓▓ ▓▓▓▓▓▓▓▓ ▓▓▓▓▓▓  │
│ Lan  ●●● Minh ●  Hà       │  ← chip phiếu (avatar nhỏ người vote)
│ ▓▓▓▓▓▓▓▓ ▓▓▓▓▓▓▓▓ ▓▓▓▓▓▓  │     trên đáy ô người chơi
│ Bạn ◎→Lan                 │
├──────────────────────────┤
│ Lan 3 ███████  Minh 1 ██  │  ← bảng đếm thu gọn, sắp xếp giảm dần
│ [Bỏ qua]  [ Chốt: Lan ]   │
└──────────────────────────┘
```

## Quy tắc bỏ phiếu

- Chạm ô người chơi = chọn; chạm lại = bỏ chọn; chạm người khác = đổi phiếu (cho đến khi chốt hoặc hết giờ).
- Phiếu hiện công khai theo thời gian thực: chip avatar 16px của người vote xếp ở dải tên ô bị vote (tối đa 5 chip, sau đó "+N").
- Bảng đếm thu gọn phía trên thanh hành động: top 3, thanh ngang màu `--vote`, kèm số.
- "Chốt" khoá phiếu của bạn (không đổi được nữa); "Bỏ qua" = phiếu trắng, hiện chữ "Bỏ qua" trên bảng.
- 10 giây cuối: đồng hồ chuyển `--destructive` + rung nhẹ (mobile, một lần).
- Kết quả theo **số phiếu nhiều nhất**, không có ngưỡng tối thiểu: ô bị treo cổ được highlight 1.5s, rồi banner "Lan bị làng treo cổ". Hoà, hoặc "Bỏ qua" nhiều nhất: banner "Làng không đạt đồng thuận, không ai bị loại".
- Pha bỏ phiếu kết thúc sớm khi mọi người **được quyền bỏ phiếu** đã chốt. Người bị câm lặng không nằm trong số này, nên không làm pha bị kéo dài.
- Nếu máy chủ trả `PLAYER_SILENCED` cho một phiếu (ví dụ lệch đồng hồ), UI hiện lại dòng lý do câm lặng và bỏ phiếu đang chọn.

## Kết thúc ván

```
┌──────────────────────────┐
│     Dân làng thắng!       │  ← Lora, màu --village
│  Sói cuối cùng: Hà        │
├──────────────────────────┤
│ Lan  Dân làng  sống       │
│ Hà   Sói       chết N3    │  ← lật toàn bộ vai, màu phe + icon
│ ...                       │
│ ▸ Nhật ký ván             │
├──────────────────────────┤
│ [Về phòng chờ]  [ Chơi lại ]   │
└──────────────────────────┘
```
