import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

interface ProgressRingProps {
  /** 0..1 */
  value: number
  label: string
  size?: number
  strokeWidth?: number
  className?: string
  indicatorClassName?: string
  children?: ReactNode
}

export function ProgressRing({
  value,
  label,
  size = 96,
  strokeWidth = 10,
  className,
  indicatorClassName = 'text-primary',
  children,
}: ProgressRingProps) {
  const clamped = Math.min(Math.max(value, 0), 1)
  const radius = (size - strokeWidth) / 2

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped * 100)}
      className={cn('relative inline-grid shrink-0 place-items-center', className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-surface-muted"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          className={indicatorClassName}
          initial={false}
          animate={{ pathLength: clamped, opacity: clamped === 0 ? 0 : 1 }}
          transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        />
      </svg>
      {children && (
        <div className="absolute inset-0 grid place-items-center">{children}</div>
      )}
    </div>
  )
}
