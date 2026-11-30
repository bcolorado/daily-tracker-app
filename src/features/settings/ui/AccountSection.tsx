import { LogOut } from 'lucide-react'
import { useCurrentUser } from '@/features/auth/application/useAuth'
import { useSignOut } from '@/features/auth/application/useAuthMutations'
import { useProfile } from '@/features/profile/application/useProfile'
import { getErrorMessage } from '@/shared/lib/errors'
import { Button } from '@/shared/ui/Button'
import { ErrorAlert } from '@/shared/ui/ErrorAlert'

export function AccountSection() {
  const user = useCurrentUser()
  const { data: profile } = useProfile()
  const signOut = useSignOut()

  return (
    <div className="space-y-4">
      <div className="min-w-0">
        {profile?.displayName && <p className="font-semibold">{profile.displayName}</p>}
        <p className="truncate text-sm text-muted">{user.email}</p>
      </div>
      <Button
        variant="secondary"
        fullWidth
        loading={signOut.isPending}
        onClick={() => signOut.mutate()}
      >
        {!signOut.isPending && <LogOut className="size-4" aria-hidden />}
        Cerrar sesión
      </Button>
      {signOut.isError && <ErrorAlert message={getErrorMessage(signOut.error)} />}
    </div>
  )
}
