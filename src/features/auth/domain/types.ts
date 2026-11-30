export interface AuthUser {
  id: string
  email: string | null
}

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

export interface SignInInput {
  email: string
  password: string
}

export interface SignUpInput {
  email: string
  password: string
  inviteCode: string
  displayName?: string
  timezone: string
}
