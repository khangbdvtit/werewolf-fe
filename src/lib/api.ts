import { useAuthStore, type AuthResponse } from '@/features/auth/auth-store'
import { env } from './env'

const BASE_URL = `${env.apiUrl}/api/v1`

/** RFC 9457 problem detail from werewolf-be; `code` is the stable error code (REST.md "Lỗi"). */
export class ApiError extends Error {
  readonly status: number
  readonly code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

type RequestOptions = { method?: string; body?: unknown }

let refreshing: Promise<string> | null = null

/** Rotates tokens once even if several requests hit 401 together. Clears the session on failure. */
function refreshSession(): Promise<string> {
  refreshing ??= (async () => {
    const { refreshToken, setSession, clear } = useAuthStore.getState()
    try {
      const session = await send<AuthResponse>('/auth/refresh', {
        method: 'POST',
        body: { refreshToken },
      })
      setSession(session)
      return session.accessToken
    } catch (error) {
      clear()
      throw error
    } finally {
      refreshing = null
    }
  })()
  return refreshing
}

/** Current access token, refreshing it first if only a refresh token is held (e.g. after reload). */
export async function getAccessToken(): Promise<string | null> {
  const { accessToken, refreshToken } = useAuthStore.getState()
  if (accessToken || !refreshToken) return accessToken
  return refreshSession()
}

async function send<T>(
  path: string,
  { method = 'GET', body }: RequestOptions,
  token?: string | null,
) {
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(BASE_URL + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const text = await res.text()
  const data: unknown = text ? JSON.parse(text) : undefined
  if (!res.ok) {
    const problem = (data ?? {}) as { code?: string; detail?: string; title?: string }
    throw new ApiError(
      res.status,
      problem.code ?? 'UNKNOWN',
      problem.detail ?? problem.title ?? res.statusText,
    )
  }
  return data as T
}

/** Authenticated JSON request against `/api/v1`; retries once with a fresh token on 401. */
export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  try {
    return await send<T>(path, options, await getAccessToken())
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) throw error
    if (!useAuthStore.getState().refreshToken) throw error
    return send<T>(path, options, await refreshSession())
  }
}

/** Unauthenticated request (login endpoints). */
export function publicApi<T>(path: string, options: RequestOptions = {}): Promise<T> {
  return send<T>(path, options)
}
