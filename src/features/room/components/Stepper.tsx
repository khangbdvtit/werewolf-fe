import { Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'

/** − value + control; `label` names the group for screen readers. */
export function Stepper({
  label,
  value,
  min,
  max = Infinity,
  onChange,
}: {
  label: string
  value: number
  min: number
  max?: number
  onChange: (value: number) => void
}) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-2">
      <Button
        type="button"
        aria-label={`Giảm ${label}`}
        disabled={value <= min}
        onClick={() => {
          onChange(value - 1)
        }}
        variant="outline"
        size="icon"
        className="size-11"
      >
        <Minus aria-hidden />
      </Button>
      <output aria-live="polite" className="w-8 text-center text-lg font-semibold">
        {value}
      </output>
      <Button
        type="button"
        aria-label={`Tăng ${label}`}
        disabled={value >= max}
        onClick={() => {
          onChange(value + 1)
        }}
        variant="outline"
        size="icon"
        className="size-11"
      >
        <Plus aria-hidden />
      </Button>
    </div>
  )
}
