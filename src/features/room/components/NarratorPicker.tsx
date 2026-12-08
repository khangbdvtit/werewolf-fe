import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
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
  compact = false,
  onChange,
}: {
  players: Player[]
  value: Narrator
  disabled?: boolean
  /** Short labels, for the one-row bottom bar on small screens. */
  compact?: boolean
  onChange: (value: Narrator) => void
}) {
  return (
    <div className="flex flex-col gap-1">
      <Label htmlFor="narrator">{compact ? 'Người dẫn' : 'Quản trò'}</Label>
      <NativeSelect
        id="narrator"
        value={toValue(value)}
        disabled={disabled}
        onChange={(e) => {
          onChange(toNarrator(e.target.value))
        }}
        className="h-11 bg-card"
      >
        <NativeSelectOption value="AUTO">
          {compact ? 'Tự động' : 'Tự động (hệ thống dẫn bằng chữ)'}
        </NativeSelectOption>
        <NativeSelectOption value="RANDOM">
          {compact ? 'Bốc thăm' : 'Bốc thăm ngẫu nhiên'}
        </NativeSelectOption>
        {players.map((p) => (
          <NativeSelectOption key={p.id} value={p.id}>
            {p.displayName}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </div>
  )
}
