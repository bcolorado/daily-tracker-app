import { describe, expect, it } from 'vitest'
import { celebrationOnComplete, isStreakMilestone } from './celebrations'
import { EMPTY_STREAK, type Streak } from './streaks'

const pending = (current: number): Streak => ({
  current,
  best: current,
  extendedToday: false,
  pendingToday: true,
})

describe('isStreakMilestone', () => {
  it.each([3, 7, 14, 30, 50, 100, 200, 300])('%i is a milestone', (days) => {
    expect(isStreakMilestone(days)).toBe(true)
  })

  it.each([0, 1, 2, 4, 15, 99, 150, 250])('%i is not a milestone', (days) => {
    expect(isStreakMilestone(days)).toBe(false)
  })
})

describe('celebrationOnComplete', () => {
  const base = {
    taskTitle: 'Leer',
    taskStreak: pending(0),
    dayDone: 0,
    dayTotal: 3,
    perfectDays: EMPTY_STREAK,
  }

  it('returns nothing for an ordinary check', () => {
    expect(celebrationOnComplete(base)).toBeNull()
  })

  it('celebrates when the task reaches a streak milestone', () => {
    expect(celebrationOnComplete({ ...base, taskStreak: pending(6) })).toEqual({
      kind: 'task-milestone',
      taskTitle: 'Leer',
      streak: 7,
    })
  })

  it('celebrates completing the last task of the day', () => {
    expect(
      celebrationOnComplete({ ...base, dayDone: 2, perfectDays: pending(4) }),
    ).toEqual({ kind: 'perfect-day', streak: 5, milestone: false })
  })

  it('prefers the perfect day and flags perfect-day milestones', () => {
    expect(
      celebrationOnComplete({
        ...base,
        taskStreak: pending(6),
        dayDone: 2,
        perfectDays: pending(29),
      }),
    ).toEqual({ kind: 'perfect-day', streak: 30, milestone: true })
  })

  it('handles one-time tasks without a task streak', () => {
    expect(celebrationOnComplete({ ...base, taskStreak: undefined })).toBeNull()
  })
})
