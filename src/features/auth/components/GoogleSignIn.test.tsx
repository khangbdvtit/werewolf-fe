import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockFetch } from '@/test/fetch-mock'
import { useAuthStore } from '../auth-store'
import { GoogleSignIn } from './GoogleSignIn'

const google = vi.hoisted(() => ({ loaded: true }))

vi.mock('@/lib/env', async (importOriginal) => ({
  env: { ...(await importOriginal<typeof import('@/lib/env')>()).env, googleAuthMock: false },
}))

// Stand-in for the Google Identity Services button: one button per outcome.
vi.mock('@react-oauth/google', () => ({
  useGoogleOAuth: () => ({ scriptLoadedSuccessfully: google.loaded }),
  GoogleLogin: ({
    onSuccess,
    onError,
  }: {
    onSuccess: (r: { credential?: string }) => void
    onError: () => void
  }) => (
    <>
      <button
        onClick={() => {
          onSuccess({ credential: 'real-id-token' })
        }}
      >
        google ok
      </button>
      <button onClick={onError}>google refuses</button>
    </>
  ),
}))

const session = {
  accessToken: 'A',
  refreshToken: 'R',
  expiresIn: 900,
  user: { id: 'u1', displayName: 'Kam', avatarUrl: '/a.png', kind: 'GOOGLE' },
}

function renderSignIn(onDone = vi.fn()) {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <GoogleSignIn onDone={onDone} />
    </QueryClientProvider>,
  )
  return onDone
}

describe('GoogleSignIn (real Google)', () => {
  beforeEach(() => {
    google.loaded = true
    useAuthStore.getState().clear()
  })

  it('shows our own Google button with the real Google button over it', () => {
    renderSignIn()
    expect(screen.getByText('Đăng nhập với Google')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'google ok' })).toBeInTheDocument()
  })

  it('sends the Google ID token to the backend and signs in', async () => {
    const fetch = mockFetch({ 'POST /auth/google': { body: session } })
    const onDone = renderSignIn()
    await userEvent.click(screen.getByRole('button', { name: 'google ok' }))
    await vi.waitFor(() => {
      expect(onDone).toHaveBeenCalled()
    })
    expect(JSON.parse(fetch.mock.calls[0]?.[1]?.body as string)).toEqual({
      idToken: 'real-id-token',
    })
    expect(useAuthStore.getState().user?.kind).toBe('GOOGLE')
  })

  it('explains when Google refuses or the popup is blocked', async () => {
    const fetch = mockFetch({})
    renderSignIn()
    await userEvent.click(screen.getByRole('button', { name: 'google refuses' }))
    expect(screen.getByRole('alert')).toHaveTextContent('bị trình duyệt chặn')
    expect(fetch).not.toHaveBeenCalled()
  })

  it('explains when the backend rejects the Google token', async () => {
    mockFetch({
      'POST /auth/google': { status: 401, body: { code: 'INVALID_GOOGLE_TOKEN' } },
    })
    const onDone = renderSignIn()
    await userEvent.click(screen.getByRole('button', { name: 'google ok' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Máy chủ không chấp nhận')
    expect(onDone).not.toHaveBeenCalled()
    expect(useAuthStore.getState().user).toBeNull()
  })

  it('shows a hint while the Google script is not loaded', () => {
    google.loaded = false
    renderSignIn()
    expect(screen.getByRole('status')).toHaveTextContent('Đang tải đăng nhập Google')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
