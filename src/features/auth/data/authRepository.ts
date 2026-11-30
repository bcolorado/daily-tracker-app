import type { Session } from '@supabase/supabase-js'
import { supabase } from '@/shared/lib/supabase'
import { mapAuthError } from '@/shared/lib/supabaseErrors'
import type { AuthUser, SignInInput, SignUpInput } from '../domain/types'

function toAuthUser(session: Session | null): AuthUser | null {
  return session ? { id: session.user.id, email: session.user.email ?? null } : null
}

export const authRepository = {
  /** Subscribes to session changes. Fires immediately with the current session. */
  onAuthChange(callback: (user: AuthUser | null) => void): () => void {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      callback(toAuthUser(session))
    })
    return () => data.subscription.unsubscribe()
  },

  async signIn({ email, password }: SignInInput): Promise<void> {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw mapAuthError(error)
  },

  async signUp({
    email,
    password,
    inviteCode,
    displayName,
    timezone,
  }: SignUpInput): Promise<void> {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      // Read by database triggers: invite_code is validated (and discarded),
      // display_name/timezone seed the profile.
      options: {
        data: { invite_code: inviteCode, display_name: displayName ?? null, timezone },
      },
    })
    if (error) throw mapAuthError(error)
  },

  async signOut(): Promise<void> {
    const { error } = await supabase.auth.signOut()
    if (error) throw mapAuthError(error)
  },
}
