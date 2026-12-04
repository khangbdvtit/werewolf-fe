import { AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import type { RoleCounts } from '../api'
import { count, MAX_TOTAL, ROLES, startBlocker, suggestRoles, totalRoles } from '../lib/roles'
import { Stepper } from './Stepper'

const TEAMS = [
  { team: 'WOLF', label: 'Phe Ma sói', dot: 'bg-destructive' },
  { team: 'VILLAGE', label: 'Phe Dân làng', dot: 'bg-primary' },
] as const

/** Design S1b grid: 1 column at 320px, 2 from 480px, 3 from 768px, 4 from 1024px. */
export const CARD_GRID =
  'grid grid-cols-1 gap-2 min-[480px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'

/**
 * Role-assignment list (design S1b). The card total is the game size; the counter compares it with
 * the people playing. Wolves/villagers use steppers (min 1), unique roles are switches, and the total
 * never goes past 20. Without `onChange` it is read-only (everyone but the host).
 */
export function RoleCountsEditor({
  value,
  playing,
  onChange,
}: {
  value: RoleCounts
  playing: number
  onChange?: (value: RoleCounts) => void
}) {
  const total = totalRoles(value)
  const room = MAX_TOTAL - total
  const blocker = startBlocker(value, playing)
  const extraPlayers = playing - total
  const set = (role: keyof RoleCounts, n: number) => {
    onChange?.({ ...value, [role]: n })
  }

  return (
    <section aria-labelledby="roles-title" className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 id="roles-title" className="font-display text-lg font-semibold">
          Phân vai
        </h2>
        {onChange && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              onChange(suggestRoles(Math.min(MAX_TOTAL, Math.max(total, 8))))
            }}
          >
            Gợi ý
          </Button>
        )}
      </div>

      <p
        aria-live="polite"
        className={cn(
          'flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium',
          blocker ? 'text-primary' : 'text-muted-foreground',
        )}
      >
        <span>
          Vai: {total} · Người chơi: {playing}/{total}
        </span>
        {blocker && (
          <span className="inline-flex items-center gap-1">
            <AlertTriangle className="size-4" aria-hidden /> {blocker}
          </span>
        )}
        {onChange && extraPlayers > 0 && extraPlayers <= room && (
          <Button
            type="button"
            variant="link"
            className="h-auto p-0"
            onClick={() => {
              set('VILLAGER', count(value, 'VILLAGER') + extraPlayers)
            }}
          >
            Thêm {extraPlayers} Dân làng
          </Button>
        )}
      </p>

      {TEAMS.map(({ team, label, dot }) => (
        <div key={team} className="flex flex-col gap-2">
          <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            <span className={cn('size-2 rounded-full', dot)} aria-hidden /> {label}
          </h3>
          <ul className={CARD_GRID}>
            {ROLES.filter((r) => r.team === team).map(({ role, label: name, unique }) => {
              const n = count(value, role)
              return (
                <li
                  key={role}
                  className={cn(
                    'flex min-h-16 max-w-80 flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-card border border-border bg-card p-3',
                    n === 0 && 'opacity-70',
                  )}
                >
                  <span id={`role-${role}`} className="font-display font-semibold">
                    {name}
                  </span>
                  {!onChange ? (
                    <span className="text-lg font-semibold" aria-label={`${name}: ${String(n)}`}>
                      {n}
                    </span>
                  ) : unique ? (
                    <Switch
                      aria-labelledby={`role-${role}`}
                      checked={n > 0}
                      disabled={n === 0 && room === 0}
                      onCheckedChange={(on) => {
                        set(role, on ? 1 : 0)
                      }}
                    />
                  ) : (
                    <Stepper
                      label={name}
                      value={n}
                      min={1}
                      max={n + room}
                      onChange={(next) => {
                        set(role, next)
                      }}
                    />
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </section>
  )
}
