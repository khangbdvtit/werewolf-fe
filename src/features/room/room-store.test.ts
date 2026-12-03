import { player, room } from '@/test/fixtures'
import { applyRoomEvent } from './room-store'

describe('applyRoomEvent', () => {
  const base = room([player('a'), player('b')])

  it('adds a joined player once', () => {
    const joined = { type: 'PLAYER_JOINED', payload: { player: player('c') } }
    const next = applyRoomEvent(applyRoomEvent(base, joined), joined)
    expect(next.players.map((p) => p.id)).toEqual(['a', 'b', 'c'])
    expect(next.playerCount).toBe(3)
  })

  it('removes a player and moves the host', () => {
    const next = applyRoomEvent(base, {
      type: 'PLAYER_LEFT',
      payload: { playerId: 'a', newHostId: 'b' },
    })
    expect(next.hostId).toBe('b')
    expect(next.players).toEqual([expect.objectContaining({ id: 'b', isHost: true })])
    expect(next.playerCount).toBe(1)
  })

  it('updates connection state', () => {
    const next = applyRoomEvent(base, {
      type: 'PLAYER_CONNECTION',
      payload: { playerId: 'b', connected: false },
    })
    expect(next.players[1]?.connected).toBe(false)
  })

  it('updates settings and max players', () => {
    const settings = { ...base.settings, maxPlayers: 16 }
    expect(applyRoomEvent(base, { type: 'SETTINGS_UPDATED', payload: { settings } })).toMatchObject(
      {
        maxPlayers: 16,
        settings,
      },
    )
  })

  it('marks the room in game when the game starts', () => {
    expect(applyRoomEvent(base, { type: 'GAME_STARTED', payload: {} }).status).toBe('IN_GAME')
  })

  it('ignores unknown events', () => {
    expect(applyRoomEvent(base, { type: 'PHASE_CHANGED', payload: {} })).toBe(base)
  })
})
