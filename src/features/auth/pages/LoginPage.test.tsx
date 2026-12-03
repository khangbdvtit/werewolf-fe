import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockFetch } from '@/test/fetch-mock'
import { renderRoutes } from '@/test/render'
import { useAuthStore } from '../auth-store'
import { safeNext } from '../lib/safe-next'
import { LoginPage } from './LoginPage'

const session = (displayName: string) => ({
  accessToken: 'A',
  refreshToken: 'R',
  expiresIn: 900,
  user: { id: 'u1', displayName, avatarUrl: null, kind: 'GUEST' },
})

function renderLogin(next = '/r/ABC123') {
  return renderRoutes(
    [
      { path: '/login', element: <LoginPage /> },
      { path: '*', element: <p>target</p> },
    ],
    `/login?next=${encodeURIComponent(next)}`,
  )
}

describe('LoginPage', () => {
  beforeEach(() => {
    useAuthStore.getState().clear()
  })

  it('logs in as guest and returns to the next page', async () => {
    const fetch = mockFetch({ 'POST /auth/guest': { body: session('Mèo Đen') } })
    const router = renderLogin()
    await userEvent.type(screen.getByLabelText('Tên hiển thị'), '  Mèo Đen ')
    await userEvent.click(screen.getByRole('button', { name: 'Chơi với tư cách khách' }))
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/r/ABC123')
    })
    expect(JSON.parse(fetch.mock.calls[0]?.[1]?.body as string)).toEqual({ displayName: 'Mèo Đen' })
    expect(useAuthStore.getState().user?.displayName).toBe('Mèo Đen')
  })

  it('validates the guest name length', async () => {
    const fetch = mockFetch({})
    renderLogin()
    await userEvent.type(screen.getByLabelText('Tên hiển thị'), 'A')
    await userEvent.click(screen.getByRole('button', { name: 'Chơi với tư cách khách' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Tên cần từ 2 đến 24 ký tự.')
    expect(fetch).not.toHaveBeenCalled()
  })

  it('mock Google button sends a BE mock token and keeps the same sub', async () => {
    const fetch = mockFetch({ 'POST /auth/google': { body: session('Google 1234') } })
    const router = renderLogin()
    await userEvent.click(screen.getByRole('button', { name: /google \(mock\)/i }))
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/r/ABC123')
    })
    const { idToken } = JSON.parse(fetch.mock.calls[0]?.[1]?.body as string) as { idToken: string }
    const sub = localStorage.getItem('werewolf-mock-google-sub') ?? ''
    expect(idToken).toBe(`mock:${sub}:Google ${sub.slice(0, 4)}`)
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
