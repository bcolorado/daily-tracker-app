import { Link } from 'react-router'
import type { ReactNode } from 'react'

export function AuthFooterLink({
  prompt,
  to,
  children,
}: {
  prompt: string
  to: string
  children: ReactNode
}) {
  return (
    <>
      {prompt}{' '}
      <Link
        to={to}
        className="inline-flex min-h-11 items-center font-semibold text-primary hover:underline"
      >
        {children}
      </Link>
    </>
  )
}
