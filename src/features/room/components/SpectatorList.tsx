import { Eye } from 'lucide-react'
import type { Player } from '../api'
import { PlayerAvatar } from './PlayerAvatar'

/** Design S3: spectators get a small avatar row, never a grid slot. */
export function SpectatorList({ spectators }: { spectators: Player[] }) {
  if (spectators.length === 0) return null
  return (
    <section aria-labelledby="spectators-title" className="flex flex-wrap items-center gap-2">
      <h2 id="spectators-title" className="inline-flex items-center gap-1 text-sm font-medium">
        <Eye className="size-4" aria-hidden /> Khán giả ({spectators.length})
      </h2>
      <ul className="flex flex-wrap gap-1">
        {spectators.map((p) => (
          <li key={p.id} title={p.displayName}>
            <PlayerAvatar name={p.displayName} url={p.avatarUrl} className="size-8" />
          </li>
        ))}
      </ul>
    </section>
  )
}
