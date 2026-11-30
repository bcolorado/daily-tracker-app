import { useProfile } from '@/features/profile/application/useProfile'
import { useToday } from '@/features/profile/application/useToday'
import { formatLongDate } from '@/shared/lib/format'
import { EmptyState } from '@/shared/ui/EmptyState'
import { PageHeader } from '@/shared/ui/PageHeader'

export function TodayPage() {
  const { today } = useToday()
  const { data: profile } = useProfile()
  const title = profile?.displayName ? `Hola, ${profile.displayName}` : 'Hoy'

  return (
    <>
      <PageHeader title={title} subtitle={formatLongDate(today)} />
      <EmptyState
        emoji="🌱"
        title="Aún no tienes tareas"
        description="Pronto podrás crear tus hábitos diarios y empezar tu racha."
      />
    </>
  )
}
