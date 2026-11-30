import type { ISODate } from '@/shared/lib/dates'
import { supabase } from '@/shared/lib/supabase'
import { mapPostgrestError } from '@/shared/lib/supabaseErrors'
import type { Completion } from '../domain/types'

const UNIQUE_VIOLATION = '23505'

export const completionRepository = {
  /** Completions between `from` and `to`, both inclusive. */
  async listCompletions(from: ISODate, to: ISODate): Promise<Completion[]> {
    const { data, error } = await supabase
      .from('task_completions')
      .select('task_id, date')
      .gte('date', from)
      .lte('date', to)
    if (error) throw mapPostgrestError(error)
    return data.map((row) => ({ taskId: row.task_id, date: row.date }))
  },

  /** Only today is accepted by the database. Completing twice is a no-op. */
  async complete(taskId: string, date: ISODate): Promise<void> {
    const { error } = await supabase
      .from('task_completions')
      .insert({ task_id: taskId, date })
    if (error && error.code !== UNIQUE_VIOLATION) throw mapPostgrestError(error)
  },

  async uncomplete(taskId: string, date: ISODate): Promise<void> {
    const { error } = await supabase
      .from('task_completions')
      .delete()
      .eq('task_id', taskId)
      .eq('date', date)
    if (error) throw mapPostgrestError(error)
  },
}
