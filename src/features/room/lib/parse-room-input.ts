// Room code rules from werewolf-be ADR-0009: 6 chars of Crockford Base32 without I, L, O, U.
const ROOM_CODE = /^[0-9A-HJKMNP-TV-Z]{6}$/
const INVITE_PATH = /^\/r\/([^/]+)\/?$/
const MAX_INPUT_LENGTH = 2000

export type RoomInputResult = { code: string } | { error: 'INVALID' | 'FOREIGN_LINK' }

/** Normalises a typed code: drop spaces and '-', upper-case, O→0, I/L→1. Returns null if not a valid code. */
export function normalizeRoomCode(raw: string): string | null {
  const code = raw.replace(/[\s-]/g, '').toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1')
  return ROOM_CODE.test(code) ? code : null
}

/**
 * Accepts a room code or an invite link (`/r/<code>` or `?room=<code>`) on this app's host.
 * Links to other hosts are rejected so the search box never redirects off-site.
 */
export function parseRoomInput(raw: string, appHost = window.location.host): RoomInputResult {
  const input = raw.trim()
  if (!input || input.length > MAX_INPUT_LENGTH) return { error: 'INVALID' }

  const code = normalizeRoomCode(input)
  if (code) return { code }

  let url: URL
  try {
    url = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`)
  } catch {
    return { error: 'INVALID' }
  }
  const candidate = INVITE_PATH.exec(url.pathname)?.[1] ?? url.searchParams.get('room')
  if (!candidate) return { error: 'INVALID' }
  if (url.host.toLowerCase() !== appHost.toLowerCase()) return { error: 'FOREIGN_LINK' }

  const linkCode = normalizeRoomCode(candidate)
  return linkCode ? { code: linkCode } : { error: 'INVALID' }
}
