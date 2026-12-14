import { supabase } from '@/lib/supabase'
import { blankToNull } from '@/lib/utils'
import { throwIfError } from '@/api/errors'

const CRITERION_COLUMNS = 'id, session_id, code, name, unit, type, description, position'

function toRow(input) {
  return {
    code: input.code.trim(),
    name: input.name.trim(),
    unit: blankToNull(input.unit),
    type: input.type,
    description: blankToNull(input.description),
  }
}

export async function createCriterion(sessionId, input, position) {
  const { data, error } = await supabase
    .from('criteria')
    .insert({ ...toRow(input), session_id: sessionId, position })
    .select(CRITERION_COLUMNS)
    .single()
  throwIfError(error)
  return data
}

export async function updateCriterion(id, input) {
  const { error } = await supabase.from('criteria').update(toRow(input)).eq('id', id)
  throwIfError(error)
}

export async function deleteCriterion(id) {
  const { error } = await supabase.from('criteria').delete().eq('id', id)
  throwIfError(error)
}
