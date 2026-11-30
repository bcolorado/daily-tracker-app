# Daily Tracker

Tracker personal de hábitos y tareas diarias, mobile-first e instalable como PWA.

- Tareas **recurrentes** (días de la semana) y **puntuales** (una fecha).
- Vista **Hoy**: solo el día actual es editable (lo garantiza la base de datos, no solo la UI).
- **Rachas** estilo Duolingo por tarea y de "días perfectos", con celebraciones.
- **Calendario** tipo heatmap con el detalle de cada día y planificación hasta 3 meses adelante.
- **Progreso**: rachas, cumplimiento de 7 y 30 días y por tarea.
- Notas diarias, tema claro/oscuro/sistema, zona horaria configurable (por defecto `America/Bogota`).
- Registro cerrado con **código de invitación**.

## Stack

React 19 + Vite + TypeScript estricto · Tailwind CSS v4 · Supabase (Auth + Postgres + RLS) ·
React Router · TanStack Query · React Hook Form + Zod · date-fns · Motion · vite-plugin-pwa ·
Vitest. Hosting en Netlify.

## Requisitos

- Node.js 22+
- Un proyecto en [Supabase](https://supabase.com) (el plan gratuito sirve)
- Una cuenta en [Netlify](https://netlify.com) para el despliegue

## Puesta en marcha local

```bash
npm install
cp .env.example .env   # y completa los valores
npm run dev
```

Variables de entorno (`.env`, ver [.env.example](.env.example)):

| Variable                 | Dónde encontrarla                                             |
| ------------------------ | ------------------------------------------------------------- |
| `VITE_SUPABASE_URL`      | Supabase → Project Settings → Data API                        |
| `VITE_SUPABASE_ANON_KEY` | Supabase → Project Settings → API Keys (publishable/anon key) |

> Todo lo que empieza por `VITE_` llega al navegador. **Nunca** uses la `service_role`/secret key.

## Base de datos (Supabase)

Las migraciones están en [supabase/migrations](supabase/migrations):

1. `initial_schema` — tablas, restricciones e índices.
2. `business_rules` — triggers: solo hoy editable, versionado de horarios, código de invitación,
   creación del perfil.
3. `rls_and_grants` — Row Level Security en todas las tablas y permisos mínimos.

Aplicarlas:

```bash
npx supabase@^3.4.0 login
npx supabase@^3.4.0 link --project-ref <tu-project-ref>
npm run db:push        # aplica las migraciones pendientes
npm run db:types       # regenera src/shared/types/database.types.ts
```

> `db push` usa el puerto de Postgres (5432/6543). Algunas redes corporativas lo bloquean; en ese
> caso ejecútalo desde otra red.

### Configuración en el dashboard

- **Authentication → Sign In / Providers → Email**: activado, con **Confirm email desactivado**.
- **Authentication → URL Configuration**: pon la URL de Netlify en _Site URL_ y añádela a
  _Redirect URLs_ (y `http://localhost:5173` para desarrollo).

### Código de invitación

Sin código configurado, el registro está cerrado. Para definirlo o cambiarlo, en **SQL Editor**:

```sql
insert into private.app_settings (key, value)
values ('invite_code', 'TU-CODIGO-SECRETO')
on conflict (key) do update set value = excluded.value;
```

El código se valida en un trigger de `auth.users`, así que no se puede saltar desde el cliente.

### Datos de prueba

[supabase/seed.sql](supabase/seed.sql) crea tareas de ejemplo con 45 días de historial. Regístrate
primero, cambia el email del script por el tuyo y ejecútalo en el **SQL Editor**.

## Despliegue en Netlify

1. Importa el repositorio en Netlify. [netlify.toml](netlify.toml) ya define el build
   (`npm run build`), la carpeta `dist` y el fallback SPA.
2. En **Site configuration → Environment variables** añade `VITE_SUPABASE_URL` y
   `VITE_SUPABASE_ANON_KEY`.
3. Despliega y añade la URL resultante en Supabase (ver _URL Configuration_).

## PWA

- Se puede instalar desde el navegador: en Android/Chrome "Instalar app"; en iOS/Safari
  Compartir → "Añadir a pantalla de inicio".
- El service worker solo cachea la app (HTML/JS/CSS/iconos); los datos siempre van a Supabase.
- Cuando hay un despliegue nuevo, la app muestra "Hay una nueva versión" para recargar.
- Iconos: el origen es [public/icon.svg](public/icon.svg). Tras modificarlo, ejecuta
  `npm run pwa:assets` para regenerar los PNG.

## Scripts

| Script               | Descripción                                     |
| -------------------- | ----------------------------------------------- |
| `npm run dev`        | Servidor de desarrollo                          |
| `npm run build`      | Typecheck + build de producción                 |
| `npm run preview`    | Sirve el build (útil para probar la PWA)        |
| `npm test`           | Tests unitarios (Vitest)                        |
| `npm run lint`       | ESLint                                          |
| `npm run format`     | Prettier                                        |
| `npm run typecheck`  | `tsc -b`                                        |
| `npm run db:push`    | Aplica migraciones al proyecto enlazado         |
| `npm run db:types`   | Regenera los tipos de la base de datos          |
| `npm run pwa:assets` | Regenera los iconos PWA desde `public/icon.svg` |

## Arquitectura

```
src/
  app/          # shell: providers, router, layout, navegación, PWA
  features/
    auth/       # login, registro, sesión
    tasks/      # CRUD de tareas, horarios, historial
    today/      # checklist del día
    streaks/    # rachas y celebraciones
    calendar/   # heatmap mensual
    stats/      # progreso
    notes/      # notas diarias
    settings/   # tema, zona horaria, cerrar sesión
  shared/       # lib (fechas, errores, supabase), ui, config, theme, types
```

Cada feature se divide en capas:

- `domain/` — tipos y lógica pura (rachas, horarios, estadísticas), cubierta por tests.
- `data/` — repositorios que hablan con Supabase y mapean filas a tipos de dominio.
- `application/` — hooks de TanStack Query (caché, mutaciones optimistas).
- `ui/` — componentes y páginas.

### Reglas importantes

- **"Hoy"** se calcula en la zona horaria del perfil, igual en cliente y en base de datos.
- Solo se pueden marcar tareas y editar la nota **del día actual**; los triggers rechazan el resto.
- Los cambios de horario de una tarea aplican **desde hoy**; el historial pasado no cambia.
- Un día sin tareas programadas no rompe ni extiende rachas; un día de hoy aún pendiente tampoco
  la rompe.

## Licencia

[MIT](LICENSE)
