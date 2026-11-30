export type AppErrorCode =
  | 'invalid_credentials'
  | 'email_in_use'
  | 'invalid_invite_code'
  | 'weak_password'
  | 'rate_limited'
  | 'network'
  | 'not_authenticated'
  | 'forbidden'
  | 'conflict'
  | 'date_not_editable'
  | 'task_not_scheduled'
  | 'task_archived'
  | 'start_date_in_past'
  | 'start_date_locked'
  | 'task_type_immutable'
  | 'unknown'

/** Error type shared by every layer. Repositories translate backend errors into it. */
export class AppError extends Error {
  readonly code: AppErrorCode

  constructor(code: AppErrorCode, options?: { cause?: unknown }) {
    super(code, options)
    this.name = 'AppError'
    this.code = code
  }
}

const MESSAGES: Record<AppErrorCode, string> = {
  invalid_credentials: 'Correo o contraseña incorrectos.',
  email_in_use: 'Ya existe una cuenta con este correo.',
  invalid_invite_code: 'El código de invitación no es válido.',
  weak_password: 'La contraseña es muy débil. Usa al menos 8 caracteres.',
  rate_limited: 'Demasiados intentos. Espera un momento e inténtalo de nuevo.',
  network: 'Sin conexión. Revisa tu internet e inténtalo de nuevo.',
  not_authenticated: 'Tu sesión expiró. Inicia sesión de nuevo.',
  forbidden: 'No tienes permiso para hacer esto.',
  conflict: 'Este registro ya existe.',
  date_not_editable: 'Solo puedes modificar el día de hoy.',
  task_not_scheduled: 'Esta tarea no está programada para hoy.',
  task_archived: 'Esta tarea está archivada.',
  start_date_in_past: 'La fecha de inicio no puede estar en el pasado.',
  start_date_locked: 'No puedes cambiar la fecha de una tarea que ya empezó.',
  task_type_immutable: 'No puedes cambiar el tipo de una tarea existente.',
  unknown: 'Algo salió mal. Inténtalo de nuevo.',
}

export function getErrorMessage(error: unknown): string {
  return error instanceof AppError ? MESSAGES[error.code] : MESSAGES.unknown
}
