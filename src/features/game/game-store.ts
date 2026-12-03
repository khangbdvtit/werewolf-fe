import { create } from 'zustand'
import type { Role } from '@/features/room/api'

/** Role-pick state for roleDealing = PICK (WEBSOCKET.md ROLE_PICK_STARTED / CARD_PICKED / ROLE_ASSIGNED). */
export type GameState = {
  phase: 'WAITING' | 'ROLE_PICK'
  /** Picker per card index; null while face down and free. */
  cards: (string | null)[]
  endsAt: string | null
  myCard: number | null
  myRole: Role | null
  /** The server picked for me when time ran out. */
  autoPicked: boolean
}

export type GameEvent =
  | { type: 'ROLE_PICK_STARTED'; payload: { cardCount: number; endsAt: string } }
  | { type: 'CARD_PICKED'; payload: { index: number; playerId: string; auto: boolean } }
  | { type: 'ROLE_ASSIGNED'; payload: { role: Role; teammates?: string[] } }

export const GAME_EVENTS = new Set(['ROLE_PICK_STARTED', 'CARD_PICKED', 'ROLE_ASSIGNED'])

export const initialGame: GameState = {
  phase: 'WAITING',
  cards: [],
  endsAt: null,
  myCard: null,
  myRole: null,
  autoPicked: false,
}

/** Pure reducer; `meId` tells which CARD_PICKED is mine. */
export function applyGameEvent(
  state: GameState,
  event: { type: string; payload: unknown },
  meId: string | undefined,
): GameState {
  const e = event as GameEvent
  switch (e.type) {
    case 'ROLE_PICK_STARTED':
      return {
        ...initialGame,
        phase: 'ROLE_PICK',
        cards: Array<string | null>(e.payload.cardCount).fill(null),
        endsAt: e.payload.endsAt,
      }
    case 'CARD_PICKED': {
      const { index, playerId, auto } = e.payload
      const mine = playerId === meId
      return {
        ...state,
        cards: state.cards.map((p, i) => (i === index ? playerId : p)),
        myCard: mine ? index : state.myCard,
        autoPicked: mine ? auto : state.autoPicked,
      }
    }
    case 'ROLE_ASSIGNED':
      return { ...state, myRole: e.payload.role }
    default:
      return state
  }
}

type GameStore = GameState & {
  apply: (event: { type: string; payload: unknown }, meId: string | undefined) => void
  reset: () => void
}

export const useGameStore = create<GameStore>()((set) => ({
  ...initialGame,
  apply: (event, meId) => {
    set((s) => applyGameEvent(s, event, meId))
  },
  reset: () => {
    set(initialGame)
  },
}))
