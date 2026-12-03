import { Link, useParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/features/auth/auth-store'
import { NarratorLine } from '@/features/room/components/NarratorLine'
import { normalizeRoomCode } from '@/features/room/lib/parse-room-input'
import { useRoomStore } from '@/features/room/room-store'
import { useJoinedRoom } from '@/features/room/use-joined-room'
import { CardTable } from '../components/CardTable'
import { useGameStore } from '../game-store'

/** Game screen. For now only the PICK role deal; later phases come with the BE engine. */
export function GamePage() {
  const code = normalizeRoomCode(useParams().code ?? '') ?? ''
  const me = useAuthStore((s) => s.user)
  const room = useRoomStore((s) => (s.room?.code === code ? s.room : null))
  const narration = useRoomStore((s) => s.narration)
  const phase = useGameStore((s) => s.phase)
  const { join, sendAction } = useJoinedRoom(code)

  if (join.isError)
    return (
      <main className="flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center">
        <p role="alert">Không vào được ván này.</p>
        <Button asChild variant="outline" className="h-11">
          <Link to={`/r/${code}`}>Về phòng</Link>
        </Button>
      </main>
    )
  if (!room) return <p className="p-6 text-muted-foreground">Đang vào ván…</p>

  const spectator = room.players.find((p) => p.id === me?.id)?.isSpectator ?? false
  return (
    <main className="mx-auto flex min-h-svh max-w-5xl flex-col gap-4 p-4 sm:p-6">
      <h1 className="font-display text-lg text-muted-foreground">{room.name}</h1>
      {phase === 'ROLE_PICK' ? (
        <CardTable
          players={room.players}
          meId={me?.id}
          spectator={spectator}
          pick={(index) => sendAction({ type: 'PICK_CARD', index })}
        />
      ) : (
        <p className="text-muted-foreground">Đang chờ ván bắt đầu…</p>
      )}
      <NarratorLine messages={narration} />
    </main>
  )
}
