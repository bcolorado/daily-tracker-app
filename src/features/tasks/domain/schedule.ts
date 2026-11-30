import {
  isoWeekday,
  todayInTimeZone,
  type ISODate,
  type IsoWeekday,
} from '@/shared/lib/dates'
import type { Task, TaskScheduleVersion } from './types'

type SchedulableTask = Pick<Task, 'type' | 'targetDate' | 'startDate' | 'schedules'>

/** The schedule version in effect on `date` (versions must be sorted oldest first). */
export function scheduleVersionOn(
  schedules: readonly TaskScheduleVersion[],
  date: ISODate,
): TaskScheduleVersion | undefined {
  let current: TaskScheduleVersion | undefined
  for (const version of schedules) {
    if (version.effectiveFrom > date) break
    current = version
  }
  return current
}

/**
 * Whether a task is due on `date`, honoring its schedule history.
 * Mirrors `private.is_task_scheduled_on` in the database.
 */
export function isTaskScheduledOn(task: SchedulableTask, date: ISODate): boolean {
  if (task.type === 'one_time') return task.targetDate === date
  if (date < task.startDate) return false
  return (
    scheduleVersionOn(task.schedules, date)?.daysOfWeek.includes(isoWeekday(date)) ??
    false
  )
}

/** The date (in the user's time zone) a task was archived, if it is archived. */
export function archivedOn(
  task: Pick<Task, 'archivedAt'>,
  timeZone: string,
): ISODate | null {
  return task.archivedAt ? todayInTimeZone(timeZone, new Date(task.archivedAt)) : null
}

/**
 * Whether a task counted on `date`: scheduled and not archived by then.
 * Archived tasks stop counting from the day they were archived.
 */
export function isTaskDueOn(
  task: SchedulableTask,
  date: ISODate,
  archiveDate: ISODate | null,
): boolean {
  if (archiveDate !== null && date >= archiveDate) return false
  return isTaskScheduledOn(task, date)
}

export type WeekdayPreset = 'daily' | 'weekdays' | 'weekends'

const PRESETS: Record<WeekdayPreset, readonly IsoWeekday[]> = {
  daily: [1, 2, 3, 4, 5, 6, 7],
  weekdays: [1, 2, 3, 4, 5],
  weekends: [6, 7],
}

export function weekdaysForPreset(preset: WeekdayPreset): IsoWeekday[] {
  return [...PRESETS[preset]]
}

/** Recognizes common weekday sets so they can be labeled ("Todos los días", ...). */
export function matchWeekdayPreset(days: readonly IsoWeekday[]): WeekdayPreset | null {
  const sorted = sortWeekdays(days)
  for (const [preset, presetDays] of Object.entries(PRESETS) as [
    WeekdayPreset,
    readonly IsoWeekday[],
  ][]) {
    if (
      sorted.length === presetDays.length &&
      sorted.every((day, i) => day === presetDays[i])
    ) {
      return preset
    }
  }
  return null
}

/** Sorted and de-duplicated. */
export function sortWeekdays(days: readonly IsoWeekday[]): IsoWeekday[] {
  return [...new Set(days)].sort((a, b) => a - b)
}
