# User flows

Ký hiệu: hình chữ nhật = màn hình, hình thoi = quyết định, `(…)` = hành động hệ thống.

## 1. Vào phòng từ trang chủ (ô tìm kiếm duy nhất)

```mermaid
flowchart TD
  A[Trang chủ: 1 ô nhập + nút Tạo phòng] --> B{Người dùng dán gì?}
  B -->|Mã phòng 6 ký tự| C(Chuẩn hoá: viết hoa, bỏ khoảng trắng)
  B -->|Link mời .../r/ABC123| D(Tách mã từ link)
  B -->|Thứ khác| E[Lỗi tại chỗ: 'Mã phòng hoặc link chưa đúng']
  C --> F{Đã đăng nhập / có tên khách?}
  D --> F
  F -->|Chưa| G[Sheet: Đăng nhập Google hoặc Chơi với tư cách khách]
  F -->|Rồi| H(Kiểm tra phòng)
  G --> H
  H -->|Phòng tồn tại, còn chỗ| I[Kiểm tra mic/camera]
  H -->|Không tồn tại| E2[Lỗi: 'Không tìm thấy phòng ABC123']
  H -->|Đầy / đang chơi| E3[Thông báo + nút Xem như khán giả nếu có, hoặc Về trang chủ]
  I --> J[Sảnh chờ]
```

Chi tiết:

- Ô nhập tự nhận diện, **không** có tab "Nhập mã" / "Nhập link". Placeholder: `Nhập mã phòng hoặc dán link mời`.
- Dán link xong là tự vào (không cần bấm Enter) nếu link hợp lệ.
- Mở link mời trực tiếp `/r/ABC123` bỏ qua trang chủ, vào thẳng bước F.

## 2. Đăng nhập / khách

```mermaid
flowchart LR
  A[Sheet đăng nhập] -->|Tiếp tục với Google| B(OAuth) --> D[Quay lại đúng nơi đang đi]
  A -->|Chơi với tư cách khách| C[Nhập tên hiển thị 2–20 ký tự] --> D
```

- Khách có thể nâng cấp lên tài khoản Google sau (trong menu hồ sơ), giữ nguyên tên.
- Không bắt đăng nhập để xem trang chủ hay nhập mã.

## 3. Tạo phòng và mời

```mermaid
flowchart TD
  A[Trang chủ: Tạo phòng] --> B{Đã đăng nhập / khách?}
  B -->|Chưa| L[Sheet đăng nhập] --> C
  B -->|Rồi| C[Tạo phòng: số người 8–20, bộ vai trò gợi ý, tuỳ chọn riêng tư]
  C --> D(Tạo phòng, cấp mã) --> E[Sảnh chờ với tư cách chủ phòng]
  E --> F[Mời: Sao chép link / Sao chép mã / Gửi email / Chia sẻ hệ thống]
```

- Mặc định hợp lý để tạo phòng chỉ với 1 chạm: 12 người, bộ vai trò cơ bản. Tuỳ chỉnh nằm trong mục "Nâng cao" thu gọn.
- "Gửi email": ô nhập nhiều email (chip), gửi 1 lần.

## 4. Sảnh chờ

```mermaid
flowchart TD
  A[Sảnh chờ: lưới video + danh sách + mã phòng] --> B{Vai trò}
  B -->|Người chơi| C[Bật/tắt Sẵn sàng]
  B -->|Chủ phòng| D[Chỉnh vai trò / đuổi người / Bắt đầu]
  D -->|Đủ người tối thiểu & tất cả sẵn sàng| E(Chia vai)
  D -->|Chưa đủ| D2[Nút Bắt đầu bị khoá + lý do: 'Cần thêm 3 người']
  E --> F{Cách chia vai?}
  F -->|Hệ thống tự chia| F1[Màn hình nhận vai: mở thẻ của mình]
  F -->|Tự lật thẻ| F2[Bàn thẻ úp: mỗi người chọn và lật 1 thẻ]
```

## 5. Vòng lặp một ván

```mermaid
flowchart TD
  R[Nhận vai: chạm để mở thẻ] --> N1
  subgraph Đêm
    N1[Đêm buông: mọi người tắt mic, video mờ] --> N2{Có hành động đêm?}
    N2 -->|Có: Sói, Tiên tri, Bảo vệ...| N3[Chọn mục tiêu trên lưới + Xác nhận]
    N2 -->|Không| N4[Màn hình chờ: 'Làng đang ngủ…' + đồng hồ]
  end
  N3 --> D1
  N4 --> D1
  subgraph Ngày
    D1[Bình minh: công bố ai bị loại đêm qua] --> D2[Thảo luận: mic mở, đồng hồ]
    D2 --> D3[Bỏ phiếu: chạm vào ô video để vote, đếm phiếu trực tiếp. Người bị câm lặng không vote]
    D3 --> D4{Có người bị treo cổ?}
    D4 -->|Có| D5[Lời trăng trối 30s → loại]
    D4 -->|Hoà hoặc Bỏ qua nhiều nhất| D6[Không ai bị loại]
  end
  D5 --> W{Phe nào thắng?}
  D6 --> W
  W -->|Chưa| N1
  W -->|Có| E[Kết thúc: lật mọi vai, phe thắng, nhật ký ván, Chơi lại]
```

Người đã chết: ô video xám, vào chế độ **khán giả** (xem được, không nói trong pha thảo luận, không bỏ phiếu). Có kênh chat chung `SPECTATOR` với khán giả và quản trò người.
