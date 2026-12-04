export const env = {
  apiUrl: import.meta.env.VITE_API_URL ?? 'http://localhost:8080',
  googleClientId: import.meta.env.VITE_GOOGLE_CLIENT_ID ?? '',
  // Mock Google login only in dev unless set explicitly; production builds use real Google.
  googleAuthMock: import.meta.env.VITE_GOOGLE_AUTH_MOCK
    ? import.meta.env.VITE_GOOGLE_AUTH_MOCK === 'true'
    : import.meta.env.DEV,
  livekitUrl: import.meta.env.VITE_LIVEKIT_URL ?? 'ws://localhost:7880',
}
