import type { LucideIcon } from 'lucide-react'
import { motion } from 'motion/react'
import { useId } from 'react'
import { cn } from '@/shared/lib/cn'

export interface SegmentedOption<T extends string> {
  value: T
  label: string
  Icon?: LucideIcon
}

interface SegmentedControlProps<T extends string> {
  legend: string
  options: readonly SegmentedOption<T>[]
  value: T
  onChange: (value: T) => void
  disabled?: boolean
  hint?: string
}

/** Radio group styled as a segmented control. */
export function SegmentedControl<T extends string>({
  legend,
  options,
  value,
  onChange,
  disabled = false,
  hint,
}: SegmentedControlProps<T>) {
  const id = useId()

  return (
    <fieldset disabled={disabled} aria-describedby={hint ? `${id}-hint` : undefined}>
      <legend className="mb-1.5 text-sm font-medium">{legend}</legend>
      <div
        className="grid gap-1 rounded-2xl bg-surface-muted p-1"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        {options.map(({ value: optionValue, label, Icon }) => {
          const checked = value === optionValue
          return (
            <label
              key={optionValue}
              className={cn(
                'relative flex min-h-11 items-center justify-center rounded-xl px-2 text-sm font-semibold transition-colors',
                'has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-primary',
                disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
                checked ? 'text-fg' : 'text-muted hover:text-fg',
              )}
            >
              <input
                type="radio"
                name={id}
                value={optionValue}
                checked={checked}
                onChange={() => onChange(optionValue)}
                className="sr-only"
              />
              {checked && (
                <motion.span
                  layoutId={`${id}-pill`}
                  className="absolute inset-0 rounded-xl bg-surface shadow-card"
                  transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                  aria-hidden
                />
              )}
              <span className="relative flex items-center gap-2">
                {Icon && <Icon className="size-4" aria-hidden />}
                {label}
              </span>
            </label>
          )
        })}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      )}
    </fieldset>
  )
}
