import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RulesButton } from './RulesButton'

it('opens a short rules sheet with every role', async () => {
  render(<RulesButton />)
  await userEvent.click(screen.getByRole('button', { name: 'Luật chơi' }))
  const dialog = screen.getByRole('dialog', { name: 'Luật chơi Ma sói' })
  expect(dialog).toHaveTextContent('Bỏ phiếu:')
  expect(dialog).toHaveTextContent('Pháp sư câm lặng')
  expect(dialog).not.toHaveTextContent('**')
  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})
