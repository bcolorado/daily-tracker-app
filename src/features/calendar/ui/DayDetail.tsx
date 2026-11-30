import { Check, NotebookText } from 'lucide-react'
import { useId, useMemo } from 'react'
import { Link } from 'react-router'
import { useDailyNote } from '@/features/notes/application/useDailyNote'
import type { Completion, Task } from '@/features/tasks/domain/types'
import { TASK_COLOR_STYLES } from '@/features/tasks/ui/taskColors'
import { buildDayChecklist } from '@/features/today/domain/checklist'
import { ROUTES } from '@/shared/config/routes'
import { cn } from '@/shared/lib/cn'
import type { ISODate } from '@/shared/lib/dates'
import { formatLongDate } from '@/shared/lib/format'
import { buttonClasses } from '@/shared/ui/buttonClasses'
import { Skeleton } from '@/shared/ui/Skeleton'

interface DayDetailProps {
  date: ISODate
  today: ISODate
  tasks: readonly Task[]
  completions: readonly Completion[]
  timezone: string
}

/** Read-only summary of a day: what was due, what was done and its note. */
export function DayDetail({ date, today, tasks, completions, timezone }: DayDetailProps) {
  const headingId = useId()
  const isFuture = date > today
  const checklist = useMemo(
    () => buildDayChecklist(tasks, completions, date, timezone),
    [tasks, completions, date, timezone],
  )
  const { total } = checklist

  return (
    <section
      aria-labelledby={headingId}
      className="space-y-5 rounded-3xl border border-border/60 bg-surface p-5 shadow-card"
    >
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id={headingId} className="font-bold first-letter:uppercase">
            {formatLongDate(date)}
          </h2>
          <p className="text-sm text-muted">
            {total === 0
              ? 'Sin tareas programadas'
              : isFuture
                ? `${total} ${total === 1 ? 'tarea programada' : 'tareas programadas'} · podrás marcarlas ese día`
                : `${checklist.done} de ${total} completadas`}
            {checklist.isPerfect && ' · ¡Día perfecto! 🎉'}
          </p>
        </div>
        {date === today && (
          <Link to={ROUTES.today} className={buttonClasses({ variant: 'secondary' })}>
            Ir a Hoy
          </Link>
        )}
      </header>

      {checklist.items.length > 0 && (
        <ul className="space-y-2">
          {checklist.items.map(({ task, done }) => (
            <li key={task.id} className="flex items-center gap-3">
              <span
                aria-hidden
                className={cn(
                  'grid size-9 shrink-0 place-items-center rounded-xl text-xl',
                  TASK_COLOR_STYLES[task.color].soft,
                  !done && !isFuture && 'opacity-50',
                )}
              >
                {task.emoji}
              </span>
              <span
                className={cn(
                  'min-w-0 flex-1 truncate',
                  !done && !isFuture && 'text-muted',
                )}
              >
                {task.title}
              </span>
              {!isFuture && (
                <span
                  className={cn(
                    'grid size-6 shrink-0 place-items-center rounded-full border-2 text-white',
                    done
                      ? cn(TASK_COLOR_STYLES[task.color].solid, 'border-transparent')
                      : 'border-border',
                  )}
                >
                  {done && <Check className="size-4" strokeWidth={3} aria-hidden />}
                  <span className="sr-only">{done ? 'Completada' : 'No completada'}</span>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      {!isFuture && <DayNote date={date} />}
    </section>
  )
}

function DayNote({ date }: { date: ISODate }) {
  const { data: note, isPending, isError } = useDailyNote(date)

  return (
    <div className="rounded-2xl bg-surface-muted/60 p-4">
      <h3 className="mb-1 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-muted uppercase">
        <NotebookText className="size-4" aria-hidden />
        Nota del día
      </h3>
      {isPending ? (
        <Skeleton className="h-5 w-2/3" />
      ) : isError ? (
        <p className="text-sm text-muted">No pudimos cargar la nota.</p>
      ) : note ? (
        <p className="text-sm break-words whitespace-pre-wrap">{note}</p>
      ) : (
        <p className="text-sm text-muted">Sin nota.</p>
      )}
    </div>
  )
}
