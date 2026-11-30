import { motion } from 'motion/react'
import type { DaySummary } from '@/features/tasks/domain/history'
import { WEEKDAY_LABELS } from '@/features/tasks/ui/scheduleLabels'
import { cn } from '@/shared/lib/cn'
import { isoWeekday, type ISODate } from '@/shared/lib/dates'
import { formatLongDate, formatPercent } from '@/shared/lib/format'
import { Card } from '@/shared/ui/Card'
import type { Rate } from '../domain/stats'

function describeDay({ date, done, total }: DaySummary): string {
  return `${formatLongDate(date)}: ${total === 0 ? 'sin tareas' : `${done} de ${total}`}`
}

interface WeekChartProps {
  week: readonly DaySummary[]
  rate: Rate
  today: ISODate
}

/** One bar per day with the share of due tasks completed. */
export function WeekChart({ week, rate, today }: WeekChartProps) {
  return (
    <Card title="Últimos 7 días">
      <p className="-mt-2 mb-4 text-sm text-muted">
        {rate.rate === null ? (
          'Aún no hay datos'
        ) : (
          <>
            <span className="text-2xl font-bold text-fg tabular-nums">
              {formatPercent(rate.rate)}
            </span>{' '}
            de cumplimiento
          </>
        )}
      </p>
      <ul className="grid grid-cols-7 gap-2" aria-label="Cumplimiento por día">
        {week.map((day, index) => {
          const share = day.total === 0 ? 0 : day.done / day.total
          const perfect = day.total > 0 && day.done === day.total
          return (
            <li key={day.date} className="flex flex-col items-center gap-2">
              <span className="sr-only">{describeDay(day)}</span>
              <div
                aria-hidden
                className="flex h-28 w-full max-w-8 items-end overflow-hidden rounded-xl bg-surface-muted"
              >
                <motion.div
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{
                    delay: index * 0.04,
                    type: 'spring',
                    stiffness: 200,
                    damping: 24,
                  }}
                  style={{ height: `${share * 100}%` }}
                  className={cn(
                    'w-full origin-bottom rounded-xl',
                    perfect ? 'bg-success' : 'bg-primary',
                  )}
                />
              </div>
              <span
                aria-hidden
                className={cn(
                  'text-xs font-semibold',
                  day.date === today ? 'text-primary' : 'text-muted',
                )}
              >
                {WEEKDAY_LABELS[isoWeekday(day.date)].short}
              </span>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
