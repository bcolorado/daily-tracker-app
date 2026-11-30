import { CheckCheck, Flame, Plus, Sparkles, Trophy } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router'
import { useStreaks } from '@/features/streaks/application/useStreaks'
import type { StreakSummary } from '@/features/streaks/domain/streaks'
import { useTaskHistory } from '@/features/tasks/application/useTaskHistory'
import type { Completion, Task } from '@/features/tasks/domain/types'
import { ROUTES } from '@/shared/config/routes'
import type { ISODate } from '@/shared/lib/dates'
import { formatPercent } from '@/shared/lib/format'
import { buttonClasses } from '@/shared/ui/buttonClasses'
import { Card } from '@/shared/ui/Card'
import { EmptyState } from '@/shared/ui/EmptyState'
import { PageHeader } from '@/shared/ui/PageHeader'
import { ProgressRing } from '@/shared/ui/ProgressRing'
import { QueryError } from '@/shared/ui/QueryError'
import { Skeleton } from '@/shared/ui/Skeleton'
import { buildStats } from '../domain/stats'
import { StatTile } from './StatTile'
import { TaskRates } from './TaskRates'
import { WeekChart } from './WeekChart'

export function StatsPage() {
  const { data, error, retry } = useTaskHistory()
  const streaks = useStreaks()

  return (
    <>
      <PageHeader title="Progreso" />
      {data ? (
        data.tasks.length === 0 ? (
          <EmptyState
            emoji="📈"
            title="Aún no hay progreso"
            description="Crea tu primera tarea y aquí verás tus rachas y tu cumplimiento."
            action={
              <Link to={ROUTES.newTask} className={buttonClasses()}>
                <Plus className="size-4" aria-hidden />
                Crear tarea
              </Link>
            }
          />
        ) : (
          <StatsView {...data} streaks={streaks} />
        )
      ) : error ? (
        <QueryError error={error} onRetry={() => void retry()} />
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-28 rounded-3xl" />
            ))}
          </div>
          <Skeleton className="h-56 rounded-3xl" />
        </div>
      )}
    </>
  )
}

interface StatsViewProps {
  tasks: readonly Task[]
  completions: readonly Completion[]
  today: ISODate
  timezone: string
  streaks: StreakSummary | undefined
}

function StatsView({ tasks, completions, today, timezone, streaks }: StatsViewProps) {
  const stats = useMemo(
    () => buildStats({ tasks, completions, today, timeZone: timezone }),
    [tasks, completions, today, timezone],
  )
  const perfect = streaks?.perfectDays
  const { monthRate } = stats

  return (
    <div className="space-y-6">
      <dl className="grid grid-cols-2 gap-3">
        <StatTile
          Icon={Flame}
          iconClassName="text-flame"
          label="Racha actual"
          value={String(perfect?.current ?? 0)}
          hint="días perfectos seguidos"
        />
        <StatTile
          Icon={Trophy}
          iconClassName="text-amber-500"
          label="Mejor racha"
          value={String(perfect?.best ?? 0)}
          hint="días perfectos seguidos"
        />
        <StatTile
          Icon={Sparkles}
          iconClassName="text-success"
          label="Días perfectos"
          value={String(stats.perfectDays)}
          hint="en total"
        />
        <StatTile
          Icon={CheckCheck}
          iconClassName="text-primary"
          label="Completadas"
          value={String(stats.completions)}
          hint="tareas en total"
        />
      </dl>

      <WeekChart week={stats.week} rate={stats.weekRate} today={today} />

      <Card title="Últimos 30 días">
        <div className="flex items-center gap-5">
          <ProgressRing
            value={monthRate.rate ?? 0}
            label="Cumplimiento de los últimos 30 días"
          >
            <span className="text-xl font-bold tabular-nums">
              {monthRate.rate === null ? '—' : formatPercent(monthRate.rate)}
            </span>
          </ProgressRing>
          <p className="text-sm text-muted">
            {monthRate.due === 0 ? (
              'Aún no hay días completos para medir.'
            ) : (
              <>
                Completaste{' '}
                <span className="font-semibold text-fg">{monthRate.done}</span> de{' '}
                <span className="font-semibold text-fg">{monthRate.due}</span> tareas
                programadas.
              </>
            )}
          </p>
        </div>
      </Card>

      <TaskRates stats={stats.byTask} streaks={streaks?.byTask} />
    </div>
  )
}
