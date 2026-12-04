/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string
  readonly VITE_GOOGLE_CLIENT_ID?: string
  readonly VITE_GOOGLE_AUTH_MOCK?: string
  readonly VITE_LIVEKIT_URL?: string
  readonly VITE_MOCK_GAME?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
