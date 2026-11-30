import { describe, expect, it } from 'vitest'
import { firstTaskDate, summarizeDays } from './history'
import type { Task } from './types'

const TZ = 'America/Bogota'

function task(id: string, overrides: Partial<Task> = {}): Task {
  return {
    id,
    title: id,
    description: null,
    emoji: '✅',
    color: 'indigo',
    type: 'recurring',
    daysOfWeek: [1, 2, 3, 4, 5, 6, 7],
    targetDate: null,
    startDate: '2026-11-27',
    archivedAt: null,
    sortOrder: 0,
    createdAt: '2026-11-27T12:00:00Z',
    schedules: [{ effectiveFrom: '2026-11-27', daysOfWeek: [1, 2, 3, 4, 5, 6, 7] }],
    ...overrides,
  }
}

describe('summarizeDays', () => {
  it('counts due and done tasks per day, honoring start and archive dates', () => {
    const tasks = [
      task('a'),
      // Archived on Nov 29 (Bogotá): due on 27 and 28 only.
      task('b', { archivedAt: '2026-11-29T15:00:00Z' }),
    ]
    const completions = [
      { taskId: 'a', date: '2026-11-27' },
      { taskId: 'b', date: '2026-11-27' },
      { taskId: 'a', date: '2026-11-29' },
    ]
    expect(
      summarizeDays({
        tasks,
        completions,
        from: '2026-11-26',
        to: '2026-11-30',
        timeZone: TZ,
      }),
    ).toEqual([
      { date: '2026-11-26', total: 0, done: 0 },
      { date: '2026-11-27', total: 2, done: 2 },
      { date: '2026-11-28', total: 2, done: 0 },
      { date: '2026-11-29', total: 1, done: 1 },
      { date: '2026-11-30', total: 1, done: 0 },
    ])
  })
})

describe('firstTaskDate', () => {
  it('returns the earliest start date', () => {
    expect(
      firstTaskDate([{ startDate: '2026-11-10' }, { startDate: '2026-10-05' }]),
    ).toBe('2026-10-05')
    expect(firstTaskDate([])).toBeNull()
  })
})
