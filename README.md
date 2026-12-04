# werewolf-fe

Frontend cho game Ma Sói online (8–20 người, voice/video).

## Stack

- React 19 + TypeScript (strict) + Vite 8
- Tailwind CSS 4 + shadcn/ui (`components.json`, `cn` trong `src/lib/utils.ts`)
- React Router 8, TanStack Query 5, Zustand 5
- Realtime: `@stomp/stompjs` (WebSocket), `livekit-client` (voice/video); đăng nhập: `@react-oauth/google`
- ESLint (strict, type-checked) + Prettier, Vitest + Testing Library

## Bắt đầu

Yêu cầu Node.js 22+. Chạy werewolf-be trước (mặc định FE gọi `http://localhost:8080` và dùng Google mock). Muốn đổi thì chép `.env.example` thành `.env` rồi sửa.

```bash
npm install
npm run dev   # http://localhost:5173
```

## Scripts

Xem `package.json`: `dev`, `build`, `preview`, `test`, `lint`, `typecheck`, `format`, `format:check`.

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
