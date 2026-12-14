import { useMutation } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import {
  createAlternativesMany,
  deleteAlternativesMany,
  updateAlternative,
  upsertAlternatives,
} from '@/api/alternatives'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { ItemCsvActions } from '@/components/common/ItemCsvActions'
import { PageHeader } from '@/components/common/PageHeader'
import { SearchInput } from '@/components/common/SearchInput'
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
import { buildAlternativesCsv, parseAlternativesCsv } from '@/lib/csv'
import { fmtRaw } from '@/lib/format'
import { nextCode, nextPosition } from '@/lib/utils'
import { draftErrors } from '@/lib/validation'
import { AlternativesTable } from '@/pages/alternatives/AlternativesTable'

const CSV_FIELDS = [
  { key: 'name', label: 'Nama' },
  { key: 'description', label: 'Deskripsi' },
]

function useAlternativeMutations() {
  const { activeSessionId } = useActiveSession()
  const refresh = useRefreshSession()
  const refreshWithCounts = () => refresh({ withCounts: true })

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

  return { createMany, update, remove }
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
  const { bundle, session } = useWorkflow()
  const mutations = useAlternativeMutations()
  const [query, setQuery] = useState('')
  const deleteDialog = useDialogTarget()

  const alternatives = bundle?.alternatives ?? []
  const visible = alternatives.filter((alternative) => matchesQuery(alternative, query))
  const pagination = usePagination(visible, { onChange: () => selection.clear() })
  const pageAlternatives = pagination.pageItems
  const selection = useRowSelection(pageAlternatives.map((alternative) => alternative.id))

  const drafts = useDraftRows((rows) => ({
    code: nextCode('A', [
      ...alternatives.map((alternative) => alternative.code),
      ...rows.map((row) => row.values.code),
    ]),
    name: '',
    description: '',
  }))

  async function handleSaveDrafts(inputs) {
    await mutations.createMany.mutateAsync({ inputs, startPosition: nextPosition(alternatives) })
    toast.success(`${fmtRaw(inputs.length)} alternatif ditambahkan.`)
  }

  function handleSearch(text) {
    setQuery(text)
    pagination.reset()
  }

  function handleUpdate(id, patch) {
    return mutations.update.mutateAsync({ id, patch })
  }

  function handleDeleteSelected() {
    deleteDialog.show(pageAlternatives.filter((alternative) => selection.isSelected(alternative.id)))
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
            <>
              <Button onClick={() => drafts.add()}>
                <Plus />
                Tambah alternatif
              </Button>
              <ItemCsvActions
                itemLabel="alternatif"
                sessionName={session?.name ?? ''}
                items={alternatives}
                fields={CSV_FIELDS}
                parse={parseAlternativesCsv}
                build={buildAlternativesCsv}
                upsert={upsertAlternatives}
              />
            </>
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
              <SearchInput value={query} onChange={handleSearch} placeholder="Cari kode atau nama" />
            )}
          </div>
          <SelectionBar
            count={selection.selectedIds.length}
            onClear={selection.clear}
            onDelete={handleDeleteSelected}
          />
          <AlternativesTable
            alternatives={pageAlternatives}
            isFiltered={alternatives.length > 0}
            selection={selection}
            onUpdate={handleUpdate}
            onDelete={deleteDialog.show}
            draftRows={{
              drafts,
              canAdd: true,
              validate: (values) => draftErrors(values, alternatives, { checkName: true }),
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
        description="Nilai matriks milik alternatif ini ikut terhapus."
        confirmLabel="Hapus"
        onConfirm={handleDelete}
        pending={mutations.remove.isPending}
      />
    </>
  )
}
