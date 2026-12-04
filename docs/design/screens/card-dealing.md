# Nhận vai: chia vai và chọn thẻ trên bàn

Thẻ vai và hiệu ứng lật: [../components/role-card.md](../components/role-card.md).

## Hai cách chia vai

Chủ phòng chọn ở màn Phân vai ([create-room.md](create-room.md), `ToggleGroup`), mặc định là **Tự lật thẻ trên bàn**.

| Cách                | Điều gì xảy ra                                                                              |
| ------------------- | ------------------------------------------------------------------------------------------- |
| Hệ thống tự chia    | Máy chủ chia ngẫu nhiên. Mỗi người thấy thẻ của mình ở trạng thái `sealed` rồi mở như trên. |
| Tự lật thẻ trên bàn | Cả phòng thấy một **lưới thẻ úp**. Mỗi người chọn 1 thẻ và chỉ được lật 1 lần để nhận vai.  |

### Màn hình "Chọn thẻ trên bàn" (`CardTable`)

Đây là **màn hình trò chơi** ngay sau khi chủ phòng bấm Bắt đầu ở màn Phân vai. Dòng quản trò ([game.md](game.md)) nằm dưới lưới thẻ.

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
- **Mỗi người một lượt lật.** Chạm thẻ trống: thẻ lật (hiệu ứng lật, [role-card.md](../components/role-card.md)) và hiện mặt trước vai của bạn ngay trên lưới, phóng to ở giữa màn hình. Từ lúc này mọi thẻ còn lại bị khoá với bạn; chạm thêm chỉ lật mặt trước ↔ mặt sau của thẻ bạn.
- Thẻ đã có người chọn: mờ, chữ "Đã chọn", avatar nhỏ của người chọn; mọi người khác nhìn thấy nhưng **không thấy vai**. Vai chỉ gửi về máy người chọn khi họ chọn.
- Hai người chạm cùng một thẻ: máy chủ chấp nhận người đến trước, người kia nhận thông báo nhẹ "Thẻ này vừa có người chọn" và được chọn lại.
- Sau khi xem xong: nút "Tôi đã nhớ vai" úp thẻ lại (`sealed`) và chờ cả phòng. Khi đủ người, vào ván.
- Hết giờ mà chưa chọn: hệ thống tự gán một thẻ còn trống (hiển thị "Hệ thống đã chọn giúp bạn" khi bạn mở).
- Người xem/khán giả: thấy lưới nhưng không chạm được; khán giả thấy cả vai của từng thẻ đã được chọn ([spectator.md](spectator.md)).
- Trợ năng: lưới `role="grid"`; mỗi thẻ là nút có nhãn "Thẻ số 4, còn trống" hoặc "Thẻ số 4, Lan đã chọn" kèm `aria-disabled`. Giảm chuyển động: mờ dần 120ms thay cho lật.
- Hình thẻ trên lưới (cho người chơi) dùng mặt úp chung (trăng vàng + vân huyền bí), **không** dùng bất kỳ dấu hiệu nào phân biệt vai.

## Màn hình nhận vai (Hệ thống tự chia)

```
┌──────────────────────────┐
│   Vai của bạn             │
│   ┌──────────────────┐    │
│   │   Chạm để mở     │    │  ← thẻ `sealed`, chạm để mở rồi lật
│   └──────────────────┘    │
│ Đảm bảo không ai nhìn     │
│ màn hình của bạn.         │
│ [   Tôi đã nhớ vai   ]    │
└──────────────────────────┘
```
