import { createBrowserRouter } from 'react-router'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RequireAuth } from '@/features/auth/RequireAuth'
import { HomePage } from '@/pages/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'

// Room and game screens pull in STOMP and the game store, so the home and login pages skip them.
const route = (
  path: string | undefined,
  load: () => Promise<{ default: React.ComponentType }>,
) => ({
  ...(path ? { path } : { index: true as const }),
  lazy: async () => ({ Component: (await load()).default }),
})

export const router = createBrowserRouter([
  { path: '/', element: <HomePage /> },
  { path: '/login', element: <LoginPage /> },
  {
    element: <RequireAuth />,
    children: [
      route('/new', () =>
        import('@/features/room/pages/CreateRoomPage').then((m) => ({ default: m.CreateRoomPage })),
      ),
      {
        path: '/r/:code',
        lazy: async () => ({
          Component: (await import('@/features/room/RoomSession')).RoomSession,
        }),
        children: [
          route(undefined, () =>
            import('@/features/room/pages/RoomLobbyPage').then((m) => ({
              default: m.RoomLobbyPage,
            })),
          ),
          route('play', () =>
            import('@/features/game/pages/GamePage').then((m) => ({ default: m.GamePage })),
          ),
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
