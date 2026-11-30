import { detectTimeZone, todayInTimeZone } from '@/shared/lib/dates'
import { formatLongDate } from '@/shared/lib/format'
import { EmptyState } from '@/shared/ui/EmptyState'
import { PageHeader } from '@/shared/ui/PageHeader'

export function TodayPage() {
  // Temporary: Phase 2 switches this to the timezone stored in the user's profile.
  const today = todayInTimeZone(detectTimeZone())

  return (
    <>
      <PageHeader title="Hoy" subtitle={formatLongDate(today)} />
      <EmptyState
        emoji="🌱"
        title="Aún no tienes tareas"
        description="Pronto podrás crear tus hábitos diarios y empezar tu racha."
      />
    </>
  )
}
