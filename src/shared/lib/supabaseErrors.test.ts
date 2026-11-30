import { describe, expect, it } from 'vitest'
import { mapAuthError, mapPostgrestError } from './supabaseErrors'

describe('mapAuthError', () => {
  it.each([
    [
      { code: 'invalid_credentials', message: 'Invalid login credentials' },
      'invalid_credentials',
    ],
    [{ code: 'user_already_exists', message: 'User already registered' }, 'email_in_use'],
    [{ code: 'email_exists', message: 'Email exists' }, 'email_in_use'],
    [{ code: 'weak_password', message: 'Weak' }, 'weak_password'],
    [{ code: 'over_request_rate_limit', message: 'Too many' }, 'rate_limited'],
    [
      {
        code: 'unexpected_failure',
        message: 'Database error saving new user',
        status: 500,
      },
      'invalid_invite_code',
    ],
    [
      { name: 'AuthRetryableFetchError', message: 'Failed to fetch', status: 0 },
      'network',
    ],
    [{ message: 'Something odd', status: 429 }, 'rate_limited'],
    [{ message: 'Something odd' }, 'unknown'],
  ])('maps %o to %s', (input, expected) => {
    expect(mapAuthError(input).code).toBe(expected)
  })
})

describe('mapPostgrestError', () => {
  it.each([
    [{ code: 'P0001', message: 'DATE_NOT_EDITABLE' }, 'date_not_editable'],
    [{ code: 'P0001', message: 'TASK_NOT_SCHEDULED' }, 'task_not_scheduled'],
    [{ code: 'P0001', message: 'TASK_ARCHIVED' }, 'task_archived'],
    [{ code: 'P0001', message: 'START_DATE_LOCKED' }, 'start_date_locked'],
    [{ code: 'P0001', message: 'SOMETHING_NEW' }, 'unknown'],
    [
      { code: '42501', message: 'new row violates row-level security policy' },
      'forbidden',
    ],
    [{ code: '23505', message: 'duplicate key' }, 'conflict'],
    [{ code: 'PGRST301', message: 'JWT expired' }, 'not_authenticated'],
    [{ code: '', message: 'TypeError: Failed to fetch' }, 'network'],
  ])('maps %o to %s', (input, expected) => {
    expect(mapPostgrestError(input).code).toBe(expected)
  })
})
