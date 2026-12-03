# Màn hình bổ sung (tạo phòng, quản trò, khán giả, avatar, mật khẩu)

Bổ sung cho `wireframes.md` và `components.md`. Mobile (390px) vẽ trước.

## S1. Tạo phòng

Thay cho W3. Tạo phòng là **một màn hình cuộn**, nút "Tạo phòng" cố định ở thanh dưới.

```
┌──────────────────────────────┐
│ ←  Tạo phòng                  │
│ Tên phòng *                   │
│ (Làng Sói Đêm Rằm        ) 12/30│  ← bắt buộc, 3–30 ký tự, bỏ khoảng trắng đầu/cuối
│ Mật khẩu (không bắt buộc)     │
│ (••••••••              ) [👁]  │  ← để trống = phòng mở; 4–32 ký tự
│ Số người chơi    [-]  12  [+] │  ← 8–20
│ Chia vai  [ Tự chia | Tự lật ]│
│ ─────────────────────────────│
│ Vai trò                       │
│ ● PHE MA SÓI                  │
│ Ma sói              [-] 3 [+] │  ← tối thiểu 1, không tối đa
│ Sói nguyền          [  off ]  │  ← tối đa 1 (công tắc)
│ ● PHE DÂN LÀNG                │
│ Dân làng            [-] 5 [+] │  ← tối thiểu 1, không tối đa
│ Tiên tri            [  on  ]  │  ← tối đa 1
│ Bảo vệ              [  on  ]  │
│ Phù thủy            [  on  ]  │
│ Thợ săn             [  off ]  │
│ Pháp sư câm lặng    [  off ]  │
├──────────────────────────────┤
│ Vai: 11/12 ⚠ Thiếu 1 vai     │  ← thanh dưới cố định: bộ đếm + nút
│ [         Tạo phòng         ]  │     nút xám đến khi hợp lệ
└──────────────────────────────┘
```

**Quy tắc kiểm tra (hiện ngay khi đổi, không đợi bấm nút):**

| Điều kiện                                                                        | Cách báo                                                                                                                          |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Tên phòng trống hoặc < 3 ký tự                                                   | lỗi đỏ dưới ô, ô viền `--destructive`; nút khoá                                                                                   |
| Mật khẩu có nhưng < 4 ký tự                                                      | lỗi dưới ô; để trống thì không lỗi                                                                                                |
| Ma sói < 1 hoặc Dân làng < 1                                                     | nút `-` ngừng ở 1, dòng nhỏ "Cần ít nhất 1"                                                                                       |
| Vai duy nhất (Sói nguyền, Tiên tri, Bảo vệ, Phù thủy, Thợ săn, Pháp sư câm lặng) | công tắc bật/tắt, tối đa 1; không có bước tăng                                                                                    |
| Tổng vai ≠ số người chơi                                                         | bộ đếm đổi màu: thiếu `--primary` "Thiếu 1 vai", thừa `--destructive` "Thừa 2 vai"; dòng gợi ý "Thêm 1 Dân làng" là nút chạm được |
| Sói (Ma sói + Sói nguyền) ≥ nửa số người                                         | chặn: "Quá nhiều Sói, ván kết thúc ngay"                                                                                          |

- Bộ đếm là phần tử `aria-live="polite"`, đọc "Đã chia 11 trên 12 vai, thiếu 1". Lỗi đi kèm icon và chữ, không chỉ màu.
- Chạm tên vai mở thẻ vai ở dạng sheet (C3) để xem kỹ năng trước khi chọn.
- Nút "Gợi ý" (cạnh tiêu đề "Vai trò") điền nhanh theo số người: 8 người: 2 Sói; 12: 3 Sói; 16: 4 Sói; 20: 5 Sói, phần còn lại là Tiên tri, Bảo vệ, Phù thủy, Thợ săn rồi Dân làng. Chủ phòng sửa tiếp được.
- Đổi "Số người chơi" **không** tự sửa vai, chỉ cập nhật bộ đếm (tránh mất lựa chọn). Nút "Gợi ý" mới ghi đè.
- Bấm "Tạo phòng" khi chưa hợp lệ (nút `aria-disabled`, vẫn bấm được): cuộn và đưa focus tới lỗi đầu tiên.
- Máy tính (≥ 1024px): hai cột. Trái: tên, mật khẩu, số người, chia vai. Phải: danh sách vai và bộ đếm. Nút "Tạo phòng" cuối cột phải.
- Mặc định mở form: 12 người, Tự chia, phương án "Gợi ý" đã điền, nên tạo phòng chỉ cần gõ tên.

## S2. Màn hình ván chính: quản trò và chat ngày

Giả định: "danh sách thẻ" là lưới ô người chơi (C2). Dòng quản trò nằm ngay dưới lưới, trên thanh hành động. Nếu Kam muốn nói tới bàn thẻ ở chế độ "Tự lật thẻ" thì cũng đặt đúng chỗ đó, không cần đổi thiết kế.

```
┌──────────────────────────────┐
│ ☀ Ngày 2 · Thảo luận   ⏱ 2:10 │
├──────────────────────────────┤
│ ▓▓▓▓▓▓▓ ▓▓▓▓▓▓▓ ▓▓▓▓▓▓▓       │
│ ▓▓▓▓▓▓▓ ▓▓▓▓▓▓▓ ▓▓▓▓▓▓▓       │  ← lưới ô người chơi
├──────────────────────────────┤
│ ☾ QUẢN TRÒ                    │
│ Trời sáng rồi. Đêm qua, An đã │  ← gõ ra từng ký tự, có con trỏ nhấp nháy
│ không thể thức dậy▌           │
├──────────────────────────────┤
│ [🎤][📷] [💬 3] [Vai tôi] │
└──────────────────────────────┘
```

### Dòng quản trò (`NarratorLine`)

- Hiển thị từng ký tự, tốc độ `--dur-type` (28ms/ký tự, tức khoảng 35 ký tự/giây); dấu chấm câu dừng thêm 120ms. Con trỏ `▌` nhấp nháy khi đang gõ, biến mất khi xong.
- Hàng đợi: câu mới chờ câu trước gõ xong. Chạm vào dòng = gõ xong ngay (bỏ qua hiệu ứng).
- Tối đa 3 dòng trên điện thoại; câu cũ mờ dần và chuyển vào "Nhật ký quản trò" (sheet mở bằng chạm vào tiêu đề QUẢN TRÒ).
- Tiêu đề có icon ☾/☀ theo pha, chữ vàng nhỏ hoa; nền `--card`, viền `--border`, chữ `--foreground`, font `--font-title` cho câu quản trò.
- **Tin riêng** (ví dụ kết quả của Tiên tri): khung viền `--moon`, nhãn "🔒 Chỉ mình bạn thấy", không vào nhật ký chung.
- Trợ năng: phần chữ đang gõ là `aria-hidden`; bản **đầy đủ** của câu nằm trong vùng ẩn `aria-live="polite"` để trình đọc không đọc từng chữ. Giảm chuyển động: hiện cả câu bằng mờ dần 120ms, không gõ.
- Quản trò không bao giờ nói điều lộ vai ngoài những gì luật cho phép; nội dung câu do máy chủ gửi, giao diện chỉ hiển thị.

### Chat ngày (`DayChat`)

- Mở bằng nút 💬 (kèm số tin chưa đọc) ở thanh hành động: sheet từ dưới lên trên điện thoại; panel bên phải trên máy tính (cùng chỗ với Nhật ký).
- Chỉ mở trong pha **Ngày** (thảo luận và bỏ phiếu). Ban đêm: kênh chung đóng, hiện "Làng đang ngủ"; Ma Sói có kênh chat riêng ban đêm; người đã chết dùng kênh người chết.
- **Người bị câm lặng không chat được** (Kam xác nhận). Vẫn đọc được tin nhắn. Ô nhập bị khoá, nền `--silenced-surface`, icon khoá, placeholder "Bạn bị câm lặng, không thể chat". Nút gửi `aria-disabled`.

```
┌──────────────────────────────┐
│ Chat ngày                  ✕  │
│ Lan: tôi nghĩ Hà đáng ngờ     │
│ Minh: tại sao?                │
├──────────────────────────────┤
│ 🔇 Bạn bị câm lặng, không thể  │  ← người bị câm: ô nhập bị thay bằng dòng này
│    chat                       │
└──────────────────────────────┘
```

- Tin nhắn mới có avatar nhỏ (S4), tên, giờ; tối đa 200 ký tự, chặn gửi liên tiếp dưới 1 giây.
- Máy chủ cũng từ chối tin của người bị câm; giao diện chỉ hiển thị lý do.

## S3. Khán giả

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

- Khán giả **không** có mic, camera, bỏ phiếu, hành động đêm, thẻ vai. Nút mic/cam không hiện, không phải nút mờ.
- Khán giả thấy **đúng thông tin công khai như người chơi**: vai của người đã chết được công khai (khi bật `revealRoleOnDeath`) hiện trên ô người đó và trong nhật ký quản trò. Vai của người còn sống và mọi tin riêng vẫn ẩn cho tới hết ván; hết ván màn kết thúc (W9) lật hết vai.
- Chat khán giả là **kênh dùng chung** `SPECTATOR` (sự kiện `SPECTATOR_CHAT`) của khán giả, người đã chết và quản trò người nếu có; người chơi còn sống không thấy. Cả ba nhóm cùng đọc và cùng gửi được.
- Khán giả không chiếm ô trong lưới và không tính vào số người chơi. Số khán giả hiện ở thanh phòng ("👁 3").
- Phòng có mật khẩu: khán giả cũng phải nhập mật khẩu (S5).
- Ván sau (chơi lại): khán giả thấy nút "Xin vào chơi" nếu còn chỗ, chủ phòng duyệt.

## S4. Avatar (`Avatar`)

- Đăng nhập Google: dùng ảnh hồ sơ Google (`picture` trong token OAuth), thêm `=s96-c` để lấy 96px. Khách (không đăng nhập): dùng ảnh mặc định `/avatars/default.png` (tệp tĩnh trong `public/avatars/`, nguồn vẽ ở `docs/design/assets/avatar-default.svg`).
- Ảnh lỗi hoặc đang tải: hiện ảnh mặc định ngay, không để ô trống. `<img referrerpolicy="no-referrer" loading="lazy" alt="Ảnh của Lan">`.
- Kích thước: 24 (chip phiếu), 32 (danh sách, chat), 40 (sảnh), 64 (hồ sơ), 96 (ô video tắt camera). Bo tròn hoàn toàn, viền 1px `--border`.
- Ô video tắt camera: avatar 96px ở giữa trên nền `--secondary`; không dùng chữ cái đầu.
- Đây là ảnh công khai trong phòng: người chơi khác thấy ảnh Google của bạn. Nên có dòng nhỏ ở màn đăng nhập: "Ảnh và tên Google của bạn sẽ hiện cho người trong phòng."
- Người đã chết: ảnh chuyển xám (`grayscale`), kèm chấm "Đã loại" (C1), không dựa vào màu.

## S5. Nhập mật khẩu khi vào phòng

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
- Phòng có mật khẩu hiện icon 🔒 cạnh tên phòng ở thanh trên và trong sảnh. Chủ phòng không đổi được mật khẩu trong MVP.
