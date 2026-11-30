import type { Streak } from '@/features/streaks/domain/streaks'
import { StreakBadge } from '@/features/streaks/ui/StreakBadge'
import { TaskEmoji } from '@/features/tasks/ui/TaskEmoji'
import { TASK_COLOR_STYLES } from '@/features/tasks/ui/taskColors'
import { cn } from '@/shared/lib/cn'
import { formatPercent } from '@/shared/lib/format'
import { Card } from '@/shared/ui/Card'
import type { TaskStat } from '../domain/stats'

interface TaskRatesProps {
  stats: readonly TaskStat[]
  streaks: ReadonlyMap<string, Streak> | undefined
}

/** Last-30-days completion rate of each active recurring task. */
export function TaskRates({ stats, streaks }: TaskRatesProps) {
  if (stats.length === 0) return null

  return (
    <Card title="Por tarea · 30 días">
      <ul className="space-y-4">
        {stats.map(({ task, rate }) => {
          const percent = rate.rate === null ? null : formatPercent(rate.rate)
          return (
            <li key={task.id} className="flex items-center gap-3">
              <TaskEmoji emoji={task.emoji} color={task.color} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-semibold">{task.title}</span>
                  <StreakBadge streak={streaks?.get(task.id)} />
                </div>
                <div className="mt-1.5 flex items-center gap-2">
                  <div
                    role="progressbar"
                    aria-label={`Cumplimiento de ${task.title}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={
                      rate.rate === null ? undefined : Math.round(rate.rate * 100)
                    }
                    className="h-2 flex-1 overflow-hidden rounded-full bg-surface-muted"
                  >
                    <div
                      className={cn(
                        'h-full rounded-full',
                        TASK_COLOR_STYLES[task.color].solid,
                      )}
                      style={{ width: `${(rate.rate ?? 0) * 100}%` }}
                    />
                  </div>
                  <span className="w-10 shrink-0 text-right text-sm text-muted tabular-nums">
                    {percent ?? '—'}
                  </span>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
