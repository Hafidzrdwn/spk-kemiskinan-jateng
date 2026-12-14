import { supabase } from '@/lib/supabase'
import { cleanRow } from '@/lib/utils'
import { throwIfError } from '@/api/errors'

const ALTERNATIVE_COLUMNS = 'id, session_id, code, name, description, position'

export async function createAlternative(sessionId, input, position) {
  const { data, error } = await supabase
    .from('alternatives')
    .insert({ ...cleanRow(input), session_id: sessionId, position })
    .select(ALTERNATIVE_COLUMNS)
    .single()
  throwIfError(error)
  return data
}

export async function createAlternativesMany(sessionId, inputs, startPosition) {
  const rows = inputs.map((input, index) => ({
    ...cleanRow(input),
    session_id: sessionId,
    position: startPosition + index,
  }))
  const { data, error } = await supabase
    .from('alternatives')
    .insert(rows)
    .select(ALTERNATIVE_COLUMNS)
  throwIfError(error)
  return data
}

export async function updateAlternative(id, patch) {
  const { error } = await supabase.from('alternatives').update(cleanRow(patch)).eq('id', id)
  throwIfError(error)
}

export async function deleteAlternativesMany(ids) {
  const { error } = await supabase.from('alternatives').delete().in('id', ids)
  throwIfError(error)
}
