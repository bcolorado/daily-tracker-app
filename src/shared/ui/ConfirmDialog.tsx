import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Button } from './Button'
import type { ButtonVariant } from './buttonClasses'

interface ConfirmDialogProps {
  open: boolean
  title: string
  description?: ReactNode
  confirmLabel: string
  cancelLabel?: string
  variant?: ButtonVariant
  loading?: boolean
  onConfirm: () => void
  onClose: () => void
  /** Extra content, e.g. an error message. */
  children?: ReactNode
}

/** Modal confirmation built on the native <dialog> (focus trap, Esc, backdrop). */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancelar',
  variant = 'danger',
  loading = false,
  onConfirm,
  onClose,
  children,
}: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onClose={onClose}
      onCancel={(event) => {
        if (loading) event.preventDefault()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-3xl bg-surface p-6 text-fg shadow-card backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >
      <h2 id={titleId} className="text-lg font-bold">
        {title}
      </h2>
      {description && (
        <div id={descriptionId} className="mt-2 text-sm text-muted">
          {description}
        </div>
      )}
      {children && <div className="mt-4">{children}</div>}
      <div className="mt-6 grid grid-cols-2 gap-3">
        <Button variant="secondary" onClick={onClose} disabled={loading}>
          {cancelLabel}
        </Button>
        <Button variant={variant} onClick={onConfirm} loading={loading}>
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  )
}
