import { z } from 'zod'
import type { ISODate } from '@/shared/lib/dates'
import { sortWeekdays } from './schedule'
import {
  DEFAULT_TASK_COLOR,
  TASK_COLORS,
  TASK_TYPES,
  WEEKDAYS,
  type Task,
  type TaskInput,
} from './types'

export const TASK_TITLE_MAX_LENGTH = 80
export const TASK_DESCRIPTION_MAX_LENGTH = 500
export const DEFAULT_TASK_EMOJI = '✅'

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

interface TaskFormContext {
  today: ISODate
  /** When editing, the saved target date is accepted even if it is already in the past. */
  originalTargetDate?: ISODate | null
}

export function createTaskFormSchema({
  today,
  originalTargetDate = null,
}: TaskFormContext) {
  return z
    .object({
      title: z
        .string()
        .trim()
        .min(1, 'Escribe un nombre para la tarea.')
        .max(TASK_TITLE_MAX_LENGTH, `Máximo ${TASK_TITLE_MAX_LENGTH} caracteres.`),
      description: z
        .string()
        .trim()
        .max(
          TASK_DESCRIPTION_MAX_LENGTH,
          `Máximo ${TASK_DESCRIPTION_MAX_LENGTH} caracteres.`,
        ),
      emoji: z.string().min(1, 'Elige un icono.').max(16),
      color: z.enum(TASK_COLORS),
      type: z.enum(TASK_TYPES),
      daysOfWeek: z.array(z.literal([1, 2, 3, 4, 5, 6, 7])),
      targetDate: z.string(),
    })
    .superRefine((values, ctx) => {
      if (values.type === 'recurring' && values.daysOfWeek.length === 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['daysOfWeek'],
          message: 'Elige al menos un día.',
        })
      }
      if (values.type === 'one_time') {
        if (!ISO_DATE_PATTERN.test(values.targetDate)) {
          ctx.addIssue({
            code: 'custom',
            path: ['targetDate'],
            message: 'Elige una fecha.',
          })
        } else if (
          values.targetDate < today &&
          values.targetDate !== originalTargetDate
        ) {
          ctx.addIssue({
            code: 'custom',
            path: ['targetDate'],
            message: 'La fecha no puede estar en el pasado.',
          })
        }
      }
    })
}

export type TaskFormSchema = ReturnType<typeof createTaskFormSchema>
export type TaskFormInput = z.input<TaskFormSchema>
export type TaskFormValues = z.output<TaskFormSchema>

export function taskFormDefaults(today: ISODate, task?: Task): TaskFormInput {
  if (!task) {
    return {
      title: '',
      description: '',
      emoji: DEFAULT_TASK_EMOJI,
      color: DEFAULT_TASK_COLOR,
      type: 'recurring',
      daysOfWeek: [...WEEKDAYS],
      targetDate: today,
    }
  }
  return {
    title: task.title,
    description: task.description ?? '',
    emoji: task.emoji,
    color: task.color,
    type: task.type,
    daysOfWeek: task.daysOfWeek ?? [...WEEKDAYS],
    targetDate: task.targetDate ?? today,
  }
}

export function toTaskInput(values: TaskFormValues): TaskInput {
  const base = {
    title: values.title,
    description: values.description || null,
    emoji: values.emoji,
    color: values.color,
  }
  return values.type === 'recurring'
    ? {
        ...base,
        type: 'recurring',
        daysOfWeek: sortWeekdays(values.daysOfWeek),
        targetDate: null,
      }
    : { ...base, type: 'one_time', daysOfWeek: null, targetDate: values.targetDate }
}
