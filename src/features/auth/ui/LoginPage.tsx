import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { ROUTES } from '@/shared/config/routes'
import { getErrorMessage } from '@/shared/lib/errors'
import { Button } from '@/shared/ui/Button'
import { ErrorAlert } from '@/shared/ui/ErrorAlert'
import { TextField } from '@/shared/ui/TextField'
import { useSignIn } from '../application/useAuthMutations'
import {
  loginSchema,
  type LoginFormInput,
  type LoginFormValues,
} from '../domain/authSchemas'
import { AuthFooterLink } from './AuthFooterLink'
import { AuthLayout } from './AuthLayout'
import { PasswordField } from './PasswordField'

export function LoginPage() {
  const signIn = useSignIn()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormInput, unknown, LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  // On success the auth listener updates the session and <PublicOnlyRoute> redirects.
  const onSubmit = handleSubmit((values) => signIn.mutate(values))

  return (
    <AuthLayout
      title="Bienvenido de nuevo"
      subtitle="Inicia sesión para seguir con tu racha."
      footer={
        <AuthFooterLink prompt="¿No tienes cuenta?" to={ROUTES.register}>
          Regístrate
        </AuthFooterLink>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {signIn.isError && <ErrorAlert message={getErrorMessage(signIn.error)} />}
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
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" size="lg" fullWidth loading={signIn.isPending}>
          Iniciar sesión
        </Button>
      </form>
    </AuthLayout>
  )
}
