import { useEffect, useState } from 'react'
import type { ISODate } from '@/shared/lib/dates'
import { getErrorMessage } from '@/shared/lib/errors'
import { Card } from '@/shared/ui/Card'
import { QueryError } from '@/shared/ui/QueryError'
import { Skeleton } from '@/shared/ui/Skeleton'
import { TextAreaField } from '@/shared/ui/TextAreaField'
import { useDailyNote, useSaveDailyNote } from '../application/useDailyNote'

export const DAILY_NOTE_MAX_LENGTH = 1000
const AUTOSAVE_DELAY_MS = 800

/** Today's note, saved automatically while typing. Mount with `key={date}`. */
export function DailyNoteCard({ date }: { date: ISODate }) {
  const noteQuery = useDailyNote(date)
  const { mutate: saveNote, status, error } = useSaveDailyNote(date)
  const [draft, setDraft] = useState<string | null>(null)

  const saved = noteQuery.data ?? ''
  const value = draft ?? saved
  // Blank drafts are stored as "no note".
  const isDirty = draft !== null && (draft.trim() === '' ? saved !== '' : draft !== saved)

  useEffect(() => {
    if (!isDirty || draft === null) return
    const timer = window.setTimeout(() => saveNote(draft), AUTOSAVE_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [draft, isDirty, saveNote])

  let statusText = ''
  if (status === 'pending') statusText = 'Guardando…'
  else if (status === 'error') statusText = getErrorMessage(error)
  else if (isDirty) statusText = 'Cambios sin guardar'
  else if (status === 'success') statusText = 'Guardado'

  return (
    <Card>
      {noteQuery.isPending ? (
        <Skeleton className="h-32" />
      ) : noteQuery.isError ? (
        <QueryError error={noteQuery.error} onRetry={() => void noteQuery.refetch()} />
      ) : (
        <>
          <TextAreaField
            label="Nota del día"
            placeholder="¿Cómo te fue hoy? ¿Qué aprendiste?"
            rows={4}
            maxLength={DAILY_NOTE_MAX_LENGTH}
            value={value}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={() => {
              if (isDirty && draft !== null) saveNote(draft)
            }}
          />
          <div className="mt-2 flex justify-between gap-4 text-xs text-muted">
            <span
              aria-live="polite"
              className={status === 'error' ? 'font-medium text-danger' : undefined}
            >
              {statusText}
            </span>
            <span className="tabular-nums">
              {value.length}/{DAILY_NOTE_MAX_LENGTH}
            </span>
          </div>
        </>
      )}
    </Card>
  )
}
