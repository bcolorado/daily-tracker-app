import { Check } from 'lucide-react'
import { useId } from 'react'
import { cn } from '@/shared/lib/cn'
import { TASK_COLORS, type TaskColor } from '../domain/types'
import { TASK_COLOR_STYLES } from './taskColors'

interface ColorPickerProps {
  value: TaskColor
  onChange: (color: TaskColor) => void
}

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  const name = useId()

  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">Color</legend>
      <div className="flex flex-wrap gap-2">
        {TASK_COLORS.map((color) => {
          const checked = color === value
          const style = TASK_COLOR_STYLES[color]
          return (
            <label
              key={color}
              title={style.label}
              className={cn(
                'grid size-11 cursor-pointer place-items-center rounded-full text-white transition',
                'has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-primary has-[input:focus-visible]:ring-offset-2 has-[input:focus-visible]:ring-offset-surface',
                style.solid,
                checked && 'scale-110 shadow-card',
              )}
            >
              <input
                type="radio"
                name={name}
                value={color}
                checked={checked}
                onChange={() => onChange(color)}
                className="sr-only"
              />
              <span className="sr-only">{style.label}</span>
              {checked && <Check className="size-5" strokeWidth={3} aria-hidden />}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
