import { useProfile } from '@/features/profile/application/useProfile'
import { useToday } from '@/features/profile/application/useToday'
import { useCompletionHistory } from './useCompletions'
import { useTasks } from './useTasks'

/**
 * Tasks plus the full completion history, for calendar and stats.
 * Also waits for the profile, since "today" depends on its time zone.
 */
export function useTaskHistory() {
  const profileQuery = useProfile()
  const { today, timezone } = useToday()
  const tasksQuery = useTasks()
  const historyQuery = useCompletionHistory(today)
  const queries = [profileQuery, tasksQuery, historyQuery] as const

  const data =
    profileQuery.data && tasksQuery.data && historyQuery.data
      ? { tasks: tasksQuery.data, completions: historyQuery.data, today, timezone }
      : undefined

  return {
    data,
    isPending: queries.some((query) => query.isPending),
    error: queries.find((query) => query.error)?.error ?? null,
    retry: () => Promise.all(queries.map((query) => query.refetch())),
  }
}
