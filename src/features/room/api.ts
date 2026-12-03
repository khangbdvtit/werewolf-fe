import { api } from '@/lib/api'

// Types mirror werewolf-be docs/api/REST.md.
export type RoomSettings = {
  maxPlayers: number
  nightSeconds: number
  discussionSeconds: number
  voteSeconds: number
  revealRoleOnDeath: boolean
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

export const leaveRoom = (code: string) =>
  api<undefined>(`/rooms/${code}/leave`, { method: 'POST' })

export const startGame = (code: string) =>
  api<undefined>(`/rooms/${code}/start`, { method: 'POST' })
