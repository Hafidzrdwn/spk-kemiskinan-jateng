import { useMutation } from '@tanstack/react-query'
import { ListPlus } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import {
  createCriteriaMany,
  createCriterion,
  deleteCriteriaMany,
  updateCriterion,
} from '@/api/criteria'
import { BulkAddDialog } from '@/components/common/BulkAddDialog'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { PageHeader } from '@/components/common/PageHeader'
import { SectionCard } from '@/components/common/SectionCard'
import { SelectionBar } from '@/components/common/SelectionBar'
import { StatusPill } from '@/components/common/StatusPill'
import { StageGate } from '@/components/gate/StageGate'
import { Button } from '@/components/ui/button'
import { useActiveSession } from '@/hooks/useActiveSession'
import { useDialogTarget } from '@/hooks/useDialogTarget'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useRefreshSession } from '@/hooks/useRefreshSession'
import { useRowSelection } from '@/hooks/useRowSelection'
import { useWorkflow } from '@/hooks/useWorkflow'
import { parseBulkCriteria } from '@/lib/bulkText'
import { fmtRaw } from '@/lib/format'
import { nextCode, nextPosition } from '@/lib/utils'
import { MAX_CRITERIA } from '@/lib/validation'
import { CriteriaTable } from '@/pages/criteria/CriteriaTable'

const BULK_COLUMNS = [
  { key: 'code', label: 'Kode' },
  { key: 'name', label: 'Nama' },
  { key: 'unit', label: 'Satuan' },
  { key: 'type', label: 'Jenis' },
]

function useCriterionMutations() {
  const { activeSessionId } = useActiveSession()
  const refresh = useRefreshSession()
  const refreshWithCounts = () => refresh({ withCounts: true })

  const create = useMutation({
    mutationFn: ({ input, position }) => createCriterion(activeSessionId, input, position),
    onSuccess: refreshWithCounts,
  })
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

  return { create, createMany, update, remove }
}

function deleteTitle(targets) {
  if (!targets) return ''
  if (targets.length === 1) return `Hapus kriteria ${targets[0].code}?`
  return `Hapus ${fmtRaw(targets.length)} kriteria?`
}

export function CriteriaPage() {
  useDocumentTitle('Kriteria')
  const { bundle, status } = useWorkflow()
  const mutations = useCriterionMutations()
  const deleteDialog = useDialogTarget()
  const [bulkOpen, setBulkOpen] = useState(false)

  const criteria = bundle?.criteria ?? []
  const isFull = criteria.length >= MAX_CRITERIA
  const selection = useRowSelection(criteria.map((criterion) => criterion.id))

  async function handleAdd(input) {
    await mutations.create.mutateAsync({ input, position: nextPosition(criteria) })
  }

  async function handleBulkSave(inputs) {
    await mutations.createMany.mutateAsync({ inputs, startPosition: nextPosition(criteria) })
    toast.success(`${fmtRaw(inputs.length)} kriteria ditambahkan.`)
    setBulkOpen(false)
  }

  function handleUpdate(id, patch) {
    return mutations.update.mutateAsync({ id, patch })
  }

  function handleDeleteSelected() {
    deleteDialog.show(criteria.filter((criterion) => selection.isSelected(criterion.id)))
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
            <Button variant="outline" disabled={isFull} onClick={() => setBulkOpen(true)}>
              <ListPlus />
              Tambah banyak
            </Button>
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
            criteria={criteria}
            selection={selection}
            onUpdate={handleUpdate}
            onDelete={deleteDialog.show}
            addRow={{
              isFull,
              nextCode: nextCode(
                'C',
                criteria.map((criterion) => criterion.code),
              ),
              onSubmit: handleAdd,
            }}
          />
        </SectionCard>
      </StageGate>

      <BulkAddDialog
        open={bulkOpen}
        onOpenChange={setBulkOpen}
        title="Tambah banyak kriteria"
        description="Tempel daftar, satu baris untuk satu kriteria."
        formatHint="Nama saja, atau Kode;Nama;Satuan;Jenis. Pemisah boleh titik koma atau tab."
        placeholder={'Jumlah penduduk miskin\nC2;Persentase penduduk miskin;Persen;benefit'}
        columns={BULK_COLUMNS}
        itemLabel="kriteria"
        parse={(text) => parseBulkCriteria(text, criteria)}
        onSave={handleBulkSave}
      />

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
