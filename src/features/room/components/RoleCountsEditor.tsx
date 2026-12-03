import { AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import type { RoleCounts } from '../api'
import { count, ROLES, roleCountsError, suggestRoles, totalRoles } from '../lib/roles'
import { Stepper } from './Stepper'

const TEAMS = [
  { team: 'WOLF', label: 'Phe Ma sói' },
  { team: 'VILLAGE', label: 'Phe Dân làng' },
] as const

/** Design S1 role list: steppers for wolves/villagers, switches for unique roles, live counter. */
export function RoleCountsEditor({
  value,
  maxPlayers,
  onChange,
}: {
  value: RoleCounts
  maxPlayers: number
  onChange: (value: RoleCounts) => void
}) {
  const total = totalRoles(value)
  const error = roleCountsError(value, maxPlayers)
  const missing = maxPlayers - total
  const set = (role: keyof RoleCounts, n: number) => {
    onChange({ ...value, [role]: n })
  }

  return (
    <section aria-labelledby="roles-title" className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 id="roles-title" className="font-display text-lg font-semibold">
          Vai trò
        </h2>
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            onChange(suggestRoles(maxPlayers))
          }}
        >
          Gợi ý
        </Button>
      </div>

      {TEAMS.map(({ team, label }) => (
        <div key={team} className="flex flex-col gap-1">
          <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {label}
          </h3>
          {ROLES.filter((r) => r.team === team).map(({ role, label: name, unique }) => (
            <div key={role} className="flex min-h-11 items-center justify-between gap-3">
              <span id={`role-${role}`}>{name}</span>
              {unique ? (
                <Switch
                  aria-labelledby={`role-${role}`}
                  checked={count(value, role) > 0}
                  onCheckedChange={(on) => {
                    set(role, on ? 1 : 0)
                  }}
                />
              ) : (
                <Stepper
                  label={name}
                  value={count(value, role)}
                  min={1}
                  onChange={(n) => {
                    set(role, n)
                  }}
                />
              )}
            </div>
          ))}
        </div>
      ))}

      <div
        aria-live="polite"
        className={cn(
          'flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium',
          error ? 'text-destructive' : missing > 0 ? 'text-primary' : 'text-muted-foreground',
        )}
      >
        <span>
          Vai: {total}/{maxPlayers}
        </span>
        {error ? (
          <span role="alert" className="inline-flex items-center gap-1">
            <AlertTriangle className="size-4" aria-hidden /> {error}
          </span>
        ) : (
          missing > 0 && (
            <>
              <span className="inline-flex items-center gap-1">
                <AlertTriangle className="size-4" aria-hidden /> Thiếu {missing} vai
              </span>
              <Button
                type="button"
                variant="link"
                className="h-auto p-0"
                onClick={() => {
                  set('VILLAGER', count(value, 'VILLAGER') + missing)
                }}
              >
                Thêm {missing} Dân làng
              </Button>
            </>
          )
        )}
      </div>
    </section>
  )
}
