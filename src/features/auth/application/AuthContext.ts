import { createContext } from 'react'
import type { AuthStatus, AuthUser } from '../domain/types'

export interface AuthContextValue {
  status: AuthStatus
  user: AuthUser | null
}

export const AuthContext = createContext<AuthContextValue | null>(null)
