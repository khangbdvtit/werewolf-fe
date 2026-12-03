import { api } from '@/lib/api'

// Types mirror werewolf-be docs/api/REST.md.
export type Narrator = {
  mode: 'AUTO' | 'RANDOM' | 'PLAYER'
  playerId: string | null
}

export type RoomSettings = {
  maxPlayers: number
  nightSeconds: number
  discussionSeconds: number
  voteSeconds: number
  revealRoleOnDeath: boolean
  narrator: Narrator
}

export type Player = {
  id: string
  displayName: string
  avatarUrl: string | null
  isHost: boolean
  connected: boolean
}

export type RoomDetail = {
  code: string
  name: string
  hostId: string
  status: 'LOBBY' | 'IN_GAME'
  playerCount: number
  maxPlayers: number
  inviteUrl: string
  players: Player[]
  settings: RoomSettings
}

export const MIN_PLAYERS = 8
export const MAX_PLAYERS = 20

export const createRoom = (settings: Partial<RoomSettings>) =>
  api<RoomDetail>('/rooms', { method: 'POST', body: { settings } })

export const joinRoom = (code: string) => api<RoomDetail>(`/rooms/${code}/join`, { method: 'POST' })

/** Room the user is currently in, or undefined (204) — used to bring them back after a reload. */
export const getMyRoom = () => api<RoomDetail | undefined>('/me/room')

/** Host only, LOBBY only. `narrator` must be sent as a whole object. */
export const updateSettings = (code: string, settings: Partial<RoomSettings>) =>
  api<RoomDetail>(`/rooms/${code}/settings`, { method: 'PATCH', body: settings })

export const leaveRoom = (code: string) =>
  api<undefined>(`/rooms/${code}/leave`, { method: 'POST' })

export const startGame = (code: string) =>
  api<undefined>(`/rooms/${code}/start`, { method: 'POST' })
