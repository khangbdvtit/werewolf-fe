# Ô người chơi, lưới và avatar

Dùng ở mọi màn hình ván. Token: `--tile-radius`, `--tile-aspect`, `--tile-gap`, `--speaking`, `--dead`, `--silenced`.

## Ô người chơi (`PlayerTile`)

MVP chỉ có giọng nói và avatar (chưa có camera/video). Ô hiện avatar lớn; khi có video sau MVP, video thay avatar mà giữ nguyên các trạng thái dưới đây.

```
┌───────────────────────┐  bo góc --tile-radius, tỉ lệ --tile-aspect (4:3)
│                       │
│        avatar         │
│                       │
│ 🎤̸  Lan        ●●●    │  ← dải tên: nền đen 60%, chữ trắng, mic tắt, chip phiếu
└───────────────────────┘
```

| Trạng thái                | Thể hiện (luôn có cả hình + chữ/icon, không chỉ màu)                              |
| ------------------------- | --------------------------------------------------------------------------------- |
| Đang nói                  | viền 3px `--speaking` + icon sóng âm cạnh tên                                     |
| Không có video (MVP)      | avatar 96px trên nền `--secondary`                                                |
| Mic tắt                   | icon `MicOff`                                                                     |
| Đang được chọn (đêm/vote) | viền 3px `--primary` + dấu ◎ góc trên phải                                        |
| Đã chết                   | avatar grayscale + phủ `--dead` 60% + icon sọ + chữ "Đã loại"                     |
| Bị câm lặng               | huy hiệu "Câm" + viền trong nét đứt `--silenced` (xem [silenced.md](silenced.md)) |
| Mất kết nối               | phủ mờ + spinner + "Đang kết nối lại…"                                            |
| Bạn                       | huy hiệu "Bạn" màu `--moon`                                                       |
| Chủ phòng                 | icon vương miện                                                                   |

Vùng chạm cả ô (≥ 44px). Bàn phím: Tab qua các ô, Enter/Space để chọn, `aria-pressed` khi đang chọn.

## Lưới ô người chơi (tối đa 20)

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

## Avatar (`Avatar`)

- Đăng nhập Google: dùng ảnh hồ sơ Google (`picture` trong token OAuth), thêm `=s96-c` để lấy 96px. Khách (không đăng nhập): dùng ảnh mặc định `/avatars/default.png` (tệp tĩnh trong `public/avatars/`, nguồn vẽ ở `docs/design/assets/avatar-default.svg`).
- Ảnh lỗi hoặc đang tải: hiện ảnh mặc định ngay, không để ô trống. `<img referrerpolicy="no-referrer" loading="lazy" alt="Ảnh của Lan">`.
- Kích thước: 24 (chip phiếu), 32 (danh sách, chat), 40 (danh sách người chơi ở màn phân vai), 64 (hồ sơ), 96 (ô người chơi). Bo tròn hoàn toàn, viền 1px `--border`.
- Ô người chơi (MVP chưa có video): avatar 96px ở giữa trên nền `--secondary`, vòng sáng `--speaking` khi đang nói; không dùng chữ cái đầu.
- Đây là ảnh công khai trong phòng: người chơi khác thấy ảnh Google của bạn. Nên có dòng nhỏ ở màn đăng nhập: "Ảnh và tên Google của bạn sẽ hiện cho người trong phòng."
- Người đã chết: ảnh chuyển xám (`grayscale`), kèm chấm "Đã loại", không dựa vào màu.
