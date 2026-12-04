# Trạng thái câm lặng (`SilencedState`)

Pháp sư câm lặng khiến một người **không thể làm gì** trong cả ngày kế tiếp (thảo luận và bỏ phiếu): không nói, không chat, không bỏ phiếu, không dùng kỹ năng. Màu riêng: `--silenced` / `--silenced-surface` (tím ở cả đêm lẫn ngày, khác với màu Sói và màu "tự tắt mic").

## Người bị câm làm được và không làm được gì

| Làm được                         | Không làm được                                                       |
| -------------------------------- | -------------------------------------------------------------------- |
| Nghe, xem lưới và bảng đếm phiếu | Nói (mic bị khoá)                                                    |
| Mở thẻ vai của mình ("Vai tôi")  | Chat ở bất kỳ kênh nào                                               |
| Rời phòng                        | Bỏ phiếu                                                             |
|                                  | Dùng kỹ năng, kể cả Thợ săn bắn trong ngày đó                        |
|                                  | Chủ phòng bị câm: nút "Bỏ qua thảo luận" bị khoá cùng lý do câm lặng |

## Ô người chơi của người bị câm (mọi người đều thấy)

```
┌───────────────────────┐
│ [🔇 Câm]            ◎ │  ← huy hiệu góc trên trái: icon mic gạch chéo + chữ "Câm"
│        avatar         │     nền --silenced-surface, chữ/icon --silenced, viền 1px
│ ┌───────────────────┐ │  ← viền trong 2px nét đứt --silenced bao quanh ô
│ 🎤̸ Lan               │
└───────────────────────┘
```

- Huy hiệu: icon `MicOff` 14px + chữ "Câm" 11px. Ô hẹp hơn 96px chỉ giữ icon, `aria-label="Lan đang bị câm lặng"`.
- Khác với "tự tắt mic": mic tự tắt chỉ có icon `MicOff` ở dải tên, không có huy hiệu và viền nét đứt. Câm lặng luôn có huy hiệu, nên không nhầm giữa "không muốn nói" và "bị khoá".
- Avatar nhỏ (danh sách người chơi, chip phiếu): chấm tròn 12px góc dưới phải avatar, nền `--silenced`, icon mic gạch chéo trắng.
- Viền người đang nói không bao giờ hiện trên ô người bị câm.
- Hết pha thảo luận: huy hiệu và viền mờ dần trong `--dur-base`.

## Màn hình của người bị câm

```
┌──────────────────────────┐
│ ☀ Ngày 2  Thảo luận ⏱2:10│
├──────────────────────────┤
│ 🔇 Bạn bị câm lặng       │  ← banner dưới thanh pha, nền --silenced-surface
│ Hôm nay bạn không thể nói,│     chữ --silenced, `role="status"`
│ chat, bỏ phiếu hay làm gì.│
├──────────────────────────┤
│ ▓▓▓▓▓▓▓▓ ▓▓▓▓▓▓▓▓ ▓▓▓▓▓▓  │
│ ...                       │
├──────────────────────────┤
│ [🎤̸ khoá] [Vai tôi]           │  ← nút mic: gạch chéo, mờ 50%, không bấm được
└──────────────────────────┘
```

- Banner xuất hiện khi bắt đầu pha thảo luận, có nút đóng (ẩn banner, nhưng nút mic vẫn khoá). Khi hết pha: toast "Bạn đã nói lại được" và mic trở về trạng thái trước.
- Nút mic: icon `MicOff` gạch chéo, `aria-disabled="true"`, nhấn vào hiện tooltip/toast "Bạn đang bị câm lặng". Không rung, không âm thanh.
- Không hiện ai là Pháp sư. Trình đọc màn hình đọc banner một lần (`aria-live="polite"`).
- Giảm chuyển động: banner hiện/ẩn bằng mờ dần, không trượt.

## Pha bỏ phiếu khi bị câm lặng (quy tắc bỏ phiếu: [../screens/game.md](../screens/game.md))

```
┌──────────────────────────┐
│ ☀ Bỏ phiếu      ⏱ 0:30    │
│ 🔇 Bạn bị câm lặng, không │  ← dòng lý do thay cho "Chạm vào người bạn nghi",
│    thể bỏ phiếu           │     nền --silenced-surface, chữ --silenced
├──────────────────────────┤
│ ▓▓▓▓▓▓▓▓ ▓▓▓▓▓▓▓▓ ▓▓▓▓▓▓  │  ← ô người chơi không chọn được (không viền hover/focus chọn)
│ Lan  ●●● Minh ●  Hà       │     vẫn thấy chip phiếu và bảng đếm trực tiếp
├──────────────────────────┤
│ Lan 3 ███████  Minh 1 ██  │
│ [Bỏ qua 🔒] [Chốt 🔒]      │  ← hai nút mờ 50%, `aria-disabled="true"`
└──────────────────────────┘
```

- Lý do luôn hiển thị bằng chữ, không chỉ làm mờ nút: "Bạn bị câm lặng, không thể bỏ phiếu". Chạm vào nút khoá hoặc ô người chơi hiện lại toast cùng nội dung, không rung.
- Các điều khiển bỏ phiếu của người bị câm bị bỏ qua cả ở máy chủ; UI chỉ hiển thị.
- Trình đọc màn hình đọc dòng lý do một lần khi vào pha (`role="status"`).
- Người khác thấy huy hiệu "Câm" trên ô và hiểu vì sao người đó không có phiếu; chip phiếu của người bị câm không bao giờ xuất hiện.

## Màn hình ban đêm của Pháp sư câm lặng

Dùng bố cục chọn mục tiêu như Ma sói (`screens/game.md`, mục "Đêm"): dòng hướng dẫn "Chọn người bị câm lặng", chạm ô để chọn, nút "Xác nhận: Lan". Ô của chính mình và ô người bị câm đêm trước bị khoá.

## Ràng buộc phía máy chủ

- Khoá thật ở máy chủ (SFU ngừng chuyển tiếp âm thanh, từ chối chat và kỹ năng); UI chỉ hiển thị.
- Câm lặng là công khai: mọi người thấy ai bị câm, không ai biết ai là Pháp sư. Kéo dài cả ngày kế tiếp (thảo luận và bỏ phiếu).
- Phiếu của người bị câm bị từ chối với mã `PLAYER_SILENCED`; họ không tính vào số người được quyền bỏ phiếu.
