import {
  firstTaskDate,
  summarizeDays,
  type DaySummary,
} from '@/features/tasks/domain/history'
import type { Completion, Task } from '@/features/tasks/domain/types'
import { addDaysISO, type ISODate } from '@/shared/lib/dates'

export interface Rate {
  done: number
  due: number
  /** 0..1, or null when nothing was due. */
  rate: number | null
}

/**
 * Share of due tasks that were completed. Today's pending tasks are left out
 * (the day is not over yet), consistent with streaks.
 */
export function completionRate(days: readonly DaySummary[], today: ISODate): Rate {
  let done = 0
  let due = 0
  for (const day of days) {
    done += day.done
    due += day.date === today ? day.done : day.total
  }
  return { done, due, rate: due === 0 ? null : done / due }
}

export function countPerfectDays(days: readonly DaySummary[]): number {
  return days.filter((day) => day.total > 0 && day.done === day.total).length
}

export interface TaskStat {
  task: Task
  rate: Rate
}

export interface StatsSummary {
  /** The last 7 days, oldest first. */
  week: DaySummary[]
  weekRate: Rate
  monthRate: Rate
  /** All-time totals. */
  perfectDays: number
  completions: number
  /** Last-30-days rate of each active recurring task. */
  byTask: TaskStat[]
}

export interface BuildStatsInput {
  tasks: readonly Task[]
  completions: readonly Completion[]
  today: ISODate
  timeZone: string
}

export function buildStats({
  tasks,
  completions,
  today,
  timeZone,
}: BuildStatsInput): StatsSummary {
  const lastDays = (count: number, subset: readonly Task[] = tasks) =>
    summarizeDays({
      tasks: subset,
      completions,
      from: addDaysISO(today, -(count - 1)),
      to: today,
      timeZone,
    })

  const week = lastDays(7)
  const first = firstTaskDate(tasks)
  const allTime =
    first === null
      ? []
      : summarizeDays({ tasks, completions, from: first, to: today, timeZone })

  return {
    week,
    weekRate: completionRate(week, today),
    monthRate: completionRate(lastDays(30), today),
    perfectDays: countPerfectDays(allTime),
    completions: completions.length,
    byTask: tasks
      .filter((task) => task.archivedAt === null && task.type === 'recurring')
      .map((task) => ({ task, rate: completionRate(lastDays(30, [task]), today) })),
  }
}
