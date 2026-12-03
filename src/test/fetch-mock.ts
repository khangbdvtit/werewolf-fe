import { vi } from 'vitest'

type Route = { status?: number; body?: unknown }

/** Stubs global fetch with handlers keyed by "METHOD /path" (path after /api/v1). */
export function mockFetch(routes: Record<string, Route | ((init: RequestInit) => Route)>) {
  const fn = vi.fn((url: string, init: RequestInit = {}) => {
    const key = `${init.method ?? 'GET'} ${url.replace(/^.*\/api\/v1/, '')}`
    const route = routes[key]
    if (!route) return Promise.reject(new Error(`Unmocked request: ${key}`))
    const { status = 200, body } = typeof route === 'function' ? route(init) : route
    return Promise.resolve(
      new Response(body === undefined ? null : JSON.stringify(body), { status }),
    )
  })
  vi.stubGlobal('fetch', fn)
  return fn
}
