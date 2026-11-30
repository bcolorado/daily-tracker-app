import type { HeatLevel } from '../domain/month'

export const HEAT_STYLES: Record<HeatLevel, string> = {
  future: 'text-muted/40',
  free: 'text-muted',
  none: 'bg-surface-muted',
  low: 'bg-success/25',
  mid: 'bg-success/55',
  perfect: 'bg-success text-white dark:text-bg',
}

/** Levels shown in the "Menos ... Más" legend. */
export const LEGEND_LEVELS: readonly HeatLevel[] = ['none', 'low', 'mid', 'perfect']
