import type { TaskColor } from '../domain/types'

interface TaskColorStyle {
  label: string
  /** Solid fill (checked state, swatches). */
  solid: string
  /** Tinted background behind the emoji. */
  soft: string
  /** Border used for the unchecked checkbox. */
  border: string
}

// Literal class names so Tailwind can detect them.
export const TASK_COLOR_STYLES: Record<TaskColor, TaskColorStyle> = {
  slate: {
    label: 'Gris',
    solid: 'bg-slate-500',
    soft: 'bg-slate-500/15',
    border: 'border-slate-500',
  },
  red: {
    label: 'Rojo',
    solid: 'bg-red-500',
    soft: 'bg-red-500/15',
    border: 'border-red-500',
  },
  orange: {
    label: 'Naranja',
    solid: 'bg-orange-500',
    soft: 'bg-orange-500/15',
    border: 'border-orange-500',
  },
  amber: {
    label: 'Ámbar',
    solid: 'bg-amber-500',
    soft: 'bg-amber-500/15',
    border: 'border-amber-500',
  },
  green: {
    label: 'Verde',
    solid: 'bg-green-500',
    soft: 'bg-green-500/15',
    border: 'border-green-500',
  },
  teal: {
    label: 'Turquesa',
    solid: 'bg-teal-500',
    soft: 'bg-teal-500/15',
    border: 'border-teal-500',
  },
  sky: {
    label: 'Celeste',
    solid: 'bg-sky-500',
    soft: 'bg-sky-500/15',
    border: 'border-sky-500',
  },
  indigo: {
    label: 'Índigo',
    solid: 'bg-indigo-500',
    soft: 'bg-indigo-500/15',
    border: 'border-indigo-500',
  },
  violet: {
    label: 'Violeta',
    solid: 'bg-violet-500',
    soft: 'bg-violet-500/15',
    border: 'border-violet-500',
  },
  pink: {
    label: 'Rosa',
    solid: 'bg-pink-500',
    soft: 'bg-pink-500/15',
    border: 'border-pink-500',
  },
}
