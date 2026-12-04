import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { player } from '@/test/fixtures'
import { useGameStore } from '../game-store'
import { CardTable } from './CardTable'

const players = [player('me', { displayName: 'Tôi' }), player('b', { displayName: 'Lan' })]
const emit = (type: string, payload: unknown) => {
  act(() => {
    useGameStore.getState().apply({ type, payload }, 'me')
  })
}

describe('CardTable', () => {
  beforeEach(() => {
    useGameStore.getState().reset()
    emit('ROLE_PICK_STARTED', { cardCount: 3, endsAt: new Date(Date.now() + 45_000).toISOString() })
  })

  it('lets me pick a free card, shows who took others, then reveals only my role', async () => {
    const pick = vi.fn()
    render(<CardTable players={players} spectator={false} pick={pick} />)
    emit('CARD_PICKED', { index: 0, playerId: 'b', auto: false })
    expect(screen.getByRole('button', { name: 'Thẻ số 1, Lan đã chọn' })).toHaveAttribute(
      'aria-disabled',
      'true',
    )

    await userEvent.click(screen.getByRole('button', { name: 'Thẻ số 1, Lan đã chọn' }))
    await userEvent.click(screen.getByRole('button', { name: 'Thẻ số 3, còn trống' }))
    expect(pick).toHaveBeenCalledExactlyOnceWith(2)

    emit('CARD_PICKED', { index: 2, playerId: 'me', auto: false })
    emit('ROLE_ASSIGNED', { role: 'SEER' })
    expect(screen.getByText('Bạn là Tiên tri.')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Thẻ số 3, thẻ của bạn: Tiên tri' }),
    ).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Tôi đã nhớ vai' }))
    expect(screen.getByRole('button', { name: 'Thẻ số 3, thẻ của bạn' })).toBeInTheDocument()
    expect(screen.queryByText('Tiên tri')).not.toBeInTheDocument()
  })

  it('spectators watch without picking', async () => {
    const pick = vi.fn()
    render(<CardTable players={players} spectator pick={pick} />)
    await userEvent.click(screen.getByRole('button', { name: 'Thẻ số 1, còn trống' }))
    expect(pick).not.toHaveBeenCalled()
    expect(screen.getByText('Bạn đang xem, không chọn thẻ.')).toBeInTheDocument()
  })
})
