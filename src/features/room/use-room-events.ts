import { Client } from '@stomp/stompjs'
import { useCallback, useEffect, useRef } from 'react'
import { getAccessToken } from '@/lib/api'
import { env } from '@/lib/env'
import { useRoomStore } from './room-store'

const WS_URL = `${env.apiUrl.replace(/^http/, 'ws')}/ws`

/**
 * Subscribes to `/topic/rooms/{code}` and feeds events into the room store.
 * `onSubscribed` runs after every (re)subscribe so the caller can reload the room: events sent
 * between the REST join and the subscription (or while disconnected) would otherwise be missed.
 * Only members may subscribe, so pass `enabled` once the REST join has succeeded.
 * Returns `sendChat`, which is false when the socket is not connected.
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
        client.subscribe(`/topic/rooms/${code}`, (message) => {
          useRoomStore
            .getState()
            .applyEvent(JSON.parse(message.body) as { type: string; payload: unknown })
        })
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

  return useCallback(
    (text: string) => {
      const client = clientRef.current
      if (!client?.connected) return false
      client.publish({ destination: `/app/rooms/${code}/chat`, body: JSON.stringify({ text }) })
      return true
    },
    [code],
  )
}
