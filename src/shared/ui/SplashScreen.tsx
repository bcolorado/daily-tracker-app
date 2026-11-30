import { motion } from 'motion/react'
import { AppLogo } from './AppLogo'

export function SplashScreen() {
  return (
    <div
      className="flex min-h-dvh items-center justify-center"
      role="status"
      aria-label="Cargando"
    >
      <motion.div
        animate={{ scale: [1, 1.06, 1] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <AppLogo />
      </motion.div>
    </div>
  )
}
