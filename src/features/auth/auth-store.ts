import { create } from 'zustand'

export type User = {
  id: string
  name: string
  avatarUrl?: string
  isGuest: boolean
}

type AuthState = {
  user: User | null
  setUser: (user: User | null) => void
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  setUser: (user) => {
    set({ user })
  },
}))
