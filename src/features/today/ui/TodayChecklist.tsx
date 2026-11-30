import { Plus } from 'lucide-react'
import { Link } from 'react-router'
import { useStreaks } from '@/features/streaks/application/useStreaks'
import { celebrationOnComplete } from '@/features/streaks/domain/celebrations'
import { EMPTY_STREAK } from '@/features/streaks/domain/streaks'
import { CelebrationToast } from '@/features/streaks/ui/CelebrationToast'
import { PerfectStreakCard } from '@/features/streaks/ui/PerfectStreakCard'
import { useCelebration } from '@/features/streaks/ui/useCelebration'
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
import type { ChecklistItem, DayChecklist } from '../domain/checklist'
import { DayProgressCard } from './DayProgressCard'
import { TodayTaskItem } from './TodayTaskItem'

export function TodayChecklist({ date }: { date: ISODate }) {
  const { checklist, isPending, error, retry } = useDayChecklist(date)
  const toggle = useToggleCompletion(date)
  const streaks = useStreaks()
  const { active, celebrate, dismiss } = useCelebration()

  const handleToggle = ({ task, done }: ChecklistItem, day: DayChecklist) => {
    toggle.mutate({ taskId: task.id, done: !done })
    if (done) return
    const celebration = celebrationOnComplete({
      taskTitle: task.title,
      taskStreak: streaks?.byTask.get(task.id),
      dayDone: day.done,
      dayTotal: day.total,
      perfectDays: streaks?.perfectDays ?? EMPTY_STREAK,
    })
    if (celebration) celebrate(celebration)
  }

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
      <div className="space-y-4">
        {streaks && <PerfectStreakCard streak={streaks.perfectDays} />}
        <EmptyState
          emoji="🌴"
          title="Día libre"
          description="No tienes tareas programadas para hoy. ¡Disfrútalo!"
        />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <DayProgressCard checklist={checklist} />
      {streaks && <PerfectStreakCard streak={streaks.perfectDays} />}
      {toggle.isError && <ErrorAlert message={getErrorMessage(toggle.error)} />}
      <ul className="space-y-2" aria-label="Tareas de hoy">
        {checklist.items.map((item) => (
          <li key={item.task.id}>
            <TodayTaskItem
              item={item}
              streak={streaks?.byTask.get(item.task.id)}
              onToggle={() => handleToggle(item, checklist)}
            />
          </li>
        ))}
      </ul>
      <CelebrationToast active={active} onDismiss={dismiss} />
    </div>
  )
}
