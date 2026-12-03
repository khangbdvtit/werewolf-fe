import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  MAX_PLAYERS,
  MIN_PLAYERS,
  updateSettings,
  type RoomDetail,
  type RoomSettings,
} from '../api'
import { Stepper } from './Stepper'

// REST.md RoomSettings bounds, in seconds.
const TIMERS = [
  { key: 'nightSeconds', label: 'Ban đêm', min: 30, max: 180 },
  { key: 'discussionSeconds', label: 'Thảo luận', min: 30, max: 600 },
  { key: 'voteSeconds', label: 'Bỏ phiếu', min: 15, max: 120 },
] as const

const DEALING = [
  { value: 'PICK', label: 'Tự lật thẻ' },
  { value: 'AUTO', label: 'Hệ thống chia' },
] as const

type Draft = Pick<
  RoomSettings,
  'maxPlayers' | 'roleDealing' | 'nightSeconds' | 'discussionSeconds' | 'voteSeconds'
>

/** Host-only lobby settings: room size, dealing mode and phase timers, saved in one PATCH. */
export function GameSettingsDialog({
  room,
  onSaved,
  onClose,
}: {
  room: RoomDetail
  onSaved: (room: RoomDetail) => void
  onClose: () => void
}) {
  const { maxPlayers, roleDealing, nightSeconds, discussionSeconds, voteSeconds } = room.settings
  const [draft, setDraft] = useState<Draft>({
    maxPlayers,
    roleDealing,
    nightSeconds,
    discussionSeconds,
    voteSeconds,
  })
  const timersValid = TIMERS.every(({ key, min, max }) => draft[key] >= min && draft[key] <= max)
  const valid = timersValid

  const save = useMutation({
    mutationFn: () => updateSettings(room.code, draft),
    onSuccess: (next) => {
      onSaved(next)
      onClose()
    },
  })

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent className="max-h-[90svh] gap-4 overflow-y-auto rounded-card sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Cài đặt phòng</DialogTitle>
          <DialogDescription>Mọi người trong phòng thấy thay đổi ngay khi lưu.</DialogDescription>
        </DialogHeader>
        <form
          className="flex flex-col gap-5"
          onSubmit={(e) => {
            e.preventDefault()
            if (valid) save.mutate()
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="font-medium">Số người tối đa</span>
            <Stepper
              label="Số người tối đa"
              value={draft.maxPlayers}
              // BE rejects a size below the current member count.
              min={Math.max(MIN_PLAYERS, room.players.length)}
              max={MAX_PLAYERS}
              onChange={(n) => {
                setDraft((d) => ({ ...d, maxPlayers: n }))
              }}
            />
          </div>
          <div className="flex items-center justify-between gap-3">
            <span id="dealing-label" className="font-medium">
              Chia vai
            </span>
            <div
              role="radiogroup"
              aria-labelledby="dealing-label"
              className="flex rounded-md border border-border p-0.5"
            >
              {DEALING.map((d) => (
                <Button
                  key={d.value}
                  type="button"
                  role="radio"
                  aria-checked={draft.roleDealing === d.value}
                  variant={draft.roleDealing === d.value ? 'default' : 'ghost'}
                  onClick={() => {
                    setDraft((x) => ({ ...x, roleDealing: d.value }))
                  }}
                  className="h-10"
                >
                  {d.label}
                </Button>
              ))}
            </div>
          </div>
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-2 font-display text-lg font-semibold">Thời gian (giây)</legend>
            {TIMERS.map(({ key, label, min, max }) => (
              <div key={key} className="flex items-center justify-between gap-3">
                <Label htmlFor={key}>
                  {label}{' '}
                  <span className="text-xs text-muted-foreground">
                    ({min}–{max})
                  </span>
                </Label>
                <Input
                  id={key}
                  type="number"
                  inputMode="numeric"
                  min={min}
                  max={max}
                  value={draft[key]}
                  aria-invalid={draft[key] < min || draft[key] > max}
                  onChange={(e) => {
                    setDraft((d) => ({ ...d, [key]: e.target.valueAsNumber || 0 }))
                  }}
                  className="h-11 w-24"
                />
              </div>
            ))}
          </fieldset>
          {save.isError && (
            <p role="alert" className="text-sm text-destructive">
              Không lưu được, thử lại nhé.
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="ghost" className="h-11" onClick={onClose}>
              Huỷ
            </Button>
            <Button type="submit" className="h-11" disabled={!valid || save.isPending}>
              Lưu
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
