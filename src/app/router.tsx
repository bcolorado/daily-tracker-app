import { createBrowserRouter, Navigate } from 'react-router'
import { ProtectedRoute } from '@/features/auth/ui/ProtectedRoute'
import { PublicOnlyRoute } from '@/features/auth/ui/PublicOnlyRoute'
import { ROUTES } from '@/shared/config/routes'
import { SplashScreen } from '@/shared/ui/SplashScreen'
import { AppLayout } from './layouts/AppLayout'
import { RouteError } from './RouteError'

// Pages are code-split per route; the shell (layout, guards) stays in the main chunk.
export const router = createBrowserRouter([
  {
    errorElement: <RouteError />,
    hydrateFallbackElement: <SplashScreen />,
    children: [
      {
        element: <PublicOnlyRoute />,
        children: [
          {
            path: ROUTES.login,
            lazy: () =>
              import('@/features/auth/ui/LoginPage').then((m) => ({
                Component: m.LoginPage,
              })),
          },
          {
            path: ROUTES.register,
            lazy: () =>
              import('@/features/auth/ui/RegisterPage').then((m) => ({
                Component: m.RegisterPage,
              })),
          },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AppLayout />,
            children: [
              {
                path: ROUTES.today,
                lazy: () =>
                  import('@/features/today/ui/TodayPage').then((m) => ({
                    Component: m.TodayPage,
                  })),
              },
              {
                path: ROUTES.tasks,
                lazy: () =>
                  import('@/features/tasks/ui/TasksPage').then((m) => ({
                    Component: m.TasksPage,
                  })),
              },
              {
                path: ROUTES.newTask,
                lazy: () =>
                  import('@/features/tasks/ui/NewTaskPage').then((m) => ({
                    Component: m.NewTaskPage,
                  })),
              },
              {
                path: ROUTES.task,
                lazy: () =>
                  import('@/features/tasks/ui/EditTaskPage').then((m) => ({
                    Component: m.EditTaskPage,
                  })),
              },
              {
                path: ROUTES.calendar,
                lazy: () =>
                  import('@/features/calendar/ui/CalendarPage').then((m) => ({
                    Component: m.CalendarPage,
                  })),
              },
              {
                path: ROUTES.stats,
                lazy: () =>
                  import('@/features/stats/ui/StatsPage').then((m) => ({
                    Component: m.StatsPage,
                  })),
              },
              {
                path: ROUTES.settings,
                lazy: () =>
                  import('@/features/settings/ui/SettingsPage').then((m) => ({
                    Component: m.SettingsPage,
                  })),
              },
            ],
          },
        ],
      },
      { path: '*', element: <Navigate to={ROUTES.today} replace /> },
    ],
  },
])
