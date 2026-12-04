import { Eye, MicOff, Moon, Skull, Sun } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/features/auth/auth-store'
import { leaveRoom } from '@/features/room/api'
import { ChatPanel } from '@/features/room/components/ChatPanel'
import { NarratorLine } from '@/features/room/components/NarratorLine'
import { normalizeRoomCode } from '@/features/room/lib/parse-room-input'
import { useRoomStore } from '@/features/room/room-store'
import { useJoinedRoom } from '@/features/room/use-joined-room'
import { ActionPanel } from '../components/ActionPanel'
import { CardTable } from '../components/CardTable'
import { PlayerGrid } from '../components/PlayerGrid'
import { useGameStore } from '../game-store'
import { useCountdown } from '../lib/use-countdown'
import { isChatPhase, isNightPhase, isWolf, PHASE_LABEL } from '../lib/labels'

/** Game screen (design S2/S3, C1–C3, W6–W9), driven by server events. */
export function GamePage() {
  const code = normalizeRoomCode(useParams().code ?? '') ?? ''
  const navigate = useNavigate()
  const me = useAuthStore((s) => s.user)
  const room = useRoomStore((s) => (s.room?.code === code ? s.room : null))
  const { narration, chat } = useRoomStore()
  const g = useGameStore()
  const { join, sendAction, sendChat } = useJoinedRoom(code)
  const seconds = useCountdown(g.endsAt)

  // RETURNED_TO_LOBBY (or opening /play when no game runs) goes back to the role-assignment screen.
  const backInLobby = room?.status === 'LOBBY' && g.phase === null
  useEffect(() => {
    if (backInLobby) void navigate(`/r/${code}`, { replace: true })
  }, [backInLobby, code, navigate])

  // Day phases switch the whole page to the day palette (tokens.css [data-phase='day']).
  const night = isNightPhase(g.phase)
  useEffect(() => {
    document.documentElement.dataset.phase = night ? 'night' : 'day'
    return () => {
      delete document.documentElement.dataset.phase
    }
  }, [night])

  if (join.isError)
    return (
      <main className="flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center">
        <p role="alert">Không vào được ván này.</p>
        <Button asChild variant="outline" className="h-11">
          <Link to={`/r/${code}`}>Về phòng</Link>
        </Button>
      </main>
    )
  if (!room || !g.phase) return <p className="p-6 text-muted-foreground">Đang vào ván…</p>

  const { phase, me: mine } = g
  const people = new Map(room.players.map((p) => [p.id, p]))
  const nameOf = (id: string | null | undefined) =>
    (id && (people.get(id)?.displayName ?? g.players.find((p) => p.id === id)?.displayName)) || '?'
  const avatars = new Map(room.players.map((p) => [p.id, p.avatarUrl]))
  const watching = mine.isSpectator || mine.isNarrator || !mine.alive

  // Who this viewer may see the role of: everyone (spectator/narrator view), the dead, the end.
  const viewRoles = new Map(g.view?.roles.map((r) => [r.playerId, r.role]))
  const roleOf = (id: string) =>
    viewRoles.get(id) ??
    g.players.find((p) => p.id === id)?.revealedRole ??
    (id === me?.id ? mine.role : null)

  // Tapping a tile: night target, hunter shot, witch poison (local until confirmed) or day vote.
  const { action } = g
  const candidates = new Set(action?.candidates)
  const blocked = action?.constraints?.cannotProtect ?? action?.constraints?.cannotSilence
  let selectable: ((id: string) => boolean) | undefined
  let onSelect: ((id: string) => void) | undefined
  if (action && (phase === 'NIGHT' || phase === 'HUNTER_SHOT' || phase === 'NIGHT_WITCH')) {
    const canPick = action.role !== 'WITCH' || action.constraints?.potions?.poison === true
    selectable = (id) => canPick && candidates.has(id) && id !== blocked
    onSelect = (id) => {
      const target = g.choice === id ? null : id
      if (action.role === 'WITCH') useGameStore.getState().setChoice(target)
      else
        sendAction({
          type: action.role === 'HUNTER' ? 'HUNTER_SHOT' : 'NIGHT_TARGET',
          targetId: target,
        })
    }
  } else if (phase === 'DAY_VOTE' && mine.alive && !mine.silenced && !watching) {
    selectable = (id) => id !== me?.id && g.players.some((p) => p.id === id && p.alive)
    onSelect = (id) => sendAction({ type: 'VOTE', targetId: g.choice === id ? null : id })
  }

  const tags = new Map<string, string>()
  if (isWolf(mine.role)) for (const id of mine.teammates) tags.set(id, '🐺 Đồng đội')
  for (const r of mine.seerHistory)
    tags.set(r.targetId, r.isWerewolf ? '🔍 là Sói' : '🔍 không phải Sói')
  if (g.view)
    for (const c of g.view.nightChoices)
      if (c.targetId) tags.set(c.playerId, `→ ${nameOf(c.targetId)}`)

  const roomChatReason =
    watching && !mine.isNarrator
      ? 'Chỉ người chơi còn sống mới chat ở đây'
      : mine.silenced
        ? 'Bạn bị câm lặng, không thể chat'
        : !isChatPhase(phase)
          ? 'Làng đang ngủ, chưa chat được'
          : null
  const wolfChatOpen = isWolf(mine.role) && mine.alive && phase === 'NIGHT'

  return (
    <main
      className="mx-auto flex min-h-svh max-w-6xl flex-col gap-4 p-4 sm:p-6"
      data-phase={night ? 'night' : 'day'}
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">{room.name}</p>
          <h1 className="flex items-center gap-2 font-display text-2xl font-bold">
            {night ? (
              <Moon className="size-5" aria-hidden />
            ) : (
              <Sun className="size-5" aria-hidden />
            )}
            {g.day > 0 && `${night ? 'Đêm' : 'Ngày'} ${String(g.day)} · `}
            {PHASE_LABEL[phase]}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          {g.endsAt && (
            <p
              className="font-mono text-lg tabular-nums"
              aria-label={`Còn ${String(seconds)} giây`}
            >
              ⏱ {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
            </p>
          )}
          <Button
            type="button"
            variant="ghost"
            className="h-11 text-muted-foreground"
            onClick={() => {
              void leaveRoom(code).finally(() => void navigate('/'))
            }}
          >
            Rời phòng
          </Button>
        </div>
      </header>

      {mine.isSpectator && (
        <p role="status" className="flex items-center gap-2 rounded-card bg-muted p-3 text-moon">
          <Eye className="size-4 shrink-0" aria-hidden /> Bạn đang xem với tư cách khán giả. Bạn
          thấy vai của mọi người, người chơi thì không.
        </p>
      )}
      {!mine.isSpectator && !mine.isNarrator && !mine.alive && (
        <p role="status" className="flex items-center gap-2 rounded-card bg-muted p-3">
          <Skull className="size-4 shrink-0" aria-hidden /> Bạn đã bị loại. Bạn vẫn xem được và chat
          ở kênh khán giả.
        </p>
      )}
      {mine.silenced && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-card border border-dashed border-silenced bg-silenced-surface p-3 text-silenced"
        >
          <MicOff className="size-4 shrink-0" aria-hidden /> Hôm nay bạn không thể nói, chat, bỏ
          phiếu hay làm gì.
        </p>
      )}

      <ActionPanel nameOf={nameOf} isHost={room.hostId === me?.id} send={sendAction} />

      {phase === 'ROLE_PICK' ? (
        <CardTable
          players={room.players}
          spectator={watching}
          pick={(index) => sendAction({ type: 'PICK_CARD', index })}
        />
      ) : (
        <PlayerGrid
          players={g.players}
          avatars={avatars}
          meId={me?.id}
          roleOf={roleOf}
          silencedId={g.silencedId ?? g.view?.silencedId ?? null}
          selectedId={g.choice}
          selectable={selectable}
          onSelect={onSelect}
          tags={tags}
        />
      )}

      <NarratorLine messages={narration} />

      <div className="grid gap-4 lg:grid-cols-2">
        <ChatPanel
          title="Chat"
          players={room.players}
          messages={chat}
          send={(text) => sendChat(text)}
          disabledReason={roomChatReason}
        />
        {watching && !mine.silenced && (
          <ChatPanel
            title="Chat khán giả"
            players={room.players}
            messages={g.spectatorChat}
            send={(text) => sendChat(text, 'SPECTATOR')}
            placeholder="Nhắn cho khán giả và người đã loại…"
          />
        )}
        {(isWolf(mine.role) || g.wolfChat.length > 0) && (
          <ChatPanel
            title="Chat Sói"
            players={room.players}
            messages={g.wolfChat}
            send={(text) => sendAction({ type: 'WOLF_CHAT', text })}
            disabledReason={wolfChatOpen ? null : 'Bầy Sói chỉ nói chuyện ban đêm'}
            placeholder="Nhắn cho bầy Sói…"
          />
        )}
      </div>
    </main>
  )
}
