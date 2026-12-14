import { supabase } from '@/lib/supabase'
import { cleanRow } from '@/lib/utils'
import { throwIfError } from '@/api/errors'

const CRITERION_COLUMNS = 'id, session_id, code, name, unit, type, description, position'

export async function createCriterion(sessionId, input, position) {
  const { data, error } = await supabase
    .from('criteria')
    .insert({ ...cleanRow(input), session_id: sessionId, position })
    .select(CRITERION_COLUMNS)
    .single()
  throwIfError(error)
  return data
}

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
