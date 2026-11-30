import { motion } from 'motion/react'
import { Outlet, useLocation } from 'react-router'
import { NavBar } from './NavBar'

export function AppLayout() {
  const { pathname } = useLocation()

  return (
    <div className="min-h-dvh md:pl-24">
      <motion.main
        key={pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="mx-auto w-full max-w-xl px-4 pt-[calc(env(safe-area-inset-top)+1.5rem)] pb-[calc(env(safe-area-inset-bottom)+6rem)] sm:px-6 md:pb-12"
      >
        <Outlet />
      </motion.main>
      <NavBar />
    </div>
  )
}
