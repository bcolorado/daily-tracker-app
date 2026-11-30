import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { authRepository } from '../data/authRepository'
import type { AuthStatus, AuthUser } from '../domain/types'
import { AuthContext, type AuthContextValue } from './AuthContext'

function isSameUser(a: AuthUser | null, b: AuthUser | null): boolean {
  return a?.id === b?.id && a?.email === b?.email
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<AuthStatus>('loading')
  const [user, setUser] = useState<AuthUser | null>(null)
  const lastUserId = useRef<string | null>(null)

  useEffect(() => {
    return authRepository.onAuthChange((nextUser) => {
      // Never leak cached data from one account to another (or after sign-out).
      const nextUserId = nextUser?.id ?? null
      if (lastUserId.current !== null && lastUserId.current !== nextUserId) {
        queryClient.clear()
      }
      lastUserId.current = nextUserId

      setUser((current) => (isSameUser(current, nextUser) ? current : nextUser))
      setStatus(nextUser ? 'authenticated' : 'unauthenticated')
    })
  }, [queryClient])

  const value = useMemo<AuthContextValue>(() => ({ status, user }), [status, user])

  return <AuthContext value={value}>{children}</AuthContext>
}
