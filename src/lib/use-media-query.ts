import { useSyncExternalStore } from 'react'

/** Live `matchMedia`. Without matchMedia (tests, old browsers) it reports false, i.e. the desktop layout. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      if (typeof window.matchMedia !== 'function') return () => undefined
      const mql = window.matchMedia(query)
      mql.addEventListener('change', notify)
      return () => {
        mql.removeEventListener('change', notify)
      }
    },
    () => typeof window.matchMedia === 'function' && window.matchMedia(query).matches,
  )
}

/** The lobby's tabbed layout applies below Tailwind's `lg` (1024px). */
export const useIsCompact = () => useMediaQuery('(max-width: 1023.98px)')
