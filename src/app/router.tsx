import { createBrowserRouter, Navigate } from 'react-router'
import { CalendarPage } from '@/features/calendar/ui/CalendarPage'
import { SettingsPage } from '@/features/settings/ui/SettingsPage'
import { StatsPage } from '@/features/stats/ui/StatsPage'
import { TodayPage } from '@/features/today/ui/TodayPage'
import { AppLayout } from './layouts/AppLayout'
import { RouteError } from './RouteError'
import { ROUTES } from './routes'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <RouteError />,
    children: [
      { path: ROUTES.today, element: <TodayPage /> },
      { path: ROUTES.calendar, element: <CalendarPage /> },
      { path: ROUTES.stats, element: <StatsPage /> },
      { path: ROUTES.settings, element: <SettingsPage /> },
      { path: '*', element: <Navigate to={ROUTES.today} replace /> },
    ],
  },
])
