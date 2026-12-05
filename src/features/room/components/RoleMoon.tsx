import { ROLES } from '../lib/roles'
import { RoleBadge } from './RoleBadge'

/** "Vòng trăng": the moon with the role badges around it. Purely decorative (aria-hidden). */
export function RoleMoon({ className }: { className?: string }) {
  return (
    <div aria-hidden className={className}>
      <div className="relative mx-auto aspect-square w-full">
        {/* Glowing moon (docs/design/assets/create-room-preview.html `.moonring .moon`). */}
        <div className="absolute inset-[30%] rounded-full bg-[radial-gradient(circle_at_35%_35%,color-mix(in_oklab,var(--rc-gold)_55%,white),var(--rc-gold)_55%,color-mix(in_oklab,var(--rc-gold)_75%,black))] opacity-90 shadow-[0_0_40px_color-mix(in_oklab,var(--rc-gold)_35%,transparent)]" />
        {ROLES.map(({ role }, i) => {
          const a = (i * 2 * Math.PI) / ROLES.length - Math.PI / 2
          return (
            <RoleBadge
              key={role}
              role={role}
              className="absolute size-[18%] -translate-1/2 opacity-40 lg:size-[18%] [&>svg]:size-1/2"
              style={{
                boxShadow: 'none',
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
