import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCurrentUser } from '@/features/auth/application/useAuth'
import type { ISODate } from '@/shared/lib/dates'
import { completionRepository } from '../data/completionRepository'
import type { Completion } from '../domain/types'

export const completionKeys = {
  all: (userId: string) => ['completions', userId] as const,
  range: (userId: string, from: ISODate, to: ISODate) =>
    [...completionKeys.all(userId), from, to] as const,
}

const TOGGLE_MUTATION_KEY = ['toggle-completion'] as const

export function useCompletions(from: ISODate, to: ISODate) {
  const user = useCurrentUser()
  return useQuery({
    queryKey: completionKeys.range(user.id, from, to),
    queryFn: () => completionRepository.listCompletions(from, to),
  })
}

interface ToggleVariables {
  taskId: string
  done: boolean
}

/** Checks/unchecks a task for `date` (today) with an optimistic update. */
export function useToggleCompletion(date: ISODate) {
  const user = useCurrentUser()
  const queryClient = useQueryClient()
  const dayKey = completionKeys.range(user.id, date, date)

  return useMutation({
    mutationKey: TOGGLE_MUTATION_KEY,
    mutationFn: ({ taskId, done }: ToggleVariables) =>
      done
        ? completionRepository.complete(taskId, date)
        : completionRepository.uncomplete(taskId, date),

    onMutate: async ({ taskId, done }) => {
      await queryClient.cancelQueries({ queryKey: dayKey })
      const previous = queryClient.getQueryData<Completion[]>(dayKey)
      queryClient.setQueryData<Completion[]>(dayKey, (current = []) => {
        const others = current.filter((c) => c.taskId !== taskId)
        return done ? [...others, { taskId, date }] : others
      })
      return { previous }
    },

    onError: (_error, _variables, context) => {
      queryClient.setQueryData(dayKey, context?.previous)
    },

    onSettled: () => {
      // Refetch only after the last of several quick toggles, so in-flight
      // responses do not overwrite newer optimistic state.
      if (queryClient.isMutating({ mutationKey: TOGGLE_MUTATION_KEY }) === 1) {
        return queryClient.invalidateQueries({ queryKey: completionKeys.all(user.id) })
      }
    },
  })
}
