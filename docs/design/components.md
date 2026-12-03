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

Thẻ luôn tối, chủ đạo đen, phong cách huyền bí, **không đổi theo pha ngày/đêm** (dùng token `--rc-*`). Bo góc 12px (`--card-radius`), tỉ lệ 5:7, rộng tối đa 320px. Bản chạy thử: [`assets/role-card-preview.html`](assets/role-card-preview.html) (mở thẳng bằng trình duyệt, có 4 vai, hỗ trợ bàn phím và giảm chuyển động).

### Ba trạng thái

| Trạng thái          | Thấy gì                                                                   | Chuyển                                |
| ------------------- | ------------------------------------------------------------------------- | ------------------------------------- |
| `sealed` (úp)       | lớp phủ đen, trăng vàng, chữ "Chạm để mở vai"                             | chạm → `front` (lớp phủ mờ dần 220ms) |
| `front` (mặt trước) | hình nhân vật giữa thẻ, tên vai, 1 dòng mô tả, gợi ý "Chạm để lật"        | chạm → `back`                         |
| `back` (mặt sau)    | huy hiệu phe, tên vai, 3 mục chi tiết, gợi ý "Chạm để quay lại mặt trước" | chạm → `front`                        |

Mỗi người chơi được chia 1 thẻ ngẫu nhiên: màn nhận vai bắt đầu ở `sealed`. Nút "Úp thẻ lại" (hoặc tự úp khi chuyển pha) đưa về `sealed` để người ngồi cạnh không thấy vai.

### Mặt trước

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

### Mặt sau (cấu trúc theo ảnh tham khảo)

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

### Hiệu ứng lật

- Bố cục: `.rc` có `perspective: 1200px`; `.rc__inner` có `transform-style: preserve-3d`; hai mặt `position:absolute; inset:0; backface-visibility:hidden`, mặt sau xoay sẵn `rotateY(180deg)`.
- Lật: `transform: rotateY(180deg)` trên `.rc__inner`, `var(--dur-flip)` (600ms), easing `var(--ease-standard)`. Bóng đổ giữ nguyên, không phóng to.
- Mở từ `sealed`: lớp phủ `opacity 1→0` và `scale 1→1.03` trong `--dur-base` (220ms), sau đó `pointer-events:none`.
- **Giảm chuyển động** (`prefers-reduced-motion: reduce`): không xoay, không scale. Hai mặt xếp chồng, đổi mặt bằng mờ dần `--dur-flip-reduced` (120ms). Lớp phủ cũng chỉ mờ dần.
- Trợ năng: thẻ là `role="button"` + `tabindex="0"`, Enter/Space để lật, `aria-pressed` = đang ở mặt sau, `aria-label` đổi theo trạng thái ("Thẻ vai đang úp. Nhấn để mở" / "Thẻ Ma sói. Nhấn để lật"). Mặt đang ẩn có `aria-hidden="true"` và `inert` để trình đọc màn hình và Tab không chui vào nội dung bị che. Vùng chạm là cả thẻ.

### Hình minh hoạ

- Phong cách: phẳng, khối đậm, bóng nhân vật gần đen (`#0a0818`) trước trăng vàng `#f5b82e`, nền tím đêm, rừng thông phía dưới. Bản gốc, vẽ riêng cho dự án.
- `assets/wolf.svg`: viewBox 320×360, tự chứa, không phụ thuộc font. Dùng `<img>` với `object-fit: cover; object-position: top` để đầu sói không bị cắt khi khung ngắn hơn tỉ lệ.
- Ba vai còn lại (Dân làng, Tiên tri, Bác sĩ) trong bản xem thử đang dùng **hình tạm** (nhà, mắt, chữ thập trước trăng). Cần vẽ nhân vật thật trước khi phát hành, cùng bảng màu trên.

### Nội dung 4 vai MVP

Nguồn sự thật cho văn bản thẻ: FE đưa vào dữ liệu vai trò, không viết lại. `**…**` là chữ in đậm màu vàng.

| Vai      | Phe          | Mô tả 1 dòng (mặt trước)                                |
| -------- | ------------ | ------------------------------------------------------- |
| Dân làng | Phe Dân Làng | Một lá phiếu, một đôi tai tinh tường.                   |
| Ma sói   | Phe Ma Sói   | Săn mồi trong bóng tối, giả làm dân lành dưới ánh ngày. |
| Tiên tri | Phe Dân Làng | Mỗi đêm nhìn thấu một linh hồn.                         |
| Bác sĩ   | Phe Dân Làng | Đêm đêm cứu một mạng người khỏi nanh sói.               |

**Dân làng**

- Kỹ năng ban đêm: Bạn không có kỹ năng ban đêm. Hãy ngủ yên và chờ trời sáng.
- Điều kiện thắng: Giành chiến thắng khi **toàn bộ Ma Sói** bị loại khỏi làng.
- Chiến thuật cơ bản: Lắng nghe, đối chiếu lời của mọi người. **Bỏ phiếu có lý lẽ** thay vì theo cảm tính hay đám đông.

**Ma sói**

- Kỹ năng ban đêm: Mỗi đêm, bạn thức dậy cùng đồng bọn, nhận diện nhau trong bóng tối và thống nhất chọn **1 nạn nhân** để hạ sát.
- Điều kiện thắng: Giành chiến thắng khi số **Ma Sói bằng hoặc nhiều hơn** tổng số Dân Làng còn sống sót.
- Chiến thuật cơ bản: Ban ngày hãy hòa nhập như một dân làng vô tội, dẫn dắt thảo luận khéo léo và ưu tiên loại bỏ **Tiên Tri** hoặc **Bác Sĩ**.

**Tiên tri**

- Kỹ năng ban đêm: Mỗi đêm, bạn chọn **1 người** để biết họ có phải Ma Sói hay không.
- Điều kiện thắng: Giành chiến thắng khi **toàn bộ Ma Sói** bị loại khỏi làng.
- Chiến thuật cơ bản: Đừng lộ diện quá sớm. Chia sẻ thông tin vừa đủ để dẫn dắt làng mà **không thành mục tiêu** của Ma Sói.

**Bác sĩ**

- Kỹ năng ban đêm: Mỗi đêm, bạn chọn **1 người** để bảo vệ: nếu bị Ma Sói tấn công, người đó vẫn sống sót. Bạn không được bảo vệ cùng một người 2 đêm liên tiếp.
- Điều kiện thắng: Giành chiến thắng khi **toàn bộ Ma Sói** bị loại khỏi làng.
- Chiến thuật cơ bản: Đoán xem Ma Sói nhắm vào ai: thường là người nói chuẩn. **Giữ kín vai trò** để không thành mục tiêu.

> Luật "không bảo vệ cùng một người 2 đêm liên tiếp" của Bác sĩ là mặc định do Designer đề xuất; Tech Lead chốt luật cuối cùng và báo để sửa thẻ.

- Nút "Vai tôi" trong ván mở lại thẻ ở dạng sheet, bắt đầu ở `sealed`, cùng cơ chế lật.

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
