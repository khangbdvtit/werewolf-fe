import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuthStore } from './auth-store'

/** Route guard: sends signed-out users to /login and brings them back afterwards. */
export function RequireAuth() {
  const user = useAuthStore((s) => s.user)
  const location = useLocation()
  if (user) return <Outlet />
  const next = encodeURIComponent(location.pathname + location.search)
  return <Navigate to={`/login?next=${next}`} replace />
}
