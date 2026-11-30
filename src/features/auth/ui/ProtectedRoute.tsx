import { Navigate, Outlet, useLocation } from 'react-router'
import { ROUTES } from '@/shared/config/routes'
import { SplashScreen } from '@/shared/ui/SplashScreen'
import { useAuth } from '../application/useAuth'

/** Renders child routes only with a session; otherwise sends the user to login. */
export function ProtectedRoute() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <SplashScreen />
  if (status === 'unauthenticated') {
    return <Navigate to={ROUTES.login} replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}
