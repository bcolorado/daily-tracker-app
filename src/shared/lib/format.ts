import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { parseISODate, type ISODate } from './dates'

/** e.g. "lunes, 30 de noviembre" */
export function formatLongDate(date: ISODate): string {
  return format(parseISODate(date), "EEEE, d 'de' MMMM", { locale: es })
}
