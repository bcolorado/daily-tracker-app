import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import {
  addDaysISO,
  parseISODate,
  type ISODate,
  type IsoWeekday,
} from '@/shared/lib/dates'
import { matchWeekdayPreset, sortWeekdays, type WeekdayPreset } from '../domain/schedule'
import type { Task } from '../domain/types'

export const WEEKDAY_LABELS: Record<
  IsoWeekday,
  { short: string; abbr: string; long: string }
> = {
  1: { short: 'L', abbr: 'Lun', long: 'Lunes' },
  2: { short: 'M', abbr: 'Mar', long: 'Martes' },
  3: { short: 'X', abbr: 'Mié', long: 'Miércoles' },
  4: { short: 'J', abbr: 'Jue', long: 'Jueves' },
  5: { short: 'V', abbr: 'Vie', long: 'Viernes' },
  6: { short: 'S', abbr: 'Sáb', long: 'Sábado' },
  7: { short: 'D', abbr: 'Dom', long: 'Domingo' },
}

export const PRESET_LABELS: Record<WeekdayPreset, string> = {
  daily: 'Todos los días',
  weekdays: 'Entre semana',
  weekends: 'Fines de semana',
}

export function describeWeekdays(days: readonly IsoWeekday[]): string {
  const preset = matchWeekdayPreset(days)
  if (preset) return PRESET_LABELS[preset]
  return sortWeekdays(days)
    .map((day) => WEEKDAY_LABELS[day].abbr)
    .join(' · ')
}

export function describeDate(date: ISODate, today: ISODate): string {
  if (date === today) return 'Hoy'
  if (date === addDaysISO(today, 1)) return 'Mañana'
  if (date === addDaysISO(today, -1)) return 'Ayer'
  return format(parseISODate(date), "EEE d 'de' MMM", { locale: es })
}

/** e.g. "Entre semana", "Lun · Mié · Vie" or "Una vez · Mañana". */
export function describeSchedule(task: Task, today: ISODate): string {
  if (task.type === 'one_time') {
    return `Una vez · ${task.targetDate ? describeDate(task.targetDate, today) : ''}`
  }
  return describeWeekdays(task.daysOfWeek ?? [])
}
