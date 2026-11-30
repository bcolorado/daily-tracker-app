import { useMemo } from 'react'
import { useToday } from '@/features/profile/application/useToday'
import { useCompletionHistory } from '@/features/tasks/application/useCompletions'
import { useTasks } from '@/features/tasks/application/useTasks'
import { computeStreaks } from '../domain/streaks'

/** Per-task and perfect-day streaks as of today; undefined while loading. */
export function useStreaks() {
  const { today, timezone } = useToday()
  const { data: tasks } = useTasks()
  const { data: completions } = useCompletionHistory(today)

  return useMemo(
    () =>
      tasks && completions
        ? computeStreaks({ tasks, completions, today, timeZone: timezone })
        : undefined,
    [tasks, completions, today, timezone],
  )
}
