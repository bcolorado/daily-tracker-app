import type { LucideIcon } from 'lucide-react'
import { cn } from '@/shared/lib/cn'

interface StatTileProps {
  Icon: LucideIcon
  iconClassName: string
  label: string
  value: string
  hint: string
}

export function StatTile({ Icon, iconClassName, label, value, hint }: StatTileProps) {
  return (
    <div className="rounded-3xl border border-border/60 bg-surface p-4 shadow-card">
      <dt className="flex items-center gap-1.5 text-sm text-muted">
        <Icon className={cn('size-4', iconClassName)} aria-hidden />
        {label}
      </dt>
      <dd className="mt-1">
        <span className="block text-3xl font-bold tabular-nums">{value}</span>
        <span className="text-xs text-muted">{hint}</span>
      </dd>
    </div>
  )
}
