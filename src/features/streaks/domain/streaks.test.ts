import { describe, expect, it } from 'vitest'
import { archivedOn } from '@/features/tasks/domain/schedule'
import type { Completion, Task } from '@/features/tasks/domain/types'
import type { ISODate } from '@/shared/lib/dates'
import { computeStreaks, EMPTY_STREAK, streakFromStatuses } from './streaks'

// 2026-11-30 is a Monday.
const TODAY = '2026-11-30'
const TZ = 'America/Bogota'
const DAILY = [1, 2, 3, 4, 5, 6, 7] as const

function task(id: string, overrides: Partial<Task> = {}): Task {
  return {
    id,
    title: id,
    description: null,
    emoji: '✅',
    color: 'indigo',
    type: 'recurring',
    daysOfWeek: [...DAILY],
    targetDate: null,
    startDate: '2026-11-26',
    archivedAt: null,
    sortOrder: 0,
    createdAt: '2026-11-26T12:00:00Z',
    schedules: [{ effectiveFrom: '2026-11-26', daysOfWeek: [...DAILY] }],
    ...overrides,
  }
}

function done(taskId: string, ...dates: ISODate[]): Completion[] {
  return dates.map((date) => ({ taskId, date }))
}

function streaks(tasks: Task[], completions: Completion[]) {
  return computeStreaks({ tasks, completions, today: TODAY, timeZone: TZ })
}

describe('streakFromStatuses', () => {
  it('returns an empty streak without history', () => {
    expect(streakFromStatuses([])).toEqual(EMPTY_STREAK)
  })

  it('skips neutral days and keeps the streak while today is pending', () => {
    expect(streakFromStatuses(['done', 'neutral', 'done', 'pending'])).toEqual({
      current: 2,
      best: 2,
      extendedToday: false,
      pendingToday: true,
    })
  })

  it('resets on a missed day but remembers the best run', () => {
    expect(streakFromStatuses(['done', 'done', 'done', 'missed', 'done'])).toEqual({
      current: 1,
      best: 3,
      extendedToday: true,
      pendingToday: false,
    })
  })
})

describe('computeStreaks', () => {
  it('counts consecutive completed days and does not break on a pending today', () => {
    const result = streaks(
      [task('a')],
      done('a', '2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29'),
    )
    expect(result.byTask.get('a')).toEqual({
      current: 4,
      best: 4,
      extendedToday: false,
      pendingToday: true,
    })
  })

  it('includes today once it is completed', () => {
    const result = streaks(
      [task('a')],
      done('a', '2026-11-27', '2026-11-28', '2026-11-29', TODAY),
    )
    expect(result.byTask.get('a')).toMatchObject({ current: 4, extendedToday: true })
  })

  it('breaks the streak on a missed scheduled day', () => {
    const result = streaks(
      [task('a')],
      done('a', '2026-11-26', '2026-11-27', '2026-11-29'),
    )
    expect(result.byTask.get('a')).toMatchObject({ current: 1, best: 2 })
  })

  it('treats days the task is not scheduled as neutral', () => {
    const weekdays = task('a', {
      daysOfWeek: [1, 2, 3, 4, 5],
      schedules: [{ effectiveFrom: '2026-11-26', daysOfWeek: [1, 2, 3, 4, 5] }],
    })
    // Thu, Fri, (weekend), Mon
    const result = streaks([weekdays], done('a', '2026-11-26', '2026-11-27', TODAY))
    expect(result.byTask.get('a')).toMatchObject({ current: 3, extendedToday: true })
  })

  it('honors the schedule history', () => {
    const changed = task('a', {
      daysOfWeek: [1],
      schedules: [
        { effectiveFrom: '2026-11-26', daysOfWeek: [...DAILY] },
        { effectiveFrom: '2026-11-28', daysOfWeek: [1] },
      ],
    })
    const result = streaks([changed], done('a', '2026-11-26', '2026-11-27'))
    expect(result.byTask.get('a')).toMatchObject({ current: 2, pendingToday: true })
  })

  it('does not compute task streaks for one-time tasks', () => {
    const once = task('once', {
      type: 'one_time',
      daysOfWeek: null,
      targetDate: '2026-11-28',
      startDate: '2026-11-28',
      schedules: [],
    })
    expect(streaks([once], []).byTask.has('once')).toBe(false)
  })

  describe('perfect days', () => {
    it('counts days where every due task was done', () => {
      const result = streaks(
        [task('a'), task('b')],
        [
          ...done('a', '2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29'),
          ...done('b', '2026-11-27', '2026-11-28', '2026-11-29'),
        ],
      )
      expect(result.perfectDays).toEqual({
        current: 3,
        best: 3,
        extendedToday: false,
        pendingToday: true,
      })
    })

    it('extends the streak once today is complete', () => {
      const result = streaks([task('a')], done('a', '2026-11-29', TODAY))
      expect(result.perfectDays).toMatchObject({ current: 2, extendedToday: true })
    })

    it('ignores days with nothing due', () => {
      const weekends = task('a', {
        daysOfWeek: [6, 7],
        schedules: [{ effectiveFrom: '2026-11-26', daysOfWeek: [6, 7] }],
      })
      const result = streaks([weekends], done('a', '2026-11-28', '2026-11-29'))
      // Monday has nothing due: neutral, not pending.
      expect(result.perfectDays).toEqual({
        current: 2,
        best: 2,
        extendedToday: false,
        pendingToday: false,
      })
    })

    it('includes one-time tasks on their date', () => {
      const once = task('once', {
        type: 'one_time',
        daysOfWeek: null,
        targetDate: '2026-11-28',
        startDate: '2026-11-28',
        schedules: [],
      })
      const result = streaks(
        [task('a'), once],
        done('a', '2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29'),
      )
      expect(result.perfectDays).toMatchObject({ current: 1, best: 2 })
    })

    it('stops requiring a task from the day it was archived (in the user time zone)', () => {
      // 2026-11-29T03:00Z is still Nov 28 in Bogotá.
      const archived = task('b', { archivedAt: '2026-11-29T03:00:00Z' })
      const result = streaks(
        [task('a'), archived],
        [
          ...done('a', '2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29'),
          ...done('b', '2026-11-26', '2026-11-27'),
        ],
      )
      expect(result.perfectDays).toMatchObject({ current: 4, pendingToday: true })
    })

    it('is empty without tasks', () => {
      expect(streaks([], []).perfectDays).toEqual(EMPTY_STREAK)
    })
  })
})

describe('archivedOn', () => {
  it('converts the archive timestamp to a date in the given time zone', () => {
    expect(archivedOn({ archivedAt: '2026-11-29T03:00:00Z' }, TZ)).toBe('2026-11-28')
    expect(archivedOn({ archivedAt: null }, TZ)).toBeNull()
  })
})
