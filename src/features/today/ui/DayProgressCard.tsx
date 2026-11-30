import { Card } from '@/shared/ui/Card'
import { ProgressRing } from '@/shared/ui/ProgressRing'
import type { DayChecklist } from '../domain/checklist'

function progressMessage({ done, total, isPerfect }: DayChecklist): string {
  if (isPerfect) return '¡Día perfecto! 🎉'
  if (done === 0) return '¡Vamos por ello!'
  const remaining = total - done
  return remaining === 1 ? '¡Solo te falta una!' : `Te faltan ${remaining}`
}

export function DayProgressCard({ checklist }: { checklist: DayChecklist }) {
  const percent = Math.round(checklist.progress * 100)

  return (
    <Card>
      <div className="flex items-center gap-5">
        <ProgressRing
          value={checklist.progress}
          label="Progreso de hoy"
          indicatorClassName={checklist.isPerfect ? 'text-success' : 'text-primary'}
        >
          <span className="text-xl font-bold tabular-nums">{percent}%</span>
        </ProgressRing>
        <div className="min-w-0" aria-live="polite">
          <p className="text-lg font-bold">{progressMessage(checklist)}</p>
          <p className="text-sm text-muted">
            {checklist.done} de {checklist.total} completadas
          </p>
        </div>
      </div>
    </Card>
  )
}
