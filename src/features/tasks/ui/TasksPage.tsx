import { ChevronRight, Plus } from 'lucide-react'
import { Link } from 'react-router'
import { useToday } from '@/features/profile/application/useToday'
import { useStreaks } from '@/features/streaks/application/useStreaks'
import type { Streak } from '@/features/streaks/domain/streaks'
import { StreakBadge } from '@/features/streaks/ui/StreakBadge'
import { ROUTES, taskPath } from '@/shared/config/routes'
import { cn } from '@/shared/lib/cn'
import type { ISODate } from '@/shared/lib/dates'
import { useGoBack } from '@/shared/lib/useGoBack'
import { BackButton } from '@/shared/ui/BackButton'
import { buttonClasses } from '@/shared/ui/buttonClasses'
import { EmptyState } from '@/shared/ui/EmptyState'
import { PageHeader } from '@/shared/ui/PageHeader'
import { QueryError } from '@/shared/ui/QueryError'
import { Skeleton } from '@/shared/ui/Skeleton'
import { useTasks } from '../application/useTasks'
import type { Task } from '../domain/types'
import { describeSchedule } from './scheduleLabels'
import { TaskEmoji } from './TaskEmoji'

export function TasksPage() {
  const { today } = useToday()
  const goBack = useGoBack(ROUTES.today)
  const tasksQuery = useTasks()
  const streaks = useStreaks()
  const tasks = tasksQuery.data ?? []
  const active = tasks.filter((t) => t.archivedAt === null)
  const archived = tasks.filter((t) => t.archivedAt !== null)

  return (
    <>
      <BackButton onClick={goBack} />
      <PageHeader
        title="Mis tareas"
        actions={
          <Link to={ROUTES.newTask} className={buttonClasses()}>
            <Plus className="size-4" aria-hidden />
            Nueva
          </Link>
        }
      />

      {tasksQuery.isPending ? (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-18" />
          ))}
        </div>
      ) : tasksQuery.isError ? (
        <QueryError error={tasksQuery.error} onRetry={() => void tasksQuery.refetch()} />
      ) : tasks.length === 0 ? (
        <EmptyState
          emoji="🌱"
          title="Aún no tienes tareas"
          description="Crea tu primer hábito y empieza tu racha."
          action={
            <Link to={ROUTES.newTask} className={buttonClasses()}>
              <Plus className="size-4" aria-hidden />
              Crear tarea
            </Link>
          }
        />
      ) : (
        <div className="space-y-8">
          {active.length > 0 ? (
            <TaskList tasks={active} today={today} streaks={streaks?.byTask} />
          ) : (
            <p className="text-center text-sm text-muted">No tienes tareas activas.</p>
          )}
          {archived.length > 0 && (
            <section aria-labelledby="archived-heading">
              <h2
                id="archived-heading"
                className="mb-3 text-xs font-semibold tracking-wider text-muted uppercase"
              >
                Archivadas ({archived.length})
              </h2>
              <TaskList tasks={archived} today={today} muted />
            </section>
          )}
        </div>
      )}
    </>
  )
}

function TaskList({
  tasks,
  today,
  streaks,
  muted = false,
}: {
  tasks: readonly Task[]
  today: ISODate
  streaks?: ReadonlyMap<string, Streak>
  muted?: boolean
}) {
  return (
    <ul className="space-y-2">
      {tasks.map((task) => (
        <li key={task.id}>
          <Link
            to={taskPath(task.id)}
            className={cn(
              'flex min-h-18 items-center gap-4 rounded-3xl border border-border/60 bg-surface p-3 pr-4 shadow-card transition-colors hover:bg-surface-muted/50',
              muted && 'opacity-60',
            )}
          >
            <TaskEmoji emoji={task.emoji} color={task.color} />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{task.title}</span>
              <span className="block truncate text-sm text-muted">
                {describeSchedule(task, today)}
              </span>
            </span>
            <StreakBadge streak={streaks?.get(task.id)} />
            <ChevronRight className="size-5 shrink-0 text-muted" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  )
}
