import { Monitor, Moon, Sun, type LucideIcon } from 'lucide-react'
import { motion } from 'motion/react'
import { cn } from '@/shared/lib/cn'
import type { ThemePreference } from '@/shared/theme/theme'
import { useTheme } from '@/shared/theme/useTheme'

const OPTIONS: readonly { value: ThemePreference; label: string; Icon: LucideIcon }[] = [
  { value: 'light', label: 'Claro', Icon: Sun },
  { value: 'dark', label: 'Oscuro', Icon: Moon },
  { value: 'system', label: 'Sistema', Icon: Monitor },
]

export function ThemeSelector() {
  const { preference, setPreference } = useTheme()

  return (
    <fieldset>
      <legend className="mb-3 text-sm font-medium">Tema</legend>
      <div className="grid grid-cols-3 gap-1 rounded-2xl bg-surface-muted p-1">
        {OPTIONS.map(({ value, label, Icon }) => {
          const checked = preference === value
          return (
            <label
              key={value}
              className={cn(
                'relative flex min-h-11 cursor-pointer items-center justify-center rounded-xl text-sm font-semibold transition-colors',
                'has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-primary',
                checked ? 'text-fg' : 'text-muted hover:text-fg',
              )}
            >
              <input
                type="radio"
                name="theme"
                value={value}
                checked={checked}
                onChange={() => setPreference(value)}
                className="sr-only"
              />
              {checked && (
                <motion.span
                  layoutId="theme-selector-pill"
                  className="absolute inset-0 rounded-xl bg-surface shadow-card"
                  transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                  aria-hidden
                />
              )}
              <span className="relative flex items-center gap-2">
                <Icon className="size-4" aria-hidden />
                {label}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
