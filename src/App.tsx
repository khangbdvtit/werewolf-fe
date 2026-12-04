import { GoogleOAuthProvider } from '@react-oauth/google'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router'
import { env } from '@/lib/env'
import { router } from './router'

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
})

export function App() {
  const app = (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
  // The Google script is only loaded when real Google login is enabled.
  return env.googleAuthMock ? (
    app
  ) : (
    <GoogleOAuthProvider clientId={env.googleClientId} locale="vi">
      {app}
    </GoogleOAuthProvider>
  )
}
