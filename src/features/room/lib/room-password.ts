// Design S5: remember a room password for this browser session only, so a reload skips the prompt.
const key = (code: string) => `werewolf-room-password:${code}`

export function readRoomPassword(code: string) {
  try {
    return sessionStorage.getItem(key(code)) ?? undefined
  } catch {
    return undefined
  }
}

export function saveRoomPassword(code: string, password: string | null) {
  try {
    if (password) sessionStorage.setItem(key(code), password)
    else sessionStorage.removeItem(key(code))
  } catch {
    // Storage blocked (private mode): the user just types it again after a reload.
  }
}
