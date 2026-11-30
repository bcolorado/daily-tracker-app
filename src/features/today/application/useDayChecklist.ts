import { useMemo } from 'react'
import { useToday } from '@/features/profile/application/useToday'
import { useCompletions } from '@/features/tasks/application/useCompletions'
import { useTasks } from '@/features/tasks/application/useTasks'
import type { ISODate } from '@/shared/lib/dates'
import { buildDayChecklist } from '../domain/checklist'

export function useDayChecklist(date: ISODate) {
  const { timezone } = useToday()
  const tasksQuery = useTasks()
  const completionsQuery = useCompletions(date, date)
  const { data: tasks } = tasksQuery
  const { data: completions } = completionsQuery

  const checklist = useMemo(
    () =>
      tasks && completions
        ? buildDayChecklist(tasks, completions, date, timezone)
        : undefined,
    [tasks, completions, date, timezone],
  )

  return {
    checklist,
    isPending: tasksQuery.isPending || completionsQuery.isPending,
    error: tasksQuery.error ?? completionsQuery.error,
    retry: () => Promise.all([tasksQuery.refetch(), completionsQuery.refetch()]),
  }
}
