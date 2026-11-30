import { Archive, ArchiveArrowUp, Trash } from 'lucide-react'
import { useState } from 'react'
import { getErrorMessage } from '@/shared/lib/errors'
import { Button } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { ErrorAlert } from '@/shared/ui/ErrorAlert'
import { useDeleteTask, useSetTaskArchived } from '../application/useTasks'
import type { Task } from '../domain/types'

interface TaskActionsProps {
  task: Task
  onDeleted: () => void
}

/** Archive/restore and delete. */
export function TaskActions({ task, onDeleted }: TaskActionsProps) {
  const setArchived = useSetTaskArchived()
  const deleteTask = useDeleteTask()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const isArchived = task.archivedAt !== null

  return (
    <Card title="Más opciones">
      <div className="space-y-3">
        {setArchived.isError && (
          <ErrorAlert message={getErrorMessage(setArchived.error)} />
        )}
        <Button
          variant="secondary"
          fullWidth
          loading={setArchived.isPending}
          onClick={() => setArchived.mutate({ id: task.id, archived: !isArchived })}
        >
          {!setArchived.isPending &&
            (isArchived ? (
              <ArchiveArrowUp className="size-4" aria-hidden />
            ) : (
              <Archive className="size-4" aria-hidden />
            ))}
          {isArchived ? 'Restaurar' : 'Archivar'}
        </Button>
        <p className="text-sm text-muted">
          {isArchived
            ? 'Al restaurarla vuelve a aparecer en tu día a partir de hoy.'
            : 'Deja de aparecer a partir de hoy. Su historial se conserva.'}
        </p>
        <Button
          variant="ghost"
          fullWidth
          className="text-danger"
          onClick={() => {
            deleteTask.reset()
            setConfirmOpen(true)
          }}
        >
          <Trash className="size-4" aria-hidden />
          Eliminar
        </Button>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="¿Eliminar esta tarea?"
        description="Se borrará junto con todo su historial, lo que puede afectar tus rachas. Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
        loading={deleteTask.isPending}
        onConfirm={() => deleteTask.mutate(task.id, { onSuccess: onDeleted })}
        onClose={() => setConfirmOpen(false)}
      >
        {deleteTask.isError && <ErrorAlert message={getErrorMessage(deleteTask.error)} />}
      </ConfirmDialog>
    </Card>
  )
}
