import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/** Matches `User` in werewolf-be docs/api/REST.md. */
export type User = {
  id: string
  displayName: string
  /** Google photo, or the FE default image (/avatars/default.png) for guests. */
  avatarUrl: string
  kind: 'GOOGLE' | 'GUEST'
}

export type AuthResponse = {
  accessToken: string
  refreshToken: string
  expiresIn: number
  user: User
}

type AuthState = {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  setSession: (session: AuthResponse) => void
  clear: () => void
}

// ADR-0005: access token in memory only; refresh token + user persisted in localStorage.
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      setSession: ({ user, accessToken, refreshToken }) => {
        set({ user, accessToken, refreshToken })
      },
      clear: () => {
        set({ user: null, accessToken: null, refreshToken: null })
      },
    }),
    {
      name: 'werewolf-auth',
      partialize: ({ user, refreshToken }) => ({ user, refreshToken }),
    },
  ),
)
