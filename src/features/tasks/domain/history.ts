import { datesBetween, type ISODate } from '@/shared/lib/dates'
import { archivedOn, isTaskDueOn } from './schedule'
import type { Completion, Task } from './types'

export interface DaySummary {
  date: ISODate
  /** Tasks due that day. */
  total: number
  /** Due tasks that were completed. */
  done: number
}

export interface SummarizeDaysInput {
  tasks: readonly Task[]
  completions: readonly Completion[]
  from: ISODate
  to: ISODate
  timeZone: string
}

/** How many tasks were due and done on each day of a range (oldest first). */
export function summarizeDays({
  tasks,
  completions,
  from,
  to,
  timeZone,
}: SummarizeDaysInput): DaySummary[] {
  const completed = new Set(completions.map((c) => `${c.taskId}|${c.date}`))
  const entries = tasks.map((task) => ({ task, archiveDate: archivedOn(task, timeZone) }))

  return datesBetween(from, to).map((date) => {
    let total = 0
    let done = 0
    for (const { task, archiveDate } of entries) {
      if (!isTaskDueOn(task, date, archiveDate)) continue
      total += 1
      if (completed.has(`${task.id}|${date}`)) done += 1
    }
    return { date, total, done }
  })
}

/** The earliest date any task started, or null without tasks. */
export function firstTaskDate(tasks: readonly Pick<Task, 'startDate'>[]): ISODate | null {
  let first: ISODate | null = null
  for (const { startDate } of tasks) {
    if (first === null || startDate < first) first = startDate
  }
  return first
}
