import { ChevronLeft, ChevronRight } from 'lucide-react'
import { AnimatePresence, motion, type Variants } from 'motion/react'
import { useId } from 'react'
import type { DaySummary } from '@/features/tasks/domain/history'
import { WEEKDAYS } from '@/features/tasks/domain/types'
import { WEEKDAY_LABELS } from '@/features/tasks/ui/scheduleLabels'
import { cn } from '@/shared/lib/cn'
import type { ISODate } from '@/shared/lib/dates'
import { formatLongDate, formatMonthYear } from '@/shared/lib/format'
import { buttonClasses } from '@/shared/ui/buttonClasses'
import { heatLevel, monthWeeks } from '../domain/month'
import { HEAT_STYLES, LEGEND_LEVELS } from './heatStyles'

export type MonthDirection = 1 | -1

const slide: Variants = {
  enter: (direction: MonthDirection) => ({ opacity: 0, x: direction * 24 }),
  center: { opacity: 1, x: 0 },
  exit: (direction: MonthDirection) => ({ opacity: 0, x: direction * -24 }),
}

interface MonthHeatmapProps {
  month: ISODate
  days: ReadonlyMap<ISODate, DaySummary>
  noteDates: ReadonlySet<ISODate> | undefined
  today: ISODate
  selected: ISODate
  direction: MonthDirection
  canGoBack: boolean
  canGoForward: boolean
  onMonthChange: (direction: MonthDirection) => void
  onSelect: (date: ISODate) => void
}

export function MonthHeatmap({
  month,
  days,
  noteDates,
  today,
  selected,
  direction,
  canGoBack,
  canGoForward,
  onMonthChange,
  onSelect,
}: MonthHeatmapProps) {
  const headingId = useId()

  return (
    <section aria-labelledby={headingId}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <button
          type="button"
          aria-label="Mes anterior"
          disabled={!canGoBack}
          onClick={() => onMonthChange(-1)}
          className={buttonClasses({ variant: 'ghost', size: 'icon' })}
        >
          <ChevronLeft className="size-5" aria-hidden />
        </button>
        <h2 id={headingId} aria-live="polite" className="text-lg font-bold">
          {formatMonthYear(month)}
        </h2>
        <button
          type="button"
          aria-label="Mes siguiente"
          disabled={!canGoForward}
          onClick={() => onMonthChange(1)}
          className={buttonClasses({ variant: 'ghost', size: 'icon' })}
        >
          <ChevronRight className="size-5" aria-hidden />
        </button>
      </div>

      <div
        aria-hidden
        className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-muted"
      >
        {WEEKDAYS.map((day) => (
          <span key={day} className="py-1">
            {WEEKDAY_LABELS[day].short}
          </span>
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false} custom={direction}>
        <motion.div
          key={month}
          custom={direction}
          variants={slide}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.18, ease: 'easeOut' }}
          className="mt-1 grid grid-cols-7 gap-1"
        >
          {monthWeeks(month)
            .flat()
            .map((date, index) =>
              date === null ? (
                <span key={`empty-${index}`} aria-hidden />
              ) : (
                <DayCell
                  key={date}
                  summary={days.get(date) ?? { date, total: 0, done: 0 }}
                  hasNote={noteDates?.has(date) ?? false}
                  today={today}
                  selected={date === selected}
                  onSelect={onSelect}
                />
              ),
            )}
        </motion.div>
      </AnimatePresence>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          Menos
          {LEGEND_LEVELS.map((level) => (
            <span
              key={level}
              aria-hidden
              className={cn('size-3.5 rounded', HEAT_STYLES[level])}
            />
          ))}
          Más
        </span>
        <span className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span aria-hidden className={cn('size-3.5 rounded', HEAT_STYLES.planned)} />
            Programado
          </span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="size-1.5 rounded-full bg-muted" />
            Con nota
          </span>
        </span>
      </div>
    </section>
  )
}

interface DayCellProps {
  summary: DaySummary
  hasNote: boolean
  today: ISODate
  selected: boolean
  onSelect: (date: ISODate) => void
}

function dayLabel(
  { date, done, total }: DaySummary,
  isFuture: boolean,
  hasNote: boolean,
) {
  const status =
    total === 0
      ? 'sin tareas'
      : isFuture
        ? `${total} ${total === 1 ? 'tarea programada' : 'tareas programadas'}`
        : `${done} de ${total} completadas`
  return `${formatLongDate(date)}: ${status}${hasNote ? ', con nota' : ''}`
}

function DayCell({ summary, hasNote, today, selected, onSelect }: DayCellProps) {
  const { date } = summary
  const level = heatLevel(summary, today)
  const isFuture = date > today

  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-current={date === today ? 'date' : undefined}
      aria-label={dayLabel(summary, isFuture, hasNote)}
      onClick={() => onSelect(date)}
      className={cn(
        'relative grid aspect-square min-h-11 place-items-center rounded-xl text-sm font-semibold tabular-nums transition-shadow',
        HEAT_STYLES[level],
        selected
          ? 'ring-2 ring-fg ring-offset-2 ring-offset-bg'
          : date === today && 'ring-2 ring-primary',
      )}
    >
      {Number(date.slice(8))}
      {hasNote && (
        <span aria-hidden className="absolute bottom-1 size-1 rounded-full bg-current" />
      )}
    </button>
  )
}
