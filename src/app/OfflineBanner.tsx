import { WifiOff } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useOnlineStatus } from '@/shared/lib/useOnlineStatus'

export function OfflineBanner() {
  const online = useOnlineStatus()

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 top-[calc(env(safe-area-inset-top)+0.75rem)] z-50 mx-auto max-w-sm"
    >
      <AnimatePresence>
        {!online && (
          <motion.p
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="flex items-center gap-2 rounded-2xl bg-fg px-4 py-2.5 text-sm font-medium text-bg shadow-card"
          >
            <WifiOff className="size-4 shrink-0" aria-hidden />
            Sin conexión. Tus cambios se enviarán al reconectar.
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}
