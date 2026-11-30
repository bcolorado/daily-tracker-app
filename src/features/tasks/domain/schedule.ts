import { isoWeekday, type ISODate, type IsoWeekday } from '@/shared/lib/dates'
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
