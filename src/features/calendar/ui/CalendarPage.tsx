import { EmptyState } from '@/shared/ui/EmptyState'
import { PageHeader } from '@/shared/ui/PageHeader'

export function CalendarPage() {
  return (
    <>
      <PageHeader title="Calendario" />
      <EmptyState
        emoji="🗓️"
        title="Muy pronto"
        description="Aquí verás tu historial día a día."
      />
    </>
  )
}
