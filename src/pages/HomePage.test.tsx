import { screen } from '@testing-library/react'
import { useAuthStore } from '@/features/auth/auth-store'
import { mockFetch } from '@/test/fetch-mock'
import { player, room } from '@/test/fixtures'
import { renderRoutes } from '@/test/render'
import { HomePage } from './HomePage'

const me = {
  id: 'me',
  displayName: 'Tôi',
  avatarUrl: '/avatars/default.png',
  kind: 'GUEST' as const,
}

describe('HomePage', () => {
  it('offers to go back to the room the user is in', async () => {
    useAuthStore.setState({ user: me, accessToken: 'A', refreshToken: 'R' })
    mockFetch({ 'GET /me/room': { body: room([player('me')]) } })
    renderRoutes([{ path: '/', element: <HomePage /> }])
    expect(await screen.findByRole('link', { name: 'Quay lại phòng ABC123' })).toHaveAttribute(
      'href',
      '/r/ABC123',
    )
  })

  it('shows no shortcut when not in a room (204)', async () => {
    useAuthStore.setState({ user: me, accessToken: 'A', refreshToken: 'R' })
    const fetch = mockFetch({ 'GET /me/room': { status: 204 } })
    renderRoutes([{ path: '/', element: <HomePage /> }])
    await vi.waitFor(() => {
      expect(fetch).toHaveBeenCalled()
    })
    expect(screen.queryByText(/Quay lại phòng/)).not.toBeInTheDocument()
  })

  it('does not call the API when signed out', () => {
    useAuthStore.getState().clear()
    const fetch = mockFetch({})
    renderRoutes([{ path: '/', element: <HomePage /> }])
    expect(screen.getByRole('link', { name: 'Đăng nhập' })).toBeInTheDocument()
    expect(fetch).not.toHaveBeenCalled()
  })
})
