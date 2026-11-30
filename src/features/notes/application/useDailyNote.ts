import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCurrentUser } from '@/features/auth/application/useAuth'
import type { ISODate } from '@/shared/lib/dates'
import { dailyNoteRepository } from '../data/dailyNoteRepository'

export const noteKeys = {
  all: (userId: string) => ['notes', userId] as const,
  day: (userId: string, date: ISODate) => [...noteKeys.all(userId), 'day', date] as const,
  dates: (userId: string, from: ISODate, to: ISODate) =>
    [...noteKeys.all(userId), 'dates', from, to] as const,
}

export function useDailyNote(date: ISODate) {
  const user = useCurrentUser()
  return useQuery({
    queryKey: noteKeys.day(user.id, date),
    queryFn: () => dailyNoteRepository.getNote(date),
  })
}

/** Which days of a range have a note (for calendar indicators). */
export function useNoteDates(from: ISODate, to: ISODate) {
  const user = useCurrentUser()
  return useQuery({
    queryKey: noteKeys.dates(user.id, from, to),
    queryFn: () => dailyNoteRepository.listNoteDates(from, to),
    select: (dates) => new Set(dates),
  })
}

export function useSaveDailyNote(date: ISODate) {
  const user = useCurrentUser()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (content: string) => dailyNoteRepository.saveNote(date, content),
    onSuccess: (saved) => {
      queryClient.setQueryData(noteKeys.day(user.id, date), saved)
      void queryClient.invalidateQueries({
        queryKey: [...noteKeys.all(user.id), 'dates'],
      })
    },
  })
}
