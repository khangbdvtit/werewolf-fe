import { create } from 'zustand'
import type { Player, RoomDetail, RoomSettings } from './api'

/** Public room events from `/topic/rooms/{code}` that the lobby cares about (WEBSOCKET.md). */
export type RoomEvent =
  | { type: 'PLAYER_JOINED'; payload: { player: Player } }
  | { type: 'PLAYER_LEFT'; payload: { playerId: string; newHostId: string | null } }
  | { type: 'PLAYER_CONNECTION'; payload: { playerId: string; connected: boolean } }
  | { type: 'SETTINGS_UPDATED'; payload: { settings: RoomSettings } }
  | { type: 'GAME_STARTED'; payload: unknown }

function withPlayers(room: RoomDetail, players: Player[], hostId = room.hostId): RoomDetail {
  return {
    ...room,
    hostId,
    players: players.map((p) => ({ ...p, isHost: p.id === hostId })),
    playerCount: players.length,
  }
}

/** Pure reducer: returns the room after one server event. Unknown events leave it unchanged. */
export function applyRoomEvent(room: RoomDetail, event: { type: string; payload: unknown }) {
  const e = event as RoomEvent
  switch (e.type) {
    case 'PLAYER_JOINED': {
      const others = room.players.filter((p) => p.id !== e.payload.player.id)
      return withPlayers(room, [...others, e.payload.player])
    }
    case 'PLAYER_LEFT':
      return withPlayers(
        room,
        room.players.filter((p) => p.id !== e.payload.playerId),
        e.payload.newHostId ?? room.hostId,
      )
    case 'PLAYER_CONNECTION':
      return {
        ...room,
        players: room.players.map((p) =>
          p.id === e.payload.playerId ? { ...p, connected: e.payload.connected } : p,
        ),
      }
    case 'SETTINGS_UPDATED':
      return {
        ...room,
        settings: e.payload.settings,
        maxPlayers: e.payload.settings.maxPlayers,
      }
    case 'GAME_STARTED':
      return { ...room, status: 'IN_GAME' as const }
    default:
      return room
  }
}

type RoomState = {
  room: RoomDetail | null
  setRoom: (room: RoomDetail | null) => void
  applyEvent: (event: { type: string; payload: unknown }) => void
}

export const useRoomStore = create<RoomState>()((set) => ({
  room: null,
  setRoom: (room) => {
    set({ room })
  },
  applyEvent: (event) => {
    set(({ room }) => ({ room: room && applyRoomEvent(room, event) }))
  },
}))
