import { Flame } from 'lucide-react'
import { motion } from 'motion/react'
import { cn } from '@/shared/lib/cn'
import type { Streak } from '../domain/streaks'
import { streakAriaLabel } from './streakLabels'

/** Compact flame + count; lit once today counted. Renders nothing without a streak. */
export function StreakBadge({ streak }: { streak: Streak | undefined }) {
  if (!streak || streak.current === 0) return null
  const lit = streak.extendedToday

  return (
    <span
      role="img"
      aria-label={streakAriaLabel(streak.current)}
      title={streakAriaLabel(streak.current)}
      className={cn(
        'inline-flex shrink-0 items-center gap-0.5 text-sm font-bold tabular-nums transition-colors',
        lit ? 'text-flame' : 'text-muted',
      )}
    >
      <Flame className="size-4" fill={lit ? 'currentColor' : 'none'} aria-hidden />
      <motion.span
        key={streak.current}
        initial={{ y: -6, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 24 }}
        aria-hidden
      >
        {streak.current}
      </motion.span>
    </span>
  )
}
