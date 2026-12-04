# Thẻ vai trò (`RoleCard`)

Thẻ luôn tối, chủ đạo đen, phong cách huyền bí, **không đổi theo pha ngày/đêm** (dùng token `--rc-*`). Bo góc 12px (`--card-radius`), tỉ lệ 5:7, rộng tối đa 320px. Bản chạy thử: [`assets/role-card-preview.html`](assets/role-card-preview.html) (mở thẳng bằng trình duyệt, có 4 vai, hỗ trợ bàn phím và giảm chuyển động).

## Ba trạng thái

| Trạng thái          | Thấy gì                                                                   | Chuyển                                |
| ------------------- | ------------------------------------------------------------------------- | ------------------------------------- |
| `sealed` (úp)       | lớp phủ đen, trăng vàng, chữ "Chạm để mở vai"                             | chạm → `front` (lớp phủ mờ dần 220ms) |
| `front` (mặt trước) | hình nhân vật giữa thẻ, tên vai, 1 dòng mô tả, gợi ý "Chạm để lật"        | chạm → `back`                         |
| `back` (mặt sau)    | huy hiệu phe, tên vai, 3 mục chi tiết, gợi ý "Chạm để quay lại mặt trước" | chạm → `front`                        |

Mỗi người chơi được chia 1 thẻ ngẫu nhiên: màn nhận vai bắt đầu ở `sealed`. Nút "Úp thẻ lại" (hoặc tự úp khi chuyển pha) đưa về `sealed` để người ngồi cạnh không thấy vai.

## Mặt trước

```
┌─────────────────────┐  nền đen, viền vàng 35%, 4 góc ngoặc vàng
│ ┌─────────────────┐ │
│ │   (trăng vàng)  │ │  ← minh hoạ chiếm ~62% chiều cao, bo 8px
│ │  🐺 hú dưới trăng │ │
│ └─────────────────┘ │
│      M A  S Ó I     │  ← Lora 700 26px, hoa, giãn chữ .16em, vàng --rc-gold
│        ──◆──        │  ← đường chia: vạch mờ + thoi vàng 6px
│  Săn mồi trong bóng │  ← 1 dòng mô tả, 13px, --rc-text (tối đa 2 dòng khi hẹp)
│  tối, giả làm dân…  │
│    CHẠM ĐỂ LẬT      │  ← 10px, hoa, --rc-gold-dim
└─────────────────────┘
```

## Mặt sau (cấu trúc theo ảnh tham khảo)

```
┌─────────────────────┐
│    ● PHE MA SÓI     │  ← huy hiệu viên thuốc: chấm + chữ hoa 10px, màu phe
│      M A  S Ó I     │
│        ──◆──        │
│ ┌─────────────────┐ │  ← 3 hộp: nền trắng 3%, viền trắng 10%, bo 8px,
│ │☾ KỸ NĂNG BAN ĐÊM│ │     đệm 9×11, cách nhau 8px
│ │ nội dung…       │ │     tiêu đề vàng 10.5px hoa + icon 13px
│ └─────────────────┘ │     nội dung 12px/1.5, từ khoá in đậm màu vàng
│ ┌ ✧ ĐIỀU KIỆN THẮNG ┐│
│ ┌ 👁 CHIẾN THUẬT CƠ BẢN┐│
│ CHẠM ĐỂ QUAY LẠI MẶT TRƯỚC │
└─────────────────────┘
```

Huy hiệu phe: Sói `--rc-wolf` trên `--rc-wolf-bg`, Dân làng `--rc-village` trên `--rc-village-bg`. Phe thứ ba (sau MVP) thêm token tím tương tự.

## Hiệu ứng lật

- Bố cục: `.rc` có `perspective: 1200px`; `.rc__inner` có `transform-style: preserve-3d`; hai mặt `position:absolute; inset:0; backface-visibility:hidden`, mặt sau xoay sẵn `rotateY(180deg)`.
- Lật: `transform: rotateY(180deg)` trên `.rc__inner`, `var(--dur-flip)` (600ms), easing `var(--ease-standard)`. Bóng đổ giữ nguyên, không phóng to.
- Mở từ `sealed`: lớp phủ `opacity 1→0` và `scale 1→1.03` trong `--dur-base` (220ms), sau đó `pointer-events:none`.
- **Giảm chuyển động** (`prefers-reduced-motion: reduce`): không xoay, không scale. Hai mặt xếp chồng, đổi mặt bằng mờ dần `--dur-flip-reduced` (120ms). Lớp phủ cũng chỉ mờ dần.
- Trợ năng: thẻ là `role="button"` + `tabindex="0"`, Enter/Space để lật, `aria-pressed` = đang ở mặt sau, `aria-label` đổi theo trạng thái ("Thẻ vai đang úp. Nhấn để mở" / "Thẻ Ma sói. Nhấn để lật"). Mặt đang ẩn có `aria-hidden="true"` và `inert` để trình đọc màn hình và Tab không chui vào nội dung bị che. Vùng chạm là cả thẻ.

## Hình minh hoạ

- Phong cách: phẳng, khối đậm, bóng nhân vật gần đen (`#0a0818`) trước trăng vàng `#f5b82e`, nền tím đêm, rừng thông phía dưới. Bản gốc, vẽ riêng cho dự án.
- `assets/wolf.svg`: sói-người đứng hai chân, ngửa đầu hú trước trăng, một tay giơ móng ra trước, tay kia buông (dáng theo ảnh tham khảo của Kam, vẽ lại bằng đường nét riêng). viewBox 320×360, tự chứa, không phụ thuộc font. Dùng `<img>` với `object-fit: cover; object-position: top` để đầu sói không bị cắt khi khung ngắn hơn tỉ lệ.
- Các vai khác trong bản xem thử dùng **biểu tượng tạm** đặt trước trăng cùng khung màu; cần vẽ nhân vật thật trước khi phát hành:

| Vai              | Biểu tượng tạm           |
| ---------------- | ------------------------ |
| Dân làng         | ngôi nhà                 |
| Ma sói           | sói hú (hình hoàn chỉnh) |
| Sói nguyền       | dấu chân sói             |
| Tiên tri         | con mắt                  |
| Bảo vệ           | khiên + chữ thập         |
| Phù thủy         | bình thuốc               |
| Thợ săn          | tâm ngắm                 |
| Pháp sư câm lặng | micro bị gạch chéo       |

- Nút "Vai tôi" trong ván mở lại thẻ ở dạng sheet, bắt đầu ở `sealed`, cùng cơ chế lật.
- Cách chia vai và lưới chọn thẻ: [../screens/card-dealing.md](../screens/card-dealing.md). Nội dung 8 vai: [role-content.md](role-content.md).
