import { Plus } from 'lucide-react'
import { Link } from 'react-router'
import { useToggleCompletion } from '@/features/tasks/application/useCompletions'
import { ROUTES } from '@/shared/config/routes'
import type { ISODate } from '@/shared/lib/dates'
import { getErrorMessage } from '@/shared/lib/errors'
import { buttonClasses } from '@/shared/ui/buttonClasses'
import { EmptyState } from '@/shared/ui/EmptyState'
import { ErrorAlert } from '@/shared/ui/ErrorAlert'
import { QueryError } from '@/shared/ui/QueryError'
import { Skeleton } from '@/shared/ui/Skeleton'
import { useDayChecklist } from '../application/useDayChecklist'
import { DayProgressCard } from './DayProgressCard'
import { TodayTaskItem } from './TodayTaskItem'

export function TodayChecklist({ date }: { date: ISODate }) {
  const { checklist, isPending, error, retry } = useDayChecklist(date)
  const toggle = useToggleCompletion(date)

  if (isPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-34 rounded-3xl" />
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-18 rounded-3xl" />
        ))}
      </div>
    )
  }

  if (!checklist) return <QueryError error={error} onRetry={() => void retry()} />

  if (!checklist.hasActiveTasks) {
    return (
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
    )
  }

  if (checklist.total === 0) {
    return (
      <EmptyState
        emoji="🌴"
        title="Día libre"
        description="No tienes tareas programadas para hoy. ¡Disfrútalo!"
      />
    )
  }

  return (
    <div className="space-y-4">
      <DayProgressCard checklist={checklist} />
      {toggle.isError && <ErrorAlert message={getErrorMessage(toggle.error)} />}
      <ul className="space-y-2" aria-label="Tareas de hoy">
        {checklist.items.map((item) => (
          <li key={item.task.id}>
            <TodayTaskItem
              item={item}
              onToggle={() => toggle.mutate({ taskId: item.task.id, done: !item.done })}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
