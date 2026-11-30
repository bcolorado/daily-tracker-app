import type { ISODate } from '@/shared/lib/dates'
import { supabase } from '@/shared/lib/supabase'
import { mapPostgrestError } from '@/shared/lib/supabaseErrors'

export const dailyNoteRepository = {
  async getNote(date: ISODate): Promise<string | null> {
    const { data, error } = await supabase
      .from('daily_notes')
      .select('content')
      .eq('date', date)
      .maybeSingle()
    if (error) throw mapPostgrestError(error)
    return data?.content ?? null
  },

  /** Dates between `from` and `to` (inclusive) that have a note. */
  async listNoteDates(from: ISODate, to: ISODate): Promise<ISODate[]> {
    const { data, error } = await supabase
      .from('daily_notes')
      .select('date')
      .gte('date', from)
      .lte('date', to)
    if (error) throw mapPostgrestError(error)
    return data.map((row) => row.date)
  },

  /** Saves the note for `date` (only today is accepted). Blank content removes it. */
  async saveNote(date: ISODate, content: string): Promise<string | null> {
    if (content.trim() === '') {
      const { error } = await supabase.from('daily_notes').delete().eq('date', date)
      if (error) throw mapPostgrestError(error)
      return null
    }

    const { error } = await supabase
      .from('daily_notes')
      .upsert({ date, content }, { onConflict: 'user_id,date' })
    if (error) throw mapPostgrestError(error)
    return content
  },
}
