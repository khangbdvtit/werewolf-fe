import type { Player, RoomDetail } from '@/features/room/api'

export const player = (id: string, extra: Partial<Player> = {}): Player => ({
  id,
  displayName: `Người ${id}`,
  avatarUrl: null,
  isHost: false,
  connected: true,
  ...extra,
})

export const room = (players: Player[], hostId = players[0]?.id ?? ''): RoomDetail => ({
  code: 'ABC123',
  name: 'Phòng test',
  hostId,
  status: 'LOBBY',
  playerCount: players.length,
  maxPlayers: 12,
  inviteUrl: 'https://masoi.app/r/ABC123',
  players: players.map((p) => ({ ...p, isHost: p.id === hostId })),
  settings: {
    maxPlayers: 12,
    nightSeconds: 60,
    discussionSeconds: 120,
    voteSeconds: 45,
    revealRoleOnDeath: true,
    narrator: { mode: 'AUTO', playerId: null },
  },
})
