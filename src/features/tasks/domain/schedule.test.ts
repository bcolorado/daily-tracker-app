import { describe, expect, it } from 'vitest'
import {
  isTaskScheduledOn,
  matchWeekdayPreset,
  scheduleVersionOn,
  sortWeekdays,
} from './schedule'
import type { Task } from './types'

// 2026-11-30 is a Monday.
const MONDAY = '2026-11-30'
const TUESDAY = '2026-12-01'
const SATURDAY = '2026-12-05'

function recurring(overrides: Partial<Task> = {}): Task {
  return {
    id: 't1',
    title: 'Leer',
    description: null,
    emoji: '📚',
    color: 'indigo',
    type: 'recurring',
    daysOfWeek: [1, 2, 3, 4, 5],
    targetDate: null,
    startDate: '2026-11-01',
    archivedAt: null,
    sortOrder: 0,
    createdAt: '2026-11-01T12:00:00Z',
    schedules: [{ effectiveFrom: '2026-11-01', daysOfWeek: [1, 2, 3, 4, 5] }],
    ...overrides,
  }
}

describe('isTaskScheduledOn', () => {
  it('uses the weekly schedule for recurring tasks', () => {
    const task = recurring()
    expect(isTaskScheduledOn(task, MONDAY)).toBe(true)
    expect(isTaskScheduledOn(task, SATURDAY)).toBe(false)
  })

  it('is never scheduled before the start date', () => {
    const task = recurring({
      startDate: TUESDAY,
      schedules: [{ effectiveFrom: TUESDAY, daysOfWeek: [1, 2, 3, 4, 5, 6, 7] }],
    })
    expect(isTaskScheduledOn(task, MONDAY)).toBe(false)
    expect(isTaskScheduledOn(task, TUESDAY)).toBe(true)
  })

  it('keeps past days on the schedule they had (versioned schedules)', () => {
    const task = recurring({
      daysOfWeek: [6, 7],
      schedules: [
        { effectiveFrom: '2026-11-01', daysOfWeek: [1, 2, 3, 4, 5] },
        { effectiveFrom: TUESDAY, daysOfWeek: [6, 7] },
      ],
    })
    expect(isTaskScheduledOn(task, MONDAY)).toBe(true)
    expect(isTaskScheduledOn(task, TUESDAY)).toBe(false)
    expect(isTaskScheduledOn(task, SATURDAY)).toBe(true)
  })

  it('treats an empty version (archived) as not scheduled', () => {
    const task = recurring({
      schedules: [
        { effectiveFrom: '2026-11-01', daysOfWeek: [1, 2, 3, 4, 5] },
        { effectiveFrom: TUESDAY, daysOfWeek: [] },
      ],
    })
    expect(isTaskScheduledOn(task, MONDAY)).toBe(true)
    expect(isTaskScheduledOn(task, TUESDAY)).toBe(false)
  })

  it('schedules one-time tasks only on their target date', () => {
    const task = recurring({
      type: 'one_time',
      daysOfWeek: null,
      targetDate: TUESDAY,
      startDate: TUESDAY,
      schedules: [],
    })
    expect(isTaskScheduledOn(task, MONDAY)).toBe(false)
    expect(isTaskScheduledOn(task, TUESDAY)).toBe(true)
  })
})

describe('scheduleVersionOn', () => {
  it('returns undefined before the first version', () => {
    expect(scheduleVersionOn([{ effectiveFrom: TUESDAY, daysOfWeek: [1] }], MONDAY)).toBe(
      undefined,
    )
  })
})

describe('weekday helpers', () => {
  it('recognizes presets regardless of order', () => {
    expect(matchWeekdayPreset([7, 1, 2, 3, 4, 5, 6])).toBe('daily')
    expect(matchWeekdayPreset([5, 4, 3, 2, 1])).toBe('weekdays')
    expect(matchWeekdayPreset([6, 7])).toBe('weekends')
    expect(matchWeekdayPreset([1, 3, 5])).toBe(null)
  })

  it('sorts and de-duplicates', () => {
    expect(sortWeekdays([5, 1, 5, 3])).toEqual([1, 3, 5])
  })
})
