# Tạo phòng, phân vai và chờ người chơi

Quy trình: **Tạo phòng** (tên, mật khẩu) → **Phân vai và chờ người chơi** (cùng một màn hình) → chủ phòng bấm **Bắt đầu** → **Màn hình trò chơi**, nơi người chơi lật thẻ ([card-dealing.md](card-dealing.md), [game.md](game.md)).

## 1. Tạo phòng (màn ngắn)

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
- Phòng được tạo (có mã) khi vào màn Phân vai; mã và link mời hiện ngay ở đó.

## 2. Phân vai và chờ người chơi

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
- Chạm vào hình/tên thẻ: mở thẻ vai ở dạng sheet (mặt trước và mặt sau, [role-card.md](../components/role-card.md)) để xem kỹ năng.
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
