import type { Options } from 'canvas-confetti'

export type ConfettiSize = 'small' | 'medium' | 'big'

const COLORS = ['#f97316', '#6366f1', '#22c55e', '#eab308', '#ec4899', '#0ea5e9']

/** canvas-confetti is loaded lazily, the first time there is something to celebrate. */
export async function fireConfetti(size: ConfettiSize): Promise<void> {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const { default: confetti } = await import('canvas-confetti')
  const base: Options = {
    colors: COLORS,
    disableForReducedMotion: true,
    zIndex: 60,
    origin: { y: 0.7 },
  }

  if (size === 'small') {
    void confetti({ ...base, particleCount: 50, spread: 60, startVelocity: 35 })
    return
  }

  void confetti({ ...base, particleCount: 110, spread: 80 })
  if (size === 'big') {
    // Extra side bursts for milestones.
    window.setTimeout(() => {
      void confetti({ ...base, particleCount: 80, angle: 60, origin: { x: 0, y: 0.75 } })
      void confetti({ ...base, particleCount: 80, angle: 120, origin: { x: 1, y: 0.75 } })
    }, 250)
  }
}
