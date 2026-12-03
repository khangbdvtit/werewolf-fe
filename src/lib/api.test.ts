import { useAuthStore } from '@/features/auth/auth-store'
import { mockFetch } from '@/test/fetch-mock'
import { api, ApiError } from './api'

const user = {
  id: 'u1',
  displayName: 'Lan',
  avatarUrl: '/avatars/default.png',
  kind: 'GUEST' as const,
}

beforeEach(() => {
  useAuthStore.getState().clear()
})

describe('api', () => {
  it('sends the bearer token and parses JSON', async () => {
    useAuthStore.setState({ accessToken: 'A1', refreshToken: 'R1', user })
    const fetch = mockFetch({ 'GET /me': { body: user } })
    await expect(api('/me')).resolves.toEqual(user)
    const init = fetch.mock.calls[0]?.[1]
    expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer A1')
  })

  it('refreshes once on 401 and retries with the new token', async () => {
    useAuthStore.setState({ accessToken: 'OLD', refreshToken: 'R1', user })
    mockFetch({
      'GET /me': (init) =>
        new Headers(init.headers).get('Authorization') === 'Bearer NEW'
          ? { body: user }
          : { status: 401, body: { code: 'UNAUTHENTICATED' } },
      'POST /auth/refresh': {
        body: { accessToken: 'NEW', refreshToken: 'R2', expiresIn: 900, user },
      },
    })
    await expect(api('/me')).resolves.toEqual(user)
    expect(useAuthStore.getState().refreshToken).toBe('R2')
  })

  it('clears the session when refresh fails', async () => {
    useAuthStore.setState({ accessToken: 'OLD', refreshToken: 'R1', user })
    mockFetch({
      'GET /me': { status: 401, body: { code: 'UNAUTHENTICATED' } },
      'POST /auth/refresh': { status: 401, body: { code: 'INVALID_REFRESH_TOKEN' } },
    })
    await expect(api('/me')).rejects.toMatchObject({ code: 'INVALID_REFRESH_TOKEN' })
    expect(useAuthStore.getState().user).toBeNull()
  })

  it('exposes the problem code', async () => {
    useAuthStore.setState({ accessToken: 'A1', refreshToken: 'R1', user })
    mockFetch({
      'POST /rooms/ABC123/join': { status: 409, body: { code: 'ROOM_FULL', detail: 'full' } },
    })
    const error: unknown = await api('/rooms/ABC123/join', { method: 'POST' }).catch(
      (e: unknown) => e,
    )
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 409, code: 'ROOM_FULL' })
  })
})
