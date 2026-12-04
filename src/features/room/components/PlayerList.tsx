import { Crown, WifiOff } from 'lucide-react'
import type { Player } from '../api'
import { PlayerAvatar } from './PlayerAvatar'

/** `seats` adds dashed "Chỗ trống" placeholders on desktop so the panel shows who is still missing. */
export function PlayerList({
  players,
  meId,
  seats = 0,
}: {
  players: Player[]
  meId: string | undefined
  seats?: number
}) {
  return (
    <ul className="flex gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-1">
      {players.map((p) => (
        <li
          key={p.id}
          className="flex min-w-44 shrink-0 items-center gap-3 rounded-card border border-border bg-card p-3 sm:min-w-0"
        >
          <PlayerAvatar
            name={p.displayName}
            url={p.avatarUrl}
            className={p.connected ? undefined : 'opacity-50'}
          />
          <div className="min-w-0">
            <p className="truncate font-medium">{p.displayName}</p>
            <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
              {p.id === meId && <span>Bạn</span>}
              {p.isHost && (
                <span className="inline-flex items-center gap-1">
                  <Crown className="size-3" aria-hidden /> Chủ phòng
                </span>
              )}
              {!p.connected && (
                <span className="inline-flex items-center gap-1">
                  <WifiOff className="size-3" aria-hidden /> Mất kết nối
                </span>
              )}
            </p>
          </div>
        </li>
      ))}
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
