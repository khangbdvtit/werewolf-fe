import { AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import type { RoleCounts } from '../api'
import { count, ROLES, roleCountsError, suggestRoles, totalRoles } from '../lib/roles'
import { Stepper } from './Stepper'

/**
 * Role-assignment grid (Kam 03/12: 1 column at 320px, then 2/3/4). Wolves and villagers use
 * steppers (min 1), unique roles are switches. The counter compares cards with `players`.
 * Without `onChange` it is read-only (non-host view).
 */
export function RoleCountsEditor({
  value,
  players,
  maxPlayers,
  onChange,
}: {
  value: RoleCounts
  players: number
  maxPlayers: number
  onChange?: (value: RoleCounts) => void
}) {
  const total = totalRoles(value)
  const error = roleCountsError(value, maxPlayers)
  const gap = players - total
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
              onChange(suggestRoles(Math.max(players, 4)))
            }}
          >
            Gợi ý
          </Button>
        )}
      </div>

      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {ROLES.map(({ role, label, team, unique }) => (
          <li
            key={role}
            className={cn(
              'flex min-h-16 items-center justify-between gap-3 rounded-card border bg-card p-3',
              team === 'WOLF' ? 'border-destructive/40' : 'border-border',
              count(value, role) === 0 && 'opacity-70',
            )}
          >
            <div className="min-w-0">
              <p id={`role-${role}`} className="font-display font-semibold">
                {label}
              </p>
              <p className="text-xs text-muted-foreground">
                {team === 'WOLF' ? 'Phe Ma sói' : 'Phe Dân làng'}
              </p>
            </div>
            {!onChange ? (
              <span
                className="text-lg font-semibold"
                aria-label={`${label}: ${String(count(value, role))}`}
              >
                {count(value, role)}
              </span>
            ) : unique ? (
              <Switch
                aria-labelledby={`role-${role}`}
                checked={count(value, role) > 0}
                onCheckedChange={(on) => {
                  set(role, on ? 1 : 0)
                }}
              />
            ) : (
              <Stepper
                label={label}
                value={count(value, role)}
                min={1}
                onChange={(n) => {
                  set(role, n)
                }}
              />
            )}
          </li>
        ))}
      </ul>

      <div
        aria-live="polite"
        className={cn(
          'flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium',
          error || gap < 0
            ? 'text-destructive'
            : gap > 0
              ? 'text-primary'
              : 'text-muted-foreground',
        )}
      >
        <span>
          Vai: {total}/{players} người chơi
        </span>
        {error ? (
          <span role="alert" className="inline-flex items-center gap-1">
            <AlertTriangle className="size-4" aria-hidden /> {error}
          </span>
        ) : gap !== 0 ? (
          <>
            <span className="inline-flex items-center gap-1">
              <AlertTriangle className="size-4" aria-hidden />{' '}
              {gap > 0 ? `Thiếu ${String(gap)} vai` : `Thừa ${String(-gap)} vai`}
            </span>
            {onChange && gap > 0 && (
              <Button
                type="button"
                variant="link"
                className="h-auto p-0"
                onClick={() => {
                  set('VILLAGER', count(value, 'VILLAGER') + gap)
                }}
              >
                Thêm {gap} Dân làng
              </Button>
            )}
          </>
        ) : null}
      </div>
    </section>
  )
}
