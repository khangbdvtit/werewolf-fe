import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockFetch } from '@/test/fetch-mock'
import { renderRoutes } from '@/test/render'
import { useAuthStore } from '../auth-store'
import { safeNext } from '../lib/safe-next'
import { LoginPage } from './LoginPage'

const session = {
  accessToken: 'A',
  refreshToken: 'R',
  expiresIn: 900,
  user: { id: 'u1', displayName: 'Google 1234', avatarUrl: '/avatars/default.png', kind: 'GOOGLE' },
}

describe('LoginPage', () => {
  beforeEach(() => {
    useAuthStore.getState().clear()
  })

  it('offers Google only and returns to the next page', async () => {
    const fetch = mockFetch({ 'POST /auth/google': { body: session } })
    const router = renderRoutes(
      [
        { path: '/login', element: <LoginPage /> },
        { path: '*', element: <p>target</p> },
      ],
      `/login?next=${encodeURIComponent('/new')}`,
    )
    expect(screen.queryByLabelText('Tên hiển thị')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /google \(mock\)/i }))
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/new')
    })
    const { idToken } = JSON.parse(fetch.mock.calls[0]?.[1]?.body as string) as { idToken: string }
    const sub = localStorage.getItem('werewolf-mock-google-sub') ?? ''
    expect(idToken).toBe(`mock:${sub}:Google ${sub.slice(0, 4)}`)
  })

  it('has a back button to the home page', async () => {
    const router = renderRoutes(
      [
        { path: '/login', element: <LoginPage /> },
        { path: '/', element: <p>home</p> },
      ],
      '/login',
    )
    await userEvent.click(screen.getByRole('link', { name: 'Quay lại' }))
    expect(router.state.location.pathname).toBe('/')
  })
})

describe('safeNext', () => {
  it.each([
    ['/r/ABC123', '/r/ABC123'],
    [null, '/'],
    ['//evil.com', '/'],
    ['https://evil.com', '/'],
  ])('%j → %j', (next, expected) => {
    expect(safeNext(next)).toBe(expected)
  })
})
