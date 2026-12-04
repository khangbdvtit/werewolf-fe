# Trang chủ, đăng nhập và vào phòng

## Trang chủ

```
Mobile                                  Desktop
┌──────────────────────────┐            ┌───────────────────────────────────────────────┐
│ 🌙 Ma Sói        [Đăng nhập]│          │ 🌙 Ma Sói                         [Đăng nhập] │
│                          │            │                                               │
│     Làng dưới trăng      │  ← Lora    │              Làng dưới trăng                  │
│  Chơi Ma sói qua giọng nói│            │       Chơi Ma sói cùng bạn bè qua giọng nói        │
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

## Sheet đăng nhập / khách (bottom sheet mobile, dialog desktop)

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

## Ô tìm kiếm trang chủ (`RoomSearch`)

- Chấp nhận: mã 6 ký tự `[A-Z0-9]` (không phân biệt hoa thường, bỏ khoảng trắng/gạch) hoặc URL chứa `/r/<mã>`.
- Trạng thái: rỗng → hợp lệ (nút sáng) → đang kiểm tra (spinner trong nút) → lỗi (chữ đỏ `--destructive` dưới ô + `aria-describedby`).
- `inputmode="text"`, `autocapitalize="characters"`, `enterkeyhint="go"`.

## Nhập mật khẩu khi vào phòng

Hiện sau khi phòng được tìm thấy (luồng 1) và phòng có mật khẩu. Sheet trên điện thoại, hộp thoại trên máy tính.

```
┌──────────────────────────────┐
│ 🔒 Làng Sói Đêm Rằm           │
│ Phòng này cần mật khẩu        │
│ (••••••••              ) [👁]  │
│ ⚠ Mật khẩu chưa đúng          │  ← lỗi hiện dưới ô, focus giữ trong ô
│ [Huỷ]        [ Vào phòng ]    │
└──────────────────────────────┘
```

- Ô nhập `type="password"`, `autocomplete="off"`, có nút hiện/ẩn; Enter để gửi.
- Sai: "Mật khẩu chưa đúng", không nói rõ lý do khác. Sau 5 lần sai liên tiếp: khoá ô 30 giây, hiện đếm ngược "Thử lại sau 28 giây" (máy chủ giới hạn thật, giao diện chỉ hiển thị).
- Link mời **không chứa mật khẩu**; người nhận phải được chủ phòng cho biết riêng. Mở link mời thì hộp thoại này hiện ngay sau bước đăng nhập/khách.
- Nhớ mật khẩu trong phiên trình duyệt hiện tại (không lưu lâu dài), để tải lại trang không phải nhập lại.
- Phòng có mật khẩu hiện icon 🔒 cạnh tên phòng ở thanh trên và trong màn phân vai. Chủ phòng không đổi được mật khẩu trong MVP.
