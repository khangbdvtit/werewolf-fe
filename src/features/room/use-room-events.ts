import { Client } from '@stomp/stompjs'
import { useEffect } from 'react'
import { getAccessToken } from '@/lib/api'
import { env } from '@/lib/env'
import { useRoomStore } from './room-store'

const WS_URL = `${env.apiUrl.replace(/^http/, 'ws')}/ws`

/**
 * Subscribes to `/topic/rooms/{code}` and feeds events into the room store.
 * `onReconnect` runs after every reconnect so the caller can reload the room.
 * Only members may subscribe, so pass `enabled` once the REST join has succeeded.
 */
export function useRoomEvents(code: string, enabled: boolean, onReconnect: () => void) {
  useEffect(() => {
    if (!enabled) return
    let connectedBefore = false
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
        // shortcut: reload the whole room after a reconnect instead of tracking `seq` gaps; switch to /sync once the game screen needs it.
        if (connectedBefore) onReconnect()
        connectedBefore = true
      },
    })
    client.activate()
    return () => {
      void client.deactivate()
    }
  }, [code, enabled, onReconnect])
}
