import {
  useMutation,
  useQuery,
  useQueryClient,
  type Query,
  type QueryKey,
} from '@tanstack/react-query'
import { useCurrentUser } from '@/features/auth/application/useAuth'
import type { ISODate } from '@/shared/lib/dates'
import { completionRepository } from '../data/completionRepository'
import type { Completion } from '../domain/types'

export const completionKeys = {
  all: (userId: string) => ['completions', userId] as const,
  range: (userId: string, from: ISODate, to: ISODate) =>
    [...completionKeys.all(userId), 'range', from, to] as const,
  /** Full history up to `to`. */
  until: (userId: string, to: ISODate) =>
    [...completionKeys.all(userId), 'until', to] as const,
}

/** Whether a cached completion query (by its key) contains `date`. */
function keyCoversDate(queryKey: QueryKey, date: ISODate): boolean {
  const [, , kind, a, b] = queryKey
  if (kind === 'until') return typeof a === 'string' && date <= a
  if (kind === 'range') {
    return typeof a === 'string' && typeof b === 'string' && a <= date && date <= b
  }
  return false
}

const TOGGLE_MUTATION_KEY = ['toggle-completion'] as const

export function useCompletions(from: ISODate, to: ISODate) {
  const user = useCurrentUser()
  return useQuery({
    queryKey: completionKeys.range(user.id, from, to),
    queryFn: () => completionRepository.listCompletions(from, to),
  })
}

/** Every completion up to `to` (used for streaks). */
export function useCompletionHistory(to: ISODate) {
  const user = useCurrentUser()
  return useQuery({
    queryKey: completionKeys.until(user.id, to),
    queryFn: () => completionRepository.listCompletions(null, to),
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
  // Every cached list that contains `date` (today's checklist, streak history, ...).
  const filters = {
    queryKey: completionKeys.all(user.id),
    predicate: (query: Query) => keyCoversDate(query.queryKey, date),
  }

  return useMutation({
    mutationKey: TOGGLE_MUTATION_KEY,
    mutationFn: ({ taskId, done }: ToggleVariables) =>
      done
        ? completionRepository.complete(taskId, date)
        : completionRepository.uncomplete(taskId, date),

    onMutate: async ({ taskId, done }) => {
      await queryClient.cancelQueries(filters)
      const previous = queryClient.getQueriesData<Completion[]>(filters)
      queryClient.setQueriesData<Completion[]>(filters, (current) => {
        if (!current) return current
        const others = current.filter((c) => !(c.taskId === taskId && c.date === date))
        return done ? [...others, { taskId, date }] : others
      })
      return { previous }
    },

    onError: (_error, _variables, context) => {
      for (const [queryKey, data] of context?.previous ?? []) {
        queryClient.setQueryData(queryKey, data)
      }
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
