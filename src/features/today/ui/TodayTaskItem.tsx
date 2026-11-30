import { Check } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import type { Streak } from '@/features/streaks/domain/streaks'
import { StreakBadge } from '@/features/streaks/ui/StreakBadge'
import { TaskEmoji } from '@/features/tasks/ui/TaskEmoji'
import { TASK_COLOR_STYLES } from '@/features/tasks/ui/taskColors'
import { cn } from '@/shared/lib/cn'
import type { ChecklistItem } from '../domain/checklist'

interface TodayTaskItemProps {
  item: ChecklistItem
  streak: Streak | undefined
  onToggle: () => void
}

export function TodayTaskItem({ item, streak, onToggle }: TodayTaskItemProps) {
  const { task, done } = item
  const color = TASK_COLOR_STYLES[task.color]

  return (
    <motion.button
      type="button"
      role="checkbox"
      aria-checked={done}
      onClick={onToggle}
      whileTap={{ scale: 0.98 }}
      className={cn(
        'flex min-h-18 w-full items-center gap-4 rounded-3xl border border-border/60 bg-surface p-3 pr-4 text-left shadow-card transition-colors',
        done && 'shadow-none',
      )}
    >
      <TaskEmoji
        emoji={task.emoji}
        color={task.color}
        className={cn(done && 'opacity-60')}
      />
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            'block truncate font-semibold transition-colors',
            done && 'text-muted line-through decoration-2',
          )}
        >
          {task.title}
        </span>
        {task.description && (
          <span className="block truncate text-sm text-muted">{task.description}</span>
        )}
      </span>
      <StreakBadge streak={streak} />
      <span
        aria-hidden
        className={cn(
          'grid size-8 shrink-0 place-items-center rounded-full border-2 text-white transition-colors',
          done ? cn(color.solid, 'border-transparent') : color.border,
        )}
      >
        <AnimatePresence initial={false}>
          {done && (
            <motion.span
              initial={{ scale: 0, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0 }}
              transition={{ type: 'spring', stiffness: 600, damping: 22 }}
            >
              <Check className="size-5" strokeWidth={3} />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </motion.button>
  )
}
