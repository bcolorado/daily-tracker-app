import { Flame } from 'lucide-react'
import { motion } from 'motion/react'
import { cn } from '@/shared/lib/cn'
import type { Streak } from '../domain/streaks'

function hint({ current, extendedToday, pendingToday }: Streak): string {
  if (extendedToday) return '¡Racha asegurada por hoy!'
  if (pendingToday) {
    return current > 0
      ? 'Completa todas tus tareas de hoy para mantenerla'
      : 'Completa todas tus tareas de hoy para empezar una racha'
  }
  return current > 0
    ? 'Hoy no tienes tareas: tu racha sigue a salvo'
    : 'Completa todas tus tareas de un día para empezar'
}

/** The global "perfect days" streak, Duolingo style: the flame lights up once today is done. */
export function PerfectStreakCard({ streak }: { streak: Streak }) {
  const lit = streak.extendedToday

  return (
    <section
      aria-label="Racha de días perfectos"
      className="flex items-center gap-4 rounded-3xl border border-border/60 bg-surface p-4 shadow-card"
    >
      <motion.span
        key={lit ? 'lit' : 'unlit'}
        initial={lit ? { scale: 0.4, rotate: -15 } : false}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 380, damping: 14 }}
        aria-hidden
        className={cn(
          'grid size-12 shrink-0 place-items-center rounded-2xl transition-colors',
          lit ? 'bg-flame/15 text-flame' : 'bg-surface-muted text-muted',
        )}
      >
        <Flame className="size-7" fill={lit ? 'currentColor' : 'none'} />
      </motion.span>
      <div className="min-w-0 flex-1">
        <p className="font-bold">
          <motion.span
            key={streak.current}
            initial={{ y: -8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="inline-block tabular-nums"
          >
            {streak.current}
          </motion.span>{' '}
          {streak.current === 1 ? 'día perfecto' : 'días perfectos'}
        </p>
        <p className="text-sm text-muted">{hint(streak)}</p>
      </div>
      {streak.best > 0 && (
        <p className="shrink-0 text-right text-xs text-muted">
          Mejor
          <span className="block text-base font-bold text-fg tabular-nums">
            {streak.best}
          </span>
        </p>
      )}
    </section>
  )
}
