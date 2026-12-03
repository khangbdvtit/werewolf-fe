import { SendHorizontal } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Player } from '../api'
import { useRoomStore } from '../room-store'
import { PlayerAvatar } from './PlayerAvatar'

export const CHAT_MAX = 200
const THROTTLE_MS = 1000

const CHAT_ERRORS: Record<string, string> = {
  PLAYER_SILENCED: 'Bạn bị câm lặng, không thể chat.',
  CHAT_NOT_ALLOWED: 'Bạn chưa chat được lúc này.',
}

/** Room chat (design S2 DayChat, used in the lobby for now). The server enforces who may chat. */
export function ChatPanel({
  players,
  send,
}: {
  players: Player[]
  send: (text: string) => boolean
}) {
  const messages = useRoomStore((s) => s.chat)
  const actionError = useRoomStore((s) => s.actionError)
  const [text, setText] = useState('')
  const [offline, setOffline] = useState(false)
  const lastSent = useRef(0)
  const listRef = useRef<HTMLOListElement>(null)
  const nameOf = (id: string) => players.find((p) => p.id === id)

  useEffect(() => {
    const list = listRef.current
    if (list) list.scrollTop = list.scrollHeight
  }, [messages.length])

  const error =
    (actionError && CHAT_ERRORS[actionError.code]) ||
    (offline ? 'Mất kết nối, chưa gửi được tin.' : null)

  return (
    <section aria-labelledby="chat-title" className="flex flex-col gap-2">
      <h2 id="chat-title" className="font-display text-lg font-semibold">
        Chat
      </h2>
      <ol
        ref={listRef}
        aria-live="polite"
        className="flex max-h-64 min-h-16 flex-col gap-2 overflow-y-auto rounded-card border border-border bg-card p-3"
      >
        {messages.length === 0 && (
          <li className="text-sm text-muted-foreground">Chưa có tin nhắn nào.</li>
        )}
        {messages.map((m) => {
          const from = nameOf(m.fromId)
          return (
            <li key={m.id} className="flex items-start gap-2 text-sm">
              <PlayerAvatar
                name={from?.displayName ?? '?'}
                url={from?.avatarUrl ?? ''}
                className="size-8"
              />
              <p className="min-w-0 break-words">
                <span className="font-semibold">{from?.displayName ?? 'Người đã rời'}: </span>
                {m.text}
              </p>
            </li>
          )
        })}
      </ol>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          const trimmed = text.trim()
          const now = Date.now()
          if (!trimmed || now - lastSent.current < THROTTLE_MS) return
          useRoomStore.getState().setActionError(null)
          const sent = send(trimmed)
          setOffline(!sent)
          if (!sent) return
          lastSent.current = now
          setText('')
        }}
      >
        <Input
          aria-label="Tin nhắn"
          value={text}
          maxLength={CHAT_MAX}
          placeholder="Nhắn cho cả phòng…"
          aria-describedby={error ? 'chat-error' : undefined}
          onChange={(e) => {
            setText(e.target.value)
          }}
          className="h-11"
        />
        <Button type="submit" size="icon" aria-label="Gửi" className="size-11 shrink-0">
          <SendHorizontal aria-hidden />
        </Button>
      </form>
      {error && (
        <p id="chat-error" role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </section>
  )
}
