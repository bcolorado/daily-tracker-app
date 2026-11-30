import { AnimatePresence, motion } from 'motion/react'
import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import type { Celebration } from '../domain/celebrations'
import type { ActiveCelebration } from './useCelebration'

const AUTO_DISMISS_MS = 3500

function celebrationContent(celebration: Celebration) {
  if (celebration.kind === 'perfect-day') {
    return {
      emoji: celebration.milestone ? '🏆' : '🎉',
      title: '¡Día perfecto!',
      subtitle:
        celebration.streak > 1
          ? `${celebration.streak} días perfectos seguidos 🔥`
          : 'Completaste todas tus tareas de hoy',
    }
  }
  return {
    emoji: '🔥',
    title: `¡${celebration.streak} días seguidos!`,
    subtitle: `Racha en «${celebration.taskTitle}»`,
  }
}

interface CelebrationToastProps {
  active: ActiveCelebration | null
  onDismiss: () => void
}

export function CelebrationToast({ active, onDismiss }: CelebrationToastProps) {
  useEffect(() => {
    if (!active) return
    const timeout = window.setTimeout(onDismiss, AUTO_DISMISS_MS)
    return () => window.clearTimeout(timeout)
  }, [active, onDismiss])

  const content = active ? celebrationContent(active.celebration) : null

  return createPortal(
    // The live region stays mounted so screen readers announce new content.
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-[calc(env(safe-area-inset-bottom)+5.5rem)] z-50 mx-auto max-w-sm md:bottom-8"
    >
      <AnimatePresence>
        {active && content && (
          <motion.button
            key={active.id}
            type="button"
            onClick={onDismiss}
            initial={{ opacity: 0, y: 24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="pointer-events-auto flex min-h-11 w-full items-center gap-4 rounded-3xl border border-border/60 bg-surface p-4 text-left shadow-card"
          >
            <motion.span
              aria-hidden
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: [0, 1.3, 1], rotate: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl"
            >
              {content.emoji}
            </motion.span>
            <span className="min-w-0">
              <span className="block text-lg font-bold">{content.title}</span>
              <span className="block truncate text-sm text-muted">
                {content.subtitle}
              </span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>,
    document.body,
  )
}
