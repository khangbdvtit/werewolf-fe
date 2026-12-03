# Wireframes low-fi

Mobile (390px) trước, desktop sau. `[ ]` = nút, `( )` = ô nhập, `▓` = video.

## W1. Trang chủ

```
Mobile                                  Desktop
┌──────────────────────────┐            ┌───────────────────────────────────────────────┐
│ 🌙 Ma Sói        [Đăng nhập]│          │ 🌙 Ma Sói                         [Đăng nhập] │
│                          │            │                                               │
│     Làng dưới trăng      │  ← Lora    │              Làng dưới trăng                  │
│  Chơi Ma sói qua video   │            │       Chơi Ma sói qua video với bạn bè        │
│                          │            │                                               │
│ ┌──────────────────────┐ │            │   ┌───────────────────────────────┐ [Vào]     │
│ │(Nhập mã hoặc dán link)│ │            │   │(Nhập mã phòng hoặc dán link)  │           │
│ └──────────────────────┘ │            │   └───────────────────────────────┘           │
│  ⚠ lỗi hiện ngay dưới ô  │            │            ─── hoặc ───                       │
│ [      Vào phòng       ] │            │            [ + Tạo phòng mới ]                │
│ ───────── hoặc ───────── │            │                                               │
│ [   + Tạo phòng mới    ] │            │   Phòng gần đây: ABC123 · XYZ789               │
└──────────────────────────┘            └───────────────────────────────────────────────┘
```

- Ô nhập autofocus trên desktop, không autofocus trên mobile (tránh bật bàn phím che nút).
- Nút "Vào phòng" chỉ sáng khi nội dung hợp lệ.

## W2. Sheet đăng nhập / khách (bottom sheet mobile, dialog desktop)

```
┌──────────────────────────┐
│ ───                       │
│ Vào làng với tên gì?      │
│ [ G  Tiếp tục với Google ]│
│ ─────── hoặc ───────      │
│ (Tên hiển thị        )    │
│ [ Chơi với tư cách khách ]│
│ Khách có thể lưu tài khoản │
│ sau.                       │
└──────────────────────────┘
```

## W3. Tạo phòng

```
┌──────────────────────────┐
│ ←  Tạo phòng              │
│ Số người   [-]  12  [+]   │
│ Bộ vai trò                │
│ ┌──────┐┌──────┐┌──────┐  │  ← chip chọn 1
│ │Cơ bản││Cổ điển││Tuỳ chỉnh│
│ └──────┘└──────┘└──────┘  │
│ 3 Sói · 1 Tiên tri ·      │
│ 1 Bảo vệ · 7 Dân làng     │
│ Chia vai [Tự chia|Tự lật] │
│ ▸ Nâng cao (thời gian…)   │
│ [x] Chỉ người có link     │
│                           │
│ [      Tạo phòng       ]  │  ← thanh dưới cố định
└──────────────────────────┘
```

## W4. Sảnh chờ + mời

```
Mobile                                  Desktop
┌──────────────────────────┐            ┌─────────────────────────────────┬─────────────┐
│ Phòng ABC123 [⧉]  7/12 👤 │            │ Phòng ABC123 [⧉ link] 7/12      │ Người chơi  │
├──────────────────────────┤            ├─────────────────────────────────┤ ● Lan  ✓    │
│ ▓▓▓▓▓▓▓▓ ▓▓▓▓▓▓▓▓         │            │ ▓▓▓▓▓▓ ▓▓▓▓▓▓ ▓▓▓▓▓▓ ▓▓▓▓▓▓       │ ● Minh ✓    │
│ Lan ✓    Minh ✓          │            │ ▓▓▓▓▓▓ ▓▓▓▓▓▓ ▓▓▓▓▓▓              │ ○ Hà        │
│ ▓▓▓▓▓▓▓▓ ▓▓▓▓▓▓▓▓         │            │                                 │ ...         │
│ Hà       Bạn (chủ) 👑     │            │  ┌ Mời bạn bè ───────────────┐  │─────────────│
│ ...                       │            │  │[Sao chép link][Mã][Email] │  │ Chat        │
├──────────────────────────┤            │  └───────────────────────────┘  │             │
│ [🎤][📷] [Mời] [Sẵn sàng] │            │ [🎤][📷]        [Bắt đầu (chủ)] │ (nhập...)   │
└──────────────────────────┘            └─────────────────────────────────┴─────────────┘
```

- Chủ phòng: nút chính là **Bắt đầu** (khoá kèm lý do nếu chưa đủ). Người chơi: nút chính là **Sẵn sàng**.

## W5. Nhận vai

```
┌──────────────────────────┐
│   Vai của bạn             │
│   ┌──────────────────┐    │
│   │                  │    │
│   │   Chạm để mở     │    │  ← mặt sau thẻ, chạm để mở và lật
│   │      🂠           │    │     xem chi tiết C3
│   │                  │    │
│   └──────────────────┘    │
│ Đảm bảo không ai nhìn     │
│ màn hình của bạn.         │
│ [   Tôi đã nhớ vai   ]    │
└──────────────────────────┘
```

## W5b. Chọn thẻ trên bàn (khi chủ phòng chọn "Tự lật thẻ")

Xem sơ đồ và quy tắc ở C3, mục "Màn hình Chọn thẻ trên bàn".

## W6. Đêm — người có hành động (ví dụ Sói)

```
┌──────────────────────────┐
│ 🌙 Đêm 2        ⏱ 0:24    │
│ Chọn người để tấn công    │  ← 1 dòng hướng dẫn
├──────────────────────────┤
│ ▓▓▓▓▓▓▓▓ ▓▓▓▓▓▓▓▓ ▓▓▓▓▓▓  │  video mờ + avatar, chạm để chọn
│ Lan      Minh ◎   Hà      │  ◎ = đang chọn (viền --primary)
│ ▓▓▓▓▓▓▓▓ ▓▓▓▓▓▓▓▓ ▓▓▓▓▓▓  │  đồng đội Sói có huy hiệu nhỏ 🐺
│ ...                       │  (chỉ Sói thấy)
├──────────────────────────┤
│ Đồng đội: Hà→Minh          │  ← lựa chọn của đồng đội Sói
│ [   Xác nhận: Minh    ]   │
└──────────────────────────┘
```

Người không có hành động: màn hình "Làng đang ngủ…" + đồng hồ, cùng bố cục, không có lưới chọn (để người ngồi cạnh không đoán được ai đang thao tác).

## W7. Ngày — thảo luận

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
├──────────────────────────┤            │ [🎤][📷]       [Vai tôi] │             │
│ [🎤][📷]      [Vai tôi]    │            └─────────────────────────────────┴─────────────┘
└──────────────────────────┘
```

## W7b. Ngày, người bị câm lặng

Xem C7 trong `components.md`: banner "Bạn bị câm lặng" (mic và lá phiếu), nút mic khoá, huy hiệu "Câm" trên ô.

## W8. Ngày — bỏ phiếu

```
┌──────────────────────────┐
│ ☀ Bỏ phiếu      ⏱ 0:30    │
│ Chạm vào người bạn nghi   │
├──────────────────────────┤
│ ▓▓▓▓▓▓▓▓ ▓▓▓▓▓▓▓▓ ▓▓▓▓▓▓  │
│ Lan  ●●● Minh ●  Hà       │  ← chip phiếu (avatar nhỏ người vote)
│ ▓▓▓▓▓▓▓▓ ▓▓▓▓▓▓▓▓ ▓▓▓▓▓▓  │     trên đáy ô video
│ Bạn ◎→Lan                 │
├──────────────────────────┤
│ Lan 3 ███████  Minh 1 ██  │  ← bảng đếm thu gọn, sắp xếp giảm dần
│ [Bỏ qua]  [ Chốt: Lan ]   │
└──────────────────────────┘
```

## W8b. Bỏ phiếu, người bị câm lặng

Xem "Pha bỏ phiếu khi bị câm lặng" trong C7 (`components.md`): nút khoá kèm dòng lý do.

## W9. Kết thúc ván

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
│ [Về sảnh]  [ Chơi lại ]   │
└──────────────────────────┘
```
