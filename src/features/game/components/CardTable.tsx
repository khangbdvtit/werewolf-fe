import { Moon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import type { Player } from '@/features/room/api'
import { PlayerAvatar } from '@/features/room/components/PlayerAvatar'
import { ROLES } from '@/features/room/lib/roles'
import { useRoomStore } from '@/features/room/room-store'
import { cn } from '@/lib/utils'
import { useGameStore } from '../game-store'

const PICK_ERRORS: Record<string, string> = {
  CARD_TAKEN: 'Thẻ này vừa có người chọn, chọn thẻ khác nhé.',
  ALREADY_PICKED: 'Bạn đã chọn thẻ rồi.',
}

function useSecondsLeft(endsAt: string | null) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => {
      setNow(Date.now())
    }, 1000)
    return () => {
      clearInterval(t)
    }
  }, [])
  return endsAt ? Math.max(0, Math.ceil((Date.parse(endsAt) - now) / 1000)) : 0
}

/**
 * Design C3 CardTable (roleDealing PICK): a grid of face-down cards; each player takes one.
 * Taken cards show who took them, never the role. Spectators watch without touching.
 */
export function CardTable({
  players,
  meId,
  spectator,
  pick,
}: {
  players: Player[]
  meId: string | undefined
  spectator: boolean
  pick: (index: number) => void
}) {
  const { cards, endsAt, myCard, myRole, autoPicked } = useGameStore()
  const actionError = useRoomStore((s) => s.actionError)
  const [sealed, setSealed] = useState(false)
  const seconds = useSecondsLeft(endsAt)
  const taken = cards.filter((p) => p !== null).length
  const byId = (id: string) => players.find((p) => p.id === id)
  const roleLabel = ROLES.find((r) => r.role === myRole)?.label
  const error = actionError && PICK_ERRORS[actionError.code]

  return (
    <section aria-labelledby="pick-title" className="flex flex-col gap-4">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="pick-title" className="font-display text-2xl font-bold">
          {spectator ? 'Mọi người đang chọn thẻ' : myCard === null ? 'Chọn 1 thẻ' : 'Vai của bạn'}
        </h2>
        <p className="text-sm text-muted-foreground">
          ⏱ {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')} · {taken}/
          {cards.length} đã chọn
        </p>
      </header>

      <ul
        aria-label="Bàn thẻ"
        className={cn(
          'grid gap-2 sm:gap-3 md:grid-cols-5 lg:grid-cols-6',
          cards.length <= 9 ? 'grid-cols-3' : 'grid-cols-4',
        )}
      >
        {cards.map((pickerId, i) => {
          const mine = i === myCard
          const picker = pickerId ? byId(pickerId) : undefined
          const open = mine && roleLabel && !sealed
          const locked = spectator || pickerId !== null || myCard !== null
          const label = mine
            ? `Thẻ số ${String(i + 1)}, thẻ của bạn${open ? `: ${roleLabel}` : ''}`
            : pickerId
              ? `Thẻ số ${String(i + 1)}, ${picker?.displayName ?? 'một người'} đã chọn`
              : `Thẻ số ${String(i + 1)}, còn trống`
          return (
            <li key={i}>
              <button
                type="button"
                aria-label={label}
                aria-disabled={locked && !mine}
                onClick={() => {
                  if (mine) setSealed((s) => !s)
                  else if (!locked) pick(i)
                }}
                className={cn(
                  'relative flex aspect-[5/7] w-full min-w-11 flex-col items-center justify-center gap-1 rounded-card border border-[var(--rc-frame)] bg-[var(--rc-bg)] p-1 text-[var(--rc-gold)] transition-opacity',
                  pickerId && !mine && 'opacity-50',
                  mine && 'ring-2 ring-primary',
                  !locked && 'hover:border-[var(--rc-gold)]',
                )}
              >
                {open ? (
                  <span className="font-display text-sm font-bold sm:text-base">{roleLabel}</span>
                ) : picker ? (
                  <>
                    <PlayerAvatar
                      name={picker.displayName}
                      url={picker.avatarUrl}
                      className="size-8"
                    />
                    <span className="max-w-full truncate text-xs text-[var(--rc-text)]">
                      {mine ? 'Bạn' : picker.displayName}
                    </span>
                  </>
                ) : (
                  <Moon className="size-6" aria-hidden />
                )}
                <span
                  className="absolute top-1 left-1.5 text-[10px] text-[var(--rc-gold-dim)]"
                  aria-hidden
                >
                  {i + 1}
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      <div aria-live="polite" className="flex flex-col items-start gap-2 text-sm">
        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
        {spectator ? (
          <p className="text-muted-foreground">Bạn đang xem, không chọn thẻ.</p>
        ) : myCard === null ? (
          <p className="text-muted-foreground">Chạm vào một thẻ để nhận vai.</p>
        ) : roleLabel ? (
          <>
            <p>
              {autoPicked && 'Hệ thống đã chọn giúp bạn. '}
              {sealed ? 'Thẻ đã úp. Chạm thẻ của bạn để xem lại.' : `Bạn là ${roleLabel}.`}
            </p>
            {!sealed && (
              <Button
                type="button"
                variant="outline"
                className="h-11"
                onClick={() => {
                  setSealed(true)
                }}
              >
                Tôi đã nhớ vai
              </Button>
            )}
          </>
        ) : (
          <p className="text-muted-foreground">Đang lật thẻ…</p>
        )}
      </div>
    </section>
  )
}
