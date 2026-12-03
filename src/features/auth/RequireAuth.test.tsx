import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockFetch } from '@/test/fetch-mock'
import { renderRoutes } from '@/test/render'
import { useAuthStore } from './auth-store'
import { RequireAuth } from './RequireAuth'

const session = (displayName: string, kind = 'GUEST') => ({
  accessToken: 'A',
  refreshToken: 'R',
  expiresIn: 900,
  user: { id: 'u1', displayName, avatarUrl: '/avatars/default.png', kind },
})

// Opening an invite link while signed out: the dialog shows over the room page.
function openInviteLink() {
  return renderRoutes(
    [
      { element: <RequireAuth />, children: [{ path: '/r/:code', element: <p>lobby</p> }] },
      { path: '/', element: <p>home</p> },
    ],
    '/r/ABC123',
  )
}

describe('RequireAuth', () => {
  beforeEach(() => {
    useAuthStore.getState().clear()
  })

  it('signs in as guest from the dialog and continues to the room', async () => {
    const fetch = mockFetch({ 'POST /auth/guest': { body: session('Mèo Đen') } })
    const router = openInviteLink()

    const dialog = screen.getByRole('dialog', { name: 'Vào làng với tên gì?' })
    expect(screen.queryByText('lobby')).not.toBeInTheDocument()
    await userEvent.type(within(dialog).getByLabelText('Tên hiển thị'), '  Mèo Đen ')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Chơi với tư cách khách' }))

    expect(await screen.findByText('lobby')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/r/ABC123')
    expect(JSON.parse(fetch.mock.calls[0]?.[1]?.body as string)).toEqual({ displayName: 'Mèo Đen' })
  })

  it('signs in with Google (mock) from the dialog', async () => {
    mockFetch({ 'POST /auth/google': { body: session('Google 1', 'GOOGLE') } })
    openInviteLink()
    await userEvent.click(screen.getByRole('button', { name: /google \(mock\)/i }))
    expect(await screen.findByText('lobby')).toBeInTheDocument()
    expect(useAuthStore.getState().user?.kind).toBe('GOOGLE')
  })

  it('validates the guest name without calling the API', async () => {
    const fetch = mockFetch({})
    openInviteLink()
    await userEvent.type(screen.getByLabelText('Tên hiển thị'), 'A')
    await userEvent.click(screen.getByRole('button', { name: 'Chơi với tư cách khách' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Tên cần từ 2 đến 24 ký tự.')
    expect(fetch).not.toHaveBeenCalled()
  })

  it('closing the dialog goes home', async () => {
    const router = openInviteLink()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/')
    })
  })
})
