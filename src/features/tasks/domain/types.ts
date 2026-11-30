import type { ISODate, IsoWeekday } from '@/shared/lib/dates'

export const TASK_TYPES = ['recurring', 'one_time'] as const
export type TaskType = (typeof TASK_TYPES)[number]

export const TASK_COLORS = [
  'slate',
  'red',
  'orange',
  'amber',
  'green',
  'teal',
  'sky',
  'indigo',
  'violet',
  'pink',
] as const
export type TaskColor = (typeof TASK_COLORS)[number]

export const DEFAULT_TASK_COLOR: TaskColor = 'indigo'

export const WEEKDAYS: readonly IsoWeekday[] = [1, 2, 3, 4, 5, 6, 7]

/** A version of a recurring task's weekly schedule, valid from `effectiveFrom` onward. */
export interface TaskScheduleVersion {
  effectiveFrom: ISODate
  daysOfWeek: IsoWeekday[]
}

export interface Task {
  id: string
  title: string
  description: string | null
  emoji: string
  color: TaskColor
  type: TaskType
  /** Current weekly schedule (recurring tasks only). */
  daysOfWeek: IsoWeekday[] | null
  /** The only day a one-time task is scheduled. */
  targetDate: ISODate | null
  startDate: ISODate
  archivedAt: string | null
  sortOrder: number
  createdAt: string
  /** Schedule history, oldest first (recurring tasks only). */
  schedules: TaskScheduleVersion[]
}

/** Fields the user can set when creating or editing a task. */
export type TaskInput = {
  title: string
  description: string | null
  emoji: string
  color: TaskColor
} & (
  | { type: 'recurring'; daysOfWeek: IsoWeekday[]; targetDate: null }
  | { type: 'one_time'; daysOfWeek: null; targetDate: ISODate }
)

export interface Completion {
  taskId: string
  date: ISODate
}

export function isTaskColor(value: string): value is TaskColor {
  return (TASK_COLORS as readonly string[]).includes(value)
}

export function isIsoWeekday(value: number): value is IsoWeekday {
  return Number.isInteger(value) && value >= 1 && value <= 7
}
