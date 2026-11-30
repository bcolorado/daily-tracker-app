import { cn } from '@/shared/lib/cn'
import type { TaskColor } from '../domain/types'
import { TASK_COLOR_STYLES } from './taskColors'

interface TaskEmojiProps {
  emoji: string
  color: TaskColor
  className?: string
}

export function TaskEmoji({ emoji, color, className }: TaskEmojiProps) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid size-11 shrink-0 place-items-center rounded-2xl text-2xl',
        TASK_COLOR_STYLES[color].soft,
        className,
      )}
    >
      {emoji}
    </span>
  )
}
