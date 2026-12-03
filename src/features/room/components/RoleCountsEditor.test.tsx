import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import type { RoleCounts } from '../api'
import { RoleCountsEditor } from './RoleCountsEditor'

function Harness({ players = 9 }: { players?: number }) {
  const [value, setValue] = useState<RoleCounts>({
    WEREWOLF: 2,
    SEER: 1,
    BODYGUARD: 1,
    WITCH: 1,
    VILLAGER: 3,
  })
  return <RoleCountsEditor value={value} players={players} maxPlayers={12} onChange={setValue} />
}

describe('RoleCountsEditor', () => {
  it('counts against players, offers to fill with villagers, flags extra roles', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    expect(screen.getByText('Vai: 8/9 người chơi')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Thêm 1 Dân làng' }))
    expect(screen.getByText('Vai: 9/9 người chơi')).toBeInTheDocument()
    await user.click(screen.getByRole('switch', { name: 'Sói nguyền' }))
    expect(screen.getByText('Thừa 1 vai')).toBeInTheDocument()
  })

  it('keeps wolves and villagers at 1 or more, with no upper limit', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Giảm Ma sói' }))
    expect(screen.getByRole('button', { name: 'Giảm Ma sói' })).toBeDisabled()
    for (let i = 0; i < 4; i++)
      await user.click(screen.getByRole('button', { name: 'Tăng Ma sói' }))
    expect(screen.getByRole('button', { name: 'Tăng Ma sói' })).toBeEnabled()
  })

  it('fills from the suggestion for the player count', async () => {
    const user = userEvent.setup()
    render(<Harness players={12} />)
    await user.click(screen.getByRole('button', { name: 'Gợi ý' }))
    expect(screen.getByText('Vai: 12/12 người chơi')).toBeInTheDocument()
  })
})
