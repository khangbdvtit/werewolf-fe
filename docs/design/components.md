# Đặc tả component

## C1. Ô người chơi (`PlayerTile`)

MVP chỉ có giọng nói và avatar (chưa có camera/video). Ô hiện avatar lớn; khi có video sau MVP, video thay avatar mà giữ nguyên các trạng thái dưới đây.

```
┌───────────────────────┐  bo góc --tile-radius, tỉ lệ --tile-aspect (4:3)
│                       │
│        avatar         │
│                       │
│ 🎤̸  Lan        ●●●    │  ← dải tên: nền đen 60%, chữ trắng, mic tắt, chip phiếu
└───────────────────────┘
```

| Trạng thái                | Thể hiện (luôn có cả hình + chữ/icon, không chỉ màu)          |
| ------------------------- | ------------------------------------------------------------- |
| Đang nói                  | viền 3px `--speaking` + icon sóng âm cạnh tên                 |
| Không có video (MVP)      | avatar 96px trên nền `--secondary`                            |
| Mic tắt                   | icon `MicOff`                                                 |
| Đang được chọn (đêm/vote) | viền 3px `--primary` + dấu ◎ góc trên phải                    |
| Đã chết                   | avatar grayscale + phủ `--dead` 60% + icon sọ + chữ "Đã loại" |
| Bị câm lặng               | huy hiệu "Câm" + viền trong nét đứt `--silenced` (xem C7)     |
| Mất kết nối               | phủ mờ + spinner + "Đang kết nối lại…"                        |
| Bạn                       | huy hiệu "Bạn" màu `--moon`                                   |
| Chủ phòng                 | icon vương miện                                               |

Vùng chạm cả ô (≥ 44px). Bàn phím: Tab qua các ô, Enter/Space để chọn, `aria-pressed` khi đang chọn.

## C2. Lưới ô người chơi (tối đa 20)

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

### Hai cách chia vai

Chủ phòng chọn ở màn Phân vai (S1b, `ToggleGroup`), mặc định là **Tự lật thẻ trên bàn**.

| Cách                | Điều gì xảy ra                                                                              |
| ------------------- | ------------------------------------------------------------------------------------------- |
| Hệ thống tự chia    | Máy chủ chia ngẫu nhiên. Mỗi người thấy thẻ của mình ở trạng thái `sealed` rồi mở như trên. |
| Tự lật thẻ trên bàn | Cả phòng thấy một **lưới thẻ úp**. Mỗi người chọn 1 thẻ và chỉ được lật 1 lần để nhận vai.  |

#### Màn hình "Chọn thẻ trên bàn" (`CardTable`)

Đây là **màn hình trò chơi** ngay sau khi chủ phòng bấm Bắt đầu ở S1b. Dòng quản trò (S2) nằm dưới lưới thẻ.

```
┌──────────────────────────┐
│ Chọn 1 thẻ ⏱ 0:45  5/12  │  ← tiêu đề + đồng hồ + số người đã chọn
├──────────────────────────┤
│ ┌──┐ ┌──┐ ┌──┐ ┌──┐       │  ← lưới thẻ úp, mỗi ô là thẻ `sealed` thu nhỏ
│ │☾ │ │☾ │ │Lan│ │☾ │       │     thẻ đã bị chọn: mờ, hiện avatar người chọn
│ └──┘ └──┘ └──┘ └──┘       │
│ ┌──┐ ┌──┐ ┌──┐ ┌──┐       │
│ │☾ │ │Hà │ │☾ │ │☾ │       │
│ └──┘ └──┘ └──┘ └──┘       │
├──────────────────────────┤
│ Chạm vào một thẻ để nhận vai│
└──────────────────────────┘
```

- Số thẻ = số người chơi, đánh số 1…N. Lưới 1 cột ở 320–479px, 2 cột ở 480–767px, 3 cột ở 768–1023px, 4 cột từ 1024px (cùng quy tắc với danh sách vai ở S1b). Thẻ giữ tỉ lệ 5:7, bề rộng tối đa 320px, vùng chạm ≥ 44px.
- **Mỗi người một lượt lật.** Chạm thẻ trống: thẻ lật (hiệu ứng lật C3) và hiện mặt trước vai của bạn ngay trên lưới, phóng to ở giữa màn hình. Từ lúc này mọi thẻ còn lại bị khoá với bạn; chạm thêm chỉ lật mặt trước ↔ mặt sau của thẻ bạn.
- Thẻ đã có người chọn: mờ, chữ "Đã chọn", avatar nhỏ của người chọn; mọi người khác nhìn thấy nhưng **không thấy vai**. Vai chỉ gửi về máy người chọn khi họ chọn.
- Hai người chạm cùng một thẻ: máy chủ chấp nhận người đến trước, người kia nhận thông báo nhẹ "Thẻ này vừa có người chọn" và được chọn lại.
- Sau khi xem xong: nút "Tôi đã nhớ vai" úp thẻ lại (`sealed`) và chờ cả phòng. Khi đủ người, vào ván.
- Hết giờ mà chưa chọn: hệ thống tự gán một thẻ còn trống (hiển thị "Hệ thống đã chọn giúp bạn" khi bạn mở).
- Người xem/khán giả: thấy lưới nhưng không chạm được; khán giả thấy cả vai của từng thẻ đã được chọn (S3).
- Trợ năng: lưới `role="grid"`; mỗi thẻ là nút có nhãn "Thẻ số 4, còn trống" hoặc "Thẻ số 4, Lan đã chọn" kèm `aria-disabled`. Giảm chuyển động: mờ dần 120ms thay cho lật.
- Hình thẻ trên lưới (cho người chơi) dùng mặt úp chung (trăng vàng + vân huyền bí), **không** dùng bất kỳ dấu hiệu nào phân biệt vai.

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

### Nội dung 8 vai

Nguồn sự thật cho văn bản thẻ: FE đưa vào dữ liệu vai trò, không viết lại. Bản chạy thử đọc cùng nội dung này. `**…**` là chữ in đậm màu vàng. Mã vai gợi ý: `villager`, `wolf`, `cursed`, `seer`, `guard`, `witch`, `hunter`, `silencer`.

| Vai              | Phe          | Mô tả 1 dòng (mặt trước)                                |
| ---------------- | ------------ | ------------------------------------------------------- |
| Dân làng         | Phe Dân Làng | Một lá phiếu, một đôi tai tinh tường.                   |
| Ma sói           | Phe Ma Sói   | Săn mồi trong bóng tối, giả làm dân lành dưới ánh ngày. |
| Sói nguyền       | Phe Ma Sói   | Một vết cắn đủ kéo cả làng vào bóng tối.                |
| Tiên tri         | Phe Dân Làng | Mỗi đêm nhìn thấu một linh hồn.                         |
| Bảo vệ           | Phe Dân Làng | Đêm đêm che chở một người khỏi nanh sói.                |
| Phù thủy         | Phe Dân Làng | Một bình cứu, một bình độc, và chỉ một lần dùng.        |
| Thợ săn          | Phe Dân Làng | Ngã xuống cũng phải kéo theo một kẻ.                    |
| Pháp sư câm lặng | Phe Dân Làng | Một câu thần chú, một cái miệng khép lại.               |

**Dân làng**

- Kỹ năng ban đêm: Bạn không có kỹ năng ban đêm. Hãy ngủ yên và chờ trời sáng.
- Điều kiện thắng: Giành chiến thắng khi **toàn bộ Ma Sói** bị loại khỏi làng.
- Chiến thuật cơ bản: Lắng nghe, đối chiếu lời của mọi người. **Bỏ phiếu có lý lẽ** thay vì theo cảm tính hay đám đông.

**Ma sói**

- Kỹ năng ban đêm: Mỗi đêm, bạn thức dậy cùng đồng bọn, nhận diện nhau trong bóng tối và thống nhất chọn **1 nạn nhân** để hạ sát.
- Điều kiện thắng: Giành chiến thắng khi số **Ma Sói bằng hoặc nhiều hơn** tổng số Dân Làng còn sống sót.
- Chiến thuật cơ bản: Ban ngày hãy hòa nhập như một dân làng vô tội, dẫn dắt thảo luận khéo léo và ưu tiên loại bỏ **Tiên Tri** hoặc **Bảo Vệ**.

**Sói nguyền**

- Kỹ năng ban đêm: Bạn thức dậy cùng bầy Sói. **Một lần duy nhất trong ván**, thay vì giết nạn nhân đêm đó, bạn có thể **nguyền** họ: người này không chết mà trở thành Ma Sói.
- Điều kiện thắng: Giành chiến thắng khi số **Ma Sói bằng hoặc nhiều hơn** tổng số Dân Làng còn sống sót.
- Chiến thuật cơ bản: Giữ lời nguyền cho lúc làng bắt đầu nghi ngờ bạn. Nguyền một người **có vai trò mạnh** sẽ lật cả thế trận.

**Tiên tri**

- Kỹ năng ban đêm: Mỗi đêm, bạn chọn **1 người** để biết họ có phải Ma Sói hay không.
- Điều kiện thắng: Giành chiến thắng khi **toàn bộ Ma Sói** bị loại khỏi làng.
- Chiến thuật cơ bản: Đừng lộ diện quá sớm. Chia sẻ thông tin vừa đủ để dẫn dắt làng mà **không thành mục tiêu** của Ma Sói.

**Bảo vệ**

- Kỹ năng ban đêm: Mỗi đêm, bạn chọn **1 người** để bảo vệ: nếu bị Ma Sói tấn công, người đó vẫn sống sót. Bạn không được bảo vệ cùng một người 2 đêm liên tiếp.
- Điều kiện thắng: Giành chiến thắng khi **toàn bộ Ma Sói** bị loại khỏi làng.
- Chiến thuật cơ bản: Đoán xem Ma Sói nhắm vào ai: thường là người nói chuẩn. **Giữ kín vai trò** để không thành mục tiêu.

**Phù thủy**

- Kỹ năng ban đêm: Bạn có **2 bình thuốc, mỗi bình dùng 1 lần cả ván**: bình cứu hồi sinh nạn nhân của Ma Sói đêm đó (kể cả chính bạn), bình độc giết 1 người bạn chọn.
- Điều kiện thắng: Giành chiến thắng khi **toàn bộ Ma Sói** bị loại khỏi làng.
- Chiến thuật cơ bản: Đừng vội dùng bình độc theo cảm tính. **Chờ bằng chứng**, và cân nhắc giữ bình cứu cho chính mình hoặc Tiên Tri.

**Thợ săn**

- Kỹ năng ban đêm: Bạn không có kỹ năng ban đêm. **Khi bị loại** (ban đêm hay bị làng treo cổ), bạn được bắn **1 người** chết theo ngay lập tức.
- Điều kiện thắng: Giành chiến thắng khi **toàn bộ Ma Sói** bị loại khỏi làng.
- Chiến thuật cơ bản: Cứ tỏ ra đáng ngờ cũng được: Ma Sói sợ giết bạn. Khi bắn, **chọn người bạn nghi nhất**, đừng bắn bừa.

**Pháp sư câm lặng**

- Kỹ năng ban đêm: Mỗi đêm, bạn chọn **1 người chơi**. Người đó bị **câm lặng** cả ngày hôm sau và **không thể làm gì**: không nói, không chat, không bỏ phiếu.
- Điều kiện thắng: Giành chiến thắng khi **toàn bộ Ma Sói** bị loại khỏi làng.
- Chiến thuật cơ bản: Câm lặng người **nói nhiều và dẫn dắt làng**: họ không thể làm gì suốt cả ngày. Đừng lộ vai.

> **Luật do Designer đoán, Tech Lead cần xác nhận rồi báo để sửa thẻ:**
>
> - Bảo vệ: không bảo vệ cùng một người 2 đêm liên tiếp; được tự bảo vệ (thẻ không nói rõ).
> - Sói nguyền: nguyền 1 lần duy nhất trong ván, thay cho việc giết; người bị nguyền thành Ma Sói ngay.
> - Phù thủy: 2 bình, mỗi bình 1 lần cả ván; được tự cứu mình (Kam đã đồng ý). Việc dùng cả hai bình trong cùng một đêm thẻ chưa nêu.
> - Thợ săn: bắn khi bị loại bằng bất kỳ cách nào (đêm hoặc treo cổ).
> - Pháp sư câm lặng: người bị chọn **không thể làm gì** trong cả ngày kế tiếp (Kam xác nhận): không nói, không chat, không bỏ phiếu, không dùng kỹ năng ban ngày. Không được câm lặng cùng một người 2 đêm liên tiếp, và không được tự chọn mình.
> - **Đã xác nhận (Tech Lead):** người bị câm vẫn nghe, xem, mở thẻ vai của mình và rời phòng. Không dùng được mic, bất kỳ kênh chat nào, bỏ phiếu hay kỹ năng nào, kể cả Thợ săn bắn trong ngày đó và chủ phòng bỏ qua thảo luận. MVP không có camera.
> - Câm lặng là **công khai**: mọi người thấy ai bị câm (để hiểu vì sao im lặng), nhưng không biết ai là Pháp sư.
> - **Đã xác nhận (Tech Lead):** câm lặng kéo dài cả ngày kế tiếp (thảo luận và bỏ phiếu). Không có ngưỡng phiếu: người nhiều phiếu nhất bị loại; hoà, hoặc "Bỏ qua" nhiều nhất, thì không ai bị loại. Người bị câm không tính vào số người được quyền bỏ phiếu và điều kiện kết thúc sớm; máy chủ từ chối phiếu của họ với mã `PLAYER_SILENCED`.
> - Phía RTC phải khoá thật ở máy chủ (SFU ngừng chuyển tiếp âm thanh), UI chỉ hiển thị.
> - **Đã xác nhận (Kam):** Sói nguyền tối đa 1 và tính riêng với số Ma sói. Số Sói phải ít hơn số người (luật "dưới một nửa" bỏ).
> - **Đã xác nhận (Kam và Tech Lead):** khán giả thấy đầy đủ thông tin người chơi, kể cả vai còn ẩn (`SPECTATOR_VIEW`: `roles`, `nightChoices`, `silencedId`). Khán giả luôn tắt mic; chat chỉ ở kênh `SPECTATOR`, dùng chung với người chết và quản trò người.
> - Điều kiện thắng của Sói nguyền tính như Ma Sói; vai Phe Dân Làng thắng khi hết Ma Sói.

- Nút "Vai tôi" trong ván mở lại thẻ ở dạng sheet, bắt đầu ở `sealed`, cùng cơ chế lật.

## C4. Bỏ phiếu

- Chạm ô người chơi = chọn; chạm lại = bỏ chọn; chạm người khác = đổi phiếu (cho đến khi chốt hoặc hết giờ).
- Phiếu hiện công khai theo thời gian thực: chip avatar 16px của người vote xếp ở dải tên ô bị vote (tối đa 5 chip, sau đó "+N").
- Bảng đếm thu gọn phía trên thanh hành động: top 3, thanh ngang màu `--vote`, kèm số.
- "Chốt" khoá phiếu của bạn (không đổi được nữa); "Bỏ qua" = phiếu trắng, hiện chữ "Bỏ qua" trên bảng.
- 10 giây cuối: đồng hồ chuyển `--destructive` + rung nhẹ (mobile, một lần).
- Kết quả theo **số phiếu nhiều nhất**, không có ngưỡng tối thiểu: ô bị treo cổ được highlight 1.5s, rồi banner "Lan bị làng treo cổ". Hoà, hoặc "Bỏ qua" nhiều nhất: banner "Làng không đạt đồng thuận, không ai bị loại".
- Pha bỏ phiếu kết thúc sớm khi mọi người **được quyền bỏ phiếu** đã chốt. Người bị câm lặng không nằm trong số này, nên không làm pha bị kéo dài.
- Nếu máy chủ trả `PLAYER_SILENCED` cho một phiếu (ví dụ lệch đồng hồ), UI hiện lại dòng lý do câm lặng và bỏ phiếu đang chọn.

## C5. Thanh pha (`PhaseBar`) và thanh hành động (`ActionBar`)

- PhaseBar (trên, `--header-h`): icon pha ☾/☀ + "Đêm 2" + tên bước + đồng hồ đếm ngược. Đồng hồ có `aria-live="polite"` chỉ đọc mốc 30s/10s.
- ActionBar (dưới, `--action-bar-h`, cố định trên mobile): trái là điều khiển mic/cam, phải là **một** nút chính của pha (`variant=default`, màu `--primary`). Hành động phá huỷ (rời phòng, đuổi người) dùng `--destructive` và có xác nhận.

## C6. Ô tìm kiếm trang chủ (`RoomSearch`)

- Chấp nhận: mã 6 ký tự `[A-Z0-9]` (không phân biệt hoa thường, bỏ khoảng trắng/gạch) hoặc URL chứa `/r/<mã>`.
- Trạng thái: rỗng → hợp lệ (nút sáng) → đang kiểm tra (spinner trong nút) → lỗi (chữ đỏ `--destructive` dưới ô + `aria-describedby`).
- `inputmode="text"`, `autocapitalize="characters"`, `enterkeyhint="go"`.

## C7. Trạng thái câm lặng (`SilencedState`)

Pháp sư câm lặng khiến một người **không thể làm gì** trong cả ngày kế tiếp (thảo luận và bỏ phiếu): không nói, không chat, không bỏ phiếu, không dùng kỹ năng. Màu riêng: `--silenced` / `--silenced-surface` (tím ở cả đêm lẫn ngày, khác với màu Sói và màu "tự tắt mic").

### Người bị câm làm được và không làm được gì

| Làm được                         | Không làm được                                                       |
| -------------------------------- | -------------------------------------------------------------------- |
| Nghe, xem lưới và bảng đếm phiếu | Nói (mic bị khoá)                                                    |
| Mở thẻ vai của mình ("Vai tôi")  | Chat ở bất kỳ kênh nào                                               |
| Rời phòng                        | Bỏ phiếu                                                             |
|                                  | Dùng kỹ năng, kể cả Thợ săn bắn trong ngày đó                        |
|                                  | Chủ phòng bị câm: nút "Bỏ qua thảo luận" bị khoá cùng lý do câm lặng |

### Ô người chơi của người bị câm (mọi người đều thấy)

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

### Màn hình của người bị câm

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

### Pha bỏ phiếu khi bị câm lặng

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
- Ở C4: các điều khiển bỏ phiếu của người bị câm bị bỏ qua cả ở máy chủ; UI chỉ hiển thị.
- Trình đọc màn hình đọc dòng lý do một lần khi vào pha (`role="status"`).
- Người khác thấy huy hiệu "Câm" trên ô và hiểu vì sao người đó không có phiếu; chip phiếu của người bị câm không bao giờ xuất hiện.

### Màn hình ban đêm của Pháp sư câm lặng

Dùng bố cục chọn mục tiêu như Ma sói (W6): dòng hướng dẫn "Chọn người bị câm lặng", chạm ô để chọn, nút "Xác nhận: Lan". Ô của chính mình và ô người bị câm đêm trước bị khoá.

## Ánh xạ sang shadcn/ui

| Nhu cầu                               | Component shadcn                      |
| ------------------------------------- | ------------------------------------- |
| Sheet đăng nhập, Vai tôi, chat mobile | `Sheet` (mobile) / `Dialog` (desktop) |
| Bộ vai trò                            | `ToggleGroup`                         |
| Mời qua email                         | `Input` + `Badge` làm chip            |
| Thông báo chuyển pha, sao chép        | `Sonner` (toast)                      |
| Danh sách người chơi                  | `ScrollArea` + `Avatar`               |
| Nâng cao khi tạo phòng                | `Collapsible`                         |
