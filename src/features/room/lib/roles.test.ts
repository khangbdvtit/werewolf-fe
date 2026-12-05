import {
  ROLE_BY_ID,
  ROLES,
  roleCountsError,
  roomSizeFor,
  startBlocker,
  ROLE_PRESETS,
  suggestRoles,
  totalRoles,
} from './roles'

describe('suggestRoles', () => {
  it.each([
    [8, { WEREWOLF: 2, SEER: 1, BODYGUARD: 1, WITCH: 1, HUNTER: 1, VILLAGER: 2 }],
    [12, { WEREWOLF: 3, SEER: 1, BODYGUARD: 1, WITCH: 1, HUNTER: 1, VILLAGER: 5 }],
    [20, { WEREWOLF: 5, SEER: 1, BODYGUARD: 1, WITCH: 1, HUNTER: 1, VILLAGER: 11 }],
  ])('%i players', (n, expected) => {
    expect(suggestRoles(n)).toEqual(expected)
    expect(totalRoles(suggestRoles(n))).toBe(n)
  })
})

describe('roleCountsError', () => {
  it('accepts 8 to 20 cards with a wolf and a villager, however many wolves', () => {
    expect(roleCountsError({ WEREWOLF: 2, SEER: 1, BODYGUARD: 1, WITCH: 1, VILLAGER: 3 })).toBe(
      null,
    )
    expect(roleCountsError({ WEREWOLF: 6, CURSED_WOLF: 1, VILLAGER: 1 })).toBe(null)
  })
  it('needs a wolf and a villager', () => {
    expect(roleCountsError({ WEREWOLF: 7, SEER: 1 })).toBe('Cần ít nhất 1 Ma sói và 1 Dân làng')
  })
  it('keeps the total within 8..20', () => {
    expect(roleCountsError({ WEREWOLF: 2, VILLAGER: 5 })).toBe('Cần từ 8 đến 20 vai')
    expect(roleCountsError({ WEREWOLF: 5, VILLAGER: 16 })).toBe('Cần từ 8 đến 20 vai')
  })
})

describe('startBlocker', () => {
  const eight = { WEREWOLF: 2, SEER: 1, BODYGUARD: 1, WITCH: 1, VILLAGER: 3 }
  it.each([
    [8, ''],
    [5, 'Cần thêm 3 người'],
    [10, 'Thừa 2 người, thêm 2 vai'],
  ])('%i players', (playing, expected) => {
    expect(startBlocker(eight, playing)).toBe(expected)
  })
})

describe('roomSizeFor', () => {
  const twelve = suggestRoles(12)
  it('fills the room at the card total, +1 for a person narrating', () => {
    expect(roomSizeFor(twelve, 3, false)).toBe(12)
    expect(roomSizeFor(twelve, 3, true)).toBe(13)
  })
  it('never drops below the people already in, stays within 8..20', () => {
    expect(roomSizeFor(twelve, 14, false)).toBe(14)
    expect(roomSizeFor({ WEREWOLF: 1, VILLAGER: 2 }, 2, false)).toBe(8)
    expect(roomSizeFor(suggestRoles(20), 3, true)).toBe(20)
  })
})

describe('ROLE_BY_ID', () => {
  it('has every role from ROLES, same object', () => {
    for (const r of ROLES) expect(ROLE_BY_ID[r.role]).toBe(r)
    expect(Object.keys(ROLE_BY_ID)).toHaveLength(ROLES.length)
  })
})

describe('ROLE_PRESETS', () => {
  it.each(ROLE_PRESETS)('$size players: right total and a valid set', ({ size, counts }) => {
    expect(totalRoles(counts)).toBe(size)
    expect(roleCountsError(counts)).toBe(null)
  })
})
