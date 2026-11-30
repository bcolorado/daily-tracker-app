import { createBrowserRouter, Navigate } from 'react-router'
import { LoginPage } from '@/features/auth/ui/LoginPage'
import { ProtectedRoute } from '@/features/auth/ui/ProtectedRoute'
import { PublicOnlyRoute } from '@/features/auth/ui/PublicOnlyRoute'
import { RegisterPage } from '@/features/auth/ui/RegisterPage'
import { CalendarPage } from '@/features/calendar/ui/CalendarPage'
import { SettingsPage } from '@/features/settings/ui/SettingsPage'
import { StatsPage } from '@/features/stats/ui/StatsPage'
import { EditTaskPage } from '@/features/tasks/ui/EditTaskPage'
import { NewTaskPage } from '@/features/tasks/ui/NewTaskPage'
import { TasksPage } from '@/features/tasks/ui/TasksPage'
import { TodayPage } from '@/features/today/ui/TodayPage'
import { ROUTES } from '@/shared/config/routes'
import { AppLayout } from './layouts/AppLayout'
import { RouteError } from './RouteError'

export const router = createBrowserRouter([
  {
    errorElement: <RouteError />,
    children: [
      {
        element: <PublicOnlyRoute />,
        children: [
          { path: ROUTES.login, element: <LoginPage /> },
          { path: ROUTES.register, element: <RegisterPage /> },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AppLayout />,
            children: [
              { path: ROUTES.today, element: <TodayPage /> },
              { path: ROUTES.tasks, element: <TasksPage /> },
              { path: ROUTES.newTask, element: <NewTaskPage /> },
              { path: ROUTES.task, element: <EditTaskPage /> },
              { path: ROUTES.calendar, element: <CalendarPage /> },
              { path: ROUTES.stats, element: <StatsPage /> },
              { path: ROUTES.settings, element: <SettingsPage /> },
            ],
          },
        ],
      },
      { path: '*', element: <Navigate to={ROUTES.today} replace /> },
    ],
  },
])
