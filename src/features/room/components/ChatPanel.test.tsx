import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { player, room } from '@/test/fixtures'
import { useRoomStore } from '../room-store'
import { ChatPanel } from './ChatPanel'

const players = [player('a', { displayName: 'Lan' }), player('b', { displayName: 'Minh' })]

describe('ChatPanel', () => {
  beforeEach(() => {
    useRoomStore.getState().setRoom(null)
    useRoomStore.getState().setRoom(room(players))
  })

  it('shows messages with sender names and sends trimmed text, at most once a second', async () => {
    const send = vi.fn(() => true)
    render(<ChatPanel players={players} send={send} />)
    act(() => {
      useRoomStore
        .getState()
        .applyEvent({ type: 'CHAT_MESSAGE', payload: { id: '1', fromId: 'b', text: 'chào làng' } })
    })
    expect(screen.getByText('Minh:')).toBeInTheDocument()
    expect(screen.getByText('chào làng')).toBeInTheDocument()

    const box = screen.getByLabelText('Tin nhắn chat')
    expect(box).toHaveAttribute('maxLength', '200')
    await userEvent.type(box, '  hi  {Enter}')
    await userEvent.type(box, 'again{Enter}')
    expect(send).toHaveBeenCalledTimes(1)
    expect(send).toHaveBeenCalledWith('hi')
    expect(box).toHaveValue('again')
  })

  it('shows why the server refused a message', () => {
    render(<ChatPanel players={players} send={() => true} />)
    act(() => {
      useRoomStore.getState().setActionError('PLAYER_SILENCED')
    })
    expect(screen.getByRole('alert')).toHaveTextContent('Bạn bị câm lặng, không thể chat.')
  })

  it('keeps the text when the socket is down', async () => {
    render(<ChatPanel players={players} send={() => false} />)
    await userEvent.type(screen.getByLabelText('Tin nhắn chat'), 'hi{Enter}')
    expect(screen.getByRole('alert')).toHaveTextContent('Mất kết nối')
    expect(screen.getByLabelText('Tin nhắn chat')).toHaveValue('hi')
  })

  it('locks the box and says why', () => {
    const send = vi.fn(() => true)
    render(
      <ChatPanel players={players} send={send} disabledReason="Bạn bị câm lặng, không thể chat" />,
    )
    expect(screen.getByLabelText('Tin nhắn chat')).toBeDisabled()
    expect(screen.getByLabelText('Tin nhắn chat')).toHaveAttribute(
      'placeholder',
      'Bạn bị câm lặng, không thể chat',
    )
  })
})
