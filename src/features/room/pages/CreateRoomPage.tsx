import { useMutation } from '@tanstack/react-query'
import { ArrowLeft, Minus, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { createRoom, MAX_PLAYERS, MIN_PLAYERS } from '../api'
import { useRoomStore } from '../room-store'
import { Button } from '@/components/ui/button'

export function CreateRoomPage() {
  const navigate = useNavigate()
  const [maxPlayers, setMaxPlayers] = useState(12)

  const create = useMutation({
    mutationFn: () => createRoom({ maxPlayers }),
    onSuccess: (room) => {
      useRoomStore.getState().setRoom(room)
      void navigate(`/r/${room.code}`)
    },
  })

  return (
    <main className="mx-auto flex min-h-svh max-w-sm flex-col gap-6 p-6">
      <header className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon" className="size-11">
          <Link to="/" aria-label="Về trang chủ">
            <ArrowLeft aria-hidden />
          </Link>
        </Button>
        <h1 className="font-display text-2xl font-bold">Tạo phòng</h1>
      </header>

      <div className="flex items-center justify-between">
        <span id="max-players-label" className="font-medium">
          Số người tối đa
        </span>
        <div role="group" aria-labelledby="max-players-label" className="flex items-center gap-3">
          <Button
            type="button"
            aria-label="Giảm"
            disabled={maxPlayers <= MIN_PLAYERS}
            onClick={() => {
              setMaxPlayers((n) => n - 1)
            }}
            variant="outline"
            size="icon"
            className="size-11"
          >
            <Minus aria-hidden />
          </Button>
          <output aria-live="polite" className="w-8 text-center text-xl font-semibold">
            {maxPlayers}
          </output>
          <Button
            type="button"
            aria-label="Tăng"
            disabled={maxPlayers >= MAX_PLAYERS}
            onClick={() => {
              setMaxPlayers((n) => n + 1)
            }}
            variant="outline"
            size="icon"
            className="size-11"
          >
            <Plus aria-hidden />
          </Button>
        </div>
      </div>

      {create.isError && (
        <p role="alert" className="text-sm text-destructive">
          Không tạo được phòng. Thử lại sau nhé.
        </p>
      )}

      <Button
        type="button"
        disabled={create.isPending}
        onClick={() => {
          create.mutate()
        }}
        className="mt-auto h-11"
      >
        Tạo phòng
      </Button>
    </main>
  )
}
