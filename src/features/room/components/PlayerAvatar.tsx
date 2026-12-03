import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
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
  return (
    <Avatar className={cn('size-12', className)}>
      {url && <AvatarImage src={url} alt="" />}
      <AvatarFallback aria-hidden className="bg-secondary font-semibold text-foreground">
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  )
}
