import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { JoinRoomForm } from './JoinRoomForm'

function renderForm() {
  const router = createMemoryRouter([
    { path: '/', element: <JoinRoomForm /> },
    { path: '/r/:code', element: <p>lobby</p> },
  ])
  render(<RouterProvider router={router} />)
  return router
}

describe('JoinRoomForm', () => {
  it('navigates to the lobby for a valid invite link (button)', async () => {
    const router = renderForm()
    await userEvent.type(screen.getByLabelText(/mã phòng/i), `${window.location.origin}/r/abc123`)
    await userEvent.click(screen.getByRole('button', { name: /vào phòng/i }))
    expect(router.state.location.pathname).toBe('/r/ABC123')
  })

  it('submits on Enter too', async () => {
    const router = renderForm()
    await userEvent.type(screen.getByLabelText(/mã phòng/i), 'ABC-123{Enter}')
    expect(router.state.location.pathname).toBe('/r/ABC123')
  })

  it('shows an error for invalid input', async () => {
    renderForm()
    await userEvent.type(screen.getByLabelText(/mã phòng/i), 'x')
    await userEvent.click(screen.getByRole('button', { name: /vào phòng/i }))
    expect(screen.getByRole('alert')).toHaveTextContent('Mã hoặc link không hợp lệ.')
  })

  it('rejects links to other sites', async () => {
    renderForm()
    await userEvent.type(screen.getByLabelText(/mã phòng/i), 'https://evil.com/r/ABC123{Enter}')
    expect(screen.getByRole('alert')).toHaveTextContent('Link không thuộc ứng dụng.')
  })
})
