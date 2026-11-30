/** Shown instead of the app when required environment variables are missing. */
export function ConfigErrorScreen({ keys }: { keys: readonly string[] }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6">
      <span className="mb-4 text-5xl" aria-hidden>
        🔧
      </span>
      <h1 className="text-2xl font-bold">Falta configuración</h1>
      <p className="mt-2 text-muted">
        Revisa tu archivo <code>.env</code> (o las variables de entorno en Netlify).
        Faltan o no son válidas:
      </p>
      <ul className="mt-4 space-y-1 font-mono text-sm">
        {keys.map((key) => (
          <li key={key} className="rounded-lg bg-surface-muted px-3 py-2">
            {key}
          </li>
        ))}
      </ul>
    </main>
  )
}
