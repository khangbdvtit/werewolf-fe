import { JoinRoomForm } from '@/features/room/components/JoinRoomForm'

export function HomePage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-8 p-6">
      <h1 className="text-4xl font-bold">Ma Sói</h1>
      <JoinRoomForm />
    </main>
  )
}
