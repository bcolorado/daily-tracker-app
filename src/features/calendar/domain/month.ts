import { addMonths, endOfMonth, getISODay, startOfMonth } from 'date-fns'
import type { DaySummary } from '@/features/tasks/domain/history'
import { datesBetween, parseISODate, toISODate, type ISODate } from '@/shared/lib/dates'

/** How many months ahead of the current one the calendar can show. */
export const MAX_FUTURE_MONTHS = 3

/** First day of the month containing `date`. */
export function monthOf(date: ISODate): ISODate {
  return toISODate(startOfMonth(parseISODate(date)))
}

export function addMonthsISO(month: ISODate, amount: number): ISODate {
  return toISODate(startOfMonth(addMonths(parseISODate(month), amount)))
}

export function lastDayOfMonth(month: ISODate): ISODate {
  return toISODate(endOfMonth(parseISODate(month)))
}

/** Weeks of a month grid, Monday first. Cells outside the month are null. */
export function monthWeeks(month: ISODate): (ISODate | null)[][] {
  const first = monthOf(month)
  const leading = getISODay(parseISODate(first)) - 1
  const cells: (ISODate | null)[] = [
    ...Array.from({ length: leading }, () => null),
    ...datesBetween(first, lastDayOfMonth(first)),
  ]
  while (cells.length % 7 !== 0) cells.push(null)

  const weeks: (ISODate | null)[][] = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return weeks
}

/**
 * Heatmap intensity of a day:
 * `future`/`planned` = upcoming day without/with tasks due,
 * `free` = nothing was due, `none`/`low`/`mid`/`perfect` = share of due tasks done.
 */
export type HeatLevel = 'future' | 'planned' | 'free' | 'none' | 'low' | 'mid' | 'perfect'

export function heatLevel(day: DaySummary, today: ISODate): HeatLevel {
  if (day.date > today) return day.total === 0 ? 'future' : 'planned'
  if (day.total === 0) return 'free'
  if (day.done === day.total) return 'perfect'
  if (day.done === 0) return 'none'
  return day.done / day.total < 0.5 ? 'low' : 'mid'
}
