import { useParams } from 'react-router'

export function GamePage() {
  const { code } = useParams()
  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold">Ván chơi — phòng {code}</h1>
    </main>
  )
}
