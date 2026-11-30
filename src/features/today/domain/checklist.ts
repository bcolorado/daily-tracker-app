import { archivedOn, isTaskDueOn } from '@/features/tasks/domain/schedule'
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

/**
 * Tasks due on `date` and whether each one was completed. Works for past days too:
 * archived tasks still appear on days before they were archived.
 */
export function buildDayChecklist(
  tasks: readonly Task[],
  completions: readonly Completion[],
  date: ISODate,
  timeZone: string,
): DayChecklist {
  const completed = new Set(
    completions.filter((c) => c.date === date).map((c) => c.taskId),
  )
  const items = tasks
    .filter((task) => isTaskDueOn(task, date, archivedOn(task, timeZone)))
    .map((task) => ({ task, done: completed.has(task.id) }))
  const done = items.filter((item) => item.done).length

  return {
    date,
    items,
    total: items.length,
    done,
    progress: items.length === 0 ? 0 : done / items.length,
    isPerfect: items.length > 0 && done === items.length,
    hasActiveTasks: tasks.some((task) => task.archivedAt === null),
  }
}
