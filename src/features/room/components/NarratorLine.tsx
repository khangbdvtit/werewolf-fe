import { Moon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import type { NarratorMessage } from '../room-store'

const CHAR_MS = 28 // --dur-type
const PUNCT_MS = 120
const PUNCT = /[.,!?;:…]/

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Design S2 NarratorLine: the whole game's narration in one scrollable box; the newest line types out
 * character by character, older lines show in full. Tap to finish typing.
 * Screen readers get the full newest line once, from a hidden live region.
 */
export function NarratorLine({ messages }: { messages: NarratorMessage[] }) {
  const latest = messages.at(-1)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight
  }, [messages.length])
  if (!latest) return null
  return (
    <section aria-label="Quản trò" className="rounded-card border border-border bg-card p-3">
      <h2 className="mb-1 flex items-center gap-1 text-xs font-semibold tracking-wide text-primary uppercase">
        <Moon className="size-3" aria-hidden /> Quản trò
      </h2>
      <div ref={box} className="max-h-48 overflow-y-auto font-display" tabIndex={0}>
        {messages.slice(0, -1).map((m) => (
          <p key={m.id} aria-hidden className="text-muted-foreground">
            {m.text}
          </p>
        ))}
        <Typewriter key={latest.id} text={latest.text} />
      </div>
      <p aria-live="polite" className="sr-only">
        {latest.text}
      </p>
    </section>
  )
}

function Typewriter({ text }: { text: string }) {
  const [shown, setShown] = useState(() => (prefersReducedMotion() ? text.length : 0))
  const typing = shown < text.length

  useEffect(() => {
    if (!typing) return
    const delay = CHAR_MS + (PUNCT.test(text.charAt(shown - 1)) ? PUNCT_MS : 0)
    const t = setTimeout(() => {
      setShown((n) => n + 1)
    }, delay)
    return () => {
      clearTimeout(t)
    }
  }, [shown, typing, text])

  return (
    <p
      aria-hidden
      onClick={() => {
        setShown(text.length)
      }}
      className={cn(typing && 'cursor-pointer')}
    >
      {text.slice(0, shown)}
      {typing && <span className="animate-pulse">▌</span>}
    </p>
  )
}
