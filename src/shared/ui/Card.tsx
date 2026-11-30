import type { ReactNode } from 'react'

interface CardProps {
  title?: string
  children: ReactNode
}

export function Card({ title, children }: CardProps) {
  return (
    <section className="rounded-3xl border border-border/60 bg-surface p-5 shadow-card">
      {title && (
        <h2 className="mb-4 text-xs font-semibold tracking-wider text-muted uppercase">
          {title}
        </h2>
      )}
      {children}
    </section>
  )
}
