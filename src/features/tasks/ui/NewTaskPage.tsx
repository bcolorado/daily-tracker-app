import { useToday } from '@/features/profile/application/useToday'
import { ROUTES } from '@/shared/config/routes'
import { useGoBack } from '@/shared/lib/useGoBack'
import { BackButton } from '@/shared/ui/BackButton'
import { PageHeader } from '@/shared/ui/PageHeader'
import { useCreateTask } from '../application/useTasks'
import { TaskForm } from './TaskForm'

export function NewTaskPage() {
  const { today } = useToday()
  const goBack = useGoBack(ROUTES.tasks)
  const createTask = useCreateTask()

  return (
    <>
      <BackButton onClick={goBack} />
      <PageHeader title="Nueva tarea" />
      <TaskForm
        today={today}
        submitLabel="Crear tarea"
        isSubmitting={createTask.isPending}
        error={createTask.error}
        onSubmit={(input) => createTask.mutate(input, { onSuccess: goBack })}
      />
    </>
  )
}
