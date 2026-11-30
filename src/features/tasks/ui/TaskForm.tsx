import { zodResolver } from '@hookform/resolvers/zod'
import { CalendarCheck, Repeat } from 'lucide-react'
import { useMemo } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import type { ISODate } from '@/shared/lib/dates'
import { getErrorMessage } from '@/shared/lib/errors'
import { Button } from '@/shared/ui/Button'
import { ErrorAlert } from '@/shared/ui/ErrorAlert'
import { SegmentedControl, type SegmentedOption } from '@/shared/ui/SegmentedControl'
import { TextAreaField } from '@/shared/ui/TextAreaField'
import { TextField } from '@/shared/ui/TextField'
import {
  createTaskFormSchema,
  TASK_DESCRIPTION_MAX_LENGTH,
  TASK_TITLE_MAX_LENGTH,
  taskFormDefaults,
  toTaskInput,
  type TaskFormInput,
  type TaskFormValues,
} from '../domain/taskForm'
import type { Task, TaskInput, TaskType } from '../domain/types'
import { ColorPicker } from './ColorPicker'
import { EmojiPicker } from './EmojiPicker'
import { WeekdayPicker } from './WeekdayPicker'

const TYPE_OPTIONS: readonly SegmentedOption<TaskType>[] = [
  { value: 'recurring', label: 'Se repite', Icon: Repeat },
  { value: 'one_time', label: 'Una vez', Icon: CalendarCheck },
]

interface TaskFormProps {
  today: ISODate
  /** Present when editing. */
  task?: Task
  submitLabel: string
  isSubmitting: boolean
  error: Error | null
  onSubmit: (input: TaskInput) => void
}

export function TaskForm({
  today,
  task,
  submitLabel,
  isSubmitting,
  error,
  onSubmit,
}: TaskFormProps) {
  const isEditing = task !== undefined
  const originalTargetDate = task?.targetDate ?? null
  const isDateLocked = originalTargetDate !== null && originalTargetDate < today

  const schema = useMemo(
    () => createTaskFormSchema({ today, originalTargetDate }),
    [today, originalTargetDate],
  )
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<TaskFormInput, unknown, TaskFormValues>({
    resolver: zodResolver(schema),
    defaultValues: taskFormDefaults(today, task),
  })
  const type = useWatch({ control, name: 'type' })

  return (
    <form
      onSubmit={handleSubmit((values) => onSubmit(toTaskInput(values)))}
      noValidate
      className="space-y-6"
    >
      {error && <ErrorAlert message={getErrorMessage(error)} />}

      <TextField
        label="Nombre"
        placeholder="Ej. Leer 20 minutos"
        maxLength={TASK_TITLE_MAX_LENGTH}
        autoComplete="off"
        autoFocus={!isEditing}
        error={errors.title?.message}
        {...register('title')}
      />

      <Controller
        name="type"
        control={control}
        render={({ field }) => (
          <SegmentedControl
            legend="Frecuencia"
            options={TYPE_OPTIONS}
            value={field.value}
            onChange={field.onChange}
            disabled={isEditing}
            hint={isEditing ? 'El tipo de una tarea no se puede cambiar.' : undefined}
          />
        )}
      />

      {type === 'recurring' ? (
        <Controller
          name="daysOfWeek"
          control={control}
          render={({ field, fieldState }) => (
            <WeekdayPicker
              value={field.value}
              onChange={field.onChange}
              error={fieldState.error?.message}
              hint={
                isEditing
                  ? 'Los cambios aplican desde hoy. Tus días anteriores no cambian.'
                  : undefined
              }
            />
          )}
        />
      ) : (
        <TextField
          label="Fecha"
          type="date"
          min={isDateLocked ? undefined : today}
          readOnly={isDateLocked}
          hint={isDateLocked ? 'Esta fecha ya pasó y no se puede cambiar.' : undefined}
          error={errors.targetDate?.message}
          {...register('targetDate')}
        />
      )}

      <Controller
        name="emoji"
        control={control}
        render={({ field }) => (
          <EmojiPicker value={field.value} onChange={field.onChange} />
        )}
      />

      <Controller
        name="color"
        control={control}
        render={({ field }) => (
          <ColorPicker value={field.value} onChange={field.onChange} />
        )}
      />

      <TextAreaField
        label="Descripción (opcional)"
        placeholder="Un detalle o recordatorio"
        maxLength={TASK_DESCRIPTION_MAX_LENGTH}
        error={errors.description?.message}
        {...register('description')}
      />

      <Button type="submit" size="lg" fullWidth loading={isSubmitting}>
        {submitLabel}
      </Button>
    </form>
  )
}
