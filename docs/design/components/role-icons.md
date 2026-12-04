# Biểu tượng vai và ô vai (`RoleTile`)

Dùng ở màn Phân vai ([../screens/create-room.md](../screens/create-room.md)) và vòng trăng ở màn Tạo phòng. Màu và font giữ nguyên, không thêm token mới.

## Biểu tượng từng vai

Ưu tiên `lucide-react`; hai biểu tượng lucide không có là SVG riêng trong [../assets/role-icons.svg](../assets/role-icons.svg) (cùng lưới 24px, nét 1.75, `currentColor`). Hình trên thẻ vai lớn (C3, `role-card.md`) vẫn là minh hoạ riêng, biểu tượng này chỉ dùng cho huy hiệu nhỏ.

| Vai              | Phe      | Biểu tượng                     | Ý nghĩa                 |
| ---------------- | -------- | ------------------------------ | ----------------------- |
| Ma sói           | Ma Sói   | `claw` (SVG riêng, 3 vết móng) | móng vuốt               |
| Sói nguyền       | Ma Sói   | `PawPrint`                     | dấu chân sói, bị nguyền |
| Dân làng         | Dân Làng | `House`                        | ngôi nhà                |
| Tiên tri         | Dân Làng | `crystal-ball` (SVG riêng)     | quả cầu pha lê          |
| Bảo vệ           | Dân Làng | `ShieldCheck`                  | khiên                   |
| Phù thủy         | Dân Làng | `FlaskConical`                 | lọ thuốc                |
| Thợ săn          | Dân Làng | `Crosshair`                    | tâm ngắm                |
| Pháp sư câm lặng | Dân Làng | `MicOff`                       | micro bị gạch chéo      |

Mô tả một dòng dưới tên (12px, `--muted-foreground`, tối đa 1 dòng, cắt bằng `…`): Ma sói "Săn mồi mỗi đêm"; Sói nguyền "Biến một người thành sói"; Dân làng "Một phiếu, đôi tai tinh"; Tiên tri "Soi một người mỗi đêm"; Bảo vệ "Che chở một người"; Phù thủy "Một cứu, một độc"; Thợ săn "Ngã xuống kéo theo một kẻ"; Pháp sư câm lặng "Khép miệng một người". Văn bản đầy đủ nằm ở [role-content.md](role-content.md).

## Huy hiệu biểu tượng (`RoleBadge`)

- Hình tròn 48px (56px từ 1024px; 32px trong vòng trăng ở mobile). Biểu tượng 24px (28px khi 56px).
- Nền: `--wolf-surface` (Ma Sói) hoặc `--village-surface` (Dân Làng). Chữ/icon: `--wolf` hoặc `--village`.
- **Bật:** viền 1.5px liền màu phe 70%; quầng `box-shadow: 0 0 0 4px color-mix(in oklab, var(--wolf) 18%, transparent), 0 0 24px color-mix(in oklab, var(--wolf) 35%, transparent)` (thay `--wolf` bằng `--village` cho Dân Làng).
- **Tắt:** nền `--secondary`, icon và viền nét đứt `--muted-foreground`, không quầng.
- Bật/tắt dùng chuyển `--dur-base`; reduced motion: tức thì. Màu nào cũng đi kèm hình và tên vai, không dựa vào màu.

## Ô vai (`RoleTile`)

```
dọc (≥ 480px)                     ngang (< 480px)
┌─────────────────────┐          ┌──────────────────────────────┐
│ (◉)              ⓘ  │          │ (◉)  Ma sói            [−] 2 [+]│
│ Ma sói              │          │      Săn mồi mỗi đêm            │
│ Săn mồi mỗi đêm     │          └──────────────────────────────┘
│ [−]  2  [+]         │
└─────────────────────┘
```

- Nền ô: `linear-gradient(180deg, color-mix(in oklab, var(--wolf) 8%, var(--card)), var(--card))` (Ma Sói) hoặc `--village` (Dân Làng); viền 1px `--border`; bo `--card-radius`; đệm 14px; cao tối thiểu 132px (dọc), 72px (ngang).
- Bật: viền màu phe 45%. Tắt: mờ 70%.
- Tên: Lora 600 16px, `--card-foreground`. Điều khiển ở đáy ô: stepper (Ma sói, Dân làng) hoặc công tắc (6 vai còn lại), vùng chạm ≥ 44px. Người xem (không phải chủ phòng) thấy số lượng bằng chữ, không có điều khiển.
- ⓘ (góc phải trên, chỉ ô dọc) và chạm huy hiệu/tên: mở thẻ vai dạng sheet.
- Trợ năng: ô là `role="group"` có nhãn "Ma sói, 2 người"; công tắc có nhãn tên vai; stepper `aria-live="polite"` đọc số mới.
- Bàn phím: Tab qua từng điều khiển; focus hiện vòng `--ring` 2px quanh điều khiển.

## Vòng trăng (chỉ ở màn Tạo phòng)

Tám `RoleBadge` ở chế độ tắt, mờ 40%, đặt trên vòng tròn quanh mặt trăng, cách đều 45°, bắt đầu từ đỉnh theo thứ tự bảng trên. Chỉ trang trí (`aria-hidden`), không tương tác, không chuyển động.
