import { useMutation } from '@tanstack/react-query'
import { ArrowLeft } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createRoom, updateSettings } from '../api'
import { roomSizeFor } from '../lib/roles'
import { PasswordInput } from '../components/PasswordInput'
import { useRoomStore } from '../room-store'

// Design S1 asks 3–30; BE accepts 1–40, so the stricter FE rule always passes.
const NAME_MIN = 3
const NAME_MAX = 30
const PASSWORD_MIN = 4
const PASSWORD_MAX = 32

/**
 * Step 1 of creating a room (Kam 03/12): name and optional password only. The host then lands in
 * the lobby, which is the role-assignment screen where they wait for players and start.
 */
export function CreateRoomPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [touched, setTouched] = useState(false)
  const nameRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)

  const trimmed = name.trim()
  const nameError =
    trimmed.length < NAME_MIN ? `Tên phòng cần ${String(NAME_MIN)}–${String(NAME_MAX)} ký tự` : null
  const passwordError =
    password && password.length < PASSWORD_MIN
      ? `Mật khẩu cần ${String(PASSWORD_MIN)}–${String(PASSWORD_MAX)} ký tự`
      : null
  const valid = !nameError && !passwordError

  const create = useMutation({
    mutationFn: async () => {
      const room = await createRoom({ name: trimmed, ...(password && { password }) })
      // Design S1b: the room fills at the card total; BE defaults (12 seats, 8 cards) differ.
      const size = roomSizeFor(room.settings.roleCounts, 1, room.settings.narrator.mode !== 'AUTO')
      return size === room.maxPlayers ? room : updateSettings(room.code, { maxPlayers: size })
    },
    onSuccess: (room) => {
      useRoomStore.getState().setRoom(room)
      void navigate(`/r/${room.code}`)
    },
  })

  const submit = () => {
    setTouched(true)
    if (create.isPending) return
    if (valid) {
      create.mutate()
      return
    }
    // Button stays clickable (aria-disabled): take the user to the first problem.
    const first = nameError ? nameRef.current : passwordRef.current
    first?.focus()
  }

  return (
    <main className="mx-auto flex min-h-svh max-w-sm flex-col">
      <header className="flex items-center gap-3 p-4">
        <Button asChild variant="ghost" size="icon" className="size-11">
          <Link to="/" aria-label="Về trang chủ">
            <ArrowLeft aria-hidden />
          </Link>
        </Button>
        <h1 className="font-display text-2xl font-bold">Tạo phòng</h1>
      </header>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        className="flex flex-1 flex-col"
      >
        <div className="flex flex-1 flex-col gap-5 px-4 pb-4">
          <div className="flex flex-col gap-2">
            <div className="flex justify-between">
              <Label htmlFor="room-name">Tên phòng *</Label>
              <span className="text-xs text-muted-foreground" aria-hidden>
                {trimmed.length}/{NAME_MAX}
              </span>
            </div>
            <Input
              id="room-name"
              ref={nameRef}
              value={name}
              maxLength={NAME_MAX}
              required
              aria-invalid={touched && !!nameError}
              aria-describedby={touched && nameError ? 'room-name-error' : undefined}
              onChange={(e) => {
                setName(e.target.value)
              }}
              onBlur={() => {
                if (name) setTouched(true)
              }}
              placeholder="Làng Sói Đêm Rằm"
              className="h-11"
            />
            {touched && nameError && (
              <p id="room-name-error" className="text-sm text-destructive">
                {nameError}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="room-password">Mật khẩu (không bắt buộc)</Label>
            <PasswordInput
              id="room-password"
              ref={passwordRef}
              value={password}
              maxLength={PASSWORD_MAX}
              aria-invalid={!!passwordError}
              aria-describedby="room-password-hint"
              onChange={(e) => {
                setPassword(e.target.value)
              }}
            />
            <p
              id="room-password-hint"
              className={
                passwordError ? 'text-sm text-destructive' : 'text-sm text-muted-foreground'
              }
            >
              {passwordError ?? 'Để trống thì ai có link cũng vào được.'}
            </p>
          </div>
        </div>

        <footer className="sticky bottom-0 flex flex-col gap-2 border-t border-border bg-background p-4">
          {create.isError && (
            <p role="alert" className="text-sm text-destructive">
              Không tạo được phòng. Thử lại sau nhé.
            </p>
          )}
          <Button
            type="submit"
            aria-disabled={!valid || create.isPending}
            className="h-11 aria-disabled:opacity-50"
          >
            Tiếp tục: phân vai
          </Button>
        </footer>
      </form>
    </main>
  )
}
