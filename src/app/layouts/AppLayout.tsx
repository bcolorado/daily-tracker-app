import { motion } from 'motion/react'
import { Outlet, useLocation } from 'react-router'
import { NavBar } from './NavBar'

export function AppLayout() {
  const { pathname } = useLocation()

  return (
    <div className="min-h-dvh md:pl-24">
      <a
        href="#main"
        className="sr-only rounded-xl bg-surface px-4 py-3 font-semibold shadow-card focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
      >
        Saltar al contenido
      </a>
      <motion.main
        id="main"
        tabIndex={-1}
        key={pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="mx-auto w-full max-w-xl px-4 pt-[calc(env(safe-area-inset-top)+1.5rem)] pb-[calc(env(safe-area-inset-bottom)+6rem)] outline-none sm:px-6 md:pb-12"
      >
        <Outlet />
      </motion.main>
      <NavBar />
    </div>
  )
}
