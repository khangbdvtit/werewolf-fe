import { Client } from '@stomp/stompjs'
import { useCallback, useEffect, useRef } from 'react'
import { getAccessToken } from '@/lib/api'
import { useAuthStore } from '@/features/auth/auth-store'
import { GAME_EVENTS, useGameStore } from '@/features/game/game-store'
import { handleMockAction } from '@/features/game/mock-game'
import { env } from '@/lib/env'
import { useRoomStore } from './room-store'

const WS_URL = `${env.apiUrl.replace(/^http/, 'ws')}/ws`

type ServerEvent = { type: string; payload: unknown }

/** Room events go to the room store, game events (public or private) to the game store. */
export function dispatchServerEvent(event: ServerEvent) {
  if (GAME_EVENTS.has(event.type))
    useGameStore.getState().apply(event, useAuthStore.getState().user?.id)
  else useRoomStore.getState().applyEvent(event)
}

/**
 * Subscribes to `/topic/rooms/{code}` and feeds events into the room store.
 * `onSubscribed` runs after every (re)subscribe so the caller can reload the room: events sent
 * between the REST join and the subscription (or while disconnected) would otherwise be missed.
 * Only members may subscribe, so pass `enabled` once the REST join has succeeded.
 * Returns senders for chat and game actions; each returns false when the socket is not connected.
 */
export function useRoomEvents(code: string, enabled: boolean, onSubscribed: () => void) {
  const clientRef = useRef<Client | null>(null)

  useEffect(() => {
    if (!enabled) return
    const client = new Client({
      brokerURL: WS_URL,
      heartbeatIncoming: 10_000,
      heartbeatOutgoing: 10_000,
      beforeConnect: async (c) => {
        const token = await getAccessToken()
        c.connectHeaders = token ? { Authorization: `Bearer ${token}` } : {}
      },
      onConnect: () => {
        const onEvent = (message: { body: string }) => {
          dispatchServerEvent(JSON.parse(message.body) as ServerEvent)
        }
        client.subscribe(`/topic/rooms/${code}`, onEvent)
        client.subscribe('/user/queue/events', onEvent)
        client.subscribe('/user/queue/errors', (message) => {
          const { code: errorCode } = JSON.parse(message.body) as { code: string }
          useRoomStore.getState().setActionError(errorCode)
        })
        // shortcut: reload the whole room instead of tracking `seq` gaps; switch to /sync once the game screen needs it.
        onSubscribed()
      },
    })
    client.activate()
    clientRef.current = client
    return () => {
      clientRef.current = null
      void client.deactivate()
    }
  }, [code, enabled, onSubscribed])

  const publish = useCallback(
    (path: 'chat' | 'actions', body: unknown) => {
      const client = clientRef.current
      if (!client?.connected) return false
      client.publish({ destination: `/app/rooms/${code}/${path}`, body: JSON.stringify(body) })
      return true
    },
    [code],
  )
  const sendChat = useCallback((text: string) => publish('chat', { text }), [publish])
  const sendAction = useCallback(
    (action: { type: string } & Record<string, unknown>) =>
      env.mockGame ? handleMockAction(action) : publish('actions', action),
    [publish],
  )
  return { sendChat, sendAction }
}
