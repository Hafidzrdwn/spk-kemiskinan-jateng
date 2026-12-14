import { useMutation } from '@tanstack/react-query'
import { Building2, Plus } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { createAlternative, deleteAlternative, updateAlternative } from '@/api/alternatives'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { SearchInput } from '@/components/common/SearchInput'
import { SectionCard } from '@/components/common/SectionCard'
import { StatusPill } from '@/components/common/StatusPill'
import { StageGate } from '@/components/gate/StageGate'
import { Button } from '@/components/ui/button'
import { useActiveSession } from '@/hooks/useActiveSession'
import { useDialogTarget } from '@/hooks/useDialogTarget'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useRefreshSession } from '@/hooks/useRefreshSession'
import { useWorkflow } from '@/hooks/useWorkflow'
import { nextCode, nextPosition } from '@/lib/utils'
import { AlternativeFormDialog } from '@/pages/alternatives/AlternativeFormDialog'
import { AlternativesTable } from '@/pages/alternatives/AlternativesTable'

function useAlternativeMutations() {
  const { activeSessionId } = useActiveSession()
  const refresh = useRefreshSession()

  const create = useMutation({
    mutationFn: ({ input, position }) => createAlternative(activeSessionId, input, position),
    onSuccess: () => refresh({ withCounts: true }),
  })
  const update = useMutation({
    mutationFn: ({ id, input }) => updateAlternative(id, input),
    onSuccess: () => refresh(),
  })
  const remove = useMutation({
    mutationFn: (alternative) => deleteAlternative(alternative.id),
    onSuccess: () => refresh({ withCounts: true }),
    onError: (error) => toast.error(error.message),
  })

  return { create, update, remove }
}

function matchesQuery(alternative, query) {
  const needle = query.trim().toLowerCase()
  if (needle === '') return true
  return (
    alternative.code.toLowerCase().includes(needle) ||
    alternative.name.toLowerCase().includes(needle)
  )
}

export function AlternativesPage() {
  useDocumentTitle('Alternatif')
  const { bundle } = useWorkflow()
  const mutations = useAlternativeMutations()
  const [query, setQuery] = useState('')
  const formDialog = useDialogTarget()
  const deleteDialog = useDialogTarget()

  const alternatives = bundle?.alternatives ?? []
  const visible = alternatives.filter((alternative) => matchesQuery(alternative, query))
  const editing = formDialog.target

  async function handleSubmit(input) {
    if (editing) {
      await mutations.update.mutateAsync({ id: editing.id, input })
      toast.success('Perubahan tersimpan.')
    } else {
      await mutations.create.mutateAsync({ input, position: nextPosition(alternatives) })
      toast.success('Alternatif ditambahkan.')
    }
    formDialog.close()
  }

  function handleDelete() {
    mutations.remove.mutate(deleteDialog.target, {
      onSuccess: () => {
        toast.success('Alternatif dihapus.')
        deleteDialog.close()
      },
    })
  }

  const addButton = (
    <Button onClick={() => formDialog.show()}>
      <Plus />
      Tambah alternatif
    </Button>
  )

  return (
    <>
      <PageHeader
        title="Alternatif"
        description="Atur daftar alternatif yang akan diperingkat."
        actions={bundle && addButton}
      />
      <StageGate stage="session">
        <SectionCard>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <StatusPill status={alternatives.length >= 2 ? 'success' : 'warning'}>
              {alternatives.length} alternatif · minimal 2
            </StatusPill>
            {alternatives.length > 0 && (
              <SearchInput value={query} onChange={setQuery} placeholder="Cari kode atau nama" />
            )}
          </div>
          {alternatives.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="Belum ada alternatif"
              description="Tambahkan minimal 2 alternatif."
              action={addButton}
            />
          ) : (
            <AlternativesTable
              alternatives={visible}
              onEdit={formDialog.show}
              onDelete={deleteDialog.show}
            />
          )}
        </SectionCard>
      </StageGate>

      <AlternativeFormDialog
        open={formDialog.open}
        onOpenChange={formDialog.onOpenChange}
        alternative={editing}
        defaultCode={nextCode(
          'A',
          alternatives.map((alternative) => alternative.code),
        )}
        pending={mutations.create.isPending || mutations.update.isPending}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={deleteDialog.open}
        onOpenChange={deleteDialog.onOpenChange}
        title={`Hapus alternatif ${deleteDialog.target?.code ?? ''}?`}
        description="Nilai matriks milik alternatif ini ikut terhapus."
        confirmLabel="Hapus"
        onConfirm={handleDelete}
        pending={mutations.remove.isPending}
      />
    </>
  )
}
