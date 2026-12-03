import { useMutation } from '@tanstack/react-query'
import { Minus, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { createRoom, MAX_PLAYERS, MIN_PLAYERS } from '../api'
import { useRoomStore } from '../room-store'

const stepClass =
  'flex size-11 items-center justify-center rounded-md border border-input hover:bg-secondary disabled:opacity-50'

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
        <Link to="/" aria-label="Về trang chủ" className="text-muted-foreground">
          ←
        </Link>
        <h1 className="font-display text-2xl font-bold">Tạo phòng</h1>
      </header>

      <div className="flex items-center justify-between">
        <span id="max-players-label" className="font-medium">
          Số người tối đa
        </span>
        <div role="group" aria-labelledby="max-players-label" className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Giảm"
            disabled={maxPlayers <= MIN_PLAYERS}
            onClick={() => {
              setMaxPlayers((n) => n - 1)
            }}
            className={stepClass}
          >
            <Minus className="size-4" aria-hidden />
          </button>
          <output aria-live="polite" className="w-8 text-center text-xl font-semibold">
            {maxPlayers}
          </output>
          <button
            type="button"
            aria-label="Tăng"
            disabled={maxPlayers >= MAX_PLAYERS}
            onClick={() => {
              setMaxPlayers((n) => n + 1)
            }}
            className={stepClass}
          >
            <Plus className="size-4" aria-hidden />
          </button>
        </div>
      </div>

      {create.isError && (
        <p role="alert" className="text-sm text-destructive">
          Không tạo được phòng. Thử lại sau nhé.
        </p>
      )}

      <button
        type="button"
        disabled={create.isPending}
        onClick={() => {
          create.mutate()
        }}
        className="mt-auto min-h-11 rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
      >
        Tạo phòng
      </button>
    </main>
  )
}
