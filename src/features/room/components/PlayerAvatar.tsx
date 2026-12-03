import { cn } from '@/lib/utils'

function initials(name: string) {
  const words = name.trim().split(/\s+/)
  return words
    .slice(-2)
    .map((w) => w.charAt(0))
    .join('')
    .toUpperCase()
}

export function PlayerAvatar({
  name,
  url,
  className,
}: {
  name: string
  url: string | null
  className?: string
}) {
  const base = cn('size-12 shrink-0 rounded-full', className)
  if (url) return <img src={url} alt="" className={cn(base, 'object-cover')} />
  return (
    <span
      aria-hidden
      className={cn(base, 'flex items-center justify-center bg-secondary font-semibold')}
    >
      {initials(name)}
    </span>
  )
}
