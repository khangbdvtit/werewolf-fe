import { parseRoomInput } from './parse-room-input'

const HOST = 'masoi.app'
const parse = (input: string) => parseRoomInput(input, HOST)

// Cases mirror werewolf-be docs/qa/acceptance-criteria.md (AC-SEARCH) and ADR-0009.
describe('parseRoomInput', () => {
  it.each([
    ['ABC123', 'ABC123'], // AC-SEARCH-01
    ['abc123', 'ABC123'], // AC-SEARCH-02
    ['  ABC123  ', 'ABC123'],
    ['ABC-123', 'ABC123'],
    ['AB C123', 'ABC123'],
    ['4O1LK2', '4011K2'], // AC-SEARCH-02b
    ['4o1ik2', '4011K2'],
    ['https://masoi.app/r/ABC123', 'ABC123'], // AC-SEARCH-03
    ['masoi.app/r/ABC123', 'ABC123'], // AC-SEARCH-04
    ['https://masoi.app/r/ABC123/', 'ABC123'],
    ['https://masoi.app/r/abc123?utm=mail#x', 'ABC123'],
    ['HTTPS://MASOI.APP/r/ABC123', 'ABC123'],
    ['https://masoi.app/?room=ABC123', 'ABC123'], // AC-SEARCH-04b
  ])('accepts %j', (input, code) => {
    expect(parse(input)).toEqual({ code })
  })

  it.each([
    'https://evil.com/r/ABC123', // AC-SEARCH-05
    'evil.com/r/ABC123',
    'https://evil.com/?room=ABC123',
    'https://masoi.app.evil.com/r/ABC123',
  ])('rejects foreign link %j', (input) => {
    expect(parse(input)).toEqual({ error: 'FOREIGN_LINK' })
  })

  it.each([
    '', // AC-SEARCH-07
    '   ',
    'xyz',
    'ABC12', // too short
    'ABC1234', // too long
    'ABCU12', // U is not in the alphabet
    '<script>alert(1)</script>',
    'A'.repeat(2001),
    'javascript:alert(1)',
    'https://masoi.app/',
    'https://masoi.app/r/',
    'https://masoi.app/r/ABC123/play',
    'https://masoi.app/r/ABCU12',
  ])('rejects invalid %j', (input) => {
    expect(parse(input)).toEqual({ error: 'INVALID' })
  })
})
