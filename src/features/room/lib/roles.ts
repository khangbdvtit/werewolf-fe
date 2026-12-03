import type { Role, RoleCounts } from '../api'

/** GAME_RULES §2: wolves and villagers 1..∞, every other role is a 0/1 switch. Order = design S1. */
export const ROLES: { role: Role; label: string; team: 'WOLF' | 'VILLAGE'; unique: boolean }[] = [
  { role: 'WEREWOLF', label: 'Ma sói', team: 'WOLF', unique: false },
  { role: 'CURSED_WOLF', label: 'Sói nguyền', team: 'WOLF', unique: true },
  { role: 'VILLAGER', label: 'Dân làng', team: 'VILLAGE', unique: false },
  { role: 'SEER', label: 'Tiên tri', team: 'VILLAGE', unique: true },
  { role: 'BODYGUARD', label: 'Bảo vệ', team: 'VILLAGE', unique: true },
  { role: 'WITCH', label: 'Phù thủy', team: 'VILLAGE', unique: true },
  { role: 'HUNTER', label: 'Thợ săn', team: 'VILLAGE', unique: true },
  { role: 'SILENCER', label: 'Pháp sư câm lặng', team: 'VILLAGE', unique: true },
]

export const count = (counts: RoleCounts, role: Role) => counts[role] ?? 0

export const totalRoles = (counts: RoleCounts) =>
  ROLES.reduce((sum, { role }) => sum + count(counts, role), 0)

/** Design S1 "Gợi ý": 1 wolf per 4 players, then Seer, Bodyguard, Witch, Hunter, rest villagers. */
export function suggestRoles(players: number): RoleCounts {
  const wolves = Math.max(1, Math.floor(players / 4))
  const counts: RoleCounts = { WEREWOLF: wolves }
  let left = players - wolves
  for (const role of ['SEER', 'BODYGUARD', 'WITCH', 'HUNTER'] as const) {
    if (left <= 1) break
    counts[role] = 1
    left--
  }
  counts.VILLAGER = Math.max(1, left)
  return counts
}

/**
 * Blocking problem with the role set, or null (GAME_RULES §2). Kam 03/12 dropped the "wolves under
 * half" rule: wolves only need to be fewer than players, which a villager minimum of 1 guarantees.
 */
export function roleCountsError(counts: RoleCounts, maxPlayers: number): string | null {
  const total = totalRoles(counts)
  if (count(counts, 'WEREWOLF') < 1 || count(counts, 'VILLAGER') < 1)
    return 'Cần ít nhất 1 Ma sói và 1 Dân làng'
  if (total > maxPlayers) return `Thừa ${String(total - maxPlayers)} vai`
  return null
}

/** "3 Ma sói · 1 Tiên tri · 5 Dân làng" in design order, skipping roles at 0. */
export const roleSummary = (counts: RoleCounts) =>
  ROLES.filter(({ role }) => count(counts, role) > 0)
    .map(({ role, label }) => `${String(count(counts, role))} ${label}`)
    .join(' · ')
