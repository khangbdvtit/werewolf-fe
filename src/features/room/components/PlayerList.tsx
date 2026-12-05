import { Crown, Mic, MicOff, Volume2, WifiOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Player } from '../api'
import { cn } from '@/lib/utils'
import { PlayerAvatar } from './PlayerAvatar'

/**
 * `seats` adds dashed "Chỗ trống" placeholders on desktop so the panel shows who is still missing.
 * `voice` marks who talks and whose mic is on; `onMute` (host only) mutes another member's mic.
 */
export function PlayerList({
  players,
  meId,
  seats = 0,
  voice,
  onMute,
}: {
  players: Player[]
  meId: string | undefined
  seats?: number
  voice?: { speaking: ReadonlySet<string>; micsOn: ReadonlySet<string> }
  onMute?: (id: string) => void
}) {
  return (
    <ul className="flex gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-1">
      {players.map((p) => {
        const talking = voice?.speaking.has(p.id) ?? false
        const micOn = voice?.micsOn.has(p.id) ?? false
        return (
          <li
            key={p.id}
            className={cn(
              'flex min-w-44 shrink-0 items-center gap-3 rounded-card border border-border bg-card p-3 sm:min-w-0',
              talking && 'ring-2 ring-speaking',
            )}
          >
            <PlayerAvatar
              name={p.displayName}
              url={p.avatarUrl}
              className={p.connected ? undefined : 'opacity-50'}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{p.displayName}</p>
              <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                {p.id === meId && <span>Bạn</span>}
                {p.isHost && (
                  <span className="inline-flex items-center gap-1">
                    <Crown className="size-3" aria-hidden /> Chủ phòng
                  </span>
                )}
                {talking ? (
                  <span className="inline-flex items-center gap-1 text-speaking">
                    <Volume2 className="size-3" aria-hidden /> Đang nói
                  </span>
                ) : (
                  micOn && (
                    <span className="inline-flex items-center gap-1">
                      <Mic className="size-3" aria-hidden /> Mic bật
                    </span>
                  )
                )}
                {!p.connected && (
                  <span className="inline-flex items-center gap-1">
                    <WifiOff className="size-3" aria-hidden /> Mất kết nối
                  </span>
                )}
              </p>
            </div>
            {onMute && micOn && p.id !== meId && (
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-11 shrink-0"
                aria-label={`Tắt mic của ${p.displayName}`}
                onClick={() => {
                  onMute(p.id)
                }}
              >
                <MicOff aria-hidden />
              </Button>
            )}
          </li>
        )
      })}
      {Array.from({ length: Math.max(0, seats - players.length) }, (_, i) => (
        <li
          key={`free-${String(i)}`}
          aria-hidden
          className="hidden items-center gap-3 rounded-card border border-dashed border-border p-3 text-sm text-muted-foreground lg:flex"
        >
          <span className="size-12 rounded-full border border-dashed border-border" /> Chỗ trống
        </li>
      ))}
    </ul>
  )
}
