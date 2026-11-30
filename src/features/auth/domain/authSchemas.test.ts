import { describe, expect, it } from 'vitest'
import { loginSchema, registerSchema } from './authSchemas'

describe('loginSchema', () => {
  it('normalizes the email', () => {
    const result = loginSchema.parse({ email: '  Me@Example.COM ', password: 'x' })
    expect(result.email).toBe('me@example.com')
  })

  it('rejects invalid emails and empty passwords', () => {
    const result = loginSchema.safeParse({ email: 'nope', password: '' })
    expect(result.success).toBe(false)
    expect(result.error?.issues.map((i) => i.path[0])).toEqual(['email', 'password'])
  })
})

describe('registerSchema', () => {
  const valid = {
    displayName: '',
    email: 'me@example.com',
    password: '12345678',
    inviteCode: ' secret ',
  }

  it('accepts a valid form and trims the invite code', () => {
    expect(registerSchema.parse(valid).inviteCode).toBe('secret')
  })

  it('requires an 8+ character password and an invite code', () => {
    const result = registerSchema.safeParse({
      ...valid,
      password: '1234',
      inviteCode: '  ',
    })
    expect(result.success).toBe(false)
    expect(result.error?.issues.map((i) => i.path[0])).toEqual(['password', 'inviteCode'])
  })
})
