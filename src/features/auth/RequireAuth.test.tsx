import { screen } from '@testing-library/react'
import { renderRoutes } from '@/test/render'
import { useAuthStore } from './auth-store'
import { RequireAuth } from './RequireAuth'

it('redirects signed-out users to login with the return path', () => {
  useAuthStore.getState().clear()
  const router = renderRoutes(
    [
      { element: <RequireAuth />, children: [{ path: '/r/:code', element: <p>lobby</p> }] },
      { path: '/login', element: <p>login</p> },
    ],
    '/r/ABC123',
  )
  expect(screen.getByText('login')).toBeInTheDocument()
  expect(router.state.location.search).toBe('?next=%2Fr%2FABC123')
})
