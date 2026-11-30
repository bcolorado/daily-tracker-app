import { describe, expect, it } from 'vitest'
import type { Task } from '@/features/tasks/domain/types'
import { buildDayChecklist } from './checklist'

const MONDAY = '2026-11-30'
const TZ = 'America/Bogota'

function task(id: string, overrides: Partial<Task> = {}): Task {
  return {
    id,
    title: id,
    description: null,
    emoji: '✅',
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

describe('buildDayChecklist', () => {
  it('lists scheduled active tasks with their completion state', () => {
    const tasks = [
      task('a'),
      task('b'),
      task('weekend', {
        schedules: [{ effectiveFrom: '2026-11-01', daysOfWeek: [6, 7] }],
      }),
      task('archived', { archivedAt: '2026-11-20T10:00:00Z' }),
    ]
    const checklist = buildDayChecklist(
      tasks,
      [
        { taskId: 'a', date: MONDAY },
        { taskId: 'b', date: '2026-11-29' },
      ],
      MONDAY,
      TZ,
    )

    expect(checklist.items.map((i) => [i.task.id, i.done])).toEqual([
      ['a', true],
      ['b', false],
    ])
    expect(checklist).toMatchObject({
      total: 2,
      done: 1,
      progress: 0.5,
      isPerfect: false,
    })
  })

  it('marks a fully completed day as perfect', () => {
    const checklist = buildDayChecklist(
      [task('a')],
      [{ taskId: 'a', date: MONDAY }],
      MONDAY,
      TZ,
    )
    expect(checklist.isPerfect).toBe(true)
    expect(checklist.progress).toBe(1)
  })

  it('includes archived tasks on days before they were archived', () => {
    const archived = task('archived', { archivedAt: '2026-11-20T10:00:00Z' })
    const before = buildDayChecklist([archived], [], '2026-11-19', TZ)
    const after = buildDayChecklist([archived], [], '2026-11-20', TZ)
    expect(before.items.map((i) => i.task.id)).toEqual(['archived'])
    expect(after.total).toBe(0)
    expect(after.hasActiveTasks).toBe(false)
  })

  it('distinguishes a free day from having no tasks', () => {
    const saturday = '2026-12-05'
    const free = buildDayChecklist([task('a')], [], saturday, TZ)
    expect(free).toMatchObject({
      total: 0,
      progress: 0,
      isPerfect: false,
      hasActiveTasks: true,
    })
    expect(buildDayChecklist([], [], saturday, TZ).hasActiveTasks).toBe(false)
  })
})
