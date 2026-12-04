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
  H -->|Phòng có mật khẩu| PW[Nhập mật khẩu, xem screens/home-join.md]
  PW -->|Đúng| I[Kiểm tra mic]
  H -->|Phòng tồn tại, còn chỗ| I
  H -->|Không tồn tại| E2[Lỗi: 'Không tìm thấy phòng ABC123']
  H -->|Ván đã bắt đầu| SP[Vào với tư cách khán giả, xem screens/spectator.md; hết 20 chỗ: Phòng khán giả đã đầy]
  H -->|Chưa bắt đầu nhưng đã đủ người| FULL[Phòng đã đầy, về trang chủ]
  I --> J[Màn Phân vai, nơi chờ người chơi]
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

## 3. Tạo phòng, phân vai và chờ người chơi

```mermaid
flowchart TD
  A[Trang chủ: Tạo phòng] --> B{Đã đăng nhập / khách?}
  B -->|Chưa| L[Sheet đăng nhập] --> C
  B -->|Rồi| C[Tạo phòng: tên bắt buộc, mật khẩu tuỳ chọn]
  C --> D(Tạo phòng, cấp mã) --> E[Màn Phân vai và chờ người chơi, xem screens/create-room.md]
  E --> F[Chủ phòng chia số lượng từng vai; mời: link, mã, email]
```

## 4. Từ phân vai đến lật thẻ

```mermaid
flowchart TD
  A[Màn Phân vai: lưới thẻ vai 1 đến 4 cột + người chơi vào chờ ngay tại đây] --> B{Chủ phòng bấm Bắt đầu?}
  B -->|Số người chơi khác tổng vai| B2[Nút khoá + lý do: 'Cần thêm 3 người']
  B -->|Đủ người| C[Màn hình trò chơi]
  C --> D{Cách chia vai?}
  D -->|Tự lật thẻ, mặc định| D2[Lưới thẻ úp: mỗi người lật 1 thẻ, quản trò nói dưới lưới]
  D -->|Hệ thống tự chia| D1[Mỗi người mở thẻ của mình]
  D2 --> E[Ván bắt đầu: đêm đầu tiên]
  D1 --> E
```

- Người vào phòng sau khi ván bắt đầu thành khán giả (screens/spectator.md, tối đa 20). Nếu phòng đã đủ người trước khi bắt đầu thì người vào sau nhận "Phòng đã đầy", không thành khán giả.

## 5. Vòng lặp một ván

```mermaid
flowchart TD
  R[Nhận vai: lật thẻ trên bàn hoặc mở thẻ của mình] --> N1
  subgraph Đêm
    N1[Đêm buông: mọi người tắt mic, avatar mờ] --> N2{Có hành động đêm?}
    N2 -->|Có: Sói, Tiên tri, Bảo vệ...| N3[Chọn mục tiêu trên lưới + Xác nhận]
    N2 -->|Không| N4[Màn hình chờ: 'Làng đang ngủ…' + đồng hồ]
  end
  N3 --> D1
  N4 --> D1
  subgraph Ngày
    D1[Bình minh: công bố ai bị loại đêm qua] --> D2[Thảo luận: mic mở, đồng hồ]
    D2 --> D3[Bỏ phiếu: chạm vào ô người chơi để vote, đếm phiếu trực tiếp. Người bị câm lặng không vote]
    D3 --> D4{Có người bị treo cổ?}
    D4 -->|Có| D5[Lời trăng trối 30s → loại]
    D4 -->|Hoà hoặc Bỏ qua nhiều nhất| D6[Không ai bị loại]
  end
  D5 --> W{Phe nào thắng?}
  D6 --> W
  W -->|Chưa| N1
  W -->|Có| E[Kết thúc: lật mọi vai, phe thắng, nhật ký ván, Chơi lại]
```

Người đã chết: ô người chơi xám, vào chế độ **khán giả** (xem được, không nói trong pha thảo luận, không bỏ phiếu). Có kênh chat chung `SPECTATOR` với khán giả và quản trò người.
