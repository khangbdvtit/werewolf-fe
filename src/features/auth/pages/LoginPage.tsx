import { useNavigate, useSearchParams } from 'react-router'
import { GoogleSignIn } from '../components/GoogleSignIn'
import { safeNext } from '../lib/safe-next'

/** Google-only sign-in page; guests are offered a name in AuthDialog when they join a room. */
export function LoginPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()

  return (
    <main className="flex min-h-svh items-center justify-center p-6">
      <section className="flex w-full max-w-sm flex-col gap-4 rounded-card border border-border bg-card p-6">
        <h1 className="font-display text-2xl font-bold">Đăng nhập</h1>
        <GoogleSignIn
          autoPrompt
          onDone={() => void navigate(safeNext(params.get('next')), { replace: true })}
        />
      </section>
    </main>
  )
}
