import { useParams } from 'react-router'

export function RoomLobbyPage() {
  const { code } = useParams()
  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold">Phòng chờ {code}</h1>
    </main>
  )
}
