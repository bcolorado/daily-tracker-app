import {
  CalendarDays,
  ChartColumn,
  ListChecks,
  Settings,
  type LucideIcon,
} from 'lucide-react'
import { motion } from 'motion/react'
import { NavLink } from 'react-router'
import { cn } from '@/shared/lib/cn'
import { ROUTES } from '@/shared/config/routes'

interface NavItem {
  to: string
  label: string
  Icon: LucideIcon
}

const NAV_ITEMS: readonly NavItem[] = [
  { to: ROUTES.today, label: 'Hoy', Icon: ListChecks },
  { to: ROUTES.calendar, label: 'Calendario', Icon: CalendarDays },
  { to: ROUTES.stats, label: 'Progreso', Icon: ChartColumn },
  { to: ROUTES.settings, label: 'Ajustes', Icon: Settings },
]

/** Bottom tab bar on mobile, vertical rail on wider screens. */
export function NavBar() {
  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/85 pb-safe backdrop-blur-xl md:inset-y-0 md:right-auto md:w-24 md:border-t-0 md:border-r md:pt-safe md:pb-0"
    >
      <ul className="mx-auto flex max-w-xl items-stretch justify-around px-2 md:h-full md:flex-col md:justify-center md:gap-3 md:px-3">
        {NAV_ITEMS.map(({ to, label, Icon }) => (
          <li key={to} className="flex-1 md:flex-none">
            <NavLink
              to={to}
              end
              className={({ isActive }) =>
                cn(
                  'relative flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-semibold tracking-wide transition-colors',
                  isActive ? 'text-primary' : 'text-muted hover:text-fg',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      aria-hidden
                      className="absolute inset-x-2 inset-y-1.5 rounded-2xl bg-primary-soft"
                      transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                    />
                  )}
                  <Icon
                    aria-hidden
                    className="relative size-6"
                    strokeWidth={isActive ? 2.4 : 2}
                  />
                  <span className="relative">{label}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
