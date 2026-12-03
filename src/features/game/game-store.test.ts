import { applyGameEvent, initialGame } from './game-store'

describe('applyGameEvent', () => {
  const started = applyGameEvent(
    initialGame,
    { type: 'ROLE_PICK_STARTED', payload: { cardCount: 3, endsAt: '2026-12-03T10:00:00Z' } },
    'me',
  )

  it('lays out face-down cards', () => {
    expect(started).toMatchObject({ phase: 'ROLE_PICK', cards: [null, null, null] })
  })

  it('marks picked cards and remembers mine, then my role', () => {
    let s = applyGameEvent(
      started,
      { type: 'CARD_PICKED', payload: { index: 0, playerId: 'b', auto: false } },
      'me',
    )
    s = applyGameEvent(
      s,
      { type: 'CARD_PICKED', payload: { index: 2, playerId: 'me', auto: true } },
      'me',
    )
    s = applyGameEvent(s, { type: 'ROLE_ASSIGNED', payload: { role: 'SEER' } }, 'me')
    expect(s).toMatchObject({
      cards: ['b', null, 'me'],
      myCard: 2,
      autoPicked: true,
      myRole: 'SEER',
    })
  })
})
