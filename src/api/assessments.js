import { supabase } from '@/lib/supabase'
import { throwIfError } from '@/api/errors'

const CONFLICT_COLUMNS = 'alternative_id,criterion_id'

function toRow({ sessionId, alternativeId, criterionId, value }) {
  return {
    session_id: sessionId,
    alternative_id: alternativeId,
    criterion_id: criterionId,
    value,
  }
}

async function deleteCell(alternativeId, criterionId) {
  const { error } = await supabase
    .from('assessments')
    .delete()
    .eq('alternative_id', alternativeId)
    .eq('criterion_id', criterionId)
  throwIfError(error)
}

export async function saveCell(cell) {
  if (cell.value === null) return deleteCell(cell.alternativeId, cell.criterionId)
  const { error } = await supabase
    .from('assessments')
    .upsert(toRow(cell), { onConflict: CONFLICT_COLUMNS })
  throwIfError(error)
}

export async function upsertCells(rows) {
  if (rows.length === 0) return
  const { error } = await supabase
    .from('assessments')
    .upsert(rows.map(toRow), { onConflict: CONFLICT_COLUMNS })
  throwIfError(error)
}
