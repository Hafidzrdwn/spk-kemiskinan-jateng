import { useMutation } from '@tanstack/react-query'
import { ListChecks, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { createCriterion, deleteCriterion, updateCriterion } from '@/api/criteria'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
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
import { CriteriaTable } from '@/pages/criteria/CriteriaTable'
import { CriterionFormDialog } from '@/pages/criteria/CriterionFormDialog'

const MAX_CRITERIA = 10

function useCriterionMutations() {
  const { activeSessionId } = useActiveSession()
  const refresh = useRefreshSession()

  const create = useMutation({
    mutationFn: ({ input, position }) => createCriterion(activeSessionId, input, position),
    onSuccess: () => refresh({ withCounts: true }),
  })
  const update = useMutation({
    mutationFn: ({ id, input }) => updateCriterion(id, input),
    onSuccess: () => refresh(),
  })
  const remove = useMutation({
    mutationFn: (criterion) => deleteCriterion(criterion.id),
    onSuccess: () => refresh({ withCounts: true }),
    onError: (error) => toast.error(error.message),
  })

  return { create, update, remove }
}

export function CriteriaPage() {
  useDocumentTitle('Kriteria')
  const { bundle, status } = useWorkflow()
  const mutations = useCriterionMutations()
  const formDialog = useDialogTarget()
  const deleteDialog = useDialogTarget()

  const criteria = bundle?.criteria ?? []
  const isFull = criteria.length >= MAX_CRITERIA
  const editing = formDialog.target

  async function handleSubmit(input) {
    if (editing) {
      await mutations.update.mutateAsync({ id: editing.id, input })
      toast.success('Perubahan tersimpan.')
    } else {
      await mutations.create.mutateAsync({ input, position: nextPosition(criteria) })
      toast.success('Kriteria ditambahkan.')
    }
    formDialog.close()
  }

  function handleDelete() {
    mutations.remove.mutate(deleteDialog.target, {
      onSuccess: () => {
        toast.success(
          'Kriteria dihapus. Perbandingan AHP dihitung ulang dari kriteria yang tersisa.',
        )
        deleteDialog.close()
      },
    })
  }

  const addButton = (
    <Button disabled={isFull} onClick={() => formDialog.show()}>
      <Plus />
      Tambah kriteria
    </Button>
  )

  return (
    <>
      <PageHeader
        title="Kriteria"
        description="Atur kriteria penilaian beserta jenisnya."
        actions={
          bundle && (
            <>
              {isFull && (
                <span className="text-small text-muted-foreground">
                  Batas 10 kriteria sudah tercapai.
                </span>
              )}
              {addButton}
            </>
          )
        }
      />
      <StageGate stage="session">
        <SectionCard>
          <div className="mb-4">
            <StatusPill status={status?.criteriaOk ? 'success' : 'warning'}>
              {criteria.length} kriteria · minimal 3, maksimal 10
            </StatusPill>
          </div>
          {criteria.length === 0 ? (
            <EmptyState
              icon={ListChecks}
              title="Belum ada kriteria"
              description="Tambahkan minimal 3 kriteria."
              action={addButton}
            />
          ) : (
            <CriteriaTable
              criteria={criteria}
              onEdit={formDialog.show}
              onDelete={deleteDialog.show}
            />
          )}
        </SectionCard>
      </StageGate>

      <CriterionFormDialog
        open={formDialog.open}
        onOpenChange={formDialog.onOpenChange}
        criterion={editing}
        defaultCode={nextCode(
          'C',
          criteria.map((criterion) => criterion.code),
        )}
        pending={mutations.create.isPending || mutations.update.isPending}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={deleteDialog.open}
        onOpenChange={deleteDialog.onOpenChange}
        title={`Hapus kriteria ${deleteDialog.target?.code ?? ''}?`}
        description="Nilai matriks dan perbandingan AHP yang melibatkan kriteria ini ikut terhapus."
        confirmLabel="Hapus"
        onConfirm={handleDelete}
        pending={mutations.remove.isPending}
      />
    </>
  )
}
