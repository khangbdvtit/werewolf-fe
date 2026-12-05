import { soundsFor } from './sounds'

describe('soundsFor', () => {
  it('howls at nightfall, rings at dawn, tolls for each new death', () => {
    expect(soundsFor({ phase: 'ROLE_REVEAL', dead: 0 }, { phase: 'NIGHT', dead: 0 })).toEqual([
      'howl',
    ])
    expect(
      soundsFor({ phase: 'NIGHT_WITCH', dead: 0 }, { phase: 'DAY_ANNOUNCE', dead: 1 }),
    ).toEqual(['dawn', 'toll'])
    expect(soundsFor({ phase: 'DAY_VOTE', dead: 1 }, { phase: 'DAY_VOTE', dead: 1 })).toEqual([])
  })

  it('stays quiet when a game first loads', () => {
    expect(soundsFor({ phase: null, dead: 0 }, { phase: 'DAY_DISCUSSION', dead: 3 })).toEqual([])
  })
})
