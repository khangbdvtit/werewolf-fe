# Khán giả

Người vào phòng **sau khi ván đã bắt đầu** tự động thành khán giả (không có lựa chọn khác). Người đã bị loại cũng chuyển sang khán giả.

```
┌──────────────────────────────┐
│ 👁 Bạn đang xem với tư cách    │  ← banner cố định dưới thanh pha, nền --muted,
│    khán giả. Ván đã bắt đầu.   │     chữ --moon, không đóng được
├──────────────────────────────┤
│ ☀ Ngày 2 · Thảo luận   ⏱ 2:10 │
│ ▓▓▓▓▓▓▓ ▓▓▓▓▓▓▓ ▓▓▓▓▓▓▓       │  ← lưới ô người chơi, chỉ xem, không chọn được
├──────────────────────────────┤
│ ☾ QUẢN TRÒ  (nội dung công khai)│
├──────────────────────────────┤
│ Khán giả (3): ◯ ◯ ◯          │  ← hàng avatar nhỏ, chạm để xem danh sách
│ [💬 Chat khán giả]  [Rời phòng]│
└──────────────────────────────┘
```

- Khán giả **luôn tắt mic** và không có bỏ phiếu hay hành động đêm. Nút mic không hiện, không phải nút mờ. Chat chỉ có kênh `SPECTATOR`.
- Khán giả thấy **đầy đủ thông tin của người chơi** (Kam và Tech Lead xác nhận; dữ liệu `SPECTATOR_VIEW` gồm `roles`, `nightChoices`, `silencedId`): vai của mọi người, lựa chọn ban đêm và người bị câm, kể cả vai còn ẩn. Mỗi ô người chơi hiện huy hiệu vai nhỏ (icon + tên vai, không chỉ màu). Người chơi không thấy thông tin này.
- Chat khán giả là **kênh dùng chung** `SPECTATOR` (sự kiện `SPECTATOR_CHAT`) của khán giả, người đã chết và quản trò người nếu có; người chơi còn sống không thấy. Cả ba nhóm cùng đọc và cùng gửi được.
- Khán giả không chiếm ô trong lưới và không tính vào số người chơi. Số khán giả hiện ở thanh phòng ("👁 3").
- Phòng có mật khẩu: khán giả cũng phải nhập mật khẩu ([home-join.md](home-join.md)).
- Tối đa **20 khán giả** sau khi ván bắt đầu; hết chỗ thì người vào sau thấy "Phòng khán giả đã đầy".
- Ván sau (chơi lại): khán giả thấy nút "Xin vào chơi" nếu còn chỗ, chủ phòng duyệt.
