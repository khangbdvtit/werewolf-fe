import { RoomSession } from '@/features/room/RoomSession'
import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useAuthStore } from '@/features/auth/auth-store'
import { mockFetch } from '@/test/fetch-mock'
import { player, room } from '@/test/fixtures'
import { renderRoutes } from '@/test/render'
import { useRoomStore } from '../room-store'
import { RoomLobbyPage } from './RoomLobbyPage'

vi.mock('../use-room-events', () => ({
  useRoomEvents: vi.fn(() => ({ sendChat: () => true, sendAction: () => true })),
}))

const me = {
  id: 'me',
  displayName: 'Tôi',
  avatarUrl: '/avatars/default.png',
  kind: 'GUEST' as const,
}

beforeEach(() => {
  useAuthStore.setState({ user: me, accessToken: 'A', refreshToken: 'R' })
  // A phone-sized screen: the lobby shows one tab at a time.
  vi.stubGlobal('matchMedia', () => ({
    matches: true,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }))
  mockFetch({ 'POST /rooms/ABC123/join': { body: room([player('me'), player('b')]) } })
  renderRoutes(
    [
      {
        path: '/r/:code',
        element: <RoomSession />,
        children: [{ index: true, element: <RoomLobbyPage /> }],
      },
    ],
    '/r/ABC123',
  )
})

afterEach(() => {
  vi.unstubAllGlobals()
})

const panel = (id: string) => document.getElementById(id)

describe('RoomLobbyPage on a small screen', () => {
  it('opens on the Vai tab, without the suggested sets, and switches tabs', async () => {
    const user = userEvent.setup()
    const tabs = within(await screen.findByRole('tablist'))
    expect(tabs.getAllByRole('tab').map((t) => t.textContent)).toEqual([
      'Vai',
      'Người chơi',
      'Chat',
    ])
    expect(tabs.getByRole('tab', { name: 'Vai' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.queryByText('Bộ vai gợi ý')).not.toBeInTheDocument()
    expect(panel('panel-roles')).not.toHaveClass('hidden')
    expect(panel('panel-players')).toHaveClass('hidden')
    expect(panel('panel-chat')).toHaveClass('hidden')

    await user.click(tabs.getByRole('tab', { name: 'Người chơi' }))
    expect(panel('panel-players')).not.toHaveClass('hidden')
    expect(panel('panel-roles')).toHaveClass('hidden')
    // The start button and its reason stay on screen whatever the tab.
    expect(screen.getByRole('button', { name: 'Bắt đầu' })).toBeDisabled()
    expect(screen.getByText('Cần thêm 6 người', { selector: '#start-hint' })).toBeInTheDocument()
  })

  it('shows a role blurb only after tapping its name', async () => {
    const user = userEvent.setup()
    await screen.findByRole('tablist')
    expect(screen.queryByText('Săn mồi mỗi đêm')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Ma sói' }))
    expect(screen.getByText('Săn mồi mỗi đêm')).toBeInTheDocument()
  })

  it('counts unread chat messages until the Chat tab is opened', async () => {
    const user = userEvent.setup()
    await screen.findByRole('tablist')
    act(() => {
      useRoomStore.getState().applyEvent({
        type: 'CHAT_MESSAGE',
        payload: { id: 'm1', fromId: 'b', text: 'chào' },
      })
    })
    const chatTab = screen.getByRole('tab', { name: /Chat/ })
    expect(chatTab).toHaveTextContent('1 tin chưa đọc')
    await user.click(chatTab)
    expect(chatTab).not.toHaveTextContent('chưa đọc')
  })

  it('moves link, rules, lock and leave into the ⋯ menu', async () => {
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Thêm tuỳ chọn' }))
    const menu = within(screen.getByRole('dialog'))
    for (const name of ['Sao chép link', 'Luật chơi', 'Khoá phòng', 'Thời gian', 'Rời phòng'])
      expect(menu.getByRole('button', { name })).toBeInTheDocument()
  })
})
