import { useContext } from 'react'
import { AppError } from '@/shared/lib/errors'
import type { AuthUser } from '../domain/types'
import { AuthContext, type AuthContextValue } from './AuthContext'

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}

/** For components rendered behind <ProtectedRoute>, where a user always exists. */
export function useCurrentUser(): AuthUser {
  const { user } = useAuth()
  if (!user) throw new AppError('not_authenticated')
  return user
}
