import { createContext, useContext, useEffect } from 'react'
import { Outlet, useParams } from 'react-router'
import { normalizeRoomCode } from './lib/parse-room-input'
import { useRoomStore } from './room-store'
import { useJoinedRoom } from './use-joined-room'

export type Session = ReturnType<typeof useJoinedRoom>

const SessionContext = createContext<Session | null>(null)

/** Null when the code in the URL is not a valid room code (the page then shows its own error). */
// eslint-disable-next-line react-refresh/only-export-components
export const useRoomSession = () => useContext(SessionContext)

/** Layout route for /r/:code: one join + one STOMP connection shared by the lobby and the game. */
export function RoomSession() {
  const code = normalizeRoomCode(useParams().code ?? '')
  return code ? <Connected code={code} /> : <Outlet />
}

function Connected({ code }: { code: string }) {
  const session = useJoinedRoom(code)
  const setRoom = useRoomStore((s) => s.setRoom)
  useEffect(
    () => () => {
      setRoom(null)
    },
    [setRoom],
  )
  return (
    <SessionContext value={session}>
      <Outlet />
    </SessionContext>
  )
}
