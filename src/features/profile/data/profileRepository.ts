import { supabase } from '@/shared/lib/supabase'
import { mapPostgrestError } from '@/shared/lib/supabaseErrors'
import type { Tables, TablesUpdate } from '@/shared/types/database.types'
import type { Profile, ProfileUpdate } from '../domain/types'

const COLUMNS = 'id, display_name, timezone'

type ProfileRow = Pick<Tables<'profiles'>, 'id' | 'display_name' | 'timezone'>

function toProfile(row: ProfileRow): Profile {
  return { id: row.id, displayName: row.display_name, timezone: row.timezone }
}

export const profileRepository = {
  async getProfile(userId: string): Promise<Profile> {
    const { data, error } = await supabase
      .from('profiles')
      .select(COLUMNS)
      .eq('id', userId)
      .single()
    if (error) throw mapPostgrestError(error)
    return toProfile(data)
  },

  async updateProfile(userId: string, update: ProfileUpdate): Promise<Profile> {
    const patch: TablesUpdate<'profiles'> = {}
    if (update.displayName !== undefined) patch.display_name = update.displayName
    if (update.timezone !== undefined) patch.timezone = update.timezone

    const { data, error } = await supabase
      .from('profiles')
      .update(patch)
      .eq('id', userId)
      .select(COLUMNS)
      .single()
    if (error) throw mapPostgrestError(error)
    return toProfile(data)
  },
}
