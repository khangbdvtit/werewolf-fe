import type { Player, RoomDetail } from '@/features/room/api'

export const player = (id: string, extra: Partial<Player> = {}): Player => ({
  id,
  displayName: `Người ${id}`,
  avatarUrl: '/avatars/default.png',
  isHost: false,
  isSpectator: false,
  connected: true,
  isBot: false,
  ...extra,
})

export const room = (players: Player[], hostId = players[0]?.id ?? ''): RoomDetail => ({
  code: 'ABC123',
  name: 'Phòng test',
  hostId,
  status: 'LOBBY',
  playerCount: players.length,
  maxPlayers: 12,
  hasPassword: false,
  locked: false,
  inviteUrl: 'https://masoi.app/r/ABC123',
  players: players.map((p) => ({ ...p, isHost: p.id === hostId })),
  settings: {
    maxPlayers: 12,
    nightSeconds: 60,
    discussionSeconds: 120,
    voteSeconds: 45,
    revealRoleOnDeath: true,
    roleCounts: { WEREWOLF: 2, SEER: 1, BODYGUARD: 1, WITCH: 1, VILLAGER: 3 },
    roleDealing: 'AUTO',
    narrator: { mode: 'AUTO', playerId: null },
  },
})
