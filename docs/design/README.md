# Thiết kế Ma Sói — Design system

> Chủ sở hữu: UI/UX Designer. Thư mục này + `src/styles/tokens/` là nguồn sự thật về giao diện.
> Frontend đọc file này trước khi dựng màn hình.

Đọc từng file theo màn hình đang làm, không cần đọc hết.

| File                                                     | Nội dung                                                                                                 |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| [user-flows.md](user-flows.md)                           | Luồng người dùng từ trang chủ tới hết ván                                                                |
| [screens/home-join.md](screens/home-join.md)             | Trang chủ, đăng nhập/khách, ô tìm kiếm, nhập mật khẩu                                                    |
| [screens/create-room.md](screens/create-room.md)         | Tạo phòng, phân vai (số lượng vai), chờ người chơi                                                       |
| [screens/card-dealing.md](screens/card-dealing.md)       | Hai cách chia vai, lưới chọn thẻ trên bàn, nhận vai                                                      |
| [screens/game.md](screens/game.md)                       | Đêm, ngày, quản trò, chat, bỏ phiếu, kết thúc ván                                                        |
| [screens/spectator.md](screens/spectator.md)             | Khán giả                                                                                                 |
| [components/player-tile.md](components/player-tile.md)   | Ô người chơi, lưới tối đa 20, avatar                                                                     |
| [components/role-icons.md](components/role-icons.md)     | Biểu tượng từng vai, huy hiệu, ô vai ở màn Phân vai, vòng trăng                                          |
| [components/role-card.md](components/role-card.md)       | Thẻ vai trò: trạng thái, mặt trước/sau, hiệu ứng lật, hình                                               |
| [components/role-content.md](components/role-content.md) | Văn bản 8 vai và các luật đã/chưa xác nhận                                                               |
| [components/silenced.md](components/silenced.md)         | Trạng thái câm lặng                                                                                      |
| [assets/](assets/)                                       | `role-card-preview.html`, `create-room-preview.html`, `wolf.svg`, `avatar-default.svg`, `role-icons.svg` |

Ánh xạ shadcn/ui: sheet đăng nhập, "Vai tôi", chat mobile → `Sheet` (mobile) / `Dialog` (desktop); chọn cách chia vai → `ToggleGroup`; toast chuyển pha/sao chép → `Sonner`; danh sách người chơi → `ScrollArea` + `Avatar`; tuỳ chọn nâng cao khi tạo phòng → `Collapsible`.

## 1. Nguyên tắc thiết kế

1. **Người chơi là trung tâm.** Ma sói là trò chơi của lời nói và sự nghi ngờ. MVP chỉ có **giọng nói và avatar** (chưa có camera/video): mỗi người là một ô avatar lớn với vòng sáng khi đang nói. Sau MVP, khi có video, ô giữ nguyên bố cục và video thay cho avatar.
2. **Pha game = giao diện.** Đêm và ngày không chỉ là nhãn: cả app đổi theme (`data-phase`). Người chơi biết mình đang ở pha nào mà không cần đọc chữ.
3. **Một việc cần làm tại một thời điểm.** Mỗi pha chỉ có một hành động chính nổi bật (chọn mục tiêu, bỏ phiếu, xác nhận). Mọi thứ khác lùi về sau.
4. **Bí mật được bảo vệ bằng thiết kế.** Vai trò chỉ lộ khi người dùng chủ động giữ/nhấn. Không có màu, âm thanh, rung nào làm lộ phe của mình cho người ngồi cạnh.
5. **Mobile trước, ngón cái trước.** Hành động chính nằm ở thanh dưới (vùng ngón cái), vùng chạm tối thiểu 44px.
6. **Tiếng Việt là ngôn ngữ chính.** Font hỗ trợ dấu đầy đủ; chừa chỗ cho chữ dài hơn tiếng Anh ~30%.
7. **Ai cũng chơi được.** Tương phản AA (≥ 4.5:1, đã kiểm cho mọi cặp màu trong token), không truyền thông tin chỉ bằng màu (luôn kèm icon/chữ), tôn trọng `prefers-reduced-motion`.

## 2. Nhận diện hình ảnh: "Làng dưới trăng"

Bản sắc riêng, không mô phỏng bất kỳ game Ma sói nào có sẵn. Ý tưởng: một ngôi làng Việt yên bình với **đèn lồng**, **trăng** và **giấy dó**.

- **Đêm** (mặc định, cũng dùng cho trang chủ và sảnh chờ): nền mực xanh tím `#0D0F1E`, ánh sáng chính là đèn lồng hổ phách `#F2A93B`. Một quầng sáng mờ (`--phase-glow`) ở đỉnh màn hình như ánh trăng.
- **Ngày**: nền giấy dó `#F5EEDF`, chữ nâu mực `#2A2118`, nút chính màu hổ phách cháy `#9A5A0C`.
- **Màu phe** (dùng cho thẻ vai trò, kết quả, nhật ký): Sói `--wolf` (đỏ máu), Dân làng `--village` (xanh lá ruộng), Phe thứ ba `--neutral-team` (tím). Màu phe **chỉ** xuất hiện ở chỗ riêng tư của người chơi hoặc khi game công bố.
- **Chữ**: `Be Vietnam Pro` cho UI; `Lora` (serif) chỉ cho tiêu đề, tên vai trò, banner chuyển pha. Cả hai có trên Google Fonts và hỗ trợ tiếng Việt.
- **Hình khối**: bo góc mềm (`--radius` 12px), thẻ vai trò 16px. Viền mảnh 1px, không đổ bóng nặng; chiều sâu tạo bằng độ sáng nền (background → card → popover).
- **Icon**: `lucide-react` (đi kèm shadcn). Minh hoạ vai trò: hình khối phẳng 2 màu, vẽ riêng sau MVP; trong MVP dùng icon lucide + màu phe.
- **Chuyển pha**: crossfade toàn màn hình `--dur-phase` (900ms) + banner chữ Lora giữa màn hình ("Đêm thứ 2 buông xuống…"). Không âm thanh tự phát; âm thanh là tuỳ chọn.

## 3. Dùng token

```css
/* src/index.css (Frontend sở hữu) */
@import 'tailwindcss';
@import './styles/tokens/tokens.css';
@import './styles/tokens/theme.css';
```

```html
<link
  href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Lora:wght@500;700&display=swap"
  rel="stylesheet"
/>
```

- Đổi pha: `document.documentElement.dataset.phase = "day" | "night"`. Mặc định là đêm.
- Tên biến lớp nền trùng shadcn/ui (`--background`, `--primary`, …), nên `npx shadcn add …` dùng được ngay. Không cần `.dark`: theme đi theo pha, không theo hệ điều hành.
- Utility có sẵn: `bg-background`, `text-muted-foreground`, `text-wolf`, `bg-village-surface`, `ring-speaking`, `font-display`, `rounded-card`, `rounded-tile`, `ease-out`.
- Không hard-code màu hex trong component. Thiếu token thì báo Designer thêm.

## 4. Quy ước bố cục

| Breakpoint | Bề rộng    | Bố cục                                                             |
| ---------- | ---------- | ------------------------------------------------------------------ |
| mobile     | < 640px    | 1 cột, thanh hành động dưới, lưới ô người chơi 2–3 cột cuộn dọc    |
| tablet     | 640–1023px | lưới ô người chơi rộng hơn, panel chat dạng sheet trượt            |
| desktop    | ≥ 1024px   | lưới ô người chơi + panel phải 320px (chat / nhật ký / người chơi) |

Ngoài phạm vi MVP (ghi lại để không quên): minh hoạ vai trò vẽ tay, âm thanh môi trường theo pha, theme tuỳ chỉnh cho chủ phòng.
