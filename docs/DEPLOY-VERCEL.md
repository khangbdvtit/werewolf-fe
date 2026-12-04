# Deploy frontend lên Vercel

Frontend (repo này) chạy trên Vercel. Backend werewolf-be chạy trên VPS với tên miền DuckDNS có HTTPS
(Caddy). Làm backend trước, vì frontend cần địa chỉ HTTPS của backend.

## Trước khi bắt đầu

- Code đã push lên GitHub (nhánh `main`).
- Backend đã chạy được ở `https://<tên>.duckdns.org`: mở địa chỉ đó trên trình duyệt
  thấy có trả lời (kể cả trang lỗi 404 của backend) và không báo lỗi chứng chỉ.
- Có Google Client ID (Google Cloud Console → APIs & Services → Credentials).
- Nếu có voice: địa chỉ LiveKit dạng `wss://...`.

## 1. Tạo project trên Vercel

1. Vào [vercel.com](https://vercel.com), đăng nhập bằng GitHub.
2. **Add New… → Project**, chọn repo `werewolf-fe`, bấm **Import**.
3. Vercel tự nhận Vite nhờ `vercel.json` (build `npm run build`, thư mục `dist`). Không cần sửa
   Build & Output Settings.

## 2. Đặt biến môi trường

Ngay ở màn Import (mục **Environment Variables**), hoặc sau này ở **Settings → Environment Variables**:

| Tên                     | Giá trị ví dụ                     | Bắt buộc     |
| ----------------------- | --------------------------------- | ------------ |
| `VITE_API_URL`          | `https://<tên>.duckdns.org`       | Có           |
| `VITE_GOOGLE_CLIENT_ID` | `xxxx.apps.googleusercontent.com` | Có           |
| `VITE_LIVEKIT_URL`      | `wss://<địa chỉ LiveKit>`         | Nếu có voice |

- `VITE_API_URL` không có `/` ở cuối và không có `/api/v1`. WebSocket tự dùng `wss://` cùng địa chỉ.
- Không đặt `VITE_GOOGLE_AUTH_MOCK`: bản build production mặc định dùng Google thật.
- Thiếu `VITE_API_URL`, `VITE_GOOGLE_CLIENT_ID`, hoặc `VITE_API_URL` không bắt đầu bằng `https://`,
  build trên Vercel sẽ dừng với thông báo nêu tên biến. Sửa biến rồi **Redeploy**.
- Các biến `VITE_*` được đóng vào code lúc build, nên đổi biến xong phải **Deployments → … → Redeploy**
  mới có hiệu lực. Không đặt bí mật nào vào biến `VITE_*` (ai cũng đọc được trong trình duyệt).

Bấm **Deploy**. Xong bạn có địa chỉ dạng `https://werewolf-fe-xxxx.vercel.app`.

## 3. Cho phép địa chỉ Vercel ở Google

Google Cloud Console → **APIs & Services → Credentials** → mở OAuth client (Web application) →
**Authorized JavaScript origins** → **Add URI**:

- `https://werewolf-fe-xxxx.vercel.app` (đúng địa chỉ của bạn, không có `/` cuối, không có đường dẫn)
- Thêm cả tên miền riêng nếu có (bước 5).

Lưu lại. Google có thể mất vài phút mới nhận.

Lưu ý: mỗi bản Preview (nhánh khác `main`) có địa chỉ riêng, nên nút Google không chạy ở đó trừ khi bạn
thêm địa chỉ đó vào danh sách. Chế độ khách vẫn chạy.

## 4. Cho phép địa chỉ Vercel ở backend

Backend phải cho phép địa chỉ Vercel trong CORS và WebSocket (allowed origins), nếu không trình duyệt
sẽ chặn mọi request. Đặt địa chỉ `https://werewolf-fe-xxxx.vercel.app` vào cấu hình origins của
werewolf-be (xem hướng dẫn deploy backend) rồi khởi động lại backend.

## 5. Tên miền riêng (không bắt buộc)

**Settings → Domains → Add**, nhập tên miền và làm theo bản ghi DNS Vercel đưa ra. Khi tên miền chạy,
thêm nó vào Google (bước 3) và CORS backend (bước 4).

## 6. Kiểm tra

1. Mở địa chỉ Vercel, vào thẳng một đường dẫn như `/login` rồi tải lại trang: phải hiện trang, không
   ra 404 (nhờ rewrite trong `vercel.json`).
2. Chơi với tư cách khách, tạo phòng: được là REST và CORS đã ổn.
3. Mở link mời ở máy khác, vào phòng thấy người chơi cập nhật: WebSocket `wss://` đã ổn.
4. Đăng nhập Google.

Khi lỗi, mở DevTools (F12) → **Console** và **Network**:

| Thấy                                | Nguyên nhân thường gặp                               |
| ----------------------------------- | ---------------------------------------------------- |
| `blocked by CORS policy`            | Backend chưa cho phép địa chỉ Vercel (bước 4)        |
| `Mixed Content`                     | `VITE_API_URL` là `http://`, phải là `https://`      |
| Request tới `localhost:8080`        | Chưa đặt `VITE_API_URL` hoặc chưa Redeploy           |
| Google báo `origin is not allowed`  | Chưa thêm địa chỉ vào Authorized JavaScript origins  |
| Đăng nhập Google bị máy chủ từ chối | Backend còn chế độ mock hoặc `GOOGLE_CLIENT_ID` khác |

## Cập nhật về sau

Mỗi lần push lên `main`, Vercel tự build và deploy bản mới.
