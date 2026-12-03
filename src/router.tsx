import { createBrowserRouter } from 'react-router'
import { GamePage } from '@/features/game/pages/GamePage'
import { RoomLobbyPage } from '@/features/room/pages/RoomLobbyPage'
import { HomePage } from '@/pages/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'

export const router = createBrowserRouter([
  { path: '/', element: <HomePage /> },
  { path: '/r/:code', element: <RoomLobbyPage /> },
  { path: '/r/:code/play', element: <GamePage /> },
  { path: '*', element: <NotFoundPage /> },
])
