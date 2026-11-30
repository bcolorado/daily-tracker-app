import { RotateCw } from 'lucide-react'
import { getErrorMessage } from '@/shared/lib/errors'
import { Button } from './Button'
import { ErrorAlert } from './ErrorAlert'

export function QueryError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <div className="space-y-3">
      <ErrorAlert message={getErrorMessage(error)} />
      <Button variant="secondary" onClick={onRetry}>
        <RotateCw className="size-4" aria-hidden />
        Reintentar
      </Button>
    </div>
  )
}
