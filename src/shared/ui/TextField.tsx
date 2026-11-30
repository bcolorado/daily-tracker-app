import { useId, type ComponentPropsWithRef, type ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

interface TextFieldProps extends ComponentPropsWithRef<'input'> {
  label: string
  error?: string
  hint?: string
  /** Element rendered inside the input, on the right (e.g. a visibility toggle). */
  trailing?: ReactNode
}

export function TextField({
  label,
  error,
  hint,
  trailing,
  id,
  className,
  ...props
}: TextFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const messageId = `${inputId}-message`
  const message = error ?? hint

  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={inputId} className="block text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className={cn(
            'min-h-12 w-full rounded-2xl border border-border bg-surface px-4 text-base text-fg transition outline-none placeholder:text-muted/70',
            'focus:border-primary focus:ring-4 focus:ring-primary/15',
            error && 'border-danger focus:border-danger focus:ring-danger/15',
            trailing ? 'pr-14' : undefined,
          )}
          {...props}
        />
        {trailing && (
          <div className="absolute inset-y-0 right-1 flex items-center">{trailing}</div>
        )}
      </div>
      {message && (
        <p id={messageId} className={cn('text-sm', error ? 'text-danger' : 'text-muted')}>
          {message}
        </p>
      )}
    </div>
  )
}
