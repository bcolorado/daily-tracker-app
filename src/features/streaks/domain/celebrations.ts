import type { Streak } from './streaks'

export const STREAK_MILESTONES = [3, 7, 14, 30, 50, 100] as const

/** 3, 7, 14, 30, 50, 100 and then every 100 days. */
export function isStreakMilestone(days: number): boolean {
  return (
    (STREAK_MILESTONES as readonly number[]).includes(days) ||
    (days > 100 && days % 100 === 0)
  )
}

export type Celebration =
  | { kind: 'perfect-day'; streak: number; milestone: boolean }
  | { kind: 'task-milestone'; taskTitle: string; streak: number }

export interface CompletionContext {
  taskTitle: string
  /** Streak of the task before checking it (undefined for one-time tasks). */
  taskStreak: Streak | undefined
  /** Today's progress before checking the task. */
  dayDone: number
  dayTotal: number
  perfectDays: Streak
}

/**
 * What to celebrate when a pending task is checked today.
 * A perfect day wins over a single-task milestone so only one celebration shows.
 */
export function celebrationOnComplete({
  taskTitle,
  taskStreak,
  dayDone,
  dayTotal,
  perfectDays,
}: CompletionContext): Celebration | null {
  if (dayDone + 1 === dayTotal) {
    const streak = perfectDays.current + 1
    return { kind: 'perfect-day', streak, milestone: isStreakMilestone(streak) }
  }
  if (taskStreak) {
    const streak = taskStreak.current + 1
    if (isStreakMilestone(streak)) return { kind: 'task-milestone', taskTitle, streak }
  }
  return null
}
