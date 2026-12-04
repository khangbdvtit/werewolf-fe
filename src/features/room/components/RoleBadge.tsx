import { Crosshair, FlaskConical, House, MicOff, PawPrint, ShieldCheck } from 'lucide-react'
import type { ComponentType, CSSProperties, SVGProps } from 'react'
import { cn } from '@/lib/utils'
import type { Role } from '../api'
import { ROLES } from '../lib/roles'

type Icon = ComponentType<SVGProps<SVGSVGElement>>

// The two glyphs lucide lacks come from docs/design/assets/role-icons.svg (same 24px grid, 1.75 stroke).
const strokeProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

const Claw: Icon = (props) => (
  <svg {...strokeProps} {...props}>
    <path d="M6 3c2.6 5.2 2.6 12.8 0 18" />
    <path d="M12 3c2.6 5.2 2.6 12.8 0 18" />
    <path d="M18 3c2.6 5.2 2.6 12.8 0 18" />
  </svg>
)

const CrystalBall: Icon = (props) => (
  <svg {...strokeProps} {...props}>
    <circle cx="12" cy="10" r="7" />
    <path d="M7.5 20.5h9" />
    <path d="M8.2 16.4 7 20.5M15.8 16.4l1.2 4.1" />
    <path d="M8.6 8.2a4 4 0 0 1 2.6-2" />
    <path d="M12.5 9.2v3M11 10.7h3" />
  </svg>
)

const ROLE_ICON: Record<Role, Icon> = {
  WEREWOLF: Claw,
  CURSED_WOLF: PawPrint,
  VILLAGER: House,
  SEER: CrystalBall,
  BODYGUARD: ShieldCheck,
  WITCH: FlaskConical,
  HUNTER: Crosshair,
  SILENCER: MicOff,
}

/** Round team-coloured badge; `on` lights it, off is a dashed, unlit ring. Decorative: the name sits beside it. */
export function RoleBadge({
  role,
  on = true,
  className,
  style,
}: {
  role: Role
  on?: boolean
  className?: string
  style?: CSSProperties
}) {
  const Icon = ROLE_ICON[role]
  const wolf = ROLES.find((r) => r.role === role)?.team === 'WOLF'
  const team = wolf ? 'var(--wolf)' : 'var(--village)'
  return (
    <span
      aria-hidden
      style={{
        ...(on && {
          boxShadow: `0 0 0 4px color-mix(in oklab, ${team} 18%, transparent), 0 0 24px color-mix(in oklab, ${team} 35%, transparent)`,
        }),
        ...style,
      }}
      className={cn(
        'inline-flex size-12 shrink-0 items-center justify-center rounded-full transition-[background-color,box-shadow,color] duration-[var(--dur-base)] lg:size-14',
        on
          ? cn(
              'border-[1.5px] border-solid',
              wolf
                ? 'border-wolf/70 bg-wolf-surface text-wolf'
                : 'border-village/70 bg-village-surface text-village',
            )
          : 'border-[1.5px] border-dashed border-muted-foreground bg-secondary text-muted-foreground',
        className,
      )}
    >
      <Icon className="size-6 lg:size-7" />
    </span>
  )
}
