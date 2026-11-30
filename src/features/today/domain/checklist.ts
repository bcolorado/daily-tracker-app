import { isTaskScheduledOn } from '@/features/tasks/domain/schedule'
import type { Completion, Task } from '@/features/tasks/domain/types'
import type { ISODate } from '@/shared/lib/dates'

export interface ChecklistItem {
  task: Task
  done: boolean
}

export interface DayChecklist {
  date: ISODate
  items: ChecklistItem[]
  total: number
  done: number
  /** 0..1; 0 when nothing is scheduled. */
  progress: number
  isPerfect: boolean
  /** Whether the user has any active task at all (to tell "no tasks yet" from "free day"). */
  hasActiveTasks: boolean
}

/** Active tasks due on `date` and whether each one was completed. */
export function buildDayChecklist(
  tasks: readonly Task[],
  completions: readonly Completion[],
  date: ISODate,
): DayChecklist {
  const completed = new Set(
    completions.filter((c) => c.date === date).map((c) => c.taskId),
  )
  const active = tasks.filter((task) => task.archivedAt === null)
  const items = active
    .filter((task) => isTaskScheduledOn(task, date))
    .map((task) => ({ task, done: completed.has(task.id) }))
  const done = items.filter((item) => item.done).length

  return {
    date,
    items,
    total: items.length,
    done,
    progress: items.length === 0 ? 0 : done / items.length,
    isPerfect: items.length > 0 && done === items.length,
    hasActiveTasks: active.length > 0,
  }
}
