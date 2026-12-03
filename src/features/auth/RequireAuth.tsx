import { Outlet, useNavigate } from 'react-router'
import { useAuthStore } from './auth-store'
import { AuthDialog } from './components/AuthDialog'

/**
 * Route guard: signed-out users get the sign-in dialog on top of the page they opened
 * (e.g. an invite link) and continue there once signed in. Closing it goes home.
 */
export function RequireAuth() {
  const user = useAuthStore((s) => s.user)
  const navigate = useNavigate()
  if (user) return <Outlet />
  return (
    <main className="min-h-svh">
      <AuthDialog onCancel={() => void navigate('/')} />
    </main>
  )
}
