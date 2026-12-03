import { createBrowserRouter } from 'react-router'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RequireAuth } from '@/features/auth/RequireAuth'
import { GamePage } from '@/features/game/pages/GamePage'
import { CreateRoomPage } from '@/features/room/pages/CreateRoomPage'
import { RoomLobbyPage } from '@/features/room/pages/RoomLobbyPage'
import { HomePage } from '@/pages/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'

export const router = createBrowserRouter([
  { path: '/', element: <HomePage /> },
  { path: '/login', element: <LoginPage /> },
  {
    element: <RequireAuth />,
    children: [
      { path: '/new', element: <CreateRoomPage /> },
      { path: '/r/:code', element: <RoomLobbyPage /> },
      { path: '/r/:code/play', element: <GamePage /> },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
