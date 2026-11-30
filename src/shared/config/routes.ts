export const ROUTES = {
  today: '/',
  tasks: '/tasks',
  newTask: '/tasks/new',
  task: '/tasks/:taskId',
  calendar: '/calendar',
  stats: '/stats',
  settings: '/settings',
  login: '/login',
  register: '/register',
} as const

export function taskPath(taskId: string): string {
  return `/tasks/${encodeURIComponent(taskId)}`
}
