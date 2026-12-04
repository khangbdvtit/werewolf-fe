import { useCountdown } from '../lib/use-countdown'

/** m:ss until `endsAt`. Owns the 1s tick so only this text re-renders, not the screen around it. */
export function Countdown({ endsAt, className }: { endsAt: string | null; className?: string }) {
  const seconds = useCountdown(endsAt)
  return (
    <span className={className} aria-label={`Còn ${String(seconds)} giây`}>
      ⏱ {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
    </span>
  )
}
