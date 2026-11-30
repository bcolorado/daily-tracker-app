import { useCallback, useRef, useState } from 'react'
import type { Celebration } from '../domain/celebrations'
import { fireConfetti, type ConfettiSize } from './confetti'

export interface ActiveCelebration {
  /** Changes on every celebration so repeated ones re-animate. */
  id: number
  celebration: Celebration
}

function confettiSize(celebration: Celebration): ConfettiSize {
  if (celebration.kind === 'task-milestone') return 'small'
  return celebration.milestone ? 'big' : 'medium'
}

export function useCelebration() {
  const [active, setActive] = useState<ActiveCelebration | null>(null)
  const nextId = useRef(0)

  const celebrate = useCallback((celebration: Celebration) => {
    nextId.current += 1
    setActive({ id: nextId.current, celebration })
    void fireConfetti(confettiSize(celebration))
  }, [])

  const dismiss = useCallback(() => setActive(null), [])

  return { active, celebrate, dismiss }
}
