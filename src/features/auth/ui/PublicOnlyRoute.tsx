import { Navigate, Outlet, useLocation } from 'react-router'
import { ROUTES } from '@/shared/config/routes'
import { SplashScreen } from '@/shared/ui/SplashScreen'
import { useAuth } from '../application/useAuth'

function getRedirectPath(state: unknown): string {
  if (state && typeof state === 'object' && 'from' in state) {
    const { from } = state
    // Only allow in-app paths to avoid open redirects.
    if (typeof from === 'string' && from.startsWith('/') && !from.startsWith('//')) {
      return from
    }
  }
  return ROUTES.today
}

/** Login/register: redirect away once a session exists. */
export function PublicOnlyRoute() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <SplashScreen />
  if (status === 'authenticated') {
    return <Navigate to={getRedirectPath(location.state)} replace />
  }
  return <Outlet />
}
