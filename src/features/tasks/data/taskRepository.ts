import { supabase } from '@/shared/lib/supabase'
import { mapPostgrestError } from '@/shared/lib/supabaseErrors'
import type { TablesInsert, TablesUpdate } from '@/shared/types/database.types'
import {
  DEFAULT_TASK_COLOR,
  isIsoWeekday,
  isTaskColor,
  type Task,
  type TaskInput,
} from '../domain/types'

const TASK_COLUMNS =
  'id, title, description, emoji, color, type, days_of_week, target_date, start_date, archived_at, sort_order, created_at, task_schedules(days_of_week, effective_from)'

interface TaskRow {
  id: string
  title: string
  description: string | null
  emoji: string
  color: string
  type: Task['type']
  days_of_week: number[] | null
  target_date: string | null
  start_date: string
  archived_at: string | null
  sort_order: number
  created_at: string
  task_schedules: { days_of_week: number[]; effective_from: string }[]
}

function toTask(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    emoji: row.emoji,
    color: isTaskColor(row.color) ? row.color : DEFAULT_TASK_COLOR,
    type: row.type,
    daysOfWeek: row.days_of_week?.filter(isIsoWeekday) ?? null,
    targetDate: row.target_date,
    startDate: row.start_date,
    archivedAt: row.archived_at,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    schedules: row.task_schedules
      .map((s) => ({
        effectiveFrom: s.effective_from,
        daysOfWeek: s.days_of_week.filter(isIsoWeekday),
      }))
      .sort((a, b) => a.effectiveFrom.localeCompare(b.effectiveFrom)),
  }
}

function toColumns(input: TaskInput) {
  return {
    title: input.title,
    description: input.description,
    emoji: input.emoji,
    color: input.color,
    days_of_week: input.daysOfWeek,
    target_date: input.targetDate,
  }
}

export const taskRepository = {
  /** All of the user's tasks (active and archived), in display order. */
  async listTasks(): Promise<Task[]> {
    const { data, error } = await supabase
      .from('tasks')
      .select(TASK_COLUMNS)
      .order('sort_order')
      .order('created_at')
    if (error) throw mapPostgrestError(error)
    return data.map(toTask)
  },

  async createTask(input: TaskInput, sortOrder: number): Promise<Task> {
    // user_id and start_date (today, or the target date) are set by the database.
    const row: TablesInsert<'tasks'> = {
      ...toColumns(input),
      type: input.type,
      sort_order: sortOrder,
    }
    const { data, error } = await supabase
      .from('tasks')
      .insert(row)
      .select(TASK_COLUMNS)
      .single()
    if (error) throw mapPostgrestError(error)
    return toTask(data)
  },

  /** The type is immutable; schedule changes apply from today (see database triggers). */
  async updateTask(id: string, input: TaskInput): Promise<Task> {
    const patch: TablesUpdate<'tasks'> = toColumns(input)
    const { data, error } = await supabase
      .from('tasks')
      .update(patch)
      .eq('id', id)
      .select(TASK_COLUMNS)
      .single()
    if (error) throw mapPostgrestError(error)
    return toTask(data)
  },

  async setArchived(id: string, archived: boolean): Promise<void> {
    // The database replaces the timestamp with its own clock.
    const { error } = await supabase
      .from('tasks')
      .update({ archived_at: archived ? new Date().toISOString() : null })
      .eq('id', id)
    if (error) throw mapPostgrestError(error)
  },

  /** Removes the task and its whole history. */
  async deleteTask(id: string): Promise<void> {
    const { error } = await supabase.from('tasks').delete().eq('id', id)
    if (error) throw mapPostgrestError(error)
  },
}
