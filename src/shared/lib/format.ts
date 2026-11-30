import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { parseISODate, type ISODate } from './dates'

/** e.g. "lunes, 30 de noviembre" */
export function formatLongDate(date: ISODate): string {
  return format(parseISODate(date), "EEEE, d 'de' MMMM", { locale: es })
}

/** e.g. "Noviembre 2026" */
export function formatMonthYear(date: ISODate): string {
  const label = format(parseISODate(date), 'MMMM yyyy', { locale: es })
  return label.charAt(0).toUpperCase() + label.slice(1)
}

/** e.g. 0.857 -> "86%" */
export function formatPercent(value: number): string {
  return `${Math.round(value * 100)}%`
}
