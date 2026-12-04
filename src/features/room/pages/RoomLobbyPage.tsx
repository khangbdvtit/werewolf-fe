import { useMutation } from '@tanstack/react-query'
import { Lock, Settings2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { useAuthStore } from '@/features/auth/auth-store'
import { ApiError } from '@/lib/api'
import {
  leaveRoom,
  MIN_PLAYERS,
  startGame,
  updateSettings,
  type Narrator,
  type RoleCounts,
  type RoleDealing,
} from '../api'
import { ChatPanel } from '../components/ChatPanel'
import { CopyButton } from '../components/CopyButton'
import { GameSettingsDialog } from '../components/GameSettingsDialog'
import { NarratorLine } from '../components/NarratorLine'
import { GlassPanel, MysticBackdrop } from '../components/MysticBackdrop'
import { NarratorPicker } from '../components/NarratorPicker'
import { PasswordDialog } from '../components/PasswordDialog'
import { PlayerList } from '../components/PlayerList'
import { SpectatorList } from '../components/SpectatorList'
import { narratorLabel } from '../lib/narrator-label'
import { normalizeRoomCode } from '../lib/parse-room-input'
import { roomSizeFor, startBlocker, totalRoles } from '../lib/roles'
import { RoleCountsEditor } from '../components/RoleCountsEditor'
import { useRoomStore } from '../room-store'
import { useJoinedRoom } from '../use-joined-room'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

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

const DEALING = [
  { value: 'PICK', label: 'Tự lật thẻ' },
  { value: 'AUTO', label: 'Hệ thống chia' },
] as const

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
  const me = useAuthStore((s) => s.user)
  const room = useRoomStore((s) => s.room)
  const setRoom = useRoomStore((s) => s.setRoom)
  const narration = useRoomStore((s) => s.narration)
  const [editing, setEditing] = useState(false)

  const { join, joined, sendChat } = useJoinedRoom(code)
  useEffect(
    () => () => {
      setRoom(null)
    },
    [setRoom],
  )

  const start = useMutation({
    mutationFn: async () => {
      await startGame(code)
    },
  })
  const changeDealing = useMutation({
    mutationFn: (roleDealing: RoleDealing) => updateSettings(code, { roleDealing }),
    onSuccess: setRoom,
  })
  const changeNarrator = useMutation({
    mutationFn: (narrator: Narrator) => updateSettings(code, { narrator }),
    onSuccess: setRoom,
  })
  // Host edits roles locally; the whole object is saved 400ms after the last tap, so quick taps
  // never build on a stale server echo. The draft wins over incoming SETTINGS_UPDATED until saved.
  const [draftRoles, setDraftRoles] = useState<RoleCounts | null>(null)
  const changeRoles = useMutation({
    scope: { id: `roles-${code}` },
    mutationFn: (roleCounts: RoleCounts) => {
      // Design S1b: the card total is the game size, so the room fills up at exactly that many.
      const current = useRoomStore.getState().room
      const members = current?.players.filter((p) => !p.isSpectator).length ?? 0
      const humanNarrator = current?.settings.narrator.mode !== 'AUTO'
      return updateSettings(code, {
        roleCounts,
        maxPlayers: roomSizeFor(roleCounts, members, humanNarrator),
      })
    },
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
  const startHint = startBlocker(roleCounts, playing)

  const seats = totalRoles(roleCounts)

  return (
    <MysticBackdrop>
      <main className="mx-auto flex min-h-svh max-w-6xl flex-col gap-6 p-4 pb-56 sm:p-6 sm:pb-56 lg:pb-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 font-display text-2xl font-bold">
              {room.hasPassword && <Lock className="size-5 shrink-0" aria-label="Có mật khẩu" />}
              {room.name}
            </h1>
            <p className="text-sm text-muted-foreground">
              Mã {room.code}
              {spectators.length > 0 && ` · 👁 ${String(spectators.length)}`}
            </p>
            <SeatDots filled={members.length} total={seats} />
          </div>
          <Button
            type="button"
            onClick={() => {
              leave.mutate()
            }}
            disabled={leave.isPending}
            variant="outline"
            className="h-11 border-wolf/50 bg-transparent text-wolf hover:bg-wolf-surface hover:text-wolf"
          >
            Rời phòng
          </Button>
        </header>

        <section aria-label="Mời bạn bè" className="flex flex-wrap gap-2">
          <CopyButton text={room.inviteUrl} label="Sao chép link" />
          <CopyButton text={room.code} label="Sao chép mã phòng" />
        </section>

        <div className="mx-auto grid w-full max-w-180 grid-cols-[minmax(0,1fr)] gap-6 lg:max-w-none lg:grid-cols-[minmax(0,880px)_360px] lg:items-start lg:justify-center">
          <div className="flex min-w-0 flex-col gap-6">
            <section aria-label="Cách chia vai" className="flex flex-wrap items-center gap-3">
              <span id="dealing-label" className="font-medium">
                Chia vai
              </span>
              {isHost ? (
                <div
                  role="radiogroup"
                  aria-labelledby="dealing-label"
                  className="flex rounded-md border border-border p-0.5"
                >
                  {DEALING.map((d) => (
                    <Button
                      key={d.value}
                      type="button"
                      role="radio"
                      aria-checked={room.settings.roleDealing === d.value}
                      variant={room.settings.roleDealing === d.value ? 'default' : 'ghost'}
                      disabled={changeDealing.isPending}
                      onClick={() => {
                        changeDealing.mutate(d.value)
                      }}
                      className="h-10"
                    >
                      {d.label}
                    </Button>
                  ))}
                </div>
              ) : (
                <span className="text-muted-foreground">
                  {DEALING.find((d) => d.value === room.settings.roleDealing)?.label}
                </span>
              )}
            </section>

            <RoleCountsEditor
              value={roleCounts}
              playing={playing}
              onChange={
                isHost
                  ? (next) => {
                      setDraftRoles(next)
                    }
                  : undefined
              }
            />
            {(changeRoles.isError || changeDealing.isError) && (
              <p role="alert" className="text-sm text-destructive">
                Không lưu được, thử lại nhé.
              </p>
            )}

            <NarratorLine messages={narration} />
            <ChatPanel players={room.players} send={sendChat} />
          </div>

          <GlassPanel
            as="aside"
            plain
            className="flex flex-col gap-6 lg:sticky lg:top-(--header-h) lg:rounded-card lg:border lg:border-border lg:bg-card lg:p-4 lg:supports-backdrop-filter:bg-[color-mix(in_oklab,var(--card)_72%,transparent)] lg:supports-backdrop-filter:backdrop-blur-md"
          >
            <section aria-labelledby="players-title" className="flex flex-col gap-3">
              <h2 id="players-title" className="font-display text-lg font-semibold">
                Người chơi ({members.length}/{seats})
              </h2>
              <PlayerList players={members} meId={me?.id} seats={seats} />
              <SpectatorList spectators={spectators} />
            </section>

            <section
              aria-label="Thời gian các pha"
              className="flex flex-wrap items-center gap-2 text-sm"
            >
              <span className="text-muted-foreground">
                Đêm {room.settings.nightSeconds}s · Thảo luận {room.settings.discussionSeconds}s ·
                Bỏ phiếu {room.settings.voteSeconds}s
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
                  <Settings2 aria-hidden /> Thời gian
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

            <footer className="flex flex-col gap-3 border-t border-border pt-4 max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-10 max-lg:border-t max-lg:bg-background/95 max-lg:p-4 max-lg:backdrop-blur">
              {isHost ? (
                <>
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
                  <p id="start-hint" role="status" className="text-sm text-muted-foreground">
                    {start.isError ? errorMessage(start.error, START_ERRORS) : startHint}
                  </p>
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
                </>
              ) : (
                <div className="flex flex-col gap-1 text-muted-foreground">
                  <p>Quản trò: {narratorLabel(narrator, room.players)}</p>
                  <p>Đang chờ chủ phòng bắt đầu…</p>
                </div>
              )}
            </footer>
          </GlassPanel>
        </div>
      </main>
    </MysticBackdrop>
  )
}

/** One dot per seat, lit when taken. Decorative: the heading and hint carry the same count in words. */
function SeatDots({ filled, total }: { filled: number; total: number }) {
  return (
    <span aria-hidden className="mt-2 flex flex-wrap gap-1.5">
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={cn(
            'rounded-full border',
            total > 12 ? 'size-2' : 'size-2.5 sm:size-3',
            i < filled ? 'border-primary bg-primary' : 'border-border',
          )}
        />
      ))}
    </span>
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
