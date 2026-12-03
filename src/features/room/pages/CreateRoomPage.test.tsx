import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockFetch } from '@/test/fetch-mock'
import { player, room } from '@/test/fixtures'
import { renderRoutes } from '@/test/render'
import { CreateRoomPage } from './CreateRoomPage'

function renderPage() {
  return renderRoutes(
    [
      { path: '/new', element: <CreateRoomPage /> },
      { path: '/r/:code', element: <p>lobby</p> },
    ],
    '/new',
  )
}

const body = (fetch: ReturnType<typeof mockFetch>) =>
  JSON.parse(fetch.mock.calls[0]?.[1]?.body as string) as unknown

describe('CreateRoomPage', () => {
  it('only needs a name: sends the suggested 12-player roles and opens the lobby', async () => {
    const fetch = mockFetch({ 'POST /rooms': { status: 201, body: room([player('me')]) } })
    const router = renderPage()
    await userEvent.type(screen.getByLabelText('Tên phòng *'), '  Làng Sói  ')
    await userEvent.click(screen.getByRole('button', { name: 'Tạo phòng' }))

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/r/ABC123')
    })
    expect(body(fetch)).toEqual({
      name: 'Làng Sói',
      settings: {
        maxPlayers: 12,
        roleDealing: 'AUTO',
        roleCounts: { WEREWOLF: 3, SEER: 1, BODYGUARD: 1, WITCH: 1, HUNTER: 1, VILLAGER: 5 },
      },
    })
  })

  it('sends password, size, dealing mode and edited roles', async () => {
    const user = userEvent.setup()
    const fetch = mockFetch({ 'POST /rooms': { status: 201, body: room([player('me')]) } })
    renderPage()
    await user.type(screen.getByLabelText('Tên phòng *'), 'Đêm Rằm')
    await user.type(screen.getByLabelText('Mật khẩu (không bắt buộc)'), 'trang')
    await user.click(screen.getByRole('button', { name: 'Hiện mật khẩu' }))
    expect(screen.getByLabelText('Mật khẩu (không bắt buộc)')).toHaveAttribute('type', 'text')
    await user.click(screen.getByRole('button', { name: 'Giảm Số người chơi' }))
    await user.click(screen.getByRole('radio', { name: 'Tự lật' }))
    await user.click(screen.getByRole('switch', { name: 'Pháp sư câm lặng' }))
    await user.click(screen.getByRole('button', { name: 'Giảm Dân làng' }))
    await user.click(screen.getByRole('button', { name: 'Giảm Dân làng' }))
    await user.click(screen.getByRole('button', { name: 'Tạo phòng' }))

    await waitFor(() => {
      expect(fetch).toHaveBeenCalled()
    })
    expect(body(fetch)).toEqual({
      name: 'Đêm Rằm',
      password: 'trang',
      settings: {
        maxPlayers: 11,
        roleDealing: 'PICK',
        roleCounts: {
          WEREWOLF: 3,
          SEER: 1,
          BODYGUARD: 1,
          WITCH: 1,
          HUNTER: 1,
          SILENCER: 1,
          VILLAGER: 3,
        },
      },
    })
  })

  it('blocks a missing name and focuses it', async () => {
    const fetch = mockFetch({})
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Tạo phòng' }))
    expect(screen.getByText('Tên phòng cần 3–30 ký tự')).toBeInTheDocument()
    expect(screen.getByLabelText('Tên phòng *')).toHaveFocus()
    expect(fetch).not.toHaveBeenCalled()
  })

  it('rejects a short password but allows none', async () => {
    renderPage()
    await userEvent.type(screen.getByLabelText('Mật khẩu (không bắt buộc)'), 'abc')
    expect(screen.getByText('Mật khẩu cần 4–32 ký tự')).toBeInTheDocument()
    await userEvent.clear(screen.getByLabelText('Mật khẩu (không bắt buộc)'))
    expect(screen.queryByText('Mật khẩu cần 4–32 ký tự')).not.toBeInTheDocument()
  })

  it('counts roles live, offers to fill with villagers, blocks too many wolves', async () => {
    const user = userEvent.setup()
    renderPage()
    expect(screen.getByText('Vai: 12/12')).toBeInTheDocument()
    await user.click(screen.getByRole('switch', { name: 'Thợ săn' }))
    expect(screen.getByText('Thiếu 1 vai')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Thêm 1 Dân làng' }))
    expect(screen.getByText('Vai: 12/12')).toBeInTheDocument()

    for (let i = 0; i < 3; i++)
      await user.click(screen.getByRole('button', { name: 'Tăng Ma sói' }))
    expect(screen.getByText('Thừa 3 vai')).toBeInTheDocument()
    for (let i = 0; i < 4; i++)
      await user.click(screen.getByRole('button', { name: 'Giảm Dân làng' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Quá nhiều Sói, ván kết thúc ngay')
    expect(screen.getByRole('button', { name: 'Giảm Dân làng' })).toBeEnabled()
  })

  it('keeps the size between 8 and 20 and villagers at least 1', async () => {
    const user = userEvent.setup()
    renderPage()
    const down = screen.getByRole('button', { name: 'Giảm Số người chơi' })
    for (let i = 0; i < 6; i++) await user.click(down)
    expect(down).toBeDisabled()
    for (let i = 0; i < 5; i++)
      await user.click(screen.getByRole('button', { name: 'Giảm Dân làng' }))
    expect(screen.getByRole('button', { name: 'Giảm Dân làng' })).toBeDisabled()
  })
})
