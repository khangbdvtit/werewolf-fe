import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Lock, Settings2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { useAuthStore } from '@/features/auth/auth-store'
import { ApiError } from '@/lib/api'
import {
  joinRoom,
  leaveRoom,
  MIN_PLAYERS,
  startGame,
  updateSettings,
  type Narrator,
  type RoleCounts,
  type RoomDetail,
} from '../api'
import { ChatPanel } from '../components/ChatPanel'
import { CopyButton } from '../components/CopyButton'
import { GameSettingsDialog } from '../components/GameSettingsDialog'
import { NarratorLine } from '../components/NarratorLine'
import { NarratorPicker } from '../components/NarratorPicker'
import { PasswordDialog } from '../components/PasswordDialog'
import { PlayerList } from '../components/PlayerList'
import { SpectatorList } from '../components/SpectatorList'
import { narratorLabel } from '../lib/narrator-label'
import { normalizeRoomCode } from '../lib/parse-room-input'
import { readRoomPassword, saveRoomPassword } from '../lib/room-password'
import { roleCountsError, totalRoles } from '../lib/roles'
import { RoleCountsEditor } from '../components/RoleCountsEditor'
import { useRoomStore } from '../room-store'
import { useRoomEvents } from '../use-room-events'
import { Button } from '@/components/ui/button'

const JOIN_ERRORS: Record<string, string> = {
  ROOM_NOT_FOUND: 'Phòng không tồn tại hoặc đã kết thúc.',
  ROOM_FULL: 'Phòng đã đầy.',
  GAME_IN_PROGRESS: 'Ván đang diễn ra, chưa vào được.',
}

const START_ERRORS: Record<string, string> = {
  NOT_ENOUGH_PLAYERS: `Cần ít nhất ${String(MIN_PLAYERS)} người để bắt đầu.`,
  GAME_IN_PROGRESS: 'Ván đã bắt đầu.',
  FORBIDDEN: 'Chỉ chủ phòng mới bắt đầu được.',
  ROLE_COUNT_MISMATCH: 'Số vai chưa khớp số người chơi.',
}

const isCode = (error: unknown, ...codes: string[]) =>
  error instanceof ApiError && codes.includes(error.code)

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
  const queryClient = useQueryClient()
  const me = useAuthStore((s) => s.user)
  const { room, setRoom, narration } = useRoomStore()
  const [editing, setEditing] = useState(false)

  // POST join is idempotent (REST.md), so it doubles as "load room" on refresh/reconnect.
  // Members rejoin without a password; others send the one remembered for this session, if any.
  const join = useQuery({
    queryKey: ['room', code],
    queryFn: async () => {
      const password = readRoomPassword(code)
      try {
        const detail = await joinRoom(code, password)
        setRoom(detail)
        return detail
      } catch (error) {
        if (password && isCode(error, 'WRONG_PASSWORD')) saveRoomPassword(code, null)
        throw error
      }
    },
    staleTime: Infinity,
    retry: false,
  })
  const { refetch } = join
  const joined = useCallback(
    (detail: RoomDetail) => {
      setRoom(detail)
      queryClient.setQueryData(['room', code], detail)
    },
    [code, queryClient, setRoom],
  )
  const sendChat = useRoomEvents(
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
  // Host edits roles locally; the whole object is saved 400ms after the last tap, so quick taps
  // never build on a stale server echo. The draft wins over incoming SETTINGS_UPDATED until saved.
  const [draftRoles, setDraftRoles] = useState<RoleCounts | null>(null)
  const changeRoles = useMutation({
    scope: { id: `roles-${code}` },
    mutationFn: (roleCounts: RoleCounts) => updateSettings(code, { roleCounts }),
    onSuccess: (next, sent) => {
      setRoom(next)
      setDraftRoles((d) => (d === sent ? null : d))
    },
    onError: () => {
      setDraftRoles(null)
    },
  })
  const { mutate: saveRoles } = changeRoles
  useEffect(() => {
    if (!draftRoles) return
    const t = setTimeout(() => {
      saveRoles(draftRoles)
    }, 400)
    return () => {
      clearTimeout(t)
    }
  }, [draftRoles, saveRoles])
  const leave = useMutation({
    mutationFn: () => leaveRoom(code),
    onSettled: () => void navigate('/'),
  })

  const inGame = room?.code === code && room.status === 'IN_GAME'
  useEffect(() => {
    if (inGame) void navigate(`/r/${code}/play`)
  }, [inGame, code, navigate])

  if (isCode(join.error, 'WRONG_PASSWORD', 'RATE_LIMITED'))
    return (
      <PasswordDialog
        code={code}
        initiallyLocked={isCode(join.error, 'RATE_LIMITED')}
        onJoined={joined}
        onCancel={() => void navigate('/')}
      />
    )
  if (join.isError) return <LobbyError message={errorMessage(join.error, JOIN_ERRORS)} />
  if (room?.code !== code) return <p className="p-6 text-muted-foreground">Đang vào phòng…</p>

  const isHost = room.hostId === me?.id
  const { narrator } = room.settings
  const roleCounts = draftRoles ?? room.settings.roleCounts
  const members = room.players.filter((p) => !p.isSpectator)
  const spectators = room.players.filter((p) => p.isSpectator)
  // A person narrating (chosen or drawn) does not count as a player (REST.md /start).
  const playing = members.length - (narrator.mode === 'AUTO' ? 0 : 1)
  const missing = MIN_PLAYERS - playing
  const roleGap = totalRoles(roleCounts) - playing
  const startHint =
    missing > 0
      ? `Cần thêm ${String(missing)} người`
      : roleGap !== 0 || roleCountsError(roleCounts, room.maxPlayers)
        ? 'Số vai cần khớp số người chơi'
        : ''

  return (
    <main className="mx-auto flex min-h-svh max-w-5xl flex-col gap-6 p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 font-display text-2xl font-bold">
            {room.hasPassword && <Lock className="size-5 shrink-0" aria-label="Có mật khẩu" />}
            {room.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            Mã {room.code} · {members.length}/{room.maxPlayers} người chơi
            {spectators.length > 0 && ` · 👁 ${String(spectators.length)}`}
          </p>
        </div>
        <Button
          type="button"
          onClick={() => {
            leave.mutate()
          }}
          disabled={leave.isPending}
          variant="ghost"
          className="h-11 text-muted-foreground"
        >
          Rời phòng
        </Button>
      </header>

      <section aria-label="Mời bạn bè" className="flex flex-wrap gap-2">
        <CopyButton text={room.inviteUrl} label="Sao chép link" />
        <CopyButton text={room.code} label="Sao chép mã phòng" />
      </section>

      <RoleCountsEditor
        value={roleCounts}
        players={playing}
        maxPlayers={room.maxPlayers}
        onChange={
          isHost
            ? (next) => {
                setDraftRoles(next)
              }
            : undefined
        }
      />
      {changeRoles.isError && (
        <p role="alert" className="text-sm text-destructive">
          Không lưu được phân vai, thử lại nhé.
        </p>
      )}

      <section aria-label="Người chơi" className="flex flex-col gap-3">
        <PlayerList players={members} meId={me?.id} />
        <SpectatorList spectators={spectators} />
      </section>

      <NarratorLine messages={narration} />

      <section aria-label="Cách chia vai" className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted-foreground">
          {room.settings.roleDealing === 'PICK' ? 'Người chơi tự lật thẻ' : 'Hệ thống chia vai'} ·
          Đêm {room.settings.nightSeconds}s · Thảo luận {room.settings.discussionSeconds}s · Bỏ
          phiếu {room.settings.voteSeconds}s
        </span>
        {isHost && (
          <Button
            type="button"
            variant="outline"
            className="h-11"
            onClick={() => {
              setEditing(true)
            }}
          >
            <Settings2 aria-hidden /> Cài đặt phòng
          </Button>
        )}
      </section>
      {editing && (
        <GameSettingsDialog
          room={room}
          onSaved={setRoom}
          onClose={() => {
            setEditing(false)
          }}
        />
      )}

      <ChatPanel players={room.players} send={sendChat} />

      <footer className="mt-auto flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-end sm:justify-between">
        {isHost ? (
          <>
            <div className="flex flex-col gap-1">
              <NarratorPicker
                players={members}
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
              <Button
                type="button"
                disabled={startHint !== '' || draftRoles !== null || start.isPending}
                aria-describedby="start-hint"
                onClick={() => {
                  start.mutate()
                }}
                size="lg"
                className="h-11"
              >
                Bắt đầu
              </Button>
              <p id="start-hint" role="status" className="text-sm text-muted-foreground">
                {start.isError ? errorMessage(start.error, START_ERRORS) : startHint}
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
      <Button asChild variant="outline" className="h-11">
        <Link to="/">Về trang chủ</Link>
      </Button>
    </main>
  )
}
