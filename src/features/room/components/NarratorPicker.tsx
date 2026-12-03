import type { Narrator, Player } from '../api'

/** Select value: 'AUTO', 'RANDOM' or a player id (mode PLAYER). */
const toValue = (n: Narrator) => (n.mode === 'PLAYER' ? (n.playerId ?? '') : n.mode)
const toNarrator = (value: string): Narrator =>
  value === 'AUTO' || value === 'RANDOM'
    ? { mode: value, playerId: null }
    : { mode: 'PLAYER', playerId: value }

export function NarratorPicker({
  players,
  value,
  disabled,
  onChange,
}: {
  players: Player[]
  value: Narrator
  disabled?: boolean
  onChange: (value: Narrator) => void
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor="narrator" className="text-sm font-medium">
        Quản trò
      </label>
      <select
        id="narrator"
        value={toValue(value)}
        disabled={disabled}
        onChange={(e) => {
          onChange(toNarrator(e.target.value))
        }}
        className="min-h-11 rounded-md border border-input bg-card px-3 py-2 disabled:opacity-50"
      >
        <option value="AUTO">Tự động (hệ thống dẫn bằng chữ)</option>
        <option value="RANDOM">Bốc thăm ngẫu nhiên</option>
        {players.map((p) => (
          <option key={p.id} value={p.id}>
            {p.displayName}
          </option>
        ))}
      </select>
    </div>
  )
}
