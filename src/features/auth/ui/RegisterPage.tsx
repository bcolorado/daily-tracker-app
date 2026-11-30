import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { ROUTES } from '@/shared/config/routes'
import { detectTimeZone } from '@/shared/lib/dates'
import { getErrorMessage } from '@/shared/lib/errors'
import { Button } from '@/shared/ui/Button'
import { ErrorAlert } from '@/shared/ui/ErrorAlert'
import { TextField } from '@/shared/ui/TextField'
import { useSignUp } from '../application/useAuthMutations'
import {
  registerSchema,
  type RegisterFormInput,
  type RegisterFormValues,
} from '../domain/authSchemas'
import { AuthFooterLink } from './AuthFooterLink'
import { AuthLayout } from './AuthLayout'
import { PasswordField } from './PasswordField'

export function RegisterPage() {
  const signUp = useSignUp()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormInput, unknown, RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { displayName: '', email: '', password: '', inviteCode: '' },
  })

  const onSubmit = handleSubmit(({ displayName, ...values }) =>
    signUp.mutate({
      ...values,
      displayName: displayName || undefined,
      timezone: detectTimeZone(),
    }),
  )

  return (
    <AuthLayout
      title="Crea tu cuenta"
      subtitle="Necesitas un código de invitación para registrarte."
      footer={
        <AuthFooterLink prompt="¿Ya tienes cuenta?" to={ROUTES.login}>
          Inicia sesión
        </AuthFooterLink>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {signUp.isError && <ErrorAlert message={getErrorMessage(signUp.error)} />}
        <TextField
          label="Nombre (opcional)"
          autoComplete="given-name"
          error={errors.displayName?.message}
          {...register('displayName')}
        />
        <TextField
          label="Correo"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          error={errors.email?.message}
          {...register('email')}
        />
        <PasswordField
          label="Contraseña"
          autoComplete="new-password"
          hint="Mínimo 8 caracteres."
          error={errors.password?.message}
          {...register('password')}
        />
        <TextField
          label="Código de invitación"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          error={errors.inviteCode?.message}
          {...register('inviteCode')}
        />
        <Button type="submit" size="lg" fullWidth loading={signUp.isPending}>
          Crear cuenta
        </Button>
      </form>
    </AuthLayout>
  )
}
