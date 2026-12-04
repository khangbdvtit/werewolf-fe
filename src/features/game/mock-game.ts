// Dev-only stand-in for the BE game engine (VITE_MOCK_GAME=true): plays the PICK role deal in the
// host's browser so the card table can be tried before /start exists. Not used in production builds.
import type { Role, RoomDetail } from '@/features/room/api'
import { ROLES, count } from '@/features/room/lib/roles'
import { useRoomStore } from '@/features/room/room-store'
import { useGameStore } from './game-store'

let deck: Role[] = []
let meId = ''
let timer: ReturnType<typeof setInterval> | undefined

const emit = (type: string, payload: unknown) => {
  useGameStore.getState().apply({ type, payload }, meId)
}

export function startMockGame(room: RoomDetail, me: string) {
  clearInterval(timer)
  meId = me
  const { roleCounts, narrator } = room.settings
  deck = ROLES.flatMap(({ role }) => Array<Role>(count(roleCounts, role)).fill(role)).sort(
    () => Math.random() - 0.5,
  )
  const others = room.players
    .filter((p) => !p.isSpectator && p.id !== me && p.id !== narrator.playerId)
    .map((p) => p.id)

  useRoomStore.getState().applyEvent({ type: 'GAME_STARTED', payload: {} })
  emit('ROLE_PICK_STARTED', {
    cardCount: deck.length,
    endsAt: new Date(Date.now() + room.settings.nightSeconds * 1000).toISOString(),
  })
  // Other players take a random free card every 1.5s.
  timer = setInterval(() => {
    const free = useGameStore.getState().cards.flatMap((p, i) => (p === null ? [i] : []))
    const who = others.shift()
    if (!who || free.length <= 1) {
      clearInterval(timer)
      return
    }
    emit('CARD_PICKED', {
      index: free[Math.floor(Math.random() * free.length)],
      playerId: who,
      auto: false,
    })
  }, 1500)
}

export function handleMockAction(action: { type: string } & Record<string, unknown>) {
  if (action.type !== 'PICK_CARD') return true
  const index = action.index as number
  const { cards, myCard } = useGameStore.getState()
  if (myCard !== null) {
    useRoomStore.getState().setActionError('ALREADY_PICKED')
  } else if (cards[index] !== null) {
    useRoomStore.getState().setActionError('CARD_TAKEN')
  } else {
    emit('CARD_PICKED', { index, playerId: meId, auto: false })
    emit('ROLE_ASSIGNED', { role: deck[index] })
  }
  return true
}
