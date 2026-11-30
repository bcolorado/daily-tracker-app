import { EmptyState } from '@/shared/ui/EmptyState'
import { PageHeader } from '@/shared/ui/PageHeader'

export function StatsPage() {
  return (
    <>
      <PageHeader title="Progreso" />
      <EmptyState
        emoji="📈"
        title="Muy pronto"
        description="Aquí verás tus rachas y tu porcentaje de cumplimiento."
      />
    </>
  )
}
