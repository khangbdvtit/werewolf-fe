import { WifiOff } from 'lucide-react'
import { useRoomStore } from '../room-store'

/** Shown while the realtime connection is down; the client retries every 2s and resyncs. */
export function ConnectionBanner() {
  const offline = useRoomStore((s) => s.online === false)
  if (!offline) return null
  return (
    <p
      role="status"
      className="flex items-center gap-2 rounded-card border border-dashed border-primary bg-muted p-3 text-sm"
    >
      <WifiOff className="size-4 shrink-0" aria-hidden /> Mất kết nối, đang nối lại… Bạn vẫn giữ chỗ
      và vai trong 60 giây.
    </p>
  )
}
