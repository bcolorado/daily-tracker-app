import { useId } from 'react'
import { cn } from '@/shared/lib/cn'

const EMOJIS = [
  '✅', '💧', '🏃', '🧘', '📚', '💪', '🥗', '😴', '🦷', '💊',
  '🧹', '✍️', '🎯', '🎸', '🧠', '🚶', '🚴', '🏋️', '🍎', '☀️',
  '🌱', '💻', '📵', '🙏', '🐶', '💰', '🎨', '🛏️', '🚿', '📞',
] // prettier-ignore

interface EmojiPickerProps {
  value: string
  onChange: (emoji: string) => void
}

export function EmojiPicker({ value, onChange }: EmojiPickerProps) {
  const name = useId()
  // Keep a custom emoji (e.g. from seed data) selectable.
  const options = EMOJIS.includes(value) ? EMOJIS : [value, ...EMOJIS]

  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">Icono</legend>
      <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-10">
        {options.map((emoji) => {
          const checked = emoji === value
          return (
            <label
              key={emoji}
              className={cn(
                'grid aspect-square min-h-11 cursor-pointer place-items-center rounded-2xl text-2xl transition',
                'has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-primary',
                checked
                  ? 'bg-primary-soft ring-2 ring-primary'
                  : 'hover:bg-surface-muted',
              )}
            >
              <input
                type="radio"
                name={name}
                value={emoji}
                checked={checked}
                onChange={() => onChange(emoji)}
                className="sr-only"
              />
              <span>{emoji}</span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
