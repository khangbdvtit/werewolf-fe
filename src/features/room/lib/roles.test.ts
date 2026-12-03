import { roleCountsError, suggestRoles, totalRoles } from './roles'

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
  it('accepts the BE default and a set short of max (filled before start)', () => {
    expect(roleCountsError({ WEREWOLF: 2, SEER: 1, BODYGUARD: 1, WITCH: 1, VILLAGER: 3 }, 12)).toBe(
      null,
    )
  })
  it('needs a wolf and a villager', () => {
    expect(roleCountsError({ WEREWOLF: 1, SEER: 1 }, 12)).toBe('Cần ít nhất 1 Ma sói và 1 Dân làng')
  })
  it('blocks wolves (incl. cursed) at half or more', () => {
    expect(roleCountsError({ WEREWOLF: 1, CURSED_WOLF: 1, VILLAGER: 2 }, 12)).toBe(
      'Quá nhiều Sói, ván kết thúc ngay',
    )
    expect(roleCountsError({ WEREWOLF: 2, VILLAGER: 3 }, 12)).toBe(null)
  })
  it('blocks more cards than max players', () => {
    expect(roleCountsError({ WEREWOLF: 2, VILLAGER: 11 }, 12)).toBe('Thừa 1 vai')
  })
})
