# werewolf-fe

Frontend game Ma Sói (React 19, TS strict, Vite, Tailwind + shadcn). Trả lời Kam bằng tiếng Việt.

## Lệnh

- `npm run dev` (5173; cần werewolf-be ở 8080), `npm run build`
- Trước khi báo xong: `npm run lint && npm run typecheck && npm test && npm run build`
- `npm run format` (Prettier: không dấu `;`, nháy đơn, rộng 100)
- Thêm shadcn: `npx shadcn@latest add <tên>`

## Quy ước bắt buộc

- Server quyết định pha, quyền chat, quyền mic. FE chỉ hiển thị theo sự kiện, đếm ngược theo `endsAt`.
- REST qua TanStack Query. Sự kiện STOMP đi qua reducer thuần trong Zustand, có test Vitest.
- Màu, chữ, khoảng cách lấy từ design tokens (`text-moon`, `bg-silenced-surface`, `--rc-*`), không hard-code. Theme đêm/ngày đặt bằng `data-phase` trên `<html>`.
- Làm hoặc sửa giao diện: gọi skill `frontend-design` trước, rồi bám design tokens và `docs/design/`.
- Truy cập: nút chạm tối thiểu 44px (`h-11`), có `aria-label`, trạng thái không chỉ dựa vào màu.
- Không sửa: `src/styles/tokens*` và `docs/design/` (Designer), `e2e/` (QA), `.github/` (Infra).
- Access token chỉ giữ trong bộ nhớ (ADR-0005). Mã phòng: ADR-0009.
- Commit nhỏ, đúng tác giả của Kam; Kam tự push.

## Việc nào đọc docs nào

Docs BE ở `../werewolf-be/docs/`.

| Việc                             | Đọc                                             |
| -------------------------------- | ----------------------------------------------- |
| Gọi REST                         | `api/REST.md`                                   |
| Sự kiện, hành động, lỗi realtime | `api/WEBSOCKET.md`                              |
| Pha, vai, ai được thấy/chat gì   | `GAME_RULES.md` (§4.1 chat)                     |
| Chọn thư viện, cấu trúc FE       | `adr/0007-frontend-stack.md`                    |
| Đăng nhập, token                 | `adr/0005-auth-google-guest-jwt.md`             |
| Màn hình, luồng, thành phần      | `docs/design/` (đọc đúng file của màn đang làm) |
| Voice/video                      | `adr/0006-livekit-sfu-turn.md`                  |
