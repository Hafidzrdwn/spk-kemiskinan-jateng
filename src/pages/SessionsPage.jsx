import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Layers, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { loadPreset } from '@/api/preset'
import { createSession, deleteSession, updateSession } from '@/api/sessions'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { SectionCard } from '@/components/common/SectionCard'
import { TablePagination } from '@/components/common/TablePagination'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import dataset from '@/data/bps_jateng_2025.json'
import { useActiveSession } from '@/hooks/useActiveSession'
import { useDialogTarget } from '@/hooks/useDialogTarget'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { usePagination } from '@/hooks/usePagination'
import { useSessions } from '@/hooks/useSessions'
import { SessionFormDialog } from '@/pages/sessions/SessionFormDialog'
import { SessionsTable } from '@/pages/sessions/SessionsTable'

const SESSIONS_KEY = ['sessions']

function LoadingRows() {
  return (
    <div className="flex flex-col gap-2" aria-busy="true" aria-label="Memuat daftar session">
      {Array.from({ length: 4 }, (_, index) => (
        <Skeleton key={index} className="h-11 w-full" />
      ))}
    </div>
  )
}

function LoadError({ error, onRetry }) {
  return (
    <div className="flex flex-col items-start gap-3">
      <p className="text-sm text-danger-fg">{error.message}</p>
      <Button variant="outline" size="sm" onClick={onRetry}>
        Coba lagi
      </Button>
    </div>
  )
}

function useSessionMutations() {
  const queryClient = useQueryClient()
  const { activeSessionId, clearActiveSession } = useActiveSession()
  const invalidateSessions = () => queryClient.invalidateQueries({ queryKey: SESSIONS_KEY })

  const create = useMutation({ mutationFn: createSession, onSuccess: invalidateSessions })

  const update = useMutation({
    mutationFn: ({ id, input }) => updateSession(id, input),
    onSuccess: invalidateSessions,
  })

  const remove = useMutation({
    mutationFn: (session) => deleteSession(session.id),
    onSuccess: (_, session) => {
      queryClient.removeQueries({ queryKey: ['bundle', session.id] })
      if (session.id === activeSessionId) clearActiveSession()
      toast.success('Session dihapus.')
      return invalidateSessions()
    },
    onError: (error) => toast.error(error.message),
  })

  const preset = useMutation({
    mutationFn: (sessionId) => loadPreset(sessionId, dataset),
    onMutate: () => ({ toastId: toast.loading('Memuat data BPS Jateng 2025.') }),
    onSuccess: (_, __, { toastId }) =>
      toast.success('Data BPS Jateng 2025 berhasil dimuat.', { id: toastId }),
    onError: (error, _, context) => toast.error(error.message, { id: context?.toastId }),
    onSettled: (_, __, sessionId) =>
      Promise.all([
        invalidateSessions(),
        queryClient.invalidateQueries({ queryKey: ['bundle', sessionId] }),
      ]),
  })

  return { create, update, remove, preset }
}

export function SessionsPage() {
  useDocumentTitle('Manajemen Session')
  const { activeSessionId, setActiveSessionId } = useActiveSession()
  const sessionsQuery = useSessions()
  const mutations = useSessionMutations()
  const formDialog = useDialogTarget()
  const deleteDialog = useDialogTarget()

  const editing = formDialog.target
  const sessions = sessionsQuery.data ?? []
  const pagination = usePagination(sessions)

  function announceCreated(session) {
    if (!activeSessionId) {
      setActiveSessionId(session.id)
      toast.success('Session dibuat dan langsung aktif.')
      return
    }
    toast.success('Session dibuat.', {
      action: { label: 'Aktifkan', onClick: () => handleActivate(session) },
    })
  }

  async function handleCreate({ withPreset, ...input }) {
    const session = await mutations.create.mutateAsync(input)
    formDialog.close()
    announceCreated(session)
    if (withPreset) mutations.preset.mutate(session.id)
  }

  async function handleUpdate(input) {
    await mutations.update.mutateAsync({ id: editing.id, input })
    toast.success('Perubahan tersimpan.')
    formDialog.close()
  }

  function handleActivate(session) {
    setActiveSessionId(session.id)
    toast.success(`Session ${session.name} sekarang aktif.`)
  }

  function handleDelete() {
    mutations.remove.mutate(deleteDialog.target, { onSuccess: deleteDialog.close })
  }

  const createButton = (
    <Button onClick={() => formDialog.show()}>
      <Plus />
      Buat session
    </Button>
  )

  function renderContent() {
    if (sessionsQuery.isPending) return <LoadingRows />
    if (sessionsQuery.isError) {
      return <LoadError error={sessionsQuery.error} onRetry={() => sessionsQuery.refetch()} />
    }
    if (sessions.length === 0) {
      return (
        <EmptyState
          icon={Layers}
          title="Belum ada session"
          description="Buat session pertama untuk mulai menyusun keputusan."
          action={createButton}
        />
      )
    }
    return (
      <>
        <SessionsTable
        sessions={pagination.pageItems}
        activeSessionId={activeSessionId}
        presetPendingId={mutations.preset.isPending ? mutations.preset.variables : null}
        actions={{
          onActivate: handleActivate,
          onEdit: formDialog.show,
          onDelete: deleteDialog.show,
          onLoadPreset: (session) => mutations.preset.mutate(session.id),
        }}
      />
        <TablePagination pagination={pagination} />
      </>
    )
  }

  return (
    <>
      <PageHeader
        title="Manajemen Session"
        description="Kelola ruang kerja dan pilih session yang aktif di browser ini."
        actions={createButton}
      />
      <SectionCard>{renderContent()}</SectionCard>

      <SessionFormDialog
        open={formDialog.open}
        onOpenChange={formDialog.onOpenChange}
        session={editing}
        pending={mutations.create.isPending || mutations.update.isPending}
        onSubmit={editing ? handleUpdate : handleCreate}
      />

      <ConfirmDialog
        open={deleteDialog.open}
        onOpenChange={deleteDialog.onOpenChange}
        title="Hapus session ini?"
        description={`Session ${deleteDialog.target?.name ?? ''} beserta seluruh kriteria, alternatif, nilai, dan perbandingan AHP di dalamnya akan dihapus permanen.`}
        confirmLabel="Hapus"
        onConfirm={handleDelete}
        pending={mutations.remove.isPending}
      />
    </>
  )
}
