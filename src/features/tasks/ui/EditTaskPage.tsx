import { Link, useParams } from 'react-router'
import { useToday } from '@/features/profile/application/useToday'
import { useStreaks } from '@/features/streaks/application/useStreaks'
import { TaskStreakStats } from '@/features/streaks/ui/TaskStreakStats'
import { ROUTES } from '@/shared/config/routes'
import { useGoBack } from '@/shared/lib/useGoBack'
import { BackButton } from '@/shared/ui/BackButton'
import { buttonClasses } from '@/shared/ui/buttonClasses'
import { EmptyState } from '@/shared/ui/EmptyState'
import { PageHeader } from '@/shared/ui/PageHeader'
import { QueryError } from '@/shared/ui/QueryError'
import { Skeleton } from '@/shared/ui/Skeleton'
import { useTasks, useUpdateTask } from '../application/useTasks'
import { TaskActions } from './TaskActions'
import { TaskForm } from './TaskForm'

export function EditTaskPage() {
  const { taskId } = useParams()
  const { today } = useToday()
  const goBack = useGoBack(ROUTES.tasks)
  const tasksQuery = useTasks()
  const updateTask = useUpdateTask()
  const streaks = useStreaks()
  const task = tasksQuery.data?.find((t) => t.id === taskId)
  const streak = task && streaks?.byTask.get(task.id)

  return (
    <>
      <BackButton onClick={goBack} />
      <PageHeader
        title="Editar tarea"
        subtitle={task?.archivedAt ? 'Archivada' : undefined}
      />
      {tasksQuery.isPending ? (
        <div className="space-y-4">
          <Skeleton className="h-12" />
          <Skeleton className="h-24" />
          <Skeleton className="h-40" />
        </div>
      ) : tasksQuery.isError ? (
        <QueryError error={tasksQuery.error} onRetry={() => void tasksQuery.refetch()} />
      ) : !task ? (
        <EmptyState
          emoji="🔎"
          title="No encontramos esta tarea"
          description="Puede que la hayas eliminado."
          action={
            <Link to={ROUTES.tasks} className={buttonClasses({ variant: 'secondary' })}>
              Ver mis tareas
            </Link>
          }
        />
      ) : (
        <div className="space-y-8">
          {streak && <TaskStreakStats streak={streak} />}
          <TaskForm
            key={task.id}
            today={today}
            task={task}
            submitLabel="Guardar cambios"
            isSubmitting={updateTask.isPending}
            error={updateTask.error}
            onSubmit={(input) =>
              updateTask.mutate({ id: task.id, input }, { onSuccess: goBack })
            }
          />
          <TaskActions task={task} onDeleted={goBack} />
        </div>
      )}
    </>
  )
}
