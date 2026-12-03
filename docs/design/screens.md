# Màn hình bổ sung (tạo phòng, quản trò, khán giả, avatar, mật khẩu)

Bổ sung cho `wireframes.md` và `components.md`. Mobile (390px) vẽ trước.

## S1. Tạo phòng và phân vai

Quy trình: **Tạo phòng** (tên, mật khẩu) → **Phân vai và chờ người chơi** (cùng một màn hình) → chủ phòng bấm **Bắt đầu** → **Màn hình trò chơi**, nơi người chơi lật thẻ (S2).

### S1a. Tạo phòng (màn ngắn)

```
┌──────────────────────────────┐
│ ←  Tạo phòng                  │
│ Tên phòng *                   │
│ (Làng Sói Đêm Rằm        ) 12/30│  ← bắt buộc, 3–30 ký tự, bỏ khoảng trắng đầu/cuối
│ Mật khẩu (không bắt buộc)     │
│ (••••••••              ) [👁]  │  ← để trống = phòng mở; 4–32 ký tự
├──────────────────────────────┤
│ [   Tiếp tục: phân vai      ]  │  ← nút khoá đến khi tên hợp lệ
└──────────────────────────────┘
```

- Lỗi hiện ngay dưới ô (icon + chữ, ô viền `--destructive`): tên trống hoặc dưới 3 ký tự; mật khẩu có nhưng dưới 4 ký tự. Để trống mật khẩu thì không lỗi.
- Bấm nút khi chưa hợp lệ (nút `aria-disabled`, vẫn bấm được): đưa focus tới lỗi đầu tiên.
- Phòng được tạo (có mã) khi vào màn S1b; mã và link mời hiện ngay ở đó.

### S1b. Phân vai và chờ người chơi

Một màn hình làm hai việc: chủ phòng chia số lượng vai, và mọi người vào chờ ngay tại đây (không có sảnh riêng).

```
┌──────────────────────────────┐ 320px: 1 cột
│ Làng Sói Đêm Rằm 🔒   [⧉ Mời] │  ← tên phòng, mã/link, nút mời
│ Vai: 12 · Người chơi: 7/12    │  ← bộ đếm, `aria-live="polite"`
│ Chia vai [Tự lật | Tự chia]   │  ← mặc định Tự lật thẻ
├──────────────────────────────┤
│ ● PHE MA SÓI                  │
│ ┌──────────────────────────┐ │
│ │ 🐺 Ma sói        [-] 3 [+] │ │  ← thẻ vai thu nhỏ: hình, tên, điều khiển
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ Sói nguyền     [ off | on ]│ │
│ └──────────────────────────┘ │
│ ● PHE DÂN LÀNG  ...            │
│ Người chơi (7/12)             │
│ ◯ Lan 👑  ◯ Minh  ◯ Hà ...    │
├──────────────────────────────┤
│ Cần thêm 5 người               │
│ [          Bắt đầu          ]  │  ← chỉ chủ phòng; người chơi thấy "Chờ chủ phòng"
└──────────────────────────────┘
```

**Lưới danh sách thẻ vai** (mỗi vai là một thẻ thu nhỏ):

| Bề rộng màn hình | Số cột |
| ---------------- | ------ |
| 320–479px        | 1 cột  |
| 480–767px        | 2 cột  |
| 768–1023px       | 3 cột  |
| từ 1024px        | 4 cột  |

- Bề rộng nhỏ nhất hỗ trợ là 320px. Thẻ vai giữ tỉ lệ ngang cho hàng điều khiển, bề rộng thẻ tối đa 320px khi ở 1 cột.
- Các thẻ chia hai nhóm theo phe (Ma Sói, Dân Làng), nhóm có tiêu đề với chấm màu phe.
- Chạm vào hình/tên thẻ: mở thẻ vai ở dạng sheet (mặt trước và mặt sau, C3) để xem kỹ năng.
- **Điều khiển số lượng (chỉ chủ phòng):** Ma sói và Dân làng dùng nút `-`/`+`, tối thiểu 1, không tối đa. Sói nguyền, Tiên tri, Bảo vệ, Phù thủy, Thợ săn, Pháp sư câm lặng là công tắc tối đa 1. **Sói nguyền tính riêng**, không cộng vào số Ma sói, nên "Ma sói tối thiểu 1" chỉ xét Ma sói.
- **Người chơi khác** thấy cùng lưới ở chế độ chỉ xem (số lượng hiện bằng chữ), kèm "Chờ chủ phòng bắt đầu".
- **Tổng vai = số người chơi của ván** (8 đến 20). Không còn ô "Số người chơi" riêng.

**Kiểm tra trực tiếp:**

| Điều kiện                               | Cách báo                                                                                   |
| --------------------------------------- | ------------------------------------------------------------------------------------------ |
| Ma sói < 1 hoặc Dân làng < 1            | nút `-` dừng ở 1, dòng nhỏ "Cần ít nhất 1"                                                 |
| Tổng vai < 8 hoặc > 20                  | bộ đếm báo "Cần từ 8 đến 20 vai"                                                           |
| Số người chơi < tổng vai                | nút Bắt đầu khoá: "Cần thêm 5 người", hoặc nút gợi ý "Giảm còn 7 vai"                      |
| Số người chơi > tổng vai                | báo "Thừa 2 người, thêm 2 vai" (có nút "Thêm Dân làng"); người vào sau nhận "Phòng đã đầy" |
| Số Sói (Ma sói + Sói nguyền) < số người | luôn đúng nhờ Dân làng tối thiểu 1; **không còn luật "ít hơn một nửa"**                    |

- Bắt đầu chỉ sáng khi số người chơi **đúng bằng** tổng vai (và 8 đến 20).
- Nút "Gợi ý" (cạnh tiêu đề danh sách) điền nhanh theo tổng vai hiện tại: 8 người: 2 Sói; 12: 3; 16: 4; 20: 5, phần còn lại là Tiên tri, Bảo vệ, Phù thủy, Thợ săn rồi Dân làng.
- Bộ đếm là `aria-live="polite"`, đọc "Đã chia 12 vai, 7 trên 12 người chơi". Lỗi đi kèm icon và chữ, không chỉ màu.
- Máy tính (từ 1024px): lưới thẻ 4 cột bên trái, cột phải rộng 320px chứa danh sách người chơi, mời, bộ đếm và nút Bắt đầu.
- Đổi cách chia vai ("Tự lật" mặc định, "Tự chia"): chỉ chủ phòng đổi được; mục này nằm trên đầu danh sách thẻ.

## S2. Màn hình ván chính: quản trò và chat ngày

"Danh sách thẻ" là lưới thẻ của **màn hình trò chơi**: lúc bắt đầu ván, lưới thẻ úp để mỗi người lật nhận vai (xem C3, "Màn hình Chọn thẻ trên bàn"). Dòng quản trò nằm ngay **dưới lưới thẻ**, trên thanh hành động. Khi mọi người đã nhận vai, vùng lưới chuyển thành lưới ô người chơi (C2) và dòng quản trò vẫn ở dưới lưới. Cả hai lưới dùng cùng quy tắc 1, 2, 3, 4 cột như S1b.

```
┌──────────────────────────────┐
│ ☀ Ngày 2 · Thảo luận   ⏱ 2:10 │
├──────────────────────────────┤
│ ▓▓▓▓▓▓▓ ▓▓▓▓▓▓▓ ▓▓▓▓▓▓▓       │
│ ▓▓▓▓▓▓▓ ▓▓▓▓▓▓▓ ▓▓▓▓▓▓▓       │  ← lưới thẻ (đầu ván) hoặc lưới ô người chơi
├──────────────────────────────┤
│ ☾ QUẢN TRÒ                    │
│ Trời sáng rồi. Đêm qua, An đã │  ← gõ ra từng ký tự, có con trỏ nhấp nháy
│ không thể thức dậy▌           │
├──────────────────────────────┤
│ [🎤] [💬 3] [Vai tôi]       │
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
- **Người bị câm lặng không chat được và không làm được gì cả ngày hôm sau** (Kam xác nhận). Vẫn đọc được tin nhắn. Ô nhập bị khoá, nền `--silenced-surface`, icon khoá, placeholder "Bạn bị câm lặng, không thể chat". Nút gửi `aria-disabled`.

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

- Khán giả **luôn tắt mic** và không có bỏ phiếu hay hành động đêm. Nút mic không hiện, không phải nút mờ. Chat chỉ có kênh `SPECTATOR`.
- Khán giả thấy **đầy đủ thông tin của người chơi** (Kam và Tech Lead xác nhận; dữ liệu `SPECTATOR_VIEW` gồm `roles`, `nightChoices`, `silencedId`): vai của mọi người, lựa chọn ban đêm và người bị câm, kể cả vai còn ẩn. Mỗi ô người chơi hiện huy hiệu vai nhỏ (icon + tên vai, không chỉ màu). Người chơi không thấy thông tin này.
- Chat khán giả là **kênh dùng chung** `SPECTATOR` (sự kiện `SPECTATOR_CHAT`) của khán giả, người đã chết và quản trò người nếu có; người chơi còn sống không thấy. Cả ba nhóm cùng đọc và cùng gửi được.
- Khán giả không chiếm ô trong lưới và không tính vào số người chơi. Số khán giả hiện ở thanh phòng ("👁 3").
- Phòng có mật khẩu: khán giả cũng phải nhập mật khẩu (S5).
- Tối đa **20 khán giả** sau khi ván bắt đầu; hết chỗ thì người vào sau thấy "Phòng khán giả đã đầy".
- Ván sau (chơi lại): khán giả thấy nút "Xin vào chơi" nếu còn chỗ, chủ phòng duyệt.

## S4. Avatar (`Avatar`)

- Đăng nhập Google: dùng ảnh hồ sơ Google (`picture` trong token OAuth), thêm `=s96-c` để lấy 96px. Khách (không đăng nhập): dùng ảnh mặc định `/avatars/default.png` (tệp tĩnh trong `public/avatars/`, nguồn vẽ ở `docs/design/assets/avatar-default.svg`).
- Ảnh lỗi hoặc đang tải: hiện ảnh mặc định ngay, không để ô trống. `<img referrerpolicy="no-referrer" loading="lazy" alt="Ảnh của Lan">`.
- Kích thước: 24 (chip phiếu), 32 (danh sách, chat), 40 (danh sách người chơi ở màn phân vai), 64 (hồ sơ), 96 (ô người chơi). Bo tròn hoàn toàn, viền 1px `--border`.
- Ô người chơi (MVP chưa có video): avatar 96px ở giữa trên nền `--secondary`, vòng sáng `--speaking` khi đang nói; không dùng chữ cái đầu.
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
- Phòng có mật khẩu hiện icon 🔒 cạnh tên phòng ở thanh trên và trong màn phân vai. Chủ phòng không đổi được mật khẩu trong MVP.
