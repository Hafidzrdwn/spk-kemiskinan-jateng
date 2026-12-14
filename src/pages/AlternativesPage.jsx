import { useMutation } from '@tanstack/react-query'
import { ListPlus } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import {
  createAlternative,
  createAlternativesMany,
  deleteAlternativesMany,
  updateAlternative,
} from '@/api/alternatives'
import { BulkAddDialog } from '@/components/common/BulkAddDialog'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { PageHeader } from '@/components/common/PageHeader'
import { SearchInput } from '@/components/common/SearchInput'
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
import { parseBulkAlternatives } from '@/lib/bulkText'
import { fmtRaw } from '@/lib/format'
import { nextCode, nextPosition } from '@/lib/utils'
import { AlternativesTable } from '@/pages/alternatives/AlternativesTable'

const BULK_COLUMNS = [
  { key: 'code', label: 'Kode' },
  { key: 'name', label: 'Nama' },
  { key: 'description', label: 'Deskripsi' },
]

function useAlternativeMutations() {
  const { activeSessionId } = useActiveSession()
  const refresh = useRefreshSession()
  const refreshWithCounts = () => refresh({ withCounts: true })

  const create = useMutation({
    mutationFn: ({ input, position }) => createAlternative(activeSessionId, input, position),
    onSuccess: refreshWithCounts,
  })
  const createMany = useMutation({
    mutationFn: ({ inputs, startPosition }) =>
      createAlternativesMany(activeSessionId, inputs, startPosition),
    onSuccess: refreshWithCounts,
  })
  const update = useMutation({
    mutationFn: ({ id, patch }) => updateAlternative(id, patch),
    onSuccess: () => refresh(),
  })
  const remove = useMutation({
    mutationFn: (ids) => deleteAlternativesMany(ids),
    onSuccess: refreshWithCounts,
    onError: (error) => toast.error(error.message),
  })

  return { create, createMany, update, remove }
}

function matchesQuery(alternative, query) {
  const needle = query.trim().toLowerCase()
  if (needle === '') return true
  return (
    alternative.code.toLowerCase().includes(needle) ||
    alternative.name.toLowerCase().includes(needle)
  )
}

function deleteTitle(targets) {
  if (!targets) return ''
  if (targets.length === 1) return `Hapus alternatif ${targets[0].code}?`
  return `Hapus ${fmtRaw(targets.length)} alternatif?`
}

function deletedMessage(count) {
  return count === 1 ? 'Alternatif dihapus.' : `${fmtRaw(count)} alternatif dihapus.`
}

export function AlternativesPage() {
  useDocumentTitle('Alternatif')
  const { bundle } = useWorkflow()
  const mutations = useAlternativeMutations()
  const [query, setQuery] = useState('')
  const [bulkOpen, setBulkOpen] = useState(false)
  const deleteDialog = useDialogTarget()

  const alternatives = bundle?.alternatives ?? []
  const visible = alternatives.filter((alternative) => matchesQuery(alternative, query))
  const selection = useRowSelection(visible.map((alternative) => alternative.id))

  async function handleAdd(input) {
    await mutations.create.mutateAsync({ input, position: nextPosition(alternatives) })
  }

  async function handleBulkSave(inputs) {
    await mutations.createMany.mutateAsync({ inputs, startPosition: nextPosition(alternatives) })
    toast.success(`${fmtRaw(inputs.length)} alternatif ditambahkan.`)
    setBulkOpen(false)
  }

  function handleUpdate(id, patch) {
    return mutations.update.mutateAsync({ id, patch })
  }

  function handleDeleteSelected() {
    deleteDialog.show(visible.filter((alternative) => selection.isSelected(alternative.id)))
  }

  function handleDelete() {
    const ids = deleteDialog.target.map((alternative) => alternative.id)
    mutations.remove.mutate(ids, {
      onSuccess: () => {
        toast.success(deletedMessage(ids.length))
        selection.clear()
        deleteDialog.close()
      },
    })
  }

  return (
    <>
      <PageHeader
        title="Alternatif"
        description="Atur daftar alternatif yang akan diperingkat."
        actions={
          bundle && (
            <Button variant="outline" onClick={() => setBulkOpen(true)}>
              <ListPlus />
              Tambah banyak
            </Button>
          )
        }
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
          <SelectionBar
            count={selection.selectedIds.length}
            onClear={selection.clear}
            onDelete={handleDeleteSelected}
          />
          <AlternativesTable
            alternatives={visible}
            isFiltered={alternatives.length > 0}
            selection={selection}
            onUpdate={handleUpdate}
            onDelete={deleteDialog.show}
            addRow={{
              nextCode: nextCode(
                'A',
                alternatives.map((alternative) => alternative.code),
              ),
              onSubmit: handleAdd,
            }}
          />
        </SectionCard>
      </StageGate>

      <BulkAddDialog
        open={bulkOpen}
        onOpenChange={setBulkOpen}
        title="Tambah banyak alternatif"
        description="Tempel daftar, satu baris untuk satu alternatif."
        formatHint="Nama saja, atau Kode;Nama;Deskripsi. Pemisah boleh titik koma atau tab."
        placeholder={'Kab. Cilacap\nA2;Kab. Banyumas;Wilayah selatan'}
        columns={BULK_COLUMNS}
        itemLabel="alternatif"
        parse={(text) => parseBulkAlternatives(text, alternatives)}
        onSave={handleBulkSave}
      />

      <ConfirmDialog
        open={deleteDialog.open}
        onOpenChange={deleteDialog.onOpenChange}
        title={deleteTitle(deleteDialog.target)}
        description="Nilai matriks milik alternatif ini ikut terhapus."
        confirmLabel="Hapus"
        onConfirm={handleDelete}
        pending={mutations.remove.isPending}
      />
    </>
  )
}
