import { useMutation } from '@tanstack/react-query'
import { ArrowLeft } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createRoom, MAX_PLAYERS, MIN_PLAYERS, type RoomSettings } from '../api'
import { PasswordInput } from '../components/PasswordInput'
import { RoleCountsEditor } from '../components/RoleCountsEditor'
import { Stepper } from '../components/Stepper'
import { roleCountsError, suggestRoles } from '../lib/roles'
import { useRoomStore } from '../room-store'

// Design S1 asks 3–30; BE accepts 1–40, so the stricter FE rule always passes.
const NAME_MIN = 3
const NAME_MAX = 30
const PASSWORD_MIN = 4
const PASSWORD_MAX = 32

const DEALING = [
  { value: 'AUTO', label: 'Tự chia' },
  { value: 'PICK', label: 'Tự lật' },
] as const

/** Design S1: one scrolling form, sticky footer with the create button. */
export function CreateRoomPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [maxPlayers, setMaxPlayers] = useState(12)
  const [roleDealing, setRoleDealing] = useState<RoomSettings['roleDealing']>('AUTO')
  const [roleCounts, setRoleCounts] = useState(() => suggestRoles(12))
  const [touched, setTouched] = useState(false)
  const nameRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)
  const rolesRef = useRef<HTMLDivElement>(null)

  const trimmed = name.trim()
  const nameError =
    trimmed.length < NAME_MIN ? `Tên phòng cần ${String(NAME_MIN)}–${String(NAME_MAX)} ký tự` : null
  const passwordError =
    password && password.length < PASSWORD_MIN
      ? `Mật khẩu cần ${String(PASSWORD_MIN)}–${String(PASSWORD_MAX)} ký tự`
      : null
  const rolesError = roleCountsError(roleCounts, maxPlayers)
  const valid = !nameError && !passwordError && !rolesError

  const create = useMutation({
    mutationFn: () =>
      createRoom({
        name: trimmed,
        ...(password && { password }),
        settings: { maxPlayers, roleDealing, roleCounts },
      }),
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
    const first = nameError
      ? nameRef.current
      : passwordError
        ? passwordRef.current
        : rolesRef.current
    first?.focus()
  }

  return (
    <main className="mx-auto flex min-h-svh max-w-sm flex-col lg:max-w-4xl">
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
        <div className="grid flex-1 gap-6 px-4 pb-4 lg:grid-cols-2 lg:gap-10">
          <div className="flex flex-col gap-5">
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

            <div className="flex items-center justify-between">
              <span className="font-medium">Số người chơi</span>
              <Stepper
                label="Số người chơi"
                value={maxPlayers}
                min={MIN_PLAYERS}
                max={MAX_PLAYERS}
                onChange={setMaxPlayers}
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <span id="dealing-label" className="font-medium">
                Chia vai
              </span>
              <div
                role="radiogroup"
                aria-labelledby="dealing-label"
                className="flex rounded-md border border-border p-0.5"
              >
                {DEALING.map((d) => (
                  <Button
                    key={d.value}
                    type="button"
                    role="radio"
                    aria-checked={roleDealing === d.value}
                    variant={roleDealing === d.value ? 'default' : 'ghost'}
                    onClick={() => {
                      setRoleDealing(d.value)
                    }}
                    className="h-10"
                  >
                    {d.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          <div ref={rolesRef} tabIndex={-1} className="outline-none">
            <RoleCountsEditor value={roleCounts} maxPlayers={maxPlayers} onChange={setRoleCounts} />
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
            Tạo phòng
          </Button>
        </footer>
      </form>
    </main>
  )
}
