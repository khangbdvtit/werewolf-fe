import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockFetch } from '@/test/fetch-mock'
import { player, room } from '@/test/fixtures'
import { renderRoutes } from '@/test/render'
import { CreateRoomPage } from './CreateRoomPage'

describe('CreateRoomPage', () => {
  it('creates a room with the chosen size and opens its lobby', async () => {
    const fetch = mockFetch({ 'POST /rooms': { status: 201, body: room([player('me')]) } })
    const router = renderRoutes(
      [
        { path: '/new', element: <CreateRoomPage /> },
        { path: '/r/:code', element: <p>lobby</p> },
      ],
      '/new',
    )
    await userEvent.click(screen.getByRole('button', { name: 'Giảm' }))
    await userEvent.click(screen.getByRole('button', { name: 'Tạo phòng' }))

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/r/ABC123')
    })
    expect(JSON.parse(fetch.mock.calls[0]?.[1]?.body as string)).toEqual({
      settings: { maxPlayers: 11 },
    })
  })

  it('keeps the size between 8 and 20', async () => {
    renderRoutes([{ path: '/', element: <CreateRoomPage /> }])
    const down = screen.getByRole('button', { name: 'Giảm' })
    for (let i = 0; i < 6; i++) await userEvent.click(down)
    expect(screen.getByRole('status')).toHaveTextContent('8')
    expect(down).toBeDisabled()
  })
})
