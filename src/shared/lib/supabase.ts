import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/shared/types/database.types'
import { getEnv } from './env'

const env = getEnv()

/** Single Supabase client. Only data-layer modules (repositories) may import it. */
export const supabase = createClient<Database>(
  env.VITE_SUPABASE_URL,
  env.VITE_SUPABASE_ANON_KEY,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  },
)
