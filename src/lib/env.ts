export const env = {
  apiUrl: import.meta.env.VITE_API_URL ?? 'http://localhost:8080',
  googleClientId: import.meta.env.VITE_GOOGLE_CLIENT_ID ?? '',
  // Mock Google login until a real client ID is provided; set VITE_GOOGLE_AUTH_MOCK=false to use Google.
  googleAuthMock: import.meta.env.VITE_GOOGLE_AUTH_MOCK !== 'false',
  // Dev only: the game engine is not on the BE yet, so 'Bắt đầu' runs a local fake role pick.
  mockGame: import.meta.env.DEV && import.meta.env.VITE_MOCK_GAME === 'true',
  livekitUrl: import.meta.env.VITE_LIVEKIT_URL ?? 'ws://localhost:7880',
}
