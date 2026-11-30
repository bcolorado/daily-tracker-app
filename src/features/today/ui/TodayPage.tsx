import { ListTodo, Plus } from 'lucide-react'
import { Link } from 'react-router'
import { DailyNoteCard } from '@/features/notes/ui/DailyNoteCard'
import { useProfile } from '@/features/profile/application/useProfile'
import { useToday } from '@/features/profile/application/useToday'
import { ROUTES } from '@/shared/config/routes'
import { formatLongDate } from '@/shared/lib/format'
import { buttonClasses } from '@/shared/ui/buttonClasses'
import { PageHeader } from '@/shared/ui/PageHeader'
import { QueryError } from '@/shared/ui/QueryError'
import { Skeleton } from '@/shared/ui/Skeleton'
import { TodayChecklist } from './TodayChecklist'

export function TodayPage() {
  const { today } = useToday()
  const profileQuery = useProfile()
  const name = profileQuery.data?.displayName
  const title = name ? `Hola, ${name}` : 'Hoy'

  return (
    <>
      <PageHeader
        title={title}
        subtitle={formatLongDate(today)}
        actions={
          <>
            <Link
              to={ROUTES.tasks}
              aria-label="Mis tareas"
              title="Mis tareas"
              className={buttonClasses({ variant: 'secondary', size: 'icon' })}
            >
              <ListTodo className="size-5" aria-hidden />
            </Link>
            <Link
              to={ROUTES.newTask}
              aria-label="Nueva tarea"
              title="Nueva tarea"
              className={buttonClasses({ size: 'icon' })}
            >
              <Plus className="size-5" aria-hidden />
            </Link>
          </>
        }
      />
      {/* "Today" depends on the profile's time zone, so wait for it. */}
      {profileQuery.isPending ? (
        <div className="space-y-4">
          <Skeleton className="h-34 rounded-3xl" />
          <Skeleton className="h-18 rounded-3xl" />
        </div>
      ) : profileQuery.isError ? (
        <QueryError
          error={profileQuery.error}
          onRetry={() => void profileQuery.refetch()}
        />
      ) : (
        <div className="space-y-6">
          <TodayChecklist date={today} />
          <DailyNoteCard key={today} date={today} />
        </div>
      )}
    </>
  )
}
