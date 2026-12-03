import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useAuthStore } from '@/features/auth/auth-store'
import { mockFetch } from '@/test/fetch-mock'
import { player, room } from '@/test/fixtures'
import { renderRoutes } from '@/test/render'
import { useRoomStore } from '../room-store'
import { RoomLobbyPage } from './RoomLobbyPage'

vi.mock('../use-room-events', () => ({ useRoomEvents: vi.fn() }))

const me = { id: 'me', displayName: 'Tôi', avatarUrl: null, kind: 'GUEST' as const }

function renderLobby(path = '/r/ABC123') {
  return renderRoutes(
    [
      { path: '/r/:code', element: <RoomLobbyPage /> },
      { path: '/r/:code/play', element: <p>game</p> },
      { path: '/', element: <p>home</p> },
    ],
    path,
  )
}

beforeEach(() => {
  useAuthStore.setState({ user: me, accessToken: 'A', refreshToken: 'R' })
})

describe('RoomLobbyPage', () => {
  it('shows players, avatars and host controls; start locked below 8 players', async () => {
    mockFetch({
      'POST /rooms/ABC123/join': {
        body: room([
          player('me', { displayName: 'Tôi' }),
          player('b', { avatarUrl: 'https://x/b.png' }),
        ]),
      },
    })
    renderLobby()

    expect(await screen.findByRole('heading', { name: 'Phòng ABC123' })).toBeInTheDocument()
    expect(screen.getByText('2/12 người chơi')).toBeInTheDocument()
    expect(screen.getByText('Bạn')).toBeInTheDocument()
    expect(screen.getByText('Chủ phòng')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Bắt đầu' })).toBeDisabled()
    expect(screen.getByText('Cần thêm 6 người')).toBeInTheDocument()

    const narrator = screen.getByLabelText('Quản trò')
    expect(narrator).toHaveValue('AUTO')
    await userEvent.selectOptions(narrator, 'b')
    expect(narrator).toHaveValue('b')
  })

  it('copies the invite link and room code', async () => {
    const user = userEvent.setup()
    mockFetch({ 'POST /rooms/ABC123/join': { body: room([player('me')]) } })
    renderLobby()

    await user.click(await screen.findByRole('button', { name: 'Sao chép link' }))
    expect(await navigator.clipboard.readText()).toBe('https://masoi.app/r/ABC123')
    expect(screen.getByText('Đã sao chép')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Sao chép mã phòng' }))
    expect(await navigator.clipboard.readText()).toBe('ABC123')
  })

  it('host starts the game with 8 players', async () => {
    const players = ['me', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map((id) => player(id))
    const fetch = mockFetch({
      'POST /rooms/ABC123/join': { body: room(players) },
      'POST /rooms/ABC123/start': { status: 202 },
    })
    renderLobby()

    await userEvent.click(await screen.findByRole('button', { name: 'Bắt đầu' }))
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/rooms/ABC123/start'),
      expect.objectContaining({ method: 'POST' }),
    )
  })

  it('non-host waits for the host', async () => {
    mockFetch({ 'POST /rooms/ABC123/join': { body: room([player('host'), player('me')]) } })
    renderLobby()
    expect(await screen.findByText('Đang chờ chủ phòng bắt đầu…')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Bắt đầu' })).not.toBeInTheDocument()
  })

  it('moves to the game screen when the game starts', async () => {
    mockFetch({ 'POST /rooms/ABC123/join': { body: room([player('me')]) } })
    const router = renderLobby()
    await screen.findByRole('heading', { name: 'Phòng ABC123' })
    act(() => {
      useRoomStore.getState().applyEvent({ type: 'GAME_STARTED', payload: {} })
    })
    expect(router.state.location.pathname).toBe('/r/ABC123/play')
  })

  it.each([
    ['ROOM_NOT_FOUND', 404, 'Phòng không tồn tại hoặc đã kết thúc.'],
    ['ROOM_FULL', 409, 'Phòng đã đầy.'],
    ['GAME_IN_PROGRESS', 409, 'Ván đang diễn ra, chưa vào được.'],
  ])('shows %s', async (code, status, message) => {
    mockFetch({ 'POST /rooms/ABC123/join': { status, body: { code } } })
    renderLobby()
    expect(await screen.findByRole('alert')).toHaveTextContent(message)
  })

  it('normalises a lower-case code in the URL', async () => {
    mockFetch({ 'POST /rooms/ABC123/join': { body: room([player('me')]) } })
    const router = renderLobby('/r/abc123')
    await screen.findByRole('heading', { name: 'Phòng ABC123' })
    expect(router.state.location.pathname).toBe('/r/ABC123')
  })
})
