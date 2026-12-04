import { Crown, WifiOff } from 'lucide-react'
import type { Player } from '../api'
import { PlayerAvatar } from './PlayerAvatar'

export function PlayerList({ players, meId }: { players: Player[]; meId: string | undefined }) {
  return (
    <ul className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-1">
      {players.map((p) => (
        <li
          key={p.id}
          className="flex items-center gap-3 rounded-card border border-border bg-card p-3"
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
    </ul>
  )
}
