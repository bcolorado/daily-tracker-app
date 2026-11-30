import { AppError, type AppErrorCode } from './errors'

/** Minimal shape of Supabase Auth errors (AuthError). */
export interface AuthErrorLike {
  message: string
  code?: string
  status?: number
  name?: string
}

/** Minimal shape of PostgREST errors (PostgrestError). */
export interface PostgrestErrorLike {
  message: string
  code: string
}

const AUTH_CODES: Record<string, AppErrorCode> = {
  invalid_credentials: 'invalid_credentials',
  user_already_exists: 'email_in_use',
  email_exists: 'email_in_use',
  weak_password: 'weak_password',
  over_request_rate_limit: 'rate_limited',
  over_email_send_rate_limit: 'rate_limited',
  session_not_found: 'not_authenticated',
  refresh_token_not_found: 'not_authenticated',
}

// Messages raised by our own database triggers (see supabase/migrations).
const DB_RULE_CODES: Record<string, AppErrorCode> = {
  DATE_NOT_EDITABLE: 'date_not_editable',
  TASK_NOT_SCHEDULED: 'task_not_scheduled',
  TASK_ARCHIVED: 'task_archived',
  START_DATE_IN_PAST: 'start_date_in_past',
  START_DATE_LOCKED: 'start_date_locked',
  TASK_TYPE_IMMUTABLE: 'task_type_immutable',
}

function isNetworkFailure(message: string): boolean {
  return /failed to fetch|networkerror|load failed|network request failed/i.test(message)
}

export function mapAuthError(error: AuthErrorLike): AppError {
  const mapped = error.code ? AUTH_CODES[error.code] : undefined
  if (mapped) return new AppError(mapped, { cause: error })

  // The invite-code trigger aborts the auth.users insert; GoTrue reports it generically.
  if (/database error saving new user/i.test(error.message)) {
    return new AppError('invalid_invite_code', { cause: error })
  }
  if (error.name === 'AuthRetryableFetchError' || isNetworkFailure(error.message)) {
    return new AppError('network', { cause: error })
  }
  if (error.status === 429) return new AppError('rate_limited', { cause: error })

  return new AppError('unknown', { cause: error })
}

export function mapPostgrestError(error: PostgrestErrorLike): AppError {
  if (error.code === 'P0001') {
    return new AppError(DB_RULE_CODES[error.message] ?? 'unknown', { cause: error })
  }
  if (error.code === '42501') return new AppError('forbidden', { cause: error })
  if (error.code === '23505') return new AppError('conflict', { cause: error })
  if (error.code === 'PGRST301' || error.code === 'PGRST303') {
    return new AppError('not_authenticated', { cause: error })
  }
  if (isNetworkFailure(error.message)) return new AppError('network', { cause: error })

  return new AppError('unknown', { cause: error })
}
