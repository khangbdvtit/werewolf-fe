import { create } from 'zustand'
import type { Player, RoomDetail, RoomSettings } from './api'

/** Public room events from `/topic/rooms/{code}` that the lobby cares about (WEBSOCKET.md). */
export type RoomEvent =
  | { type: 'PLAYER_JOINED'; payload: { player: Player } }
  | { type: 'PLAYER_LEFT'; payload: { playerId: string; newHostId: string | null } }
  | { type: 'PLAYER_CONNECTION'; payload: { playerId: string; connected: boolean } }
  | { type: 'SETTINGS_UPDATED'; payload: { settings: RoomSettings } }
  | { type: 'GAME_STARTED'; payload: unknown }

export type ChatMessage = { id: string; fromId: string; text: string }
export type NarratorMessage = { id: string; text: string; key: string; params: unknown }

const CHAT_LIMIT = 100
const NARRATION_LIMIT = 3

function withPlayers(room: RoomDetail, players: Player[], hostId = room.hostId): RoomDetail {
  return {
    ...room,
    hostId,
    players: players.map((p) => ({ ...p, isHost: p.id === hostId })),
    playerCount: players.filter((p) => !p.isSpectator).length,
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
  /** Lobby/day chat since this page opened (the server keeps no history). */
  chat: ChatMessage[]
  /** Last few NARRATOR_MESSAGE lines, newest last. */
  narration: NarratorMessage[]
  /** Latest error from /user/queue/errors, e.g. CHAT_NOT_ALLOWED. */
  actionError: { code: string; at: number } | null
  setRoom: (room: RoomDetail | null) => void
  applyEvent: (event: { type: string; payload: unknown }) => void
  setActionError: (code: string | null) => void
}

export const useRoomStore = create<RoomState>()((set) => ({
  room: null,
  chat: [],
  narration: [],
  actionError: null,
  setRoom: (room) => {
    // Keep chat/narration across reloads of the same room; drop them when leaving or switching.
    set((s) =>
      room?.code === s.room?.code ? { room } : { room, chat: [], narration: [], actionError: null },
    )
  },
  applyEvent: (event) => {
    set((s) => {
      if (event.type === 'CHAT_MESSAGE')
        return { chat: [...s.chat, event.payload as ChatMessage].slice(-CHAT_LIMIT) }
      if (event.type === 'NARRATOR_MESSAGE')
        return {
          narration: [...s.narration, event.payload as NarratorMessage].slice(-NARRATION_LIMIT),
        }
      return { room: s.room && applyRoomEvent(s.room, event) }
    })
  },
  setActionError: (code) => {
    set({ actionError: code ? { code, at: Date.now() } : null })
  },
}))
