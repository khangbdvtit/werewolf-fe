import { useMutation, useQuery } from '@tanstack/react-query'
import { useCallback, useEffect } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { useAuthStore } from '@/features/auth/auth-store'
import { ApiError } from '@/lib/api'
import { joinRoom, leaveRoom, MIN_PLAYERS, startGame, updateSettings, type Narrator } from '../api'
import { CopyButton } from '../components/CopyButton'
import { NarratorPicker } from '../components/NarratorPicker'
import { narratorLabel } from '../lib/narrator-label'
import { PlayerList } from '../components/PlayerList'
import { normalizeRoomCode } from '../lib/parse-room-input'
import { useRoomStore } from '../room-store'
import { useRoomEvents } from '../use-room-events'

const JOIN_ERRORS: Record<string, string> = {
  ROOM_NOT_FOUND: 'Phòng không tồn tại hoặc đã kết thúc.',
  ROOM_FULL: 'Phòng đã đầy.',
  GAME_IN_PROGRESS: 'Ván đang diễn ra, chưa vào được.',
}

const START_ERRORS: Record<string, string> = {
  NOT_ENOUGH_PLAYERS: `Cần ít nhất ${String(MIN_PLAYERS)} người để bắt đầu.`,
  GAME_IN_PROGRESS: 'Ván đã bắt đầu.',
  FORBIDDEN: 'Chỉ chủ phòng mới bắt đầu được.',
}

function errorMessage(error: unknown, messages: Record<string, string>) {
  return (error instanceof ApiError && messages[error.code]) || 'Có lỗi xảy ra, thử lại sau nhé.'
}

export function RoomLobbyPage() {
  const params = useParams()
  const code = normalizeRoomCode(params.code ?? '')
  if (!code) return <LobbyError message="Mã phòng không hợp lệ." />
  if (code !== params.code) return <Navigate to={`/r/${code}`} replace />
  return <Lobby code={code} />
}

function Lobby({ code }: { code: string }) {
  const navigate = useNavigate()
  const me = useAuthStore((s) => s.user)
  const { room, setRoom } = useRoomStore()

  // POST join is idempotent (REST.md), so it doubles as "load room" on refresh/reconnect.
  const join = useQuery({
    queryKey: ['room', code],
    queryFn: async () => {
      const detail = await joinRoom(code)
      setRoom(detail)
      return detail
    },
    staleTime: Infinity,
    retry: false,
  })
  const { refetch } = join
  useRoomEvents(
    code,
    join.isSuccess,
    useCallback(() => void refetch(), [refetch]),
  )
  useEffect(
    () => () => {
      setRoom(null)
    },
    [setRoom],
  )

  const start = useMutation({ mutationFn: () => startGame(code) })
  const changeNarrator = useMutation({
    mutationFn: (narrator: Narrator) => updateSettings(code, { narrator }),
    onSuccess: setRoom,
  })
  const leave = useMutation({
    mutationFn: () => leaveRoom(code),
    onSettled: () => void navigate('/'),
  })

  const inGame = room?.code === code && room.status === 'IN_GAME'
  useEffect(() => {
    if (inGame) void navigate(`/r/${code}/play`)
  }, [inGame, code, navigate])

  if (join.isError) return <LobbyError message={errorMessage(join.error, JOIN_ERRORS)} />
  if (room?.code !== code) return <p className="p-6 text-muted-foreground">Đang vào phòng…</p>

  const isHost = room.hostId === me?.id
  const { narrator } = room.settings
  // A person narrating (chosen or drawn) does not count as a player (REST.md /start).
  const playing = room.players.length - (narrator.mode === 'AUTO' ? 0 : 1)
  const missing = MIN_PLAYERS - playing

  return (
    <main className="mx-auto flex min-h-svh max-w-5xl flex-col gap-6 p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Phòng {room.code}</h1>
          <p className="text-sm text-muted-foreground">
            {room.players.length}/{room.maxPlayers} người chơi
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            leave.mutate()
          }}
          disabled={leave.isPending}
          className="min-h-11 rounded-md px-4 py-2 text-muted-foreground hover:bg-secondary"
        >
          Rời phòng
        </button>
      </header>

      <section aria-label="Mời bạn bè" className="flex flex-wrap gap-2">
        <CopyButton text={room.inviteUrl} label="Sao chép link" />
        <CopyButton text={room.code} label="Sao chép mã phòng" />
      </section>

      <section aria-label="Người chơi">
        <PlayerList players={room.players} meId={me?.id} />
      </section>

      <footer className="mt-auto flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-end sm:justify-between">
        {isHost ? (
          <>
            <div className="flex flex-col gap-1">
              <NarratorPicker
                players={room.players}
                value={narrator}
                disabled={changeNarrator.isPending}
                onChange={(next) => {
                  changeNarrator.mutate(next)
                }}
              />
              {changeNarrator.isError && (
                <p role="alert" className="text-sm text-destructive">
                  Không đổi được quản trò, thử lại nhé.
                </p>
              )}
            </div>
            <div className="flex flex-col items-stretch gap-1 sm:items-end">
              <button
                type="button"
                disabled={missing > 0 || start.isPending}
                aria-describedby="start-hint"
                onClick={() => {
                  start.mutate()
                }}
                className="min-h-11 rounded-md bg-primary px-6 py-2 font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
              >
                Bắt đầu
              </button>
              <p id="start-hint" role="status" className="text-sm text-muted-foreground">
                {start.isError
                  ? errorMessage(start.error, START_ERRORS)
                  : missing > 0
                    ? `Cần thêm ${String(missing)} người`
                    : ''}
              </p>
            </div>
          </>
        ) : (
          <div className="flex flex-col gap-1 text-muted-foreground">
            <p>Quản trò: {narratorLabel(narrator, room.players)}</p>
            <p>Đang chờ chủ phòng bắt đầu…</p>
          </div>
        )}
      </footer>
    </main>
  )
}

function LobbyError({ message }: { message: string }) {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center">
      <p role="alert" className="text-lg">
        {message}
      </p>
      <Link to="/" className="underline">
        Về trang chủ
      </Link>
    </main>
  )
}
