import { describe, expect, it } from 'vitest'
import { createTaskFormSchema, taskFormDefaults, toTaskInput } from './taskForm'

const TODAY = '2026-11-30'
const schema = createTaskFormSchema({ today: TODAY })

describe('task form schema', () => {
  it('accepts the defaults once a title is set', () => {
    const result = schema.safeParse({ ...taskFormDefaults(TODAY), title: ' Leer ' })
    expect(result.success).toBe(true)
    expect(result.data?.title).toBe('Leer')
  })

  it('requires at least one weekday for recurring tasks', () => {
    const result = schema.safeParse({
      ...taskFormDefaults(TODAY),
      title: 'Leer',
      daysOfWeek: [],
    })
    expect(result.error?.issues.map((i) => i.path[0])).toEqual(['daysOfWeek'])
  })

  it('rejects past dates for one-time tasks', () => {
    const result = schema.safeParse({
      ...taskFormDefaults(TODAY),
      title: 'Cita',
      type: 'one_time',
      targetDate: '2026-11-29',
    })
    expect(result.error?.issues.map((i) => i.path[0])).toEqual(['targetDate'])
  })

  it('keeps an already-saved past date valid when editing', () => {
    const editSchema = createTaskFormSchema({
      today: TODAY,
      originalTargetDate: '2026-11-29',
    })
    const result = editSchema.safeParse({
      ...taskFormDefaults(TODAY),
      title: 'Cita',
      type: 'one_time',
      targetDate: '2026-11-29',
    })
    expect(result.success).toBe(true)
  })
})

describe('toTaskInput', () => {
  it('maps recurring values and sorts weekdays', () => {
    const values = schema.parse({
      ...taskFormDefaults(TODAY),
      title: 'Correr',
      description: '  ',
      daysOfWeek: [5, 1, 3],
    })
    expect(toTaskInput(values)).toMatchObject({
      type: 'recurring',
      description: null,
      daysOfWeek: [1, 3, 5],
      targetDate: null,
    })
  })

  it('maps one-time values', () => {
    const values = schema.parse({
      ...taskFormDefaults(TODAY),
      title: 'Cita',
      type: 'one_time',
      targetDate: '2026-12-02',
    })
    expect(toTaskInput(values)).toMatchObject({
      type: 'one_time',
      daysOfWeek: null,
      targetDate: '2026-12-02',
    })
  })
})
