import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { player } from '@/test/fixtures'
import { PlayerList } from './PlayerList'

const players = [
  player('me', { displayName: 'Tôi' }),
  player('b', { displayName: 'Lan' }),
  player('c', { displayName: 'Minh' }),
]
const voice = { speaking: new Set(['b']), micsOn: new Set(['me', 'b']) }

describe('PlayerList voice', () => {
  it('shows who talks and lets the host mute others whose mic is on', async () => {
    const onMute = vi.fn()
    render(<PlayerList players={players} meId="me" voice={voice} onMute={onMute} />)
    expect(screen.getByText('Đang nói')).toBeInTheDocument()
    expect(screen.getByText('Mic bật')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Tắt mic của Tôi' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Tắt mic của Minh' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Tắt mic của Lan' }))
    expect(onMute).toHaveBeenCalledExactlyOnceWith('b')
  })

  it('offers no mute button to other members', () => {
    render(<PlayerList players={players} meId="me" voice={voice} />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('kicks only after a second tap, never the host themself', async () => {
    const onKick = vi.fn()
    render(<PlayerList players={players} meId="me" onKick={onKick} />)
    expect(screen.queryByRole('button', { name: /Mời Tôi/ })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Mời Lan ra khỏi phòng' }))
    expect(onKick).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Mời ra' }))
    expect(onKick).toHaveBeenCalledExactlyOnceWith('b')
  })
})
