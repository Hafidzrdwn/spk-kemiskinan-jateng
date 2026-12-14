import { supabase } from '@/lib/supabase'
import { cleanRow } from '@/lib/utils'
import { throwIfError } from '@/api/errors'

const CRITERION_COLUMNS = 'id, session_id, code, name, unit, type, description, position'

export async function createCriteriaMany(sessionId, inputs, startPosition) {
  const rows = inputs.map((input, index) => ({
    ...cleanRow(input),
    session_id: sessionId,
    position: startPosition + index,
  }))
  const { data, error } = await supabase.from('criteria').insert(rows).select(CRITERION_COLUMNS)
  throwIfError(error)
  return data
}

export async function updateCriterion(id, patch) {
  const { error } = await supabase.from('criteria').update(cleanRow(patch)).eq('id', id)
  throwIfError(error)
}

export async function deleteCriteriaMany(ids) {
  const { error } = await supabase.from('criteria').delete().in('id', ids)
  throwIfError(error)
}

export async function upsertCriteria(sessionId, records) {
  const rows = records.map(({ position, ...input }) => ({
    ...cleanRow(input),
    session_id: sessionId,
    position,
  }))
  const { error } = await supabase.from('criteria').upsert(rows, { onConflict: 'session_id,code' })
  throwIfError(error)
}
