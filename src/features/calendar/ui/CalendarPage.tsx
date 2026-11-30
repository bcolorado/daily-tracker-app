import { useMemo, useState } from 'react'
import { useNoteDates } from '@/features/notes/application/useDailyNote'
import { useTaskHistory } from '@/features/tasks/application/useTaskHistory'
import { firstTaskDate, summarizeDays } from '@/features/tasks/domain/history'
import type { Completion, Task } from '@/features/tasks/domain/types'
import type { ISODate } from '@/shared/lib/dates'
import { PageHeader } from '@/shared/ui/PageHeader'
import { QueryError } from '@/shared/ui/QueryError'
import { Skeleton } from '@/shared/ui/Skeleton'
import { addMonthsISO, lastDayOfMonth, MAX_FUTURE_MONTHS, monthOf } from '../domain/month'
import { DayDetail } from './DayDetail'
import { MonthHeatmap, type MonthDirection } from './MonthHeatmap'

export function CalendarPage() {
  const { data, error, retry } = useTaskHistory()

  return (
    <>
      <PageHeader title="Calendario" subtitle="Tu historial día a día" />
      {data ? (
        <CalendarView {...data} />
      ) : error ? (
        <QueryError error={error} onRetry={() => void retry()} />
      ) : (
        <div className="space-y-4">
          <Skeleton className="h-80 rounded-3xl" />
          <Skeleton className="h-40 rounded-3xl" />
        </div>
      )}
    </>
  )
}

interface CalendarViewProps {
  tasks: readonly Task[]
  completions: readonly Completion[]
  today: ISODate
  timezone: string
}

function CalendarView({ tasks, completions, today, timezone }: CalendarViewProps) {
  const [view, setView] = useState<{ month: ISODate; direction: MonthDirection }>(() => ({
    month: monthOf(today),
    direction: 1,
  }))
  const [selected, setSelected] = useState(today)
  const { month, direction } = view
  const monthEnd = lastDayOfMonth(month)

  const currentMonth = monthOf(today)
  const firstTaskMonth = monthOf(firstTaskDate(tasks) ?? today)
  const firstMonth = firstTaskMonth < currentMonth ? firstTaskMonth : currentMonth
  const lastMonth = addMonthsISO(currentMonth, MAX_FUTURE_MONTHS)

  const days = useMemo(
    () =>
      new Map(
        summarizeDays({
          tasks,
          completions,
          from: month,
          to: monthEnd,
          timeZone: timezone,
        }).map((day) => [day.date, day]),
      ),
    [tasks, completions, month, monthEnd, timezone],
  )
  const { data: noteDates } = useNoteDates(month, monthEnd)

  return (
    <div className="space-y-6">
      <MonthHeatmap
        month={month}
        days={days}
        noteDates={noteDates}
        today={today}
        selected={selected}
        direction={direction}
        canGoBack={month > firstMonth}
        canGoForward={month < lastMonth}
        onMonthChange={(delta) =>
          setView({ month: addMonthsISO(month, delta), direction: delta })
        }
        onSelect={setSelected}
      />
      <DayDetail
        date={selected}
        today={today}
        tasks={tasks}
        completions={completions}
        timezone={timezone}
      />
    </div>
  )
}
