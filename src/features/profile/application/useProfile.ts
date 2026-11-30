import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCurrentUser } from '@/features/auth/application/useAuth'
import { profileRepository } from '../data/profileRepository'
import type { ProfileUpdate } from '../domain/types'

export const profileKeys = {
  detail: (userId: string) => ['profile', userId] as const,
}

export function useProfile() {
  const user = useCurrentUser()
  return useQuery({
    queryKey: profileKeys.detail(user.id),
    queryFn: () => profileRepository.getProfile(user.id),
    staleTime: 5 * 60_000,
  })
}

export function useUpdateProfile() {
  const user = useCurrentUser()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (update: ProfileUpdate) =>
      profileRepository.updateProfile(user.id, update),
    onSuccess: (profile) => {
      queryClient.setQueryData(profileKeys.detail(user.id), profile)
      // "Today" may have changed with the time zone; everything date-based must refetch.
      void queryClient.invalidateQueries({
        predicate: (query) => query.queryKey[0] !== 'profile',
      })
    },
  })
}
