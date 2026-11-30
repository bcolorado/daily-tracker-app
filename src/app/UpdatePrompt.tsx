import { RefreshCw, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { buttonClasses } from '@/shared/ui/buttonClasses'

const UPDATE_CHECK_MS = 60 * 60 * 1000

/** Registers the service worker and offers to reload when a new version is ready. */
export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    // Installed PWAs can stay open for days; check for new deploys periodically.
    onRegisteredSW(_url, registration) {
      if (!registration) return
      window.setInterval(() => void registration.update(), UPDATE_CHECK_MS)
    },
  })

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-[calc(env(safe-area-inset-bottom)+5.5rem)] z-50 mx-auto max-w-sm md:bottom-8"
    >
      <AnimatePresence>
        {needRefresh && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="pointer-events-auto flex items-center gap-2 rounded-3xl border border-border/60 bg-surface p-2 pl-4 shadow-card"
          >
            <p className="min-w-0 flex-1 text-sm font-medium">Hay una nueva versión.</p>
            <button
              type="button"
              onClick={() => void updateServiceWorker(true)}
              className={buttonClasses()}
            >
              <RefreshCw className="size-4" aria-hidden />
              Actualizar
            </button>
            <button
              type="button"
              aria-label="Ahora no"
              onClick={() => setNeedRefresh(false)}
              className={buttonClasses({ variant: 'ghost', size: 'icon' })}
            >
              <X className="size-5" aria-hidden />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
