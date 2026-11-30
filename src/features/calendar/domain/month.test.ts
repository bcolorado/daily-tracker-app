import { describe, expect, it } from 'vitest'
import { addMonthsISO, heatLevel, lastDayOfMonth, monthOf, monthWeeks } from './month'

describe('month helpers', () => {
  it('finds the first and last day of a month', () => {
    expect(monthOf('2026-11-30')).toBe('2026-11-01')
    expect(lastDayOfMonth('2026-02-01')).toBe('2026-02-28')
    expect(lastDayOfMonth('2028-02-01')).toBe('2028-02-29')
  })

  it('adds months across years', () => {
    expect(addMonthsISO('2026-12-01', 1)).toBe('2027-01-01')
    expect(addMonthsISO('2026-01-01', -1)).toBe('2025-12-01')
  })

  it('builds a Monday-first grid padded with nulls', () => {
    // November 2026 starts on a Sunday and ends on a Monday.
    const weeks = monthWeeks('2026-11-01')
    expect(weeks).toHaveLength(6)
    expect(weeks[0]).toEqual([null, null, null, null, null, null, '2026-11-01'])
    expect(weeks[5]).toEqual(['2026-11-30', null, null, null, null, null, null])
    expect(weeks.every((week) => week.length === 7)).toBe(true)
  })
})

describe('heatLevel', () => {
  const today = '2026-11-30'
  const day = (date: string, done: number, total: number) => ({ date, done, total })

  it.each([
    [day('2026-12-01', 0, 0), 'future'],
    [day('2026-12-01', 0, 3), 'planned'],
    [day('2026-11-29', 0, 0), 'free'],
    [day('2026-11-29', 0, 3), 'none'],
    [day('2026-11-29', 1, 3), 'low'],
    [day('2026-11-29', 2, 3), 'mid'],
    [day('2026-11-29', 3, 3), 'perfect'],
    [day(today, 1, 2), 'mid'],
  ] as const)('%o -> %s', (summary, level) => {
    expect(heatLevel(summary, today)).toBe(level)
  })
})
