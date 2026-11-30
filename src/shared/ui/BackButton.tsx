import { ArrowLeft } from 'lucide-react'
import { Button } from './Button'

export function BackButton({
  onClick,
  label = 'Volver',
}: {
  onClick: () => void
  label?: string
}) {
  return (
    <Button variant="ghost" onClick={onClick} className="mb-2 -ml-4 text-muted">
      <ArrowLeft className="size-5" aria-hidden />
      {label}
    </Button>
  )
}
