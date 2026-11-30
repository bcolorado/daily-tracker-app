import { useId, type ComponentPropsWithRef } from 'react'
import { cn } from '@/shared/lib/cn'

interface TextAreaFieldProps extends ComponentPropsWithRef<'textarea'> {
  label: string
  error?: string
  hint?: string
}

export function TextAreaField({
  label,
  error,
  hint,
  id,
  className,
  rows = 3,
  ...props
}: TextAreaFieldProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const messageId = `${fieldId}-message`
  const message = error ?? hint

  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={fieldId} className="block text-sm font-medium">
        {label}
      </label>
      <textarea
        id={fieldId}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        className={cn(
          'w-full resize-none rounded-2xl border border-border bg-surface px-4 py-3 text-base text-fg transition outline-none placeholder:text-muted/70',
          'focus:border-primary focus:ring-4 focus:ring-primary/15',
          error && 'border-danger focus:border-danger focus:ring-danger/15',
        )}
        {...props}
      />
      {message && (
        <p id={messageId} className={cn('text-sm', error ? 'text-danger' : 'text-muted')}>
          {message}
        </p>
      )}
    </div>
  )
}
