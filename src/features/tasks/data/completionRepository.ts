import type { ISODate } from '@/shared/lib/dates'
import { supabase } from '@/shared/lib/supabase'
import { mapPostgrestError } from '@/shared/lib/supabaseErrors'
import type { Completion } from '../domain/types'

const UNIQUE_VIOLATION = '23505'
/** PostgREST caps responses at 1000 rows by default, so longer histories are paged. */
const PAGE_SIZE = 1000

export const completionRepository = {
  /** Completions up to `to` (inclusive), from `from` (inclusive) or since the beginning. */
  async listCompletions(from: ISODate | null, to: ISODate): Promise<Completion[]> {
    const completions: Completion[] = []
    for (let offset = 0; ; offset += PAGE_SIZE) {
      let query = supabase
        .from('task_completions')
        .select('task_id, date')
        .lte('date', to)
      if (from !== null) query = query.gte('date', from)
      const { data, error } = await query
        .order('date')
        .order('task_id')
        .range(offset, offset + PAGE_SIZE - 1)
      if (error) throw mapPostgrestError(error)
      for (const row of data) completions.push({ taskId: row.task_id, date: row.date })
      if (data.length < PAGE_SIZE) return completions
    }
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
