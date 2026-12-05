import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { REACTIONS } from '../api'
import { useRoomStore } from '../room-store'

/** Latest emoji this player dropped, floating over their avatar until it fades (3s). */
export function ReactionBubble({ playerId, className }: { playerId: string; className?: string }) {
  const reaction = useRoomStore((s) => s.reactions[playerId])
  if (!reaction) return null
  return (
    <span
      // A new key replays the animation when the same emoji is dropped again.
      key={reaction.n}
      role="img"
      aria-label={`thả ${reaction.emoji}`}
      className={cn(
        'pointer-events-none absolute -top-2 -right-2 z-10 animate-reaction text-2xl leading-none drop-shadow',
        className,
      )}
    >
      {reaction.emoji}
    </span>
  )
}

/** Quick emoji row; the server rejects drops when this player may not talk (night, dead, silenced). */
export function ReactionBar({ send }: { send: (emoji: string) => void }) {
  return (
    <div role="group" aria-label="Thả emoji" className="flex flex-wrap gap-1">
      {REACTIONS.map((emoji) => (
        <Button
          key={emoji}
          type="button"
          variant="ghost"
          size="icon"
          className="size-11 text-xl"
          aria-label={`Thả ${emoji}`}
          onClick={() => {
            send(emoji)
          }}
        >
          {emoji}
        </Button>
      ))}
    </div>
  )
}
