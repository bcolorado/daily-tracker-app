import { Card } from '@/shared/ui/Card'
import { PageHeader } from '@/shared/ui/PageHeader'
import { AccountSection } from './AccountSection'
import { ThemeSelector } from './ThemeSelector'
import { TimezoneSetting } from './TimezoneSetting'

export function SettingsPage() {
  return (
    <>
      <PageHeader title="Ajustes" />
      <div className="space-y-4">
        <Card title="Apariencia">
          <ThemeSelector />
        </Card>
        <Card title="Tu día">
          <TimezoneSetting />
        </Card>
        <Card title="Cuenta">
          <AccountSection />
        </Card>
      </div>
    </>
  )
}
