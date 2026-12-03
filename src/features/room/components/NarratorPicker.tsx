import type { Player } from '../api'

/** AUTO = the system narrates in text; RANDOM = draw a player; otherwise a player id. */
export type NarratorChoice = 'AUTO' | 'RANDOM' | (string & {})

export function NarratorPicker({
  players,
  value,
  onChange,
}: {
  players: Player[]
  value: NarratorChoice
  onChange: (value: NarratorChoice) => void
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor="narrator" className="text-sm font-medium">
        Quản trò
      </label>
      <select
        id="narrator"
        value={value}
        onChange={(e) => {
          onChange(e.target.value)
        }}
        className="min-h-11 rounded-md border border-input bg-card px-3 py-2"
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
