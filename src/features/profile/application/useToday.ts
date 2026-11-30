import { useCallback, useSyncExternalStore } from 'react'
import { DEFAULT_TIME_ZONE, todayInTimeZone, type ISODate } from '@/shared/lib/dates'
import { useProfile } from './useProfile'

const TICK_MS = 30_000

function subscribeToClock(onChange: () => void): () => void {
  const interval = window.setInterval(onChange, TICK_MS)
  document.addEventListener('visibilitychange', onChange)
  return () => {
    window.clearInterval(interval)
    document.removeEventListener('visibilitychange', onChange)
  }
}

/** The user's time zone (from the profile) and the current date there. Re-renders at midnight. */
export function useToday(): { today: ISODate; timezone: string } {
  const { data: profile } = useProfile()
  const timezone = profile?.timezone ?? DEFAULT_TIME_ZONE
  const getSnapshot = useCallback(() => todayInTimeZone(timezone), [timezone])
  const today = useSyncExternalStore(subscribeToClock, getSnapshot)
  return { today, timezone }
}
