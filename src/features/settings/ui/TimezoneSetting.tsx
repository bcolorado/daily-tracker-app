import { LocateFixed } from 'lucide-react'
import { useId } from 'react'
import { useProfile, useUpdateProfile } from '@/features/profile/application/useProfile'
import { detectTimeZone } from '@/shared/lib/dates'
import { getErrorMessage } from '@/shared/lib/errors'
import { Button } from '@/shared/ui/Button'
import { ErrorAlert } from '@/shared/ui/ErrorAlert'
import { Skeleton } from '@/shared/ui/Skeleton'

const TIME_ZONES = Intl.supportedValuesOf('timeZone')

function formatTimeZone(timeZone: string): string {
  return timeZone.replaceAll('_', ' ')
}

export function TimezoneSetting() {
  const selectId = useId()
  const { data: profile, isPending, isError, error } = useProfile()
  const update = useUpdateProfile()
  const detected = detectTimeZone()

  if (isPending) return <Skeleton className="h-12" />
  if (isError) return <ErrorAlert message={getErrorMessage(error)} />

  const current = profile.timezone
  const options = TIME_ZONES.includes(current) ? TIME_ZONES : [current, ...TIME_ZONES]

  return (
    <div className="space-y-3">
      <label htmlFor={selectId} className="block text-sm font-medium">
        Zona horaria
      </label>
      <select
        id={selectId}
        value={current}
        disabled={update.isPending}
        onChange={(event) => update.mutate({ timezone: event.target.value })}
        className="min-h-12 w-full rounded-2xl border border-border bg-surface px-4 text-base outline-none focus:border-primary focus:ring-4 focus:ring-primary/15 disabled:opacity-60"
      >
        {options.map((tz) => (
          <option key={tz} value={tz}>
            {formatTimeZone(tz)}
          </option>
        ))}
      </select>
      <p className="text-sm text-muted">Define cuándo empieza y termina tu día.</p>
      {current !== detected && (
        <Button
          variant="secondary"
          fullWidth
          loading={update.isPending}
          onClick={() => update.mutate({ timezone: detected })}
        >
          {!update.isPending && <LocateFixed className="size-4" aria-hidden />}
          Usar la de este dispositivo ({formatTimeZone(detected)})
        </Button>
      )}
      {update.isError && <ErrorAlert message={getErrorMessage(update.error)} />}
    </div>
  )
}
