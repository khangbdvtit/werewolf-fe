import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import type { Role } from '@/features/room/api'
import { ROLES } from '@/features/room/lib/roles'
import { ROLE_CARD } from '../lib/role-cards'
import { RoleCard, type RoleCardSide } from './RoleCard'

function Harness({ role }: { role: Role }) {
  const [side, setSide] = useState<RoleCardSide>('sealed')
  return (
    <RoleCard
      role={role}
      side={side}
      onTap={() => {
        setSide((s) => (s === 'back' ? 'front' : s === 'front' ? 'back' : 'front'))
      }}
    />
  )
}

describe('RoleCard', () => {
  it('has card text for every role', () => {
    for (const { role } of ROLES) expect(ROLE_CARD[role].night).not.toBe('')
  })

  it('opens sealed → front → back → front without the role in the page while sealed', async () => {
    render(<Harness role="MINION" />)
    expect(screen.queryByText('Kẻ phản bội')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Thẻ vai đang úp. Nhấn để mở' }))
    expect(screen.getByRole('button', { name: /mặt trước/ })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(screen.getAllByText('Kẻ phản bội')).toHaveLength(2)
    expect(screen.getByText('Phe Ma Sói')).toBeInTheDocument()

    await userEvent.keyboard('{Enter}')
    expect(screen.getByRole('button', { name: /mặt sau/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('heading', { name: 'Kỹ năng ban đêm' })).toBeInTheDocument()

    await userEvent.keyboard(' ')
    expect(screen.getByRole('button', { name: /mặt trước/ })).toBeInTheDocument()
  })

  it('shows the village faction for village roles', async () => {
    render(<Harness role="SEER" />)
    await userEvent.click(screen.getByRole('button'))
    expect(screen.getByText('Phe Dân Làng')).toBeInTheDocument()
  })
})
