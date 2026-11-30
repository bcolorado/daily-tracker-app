import { Link, isRouteErrorResponse, useRouteError } from 'react-router'
import { ROUTES } from '@/shared/config/routes'
import { buttonClasses } from '@/shared/ui/buttonClasses'

export function RouteError() {
  const error = useRouteError()
  const notFound = isRouteErrorResponse(error) && error.status === 404

  if (import.meta.env.DEV) console.error(error)

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col items-center justify-center px-6 text-center">
      <span className="mb-4 text-6xl" aria-hidden>
        {notFound ? '🧭' : '😵‍💫'}
      </span>
      <h1 className="text-2xl font-bold">
        {notFound ? 'Página no encontrada' : 'Algo salió mal'}
      </h1>
      <p className="mt-2 text-muted">
        {notFound
          ? 'La página que buscas no existe.'
          : 'Ocurrió un error inesperado. Intenta de nuevo en un momento.'}
      </p>
      <Link to={ROUTES.today} className={buttonClasses({ className: 'mt-8' })}>
        Volver a hoy
      </Link>
    </main>
  )
}
