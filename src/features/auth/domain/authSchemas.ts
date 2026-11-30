import { z } from 'zod'

const email = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, 'Ingresa tu correo.')
  .pipe(z.email('Ingresa un correo válido.'))

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Ingresa tu contraseña.'),
})

export const registerSchema = z.object({
  displayName: z.string().trim().max(60, 'Máximo 60 caracteres.'),
  email,
  password: z
    .string()
    .min(8, 'Usa al menos 8 caracteres.')
    .max(72, 'Máximo 72 caracteres.'),
  inviteCode: z.string().trim().min(1, 'Ingresa el código de invitación.'),
})

export type LoginFormInput = z.input<typeof loginSchema>
export type LoginFormValues = z.output<typeof loginSchema>
export type RegisterFormInput = z.input<typeof registerSchema>
export type RegisterFormValues = z.output<typeof registerSchema>
