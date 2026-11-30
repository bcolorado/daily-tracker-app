import { Flame, Trophy } from 'lucide-react'
import { Card } from '@/shared/ui/Card'
import type { Streak } from '../domain/streaks'
import { daysLabel } from './streakLabels'

/** Current and best streak of a single recurring task. */
export function TaskStreakStats({ streak }: { streak: Streak }) {
  return (
    <Card title="Racha">
      <dl className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-surface-muted p-3">
          <dt className="flex items-center gap-1.5 text-sm text-muted">
            <Flame className="size-4 text-flame" aria-hidden />
            Actual
          </dt>
          <dd className="text-2xl font-bold tabular-nums">{daysLabel(streak.current)}</dd>
        </div>
        <div className="rounded-2xl bg-surface-muted p-3">
          <dt className="flex items-center gap-1.5 text-sm text-muted">
            <Trophy className="size-4 text-amber-500" aria-hidden />
            Mejor
          </dt>
          <dd className="text-2xl font-bold tabular-nums">{daysLabel(streak.best)}</dd>
        </div>
      </dl>
    </Card>
  )
}
