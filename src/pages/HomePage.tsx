import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { logout } from '@/features/auth/api'
import { useAuthStore } from '@/features/auth/auth-store'
import { getMyRoom } from '@/features/room/api'
import { JoinRoomForm } from '@/features/room/components/JoinRoomForm'

export function HomePage() {
  const user = useAuthStore((s) => s.user)
  const myRoom = useQuery({
    queryKey: ['me', 'room', user?.id],
    queryFn: async () => (await getMyRoom()) ?? null,
    enabled: user !== null,
  })

  return (
    <div className="flex min-h-svh flex-col">
      <header className="flex items-center justify-between p-4">
        <span className="font-display text-lg font-bold">Ma Sói</span>
        {user ? (
          <div className="flex items-center gap-3 text-sm">
            <span>{user.displayName}</span>
            <button
              type="button"
              onClick={() => void logout()}
              className="min-h-11 rounded-md px-3 hover:bg-secondary"
            >
              Đăng xuất
            </button>
          </div>
        ) : (
          <Link to="/login" className="min-h-11 rounded-md px-3 py-2 text-sm hover:bg-secondary">
            Đăng nhập
          </Link>
        )}
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-6 p-6">
        <div className="text-center">
          <h1 className="font-display text-4xl font-bold">Làng dưới trăng</h1>
          <p className="text-muted-foreground">Chơi Ma sói qua voice với bạn bè</p>
        </div>
        {myRoom.data && (
          <Link
            to={`/r/${myRoom.data.code}`}
            className="min-h-11 rounded-md bg-secondary px-4 py-2 font-medium hover:opacity-90"
          >
            Quay lại phòng {myRoom.data.code}
          </Link>
        )}
        <JoinRoomForm />
        <p className="text-sm text-muted-foreground">hoặc</p>
        <Link
          to="/new"
          className="min-h-11 rounded-md border border-input px-6 py-2 font-medium hover:bg-secondary"
        >
          + Tạo phòng mới
        </Link>
      </main>
    </div>
  )
}
