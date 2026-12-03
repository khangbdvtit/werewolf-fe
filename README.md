# werewolf-fe

Frontend cho game Ma Sói online (8–20 người, voice/video).

## Stack

- React 19 + TypeScript (strict) + Vite 8
- Tailwind CSS 4 + shadcn/ui (`components.json`, `cn` trong `src/lib/utils.ts`)
- React Router 8, TanStack Query 5, Zustand 5
- Realtime: `@stomp/stompjs` (game state qua WebSocket), `livekit-client` + `@livekit/components-react` (voice/video)
- Đăng nhập: `@react-oauth/google`
- Chất lượng: ESLint (typescript-eslint strict, type-checked) + Prettier, Vitest + Testing Library

## Bắt đầu

Yêu cầu Node.js 22+.

**Cách nhanh nhất (Windows):** bấm đúp `scripts\dev.cmd`, hoặc chạy `npm run dev:local` ở mọi hệ điều hành.
Script sẽ kiểm tra Node 22+, tạo `.env` từ `.env.example` nếu chưa có, chạy `npm install` nếu chưa có `node_modules`, rồi mở dev server ở http://localhost:5173.
Mặc định FE gọi BE ở `http://localhost:8080` và dùng Google mock. Hãy chạy werewolf-be trước (xem README của BE).

Làm tay:

```bash
npm install
cp .env.example .env   # Windows: copy .env.example .env
npm run dev            # http://localhost:5173
```

## Scripts

| Lệnh                   | Việc làm                                                       |
| ---------------------- | -------------------------------------------------------------- |
| `npm run dev`          | Chạy dev server                                                |
| `npm run dev:local`    | Kiểm tra Node, tạo `.env`, cài package nếu thiếu, rồi chạy dev |
| `npm run build`        | Type-check + build production                                  |
| `npm run preview`      | Xem bản build                                                  |
| `npm test`             | Chạy test một lần                                              |
| `npm run test:watch`   | Test ở chế độ watch                                            |
| `npm run lint`         | ESLint                                                         |
| `npm run typecheck`    | Chỉ type-check                                                 |
| `npm run format`       | Prettier ghi đè                                                |
| `npm run format:check` | Prettier kiểm tra                                              |

Thêm component shadcn: `npx shadcn@latest add button`.

## Cấu trúc

```
src/
  App.tsx            providers (Google OAuth, TanStack Query, Router)
  router.tsx         định tuyến
  lib/               env, cn util
  pages/             trang không thuộc feature nào (Home, 404)
  features/
    auth/            đăng nhập Google / khách, auth store
    room/            ô tìm phòng (ID hoặc link mời), phòng chờ
    game/            màn chơi
  styles/tokens/     design tokens (do Designer quản lý)
```

Route (theo ADR-0007): `/` trang chủ, `/login?next=…`, `/new` tạo phòng, `/r/:code` phòng chờ / link mời, `/r/:code/play` ván chơi. Mã phòng theo ADR-0009 (6 ký tự Crockford Base32).

## Biến môi trường

| Biến                    | Ý nghĩa                                                                                              |
| ----------------------- | ---------------------------------------------------------------------------------------------------- |
| `VITE_API_URL`          | URL của werewolf-be                                                                                  |
| `VITE_GOOGLE_CLIENT_ID` | OAuth Client ID (Web) của Google                                                                     |
| `VITE_GOOGLE_AUTH_MOCK` | `true` (mặc định): nút Google đăng nhập user giả qua endpoint khách. Đặt `false` khi đã có Client ID |
| `VITE_LIVEKIT_URL`      | URL server LiveKit                                                                                   |
