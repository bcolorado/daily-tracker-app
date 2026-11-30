import { Card } from '@/shared/ui/Card'
import { PageHeader } from '@/shared/ui/PageHeader'
import { ThemeSelector } from './ThemeSelector'

export function SettingsPage() {
  return (
    <>
      <PageHeader title="Ajustes" />
      <div className="space-y-4">
        <Card title="Apariencia">
          <ThemeSelector />
        </Card>
      </div>
    </>
  )
}
