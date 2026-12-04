import { ROLES } from '../lib/roles'
import { RoleBadge } from './RoleBadge'

/** "Vòng trăng": the moon with the role badges around it. Purely decorative (aria-hidden). */
export function RoleMoon({ className }: { className?: string }) {
  return (
    <div aria-hidden className={className}>
      <div className="relative mx-auto aspect-square w-full">
        <div className="absolute inset-[30%] rounded-full border border-[var(--rc-frame)] bg-[color-mix(in_oklab,var(--rc-gold)_15%,transparent)]" />
        {ROLES.map(({ role }, i) => {
          const a = (i * 2 * Math.PI) / ROLES.length - Math.PI / 2
          return (
            <RoleBadge
              key={role}
              role={role}
              on={false}
              className="absolute size-[18%] -translate-1/2 opacity-40 lg:size-[18%] [&>svg]:size-1/2"
              style={{
                left: `${String(50 + 40 * Math.cos(a))}%`,
                top: `${String(50 + 40 * Math.sin(a))}%`,
              }}
            />
          )
        })}
      </div>
    </div>
  )
}
