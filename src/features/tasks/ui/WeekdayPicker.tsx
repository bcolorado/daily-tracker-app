import { useId } from 'react'
import { cn } from '@/shared/lib/cn'
import type { IsoWeekday } from '@/shared/lib/dates'
import {
  matchWeekdayPreset,
  sortWeekdays,
  weekdaysForPreset,
  type WeekdayPreset,
} from '../domain/schedule'
import { WEEKDAYS } from '../domain/types'
import { PRESET_LABELS, WEEKDAY_LABELS } from './scheduleLabels'

interface WeekdayPickerProps {
  value: readonly IsoWeekday[]
  onChange: (days: IsoWeekday[]) => void
  error?: string
  hint?: string
}

const PRESETS: readonly WeekdayPreset[] = ['daily', 'weekdays', 'weekends']

export function WeekdayPicker({ value, onChange, error, hint }: WeekdayPickerProps) {
  const messageId = useId()
  const selected = new Set(value)
  const activePreset = matchWeekdayPreset(value)
  const message = error ?? hint

  const toggle = (day: IsoWeekday) => {
    const next = new Set(selected)
    if (next.has(day)) next.delete(day)
    else next.add(day)
    onChange(sortWeekdays([...next]))
  }

  return (
    <fieldset aria-describedby={message ? messageId : undefined}>
      <legend className="mb-1.5 text-sm font-medium">¿Qué días?</legend>

      <div className="mb-3 flex flex-wrap gap-2">
        {PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            aria-pressed={activePreset === preset}
            onClick={() => onChange(weekdaysForPreset(preset))}
            className={cn(
              'min-h-11 rounded-full px-4 text-sm font-semibold transition-colors',
              activePreset === preset
                ? 'bg-primary-soft text-primary'
                : 'bg-surface-muted text-muted hover:text-fg',
            )}
          >
            {PRESET_LABELS[preset]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {WEEKDAYS.map((day) => {
          const isOn = selected.has(day)
          return (
            <button
              key={day}
              type="button"
              aria-pressed={isOn}
              aria-label={WEEKDAY_LABELS[day].long}
              onClick={() => toggle(day)}
              className={cn(
                'aspect-square min-h-11 rounded-2xl text-sm font-bold transition',
                isOn
                  ? 'bg-primary text-primary-fg shadow-card'
                  : 'bg-surface-muted text-muted hover:text-fg',
              )}
            >
              {WEEKDAY_LABELS[day].short}
            </button>
          )
        })}
      </div>

      {message && (
        <p
          id={messageId}
          className={cn('mt-1.5 text-sm', error ? 'text-danger' : 'text-muted')}
        >
          {message}
        </p>
      )}
    </fieldset>
  )
}
