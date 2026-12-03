# Đặc tả component

## C1. Ô video (`PlayerTile`)

```
┌───────────────────────┐  bo góc --tile-radius, tỉ lệ --tile-aspect (4:3)
│                       │
│        video          │
│                       │
│ 🎤̸  Lan        ●●●    │  ← dải tên: nền đen 60%, chữ trắng, mic tắt, chip phiếu
└───────────────────────┘
```

| Trạng thái                | Thể hiện (luôn có cả hình + chữ/icon, không chỉ màu)         |
| ------------------------- | ------------------------------------------------------------ |
| Đang nói                  | viền 3px `--speaking` + icon sóng âm cạnh tên                |
| Tắt camera                | avatar chữ cái đầu trên nền `--secondary`                    |
| Mic tắt                   | icon `MicOff`                                                |
| Đang được chọn (đêm/vote) | viền 3px `--primary` + dấu ◎ góc trên phải                   |
| Đã chết                   | video grayscale + phủ `--dead` 60% + icon sọ + chữ "Đã loại" |
| Mất kết nối               | phủ mờ + spinner + "Đang kết nối lại…"                       |
| Bạn                       | huy hiệu "Bạn" màu `--moon`                                  |
| Chủ phòng                 | icon vương miện                                              |

Vùng chạm cả ô (≥ 44px). Bàn phím: Tab qua các ô, Enter/Space để chọn, `aria-pressed` khi đang chọn.

## C2. Lưới video (tối đa 20)

Số cột theo số người **và** bề rộng. Lưới luôn vừa màn hình trên desktop (không cuộn); mobile cho phép cuộn dọc.

| Số người | Mobile (<640) | Tablet | Desktop (≥1024) |
| -------- | ------------- | ------ | --------------- |
| 1–4      | 2             | 2      | 2               |
| 5–9      | 2             | 3      | 3               |
| 10–12    | 3             | 4      | 4               |
| 13–16    | 3             | 4      | 4               |
| 17–20    | 3 (cuộn)      | 5      | 5               |

- Gợi ý CSS: `grid-template-columns: repeat(var(--cols), minmax(0,1fr)); gap: var(--tile-gap)`; FE tính `--cols` từ bảng trên.
- Desktop ≥ 13 người: ô người đang nói **không** phóng to (tránh nhảy bố cục làm mất dấu người bị vote). Chỉ có viền nói.
- Thứ tự ô cố định theo chỗ ngồi trong cả ván (không sắp xếp lại theo người nói), để người chơi nhớ vị trí như ngồi vòng tròn thật.
- Mobile 17–20 người: ô của bạn ghim ở góc dưới phải (PiP 96px) để lưới bớt 1 ô.

## C3. Thẻ vai trò (`RoleCard`)

```
┌───────────────────┐   tỉ lệ 5:7, bo góc --card-radius
│ SÓI          🐺   │   ← tên vai: Lora 700, màu phe
│                   │
│     [minh hoạ]    │   ← MVP: icon lucide 64px trên nền --wolf-surface
│                   │
│ Phe: Sói          │   ← chữ, không chỉ màu
│ Mỗi đêm cùng bầy  │
│ chọn 1 người để   │
│ loại.             │   ← mô tả ≤ 2 câu
└───────────────────┘
```

- Mặt sau: hoa văn trăng + đèn lồng đơn sắc, giống nhau cho mọi vai.
- Lật: nhấn **giữ** để xem (thả là úp), `rotateY` 180° trong `--dur-base`; reduced-motion thì đổi ngay. Bàn phím: giữ Space.
- Nút "Vai tôi" trong game mở lại thẻ ở dạng sheet, cùng cơ chế giữ để xem.
- Màu phe: Sói `--wolf`/`--wolf-surface`, Dân làng `--village`/`--village-surface`, Phe thứ ba `--neutral-team`/`--neutral-surface`.

## C4. Bỏ phiếu

- Chạm ô video = chọn; chạm lại = bỏ chọn; chạm người khác = đổi phiếu (cho đến khi chốt hoặc hết giờ).
- Phiếu hiện công khai theo thời gian thực: chip avatar 16px của người vote xếp ở dải tên ô bị vote (tối đa 5 chip, sau đó "+N").
- Bảng đếm thu gọn phía trên thanh hành động: top 3, thanh ngang màu `--vote`, kèm số.
- "Chốt" khoá phiếu của bạn (không đổi được nữa); "Bỏ qua" = phiếu trắng, hiện chữ "Bỏ qua" trên bảng.
- 10 giây cuối: đồng hồ chuyển `--destructive` + rung nhẹ (mobile, một lần).
- Kết quả: ô bị treo cổ được highlight 1.5s, rồi banner "Lan bị làng treo cổ".

## C5. Thanh pha (`PhaseBar`) và thanh hành động (`ActionBar`)

- PhaseBar (trên, `--header-h`): icon pha ☾/☀ + "Đêm 2" + tên bước + đồng hồ đếm ngược. Đồng hồ có `aria-live="polite"` chỉ đọc mốc 30s/10s.
- ActionBar (dưới, `--action-bar-h`, cố định trên mobile): trái là điều khiển mic/cam, phải là **một** nút chính của pha (`variant=default`, màu `--primary`). Hành động phá huỷ (rời phòng, đuổi người) dùng `--destructive` và có xác nhận.

## C6. Ô tìm kiếm trang chủ (`RoomSearch`)

- Chấp nhận: mã 6 ký tự `[A-Z0-9]` (không phân biệt hoa thường, bỏ khoảng trắng/gạch) hoặc URL chứa `/r/<mã>`.
- Trạng thái: rỗng → hợp lệ (nút sáng) → đang kiểm tra (spinner trong nút) → lỗi (chữ đỏ `--destructive` dưới ô + `aria-describedby`).
- `inputmode="text"`, `autocapitalize="characters"`, `enterkeyhint="go"`.

## Ánh xạ sang shadcn/ui

| Nhu cầu                               | Component shadcn                      |
| ------------------------------------- | ------------------------------------- |
| Sheet đăng nhập, Vai tôi, chat mobile | `Sheet` (mobile) / `Dialog` (desktop) |
| Bộ vai trò                            | `ToggleGroup`                         |
| Mời qua email                         | `Input` + `Badge` làm chip            |
| Thông báo chuyển pha, sao chép        | `Sonner` (toast)                      |
| Danh sách người chơi                  | `ScrollArea` + `Avatar`               |
| Nâng cao khi tạo phòng                | `Collapsible`                         |
