import { addDays, format, getISODay, parseISO } from 'date-fns'

export const DEFAULT_TIME_ZONE = 'America/Bogota'

/** Calendar date without time, formatted as `YYYY-MM-DD` (same format Postgres uses for `date`). */
export type ISODate = string

/** ISO day of week: 1 = Monday ... 7 = Sunday. */
export type IsoWeekday = 1 | 2 | 3 | 4 | 5 | 6 | 7

export function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone })
    return true
  } catch {
    return false
  }
}

export function detectTimeZone(): string {
  const detected = Intl.DateTimeFormat().resolvedOptions().timeZone
  return detected && isValidTimeZone(detected) ? detected : DEFAULT_TIME_ZONE
}

/** Returns the calendar date of `now` as seen in `timeZone`. */
export function todayInTimeZone(timeZone: string, now: Date = new Date()): ISODate {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now)

  const part = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((p) => p.type === type)?.value ?? ''

  return `${part('year')}-${part('month')}-${part('day')}`
}

/** Parses an ISO date into a local-midnight `Date`, suitable for date-fns calendar math. */
export function parseISODate(date: ISODate): Date {
  return parseISO(date)
}

export function toISODate(date: Date): ISODate {
  return format(date, 'yyyy-MM-dd')
}

export function addDaysISO(date: ISODate, amount: number): ISODate {
  return toISODate(addDays(parseISODate(date), amount))
}

/** Every date from `from` to `to`, both inclusive (empty if `from` is after `to`). */
export function datesBetween(from: ISODate, to: ISODate): ISODate[] {
  const dates: ISODate[] = []
  for (let date = from; date <= to; date = addDaysISO(date, 1)) dates.push(date)
  return dates
}

export function isoWeekday(date: ISODate): IsoWeekday {
  return getISODay(parseISODate(date)) as IsoWeekday
}
