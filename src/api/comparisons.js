import { supabase } from '@/lib/supabase'
import { throwIfError } from '@/api/errors'

function toRow(sessionId, { rowCriterionId, colCriterionId, value }) {
  return {
    session_id: sessionId,
    row_criterion_id: rowCriterionId,
    col_criterion_id: colCriterionId,
    value,
  }
}

export async function saveComparisons(sessionId, items) {
  if (items.length === 0) return
  const { error } = await supabase.from('ahp_comparisons').upsert(
    items.map((item) => toRow(sessionId, item)),
    { onConflict: 'row_criterion_id,col_criterion_id' },
  )
  throwIfError(error)
}
