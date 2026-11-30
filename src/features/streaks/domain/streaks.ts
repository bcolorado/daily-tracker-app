import { isTaskScheduledOn } from '@/features/tasks/domain/schedule'
import type { Completion, Task } from '@/features/tasks/domain/types'
import { addDaysISO, todayInTimeZone, type ISODate } from '@/shared/lib/dates'

export interface Streak {
  /** Consecutive successful days up to today (or up to yesterday while today is pending). */
  current: number
  best: number
  /** Today counted as a success, so `current` already includes it. */
  extendedToday: boolean
  /** Today is due but not done yet: it does not break the streak, completing it extends it. */
  pendingToday: boolean
}

export const EMPTY_STREAK: Streak = {
  current: 0,
  best: 0,
  extendedToday: false,
  pendingToday: false,
}

/**
 * `neutral` days (nothing due) neither extend nor break a streak.
 * `pending` is only used for today.
 */
export type DayStatus = 'done' | 'missed' | 'pending' | 'neutral'

/** Folds day statuses (oldest first, ending today) into a streak. */
export function streakFromStatuses(statuses: readonly DayStatus[]): Streak {
  let run = 0
  let best = 0
  for (const status of statuses) {
    if (status === 'done') {
      run += 1
      best = Math.max(best, run)
    } else if (status === 'missed') {
      run = 0
    }
  }
  const todayStatus = statuses.at(-1)
  return {
    current: run,
    best,
    extendedToday: todayStatus === 'done',
    pendingToday: todayStatus === 'pending',
  }
}

type StreakTask = Pick<
  Task,
  'id' | 'type' | 'targetDate' | 'startDate' | 'schedules' | 'archivedAt'
>

/** The date (in the user's time zone) a task was archived, if it is archived. */
export function archivedOn(
  task: Pick<Task, 'archivedAt'>,
  timeZone: string,
): ISODate | null {
  return task.archivedAt ? todayInTimeZone(timeZone, new Date(task.archivedAt)) : null
}

/** Whether a task counts on `date`: scheduled and not archived yet. */
function isDueOn(task: StreakTask, archiveDate: ISODate | null, date: ISODate): boolean {
  if (archiveDate !== null && date >= archiveDate) return false
  return isTaskScheduledOn(task, date)
}

function* datesBetween(from: ISODate, to: ISODate): Generator<ISODate> {
  for (let date = from; date <= to; date = addDaysISO(date, 1)) yield date
}

export interface StreakSummary {
  /** Global streak of days where every due task was completed. */
  perfectDays: Streak
  /** Per-task streaks, for recurring tasks only. */
  byTask: ReadonlyMap<string, Streak>
}

export interface ComputeStreaksInput {
  tasks: readonly StreakTask[]
  /** Completion history up to (and including) today. */
  completions: readonly Completion[]
  today: ISODate
  timeZone: string
}

export function computeStreaks({
  tasks,
  completions,
  today,
  timeZone,
}: ComputeStreaksInput): StreakSummary {
  const doneByTask = new Map<string, Set<ISODate>>()
  for (const { taskId, date } of completions) {
    let dates = doneByTask.get(taskId)
    if (!dates) doneByTask.set(taskId, (dates = new Set()))
    dates.add(date)
  }

  const entries = tasks.map((task) => ({
    task,
    archiveDate: archivedOn(task, timeZone),
    done: doneByTask.get(task.id) ?? new Set<ISODate>(),
  }))

  const statusOn = (entry: (typeof entries)[number], date: ISODate): DayStatus => {
    if (!isDueOn(entry.task, entry.archiveDate, date)) return 'neutral'
    if (entry.done.has(date)) return 'done'
    return date === today ? 'pending' : 'missed'
  }

  const byTask = new Map<string, Streak>()
  for (const entry of entries) {
    if (entry.task.type !== 'recurring') continue
    const statuses = [...datesBetween(entry.task.startDate, today)].map((date) =>
      statusOn(entry, date),
    )
    byTask.set(entry.task.id, streakFromStatuses(statuses))
  }

  const firstDate = entries.reduce<ISODate | null>(
    (min, { task }) => (min === null || task.startDate < min ? task.startDate : min),
    null,
  )
  const dayStatuses: DayStatus[] = []
  if (firstDate !== null) {
    for (const date of datesBetween(firstDate, today)) {
      const statuses = entries.map((entry) => statusOn(entry, date))
      dayStatuses.push(combineDayStatuses(statuses))
    }
  }

  return { perfectDays: streakFromStatuses(dayStatuses), byTask }
}

/** A day is perfect when at least one task was due and all due tasks were done. */
function combineDayStatuses(statuses: readonly DayStatus[]): DayStatus {
  const due = statuses.filter((status) => status !== 'neutral')
  if (due.length === 0) return 'neutral'
  if (due.includes('missed')) return 'missed'
  if (due.includes('pending')) return 'pending'
  return 'done'
}
