import { initialGame } from '@/features/game/game-store'
import { voiceRules } from './voice-rules'

const me = (patch: Partial<typeof initialGame.me>) => ({ ...initialGame.me, alive: true, ...patch })

describe('voiceRules', () => {
  it('lets a villager talk by day and locks the mic at night', () => {
    expect(voiceRules('DAY_DISCUSSION', me({ role: 'VILLAGER' })).speakIn).toBe('main')
    expect(voiceRules('NIGHT', me({ role: 'VILLAGER' }))).toMatchObject({ speakIn: null, hear: [] })
  })
  it('moves a wolf to the wolf channel at night only', () => {
    expect(voiceRules('NIGHT', me({ role: 'WEREWOLF' }))).toMatchObject({
      speakIn: 'wolves',
      hear: ['wolves'],
    })
    expect(voiceRules('DAY_VOTE', me({ role: 'WEREWOLF' })).speakIn).toBe('main')
  })
  it('mutes a silenced player by day but still lets them hear; wolves keep the night channel', () => {
    expect(voiceRules('DAY_DISCUSSION', me({ silenced: true }))).toMatchObject({
      speakIn: null,
      hear: ['main'],
      reason: 'Bạn đang bị câm lặng',
    })
    expect(voiceRules('NIGHT', me({ silenced: true, role: 'CURSED_WOLF' })).speakIn).toBe('wolves')
  })
  it('spectators and the dead only listen until the game ends', () => {
    expect(voiceRules('DAY_DISCUSSION', me({ isSpectator: true, alive: false })).speakIn).toBeNull()
    expect(voiceRules('DAY_DISCUSSION', me({ alive: false })).hear).toEqual(['main'])
    expect(voiceRules('ENDED', me({ alive: false })).speakIn).toBe('main')
  })
  it('a human narrator hears both channels at night', () => {
    expect(voiceRules('NIGHT', me({ isNarrator: true })).hear).toEqual(['main', 'wolves'])
  })
})
