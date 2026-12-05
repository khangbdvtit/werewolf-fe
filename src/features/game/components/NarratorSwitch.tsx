import { useMutation } from '@tanstack/react-query'
import { useId } from 'react'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { changeNarrator, type Player } from '@/features/room/api'

/**
 * Host only, mid-game: hand narrating to the system or to a spectator (people with a role cannot,
 * GAME_RULES §1.1). The game updates from NARRATOR_CHANGED.
 */
export function NarratorSwitch({
  code,
  narratorId,
  candidates,
}: {
  code: string
  narratorId: string | null
  /** Spectators, plus the current human narrator so the select shows them. */
  candidates: Player[]
}) {
  const id = useId()
  const change = useMutation({ mutationFn: (next: string | null) => changeNarrator(code, next) })
  return (
    <div className="flex flex-wrap items-center gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        Quản trò
      </label>
      <NativeSelect
        id={id}
        className="h-11"
        value={narratorId ?? ''}
        disabled={change.isPending}
        onChange={(e) => {
          change.mutate(e.target.value || null)
        }}
      >
        <NativeSelectOption value="">Hệ thống</NativeSelectOption>
        {candidates.map((p) => (
          <NativeSelectOption key={p.id} value={p.id}>
            {p.displayName}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      {change.isError && (
        <span role="alert" className="text-sm text-destructive">
          Không đổi được quản trò, thử lại nhé.
        </span>
      )}
    </div>
  )
}
