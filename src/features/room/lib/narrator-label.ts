import type { Narrator, Player } from '../api'

export function narratorLabel(narrator: Narrator, players: Player[]) {
  if (narrator.mode === 'AUTO') return 'Tự động (hệ thống)'
  if (narrator.mode === 'RANDOM') return 'Bốc thăm khi bắt đầu'
  return players.find((p) => p.id === narrator.playerId)?.displayName ?? 'Người chơi'
}
