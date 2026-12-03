import { GoogleLogin } from '@react-oauth/google'
import { useMutation } from '@tanstack/react-query'
import { useState, type SubmitEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { env } from '@/lib/env'
import { loginAsGuest, loginWithGoogle } from '../api'
import { safeNext } from '../lib/safe-next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const NAME_MIN = 2
const NAME_MAX = 24 // REST.md: displayName 2–24 chars

const MOCK_SUB_KEY = 'werewolf-mock-google-sub'

/** BE mock token `mock:<sub>:<displayName>`; the sub is kept per browser so it stays the same user. */
function mockGoogleToken() {
  let sub = localStorage.getItem(MOCK_SUB_KEY)
  if (!sub) {
    sub = crypto.randomUUID().slice(0, 8)
    localStorage.setItem(MOCK_SUB_KEY, sub)
  }
  return `mock:${sub}:Google ${sub.slice(0, 4)}`
}

export function LoginPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [name, setName] = useState('')
  const [nameError, setNameError] = useState<string | null>(null)

  const login = useMutation({
    mutationFn: (fn: () => Promise<unknown>) => fn(),
    onSuccess: () => void navigate(safeNext(params.get('next')), { replace: true }),
  })

  function handleGuest(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    const displayName = name.trim()
    if (displayName.length < NAME_MIN || displayName.length > NAME_MAX) {
      setNameError(`Tên cần từ ${String(NAME_MIN)} đến ${String(NAME_MAX)} ký tự.`)
      return
    }
    login.mutate(() => loginAsGuest(displayName))
  }

  return (
    <main className="flex min-h-svh items-center justify-center p-6">
      <section className="flex w-full max-w-sm flex-col gap-4 rounded-card border border-border bg-card p-6">
        <h1 className="font-display text-2xl font-bold">Vào làng với tên gì?</h1>

        {env.googleAuthMock ? (
          <Button
            type="button"
            disabled={login.isPending}
            onClick={() => {
              login.mutate(() => loginWithGoogle(mockGoogleToken()))
            }}
            variant="outline"
            className="h-11"
          >
            Tiếp tục với Google (mock)
          </Button>
        ) : (
          <div className="flex justify-center">
            <GoogleLogin
              onSuccess={({ credential }) => {
                if (credential) login.mutate(() => loginWithGoogle(credential))
              }}
              onError={() => {
                login.reset()
              }}
            />
          </div>
        )}

        <p className="text-center text-sm text-muted-foreground">hoặc</p>

        <form onSubmit={handleGuest} noValidate className="flex flex-col gap-2">
          <Label htmlFor="guest-name">Tên hiển thị</Label>
          <Input
            id="guest-name"
            value={name}
            maxLength={NAME_MAX}
            onChange={(e) => {
              setName(e.target.value)
              setNameError(null)
            }}
            aria-invalid={nameError !== null}
            aria-describedby={nameError ? 'guest-name-error' : undefined}
            className="h-11 bg-background"
          />
          {nameError && (
            <p id="guest-name-error" role="alert" className="text-sm text-destructive">
              {nameError}
            </p>
          )}
          <Button type="submit" disabled={login.isPending} className="h-11">
            Chơi với tư cách khách
          </Button>
        </form>

        {login.isError && (
          <p role="alert" className="text-sm text-destructive">
            Không đăng nhập được. Thử lại sau nhé.
          </p>
        )}
      </section>
    </main>
  )
}
