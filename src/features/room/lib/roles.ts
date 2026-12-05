import type { Role, RoleCounts } from '../api'

/** GAME_RULES §2: wolves and villagers 1..∞, every other role is a 0/1 switch. Order = design S1. */
export const ROLES: { role: Role; label: string; team: 'WOLF' | 'VILLAGE'; unique: boolean }[] = [
  { role: 'WEREWOLF', label: 'Ma sói', team: 'WOLF', unique: false },
  { role: 'CURSED_WOLF', label: 'Sói nguyền', team: 'WOLF', unique: true },
  { role: 'MINION', label: 'Kẻ phản bội', team: 'WOLF', unique: true },
  { role: 'VILLAGER', label: 'Dân làng', team: 'VILLAGE', unique: false },
  { role: 'SEER', label: 'Tiên tri', team: 'VILLAGE', unique: true },
  { role: 'BODYGUARD', label: 'Bảo vệ', team: 'VILLAGE', unique: true },
  { role: 'WITCH', label: 'Phù thủy', team: 'VILLAGE', unique: true },
  { role: 'HUNTER', label: 'Thợ săn', team: 'VILLAGE', unique: true },
  { role: 'SILENCER', label: 'Pháp sư câm lặng', team: 'VILLAGE', unique: true },
]

export type RoleInfo = (typeof ROLES)[number]

/** Lookup by role, built once from ROLES (which stays the source and keeps display order). */
export const ROLE_BY_ID = Object.fromEntries(ROLES.map((r) => [r.role, r])) as Record<
  Role,
  RoleInfo
>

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

/** Design S1b: the card total is the game size, 8 to 20 (no separate player-count field). */
export const MIN_TOTAL = 8
export const MAX_TOTAL = 20

/**
 * Problem with the role set itself, or null (GAME_RULES §2). Kam 03/12 dropped the "wolves under
 * half" rule: wolves only need to be fewer than players, which a villager minimum of 1 guarantees.
 */
export function roleCountsError(counts: RoleCounts): string | null {
  const total = totalRoles(counts)
  if (count(counts, 'WEREWOLF') < 1 || count(counts, 'VILLAGER') < 1)
    return 'Cần ít nhất 1 Ma sói và 1 Dân làng'
  if (total < MIN_TOTAL || total > MAX_TOTAL)
    return `Cần từ ${String(MIN_TOTAL)} đến ${String(MAX_TOTAL)} vai`
  return null
}

/** Why the host cannot start yet ('' when cards match players exactly). */
export function startBlocker(counts: RoleCounts, playing: number): string {
  const error = roleCountsError(counts)
  if (error) return error
  const gap = totalRoles(counts) - playing
  if (gap > 0) return `Cần thêm ${String(gap)} người`
  if (gap < 0) return `Thừa ${String(-gap)} người, thêm ${String(-gap)} vai`
  return ''
}

/**
 * maxPlayers that makes the room full at exactly the card total (+1 for a person narrating),
 * never below the people already in (BE rule) and within 8..20.
 */
export const roomSizeFor = (counts: RoleCounts, members: number, humanNarrator: boolean) =>
  Math.min(MAX_TOTAL, Math.max(MIN_TOTAL, members, totalRoles(counts) + (humanNarrator ? 1 : 0)))

/** "3 Ma sói · 1 Tiên tri · 5 Dân làng" in design order, skipping roles at 0. */
export const roleSummary = (counts: RoleCounts) =>
  ROLES.filter(({ role }) => count(counts, role) > 0)
    .map(({ role, label }) => `${String(count(counts, role))} ${label}`)
    .join(' · ')

/** One line under the role name (docs/design/components/role-icons.md). */
export const ROLE_BLURB: Record<Role, string> = {
  WEREWOLF: 'Săn mồi mỗi đêm',
  CURSED_WOLF: 'Biến một người thành sói',
  VILLAGER: 'Một phiếu, đôi tai tinh',
  SEER: 'Soi một người mỗi đêm',
  BODYGUARD: 'Che chở một người',
  WITCH: 'Một cứu, một độc',
  HUNTER: 'Ngã xuống kéo theo một kẻ',
  SILENCER: 'Khép miệng một người',
  MINION: 'Theo Sói trong bóng tối',
}
