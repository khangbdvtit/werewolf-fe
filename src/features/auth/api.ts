import { publicApi } from '@/lib/api'
import { useAuthStore, type AuthResponse } from './auth-store'

async function login(path: string, body: unknown) {
  const session = await publicApi<AuthResponse>(path, { method: 'POST', body })
  useAuthStore.getState().setSession(session)
  return session.user
}

export function loginAsGuest(displayName: string) {
  return login('/auth/guest', { displayName })
}

export function loginWithGoogle(idToken: string) {
  return login('/auth/google', { idToken })
}

export async function logout() {
  const { refreshToken, clear } = useAuthStore.getState()
  clear()
  if (refreshToken) {
    // Best effort: the local session is already gone even if the server call fails.
    await publicApi('/auth/logout', { method: 'POST', body: { refreshToken } }).catch(
      () => undefined,
    )
  }
}
