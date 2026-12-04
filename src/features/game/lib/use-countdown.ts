import { useEffect, useState } from 'react'

/** Whole seconds left until `endsAt` (ISO), ticking every second; 0 when unknown or past. */
export function useCountdown(endsAt: string | null) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => {
      setNow(Date.now())
    }, 1000)
    return () => {
      clearInterval(t)
    }
  }, [])
  return endsAt ? Math.max(0, Math.ceil((Date.parse(endsAt) - now) / 1000)) : 0
}
