import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCurrentUser } from '@/features/auth/application/useAuth'
import { taskRepository } from '../data/taskRepository'
import type { Task, TaskInput } from '../domain/types'
import { completionKeys } from './useCompletions'

export const taskKeys = {
  all: (userId: string) => ['tasks', userId] as const,
}

export function useTasks() {
  const user = useCurrentUser()
  return useQuery({
    queryKey: taskKeys.all(user.id),
    queryFn: taskRepository.listTasks,
  })
}

/** Invalidates the task list; awaiting it keeps the mutation pending until data is fresh. */
function useInvalidateTasks() {
  const user = useCurrentUser()
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: taskKeys.all(user.id) })
}

export function useCreateTask() {
  const user = useCurrentUser()
  const queryClient = useQueryClient()
  const invalidate = useInvalidateTasks()

  return useMutation({
    mutationFn: (input: TaskInput) => {
      const tasks = queryClient.getQueryData<Task[]>(taskKeys.all(user.id)) ?? []
      const nextSortOrder = tasks.reduce((max, t) => Math.max(max, t.sortOrder), -1) + 1
      return taskRepository.createTask(input, nextSortOrder)
    },
    onSuccess: invalidate,
  })
}

export function useUpdateTask() {
  const invalidate = useInvalidateTasks()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: TaskInput }) =>
      taskRepository.updateTask(id, input),
    onSuccess: invalidate,
  })
}

export function useSetTaskArchived() {
  const invalidate = useInvalidateTasks()
  return useMutation({
    mutationFn: ({ id, archived }: { id: string; archived: boolean }) =>
      taskRepository.setArchived(id, archived),
    onSuccess: invalidate,
  })
}

export function useDeleteTask() {
  const user = useCurrentUser()
  const queryClient = useQueryClient()
  const invalidate = useInvalidateTasks()

  return useMutation({
    mutationFn: (id: string) => taskRepository.deleteTask(id),
    // Not awaited: the caller navigates away first so the deleted task never shows as "not found".
    onSuccess: () => {
      void invalidate()
      // Its completions were deleted with it.
      void queryClient.invalidateQueries({ queryKey: completionKeys.all(user.id) })
    },
  })
}
