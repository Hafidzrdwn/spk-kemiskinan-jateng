import { useMutation } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'
import {
  createCriteriaMany,
  deleteCriteriaMany,
  updateCriterion,
  upsertCriteria,
} from '@/api/criteria'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { ItemCsvActions } from '@/components/common/ItemCsvActions'
import { TypeBadge } from '@/components/common/TypeBadge'
import { PageHeader } from '@/components/common/PageHeader'
import { SectionCard } from '@/components/common/SectionCard'
import { TablePagination } from '@/components/common/TablePagination'
import { SelectionBar } from '@/components/common/SelectionBar'
import { StatusPill } from '@/components/common/StatusPill'
import { StageGate } from '@/components/gate/StageGate'
import { Button } from '@/components/ui/button'
import { useActiveSession } from '@/hooks/useActiveSession'
import { useDialogTarget } from '@/hooks/useDialogTarget'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useDraftRows } from '@/hooks/useDraftRows'
import { usePagination } from '@/hooks/usePagination'
import { useRefreshSession } from '@/hooks/useRefreshSession'
import { useRowSelection } from '@/hooks/useRowSelection'
import { useWorkflow } from '@/hooks/useWorkflow'
import { buildCriteriaCsv, parseCriteriaCsv } from '@/lib/csv'
import { fmtRaw } from '@/lib/format'
import { nextCode, nextPosition } from '@/lib/utils'
import { MAX_CRITERIA, draftErrors } from '@/lib/validation'
import { CriteriaTable } from '@/pages/criteria/CriteriaTable'

const CSV_FIELDS = [
  { key: 'name', label: 'Nama' },
  { key: 'unit', label: 'Satuan' },
  { key: 'type', label: 'Jenis', format: (type) => <TypeBadge type={type} /> },
  { key: 'description', label: 'Deskripsi' },
]

function useCriterionMutations() {
  const { activeSessionId } = useActiveSession()
  const refresh = useRefreshSession()
  const refreshWithCounts = () => refresh({ withCounts: true })

  const createMany = useMutation({
    mutationFn: ({ inputs, startPosition }) =>
      createCriteriaMany(activeSessionId, inputs, startPosition),
    onSuccess: refreshWithCounts,
  })
  const update = useMutation({
    mutationFn: ({ id, patch }) => updateCriterion(id, patch),
    onSuccess: () => refresh(),
  })
  const remove = useMutation({
    mutationFn: (ids) => deleteCriteriaMany(ids),
    onSuccess: refreshWithCounts,
    onError: (error) => toast.error(error.message),
  })

  return { createMany, update, remove }
}

function deleteTitle(targets) {
  if (!targets) return ''
  if (targets.length === 1) return `Hapus kriteria ${targets[0].code}?`
  return `Hapus ${fmtRaw(targets.length)} kriteria?`
}

export function CriteriaPage() {
  useDocumentTitle('Kriteria')
  const { bundle, status, session } = useWorkflow()
  const mutations = useCriterionMutations()
  const deleteDialog = useDialogTarget()

  const criteria = bundle?.criteria ?? []
  const pagination = usePagination(criteria, { onChange: () => selection.clear() })
  const pageCriteria = pagination.pageItems
  const selection = useRowSelection(pageCriteria.map((criterion) => criterion.id))
  const drafts = useDraftRows((rows) => ({
    code: nextCode('C', [
      ...criteria.map((criterion) => criterion.code),
      ...rows.map((row) => row.values.code),
    ]),
    name: '',
    unit: '',
    type: 'benefit',
    description: '',
  }))
  const canAdd = criteria.length + drafts.rows.length < MAX_CRITERIA

  async function handleSaveDrafts(inputs) {
    await mutations.createMany.mutateAsync({ inputs, startPosition: nextPosition(criteria) })
    toast.success(`${fmtRaw(inputs.length)} kriteria ditambahkan.`)
  }

  function handleUpdate(id, patch) {
    return mutations.update.mutateAsync({ id, patch })
  }

  function handleDeleteSelected() {
    deleteDialog.show(pageCriteria.filter((criterion) => selection.isSelected(criterion.id)))
  }

  function handleDelete() {
    const ids = deleteDialog.target.map((criterion) => criterion.id)
    mutations.remove.mutate(ids, {
      onSuccess: () => {
        toast.success(
          'Kriteria dihapus. Perbandingan AHP dihitung ulang dari kriteria yang tersisa.',
        )
        selection.clear()
        deleteDialog.close()
      },
    })
  }

  return (
    <>
      <PageHeader
        title="Kriteria"
        description="Atur kriteria penilaian beserta jenisnya."
        actions={
          bundle && (
            <>
              {!canAdd && (
                <span className="text-small text-muted-foreground">
                  Batas 10 kriteria sudah tercapai.
                </span>
              )}
              <Button disabled={!canAdd} onClick={() => drafts.add()}>
                <Plus />
                Tambah kriteria
              </Button>
              <ItemCsvActions
                itemLabel="kriteria"
                sessionName={session?.name ?? ''}
                items={criteria}
                fields={CSV_FIELDS}
                parse={parseCriteriaCsv}
                build={buildCriteriaCsv}
                upsert={upsertCriteria}
              />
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
          <SelectionBar
            count={selection.selectedIds.length}
            onClear={selection.clear}
            onDelete={handleDeleteSelected}
          />
          <CriteriaTable
            criteria={pageCriteria}
            selection={selection}
            onUpdate={handleUpdate}
            onDelete={deleteDialog.show}
            draftRows={{
              drafts,
              canAdd,
              validate: (values) => draftErrors(values, criteria),
              onSave: handleSaveDrafts,
            }}
          />
          <TablePagination pagination={pagination} />
        </SectionCard>
      </StageGate>

      <ConfirmDialog
        open={deleteDialog.open}
        onOpenChange={deleteDialog.onOpenChange}
        title={deleteTitle(deleteDialog.target)}
        description="Nilai matriks dan perbandingan AHP yang melibatkan kriteria ini ikut terhapus."
        confirmLabel="Hapus"
        onConfirm={handleDelete}
        pending={mutations.remove.isPending}
      />
    </>
  )
}
