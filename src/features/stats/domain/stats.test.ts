import { describe, expect, it } from 'vitest'
import type { Completion, Task } from '@/features/tasks/domain/types'
import { buildStats, completionRate, countPerfectDays } from './stats'

const TODAY = '2026-11-30'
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

describe('completionRate', () => {
  it('leaves out pending tasks of today', () => {
    const days = [
      { date: '2026-11-29', total: 2, done: 1 },
      { date: TODAY, total: 2, done: 1 },
    ]
    expect(completionRate(days, TODAY)).toEqual({ done: 2, due: 3, rate: 2 / 3 })
  })

  it('has no rate when nothing was due', () => {
    expect(completionRate([{ date: TODAY, total: 2, done: 0 }], TODAY)).toEqual({
      done: 0,
      due: 0,
      rate: null,
    })
  })
})

describe('countPerfectDays', () => {
  it('counts days with every due task done, ignoring free days', () => {
    expect(
      countPerfectDays([
        { date: '2026-11-27', total: 2, done: 2 },
        { date: '2026-11-28', total: 2, done: 1 },
        { date: '2026-11-29', total: 0, done: 0 },
      ]),
    ).toBe(1)
  })
})

describe('buildStats', () => {
  const completions: Completion[] = [
    { taskId: 'a', date: '2026-11-27' },
    { taskId: 'b', date: '2026-11-27' },
    { taskId: 'a', date: '2026-11-28' },
    { taskId: 'a', date: '2026-11-29' },
    { taskId: 'b', date: '2026-11-29' },
  ]

  it('summarizes the last week, rates and totals', () => {
    const stats = buildStats({
      tasks: [task('a'), task('b'), task('old', { archivedAt: '2026-11-28T15:00:00Z' })],
      completions,
      today: TODAY,
      timeZone: TZ,
    })

    expect(stats.week).toHaveLength(7)
    expect(stats.week.at(-1)).toEqual({ date: TODAY, total: 2, done: 0 })
    // 27: a,b,old due (old missed) | 28: a,b due | 29: a,b due | today pending
    expect(stats.weekRate).toEqual({ done: 5, due: 7, rate: 5 / 7 })
    expect(stats.perfectDays).toBe(1)
    expect(stats.completions).toBe(5)
    expect(stats.byTask.map(({ task, rate }) => [task.id, rate.rate])).toEqual([
      ['a', 1],
      ['b', 2 / 3],
    ])
  })

  it('handles having no tasks', () => {
    const stats = buildStats({ tasks: [], completions: [], today: TODAY, timeZone: TZ })
    expect(stats.weekRate.rate).toBeNull()
    expect(stats.perfectDays).toBe(0)
    expect(stats.byTask).toEqual([])
  })
})
