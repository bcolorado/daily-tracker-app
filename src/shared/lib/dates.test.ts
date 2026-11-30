import { describe, expect, it } from 'vitest'
import { addDaysISO, isValidTimeZone, isoWeekday, todayInTimeZone } from './dates'

describe('todayInTimeZone', () => {
  // 2026-12-01 03:30 UTC is still Nov 30 in Bogotá (UTC-5) but Dec 1 in Madrid (UTC+1).
  const instant = new Date('2026-12-01T03:30:00Z')

  it('returns the local calendar date for the given time zone', () => {
    expect(todayInTimeZone('America/Bogota', instant)).toBe('2026-11-30')
    expect(todayInTimeZone('Europe/Madrid', instant)).toBe('2026-12-01')
    expect(todayInTimeZone('UTC', instant)).toBe('2026-12-01')
  })

  it('handles the exact midnight boundary', () => {
    expect(todayInTimeZone('America/Bogota', new Date('2026-12-01T05:00:00Z'))).toBe(
      '2026-12-01',
    )
    expect(todayInTimeZone('America/Bogota', new Date('2026-12-01T04:59:59Z'))).toBe(
      '2026-11-30',
    )
  })
})

describe('isValidTimeZone', () => {
  it('accepts IANA names and rejects garbage', () => {
    expect(isValidTimeZone('America/Bogota')).toBe(true)
    expect(isValidTimeZone('Not/AZone')).toBe(false)
  })
})

describe('addDaysISO', () => {
  it('crosses month and year boundaries', () => {
    expect(addDaysISO('2026-11-30', 1)).toBe('2026-12-01')
    expect(addDaysISO('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDaysISO('2026-03-01', -1)).toBe('2026-02-28')
  })
})

describe('isoWeekday', () => {
  it('uses 1 = Monday and 7 = Sunday', () => {
    expect(isoWeekday('2026-11-30')).toBe(1)
    expect(isoWeekday('2026-12-06')).toBe(7)
  })
})
