import { supabase } from '@/lib/supabase'
import { blankToNull } from '@/lib/utils'
import { throwIfError } from '@/api/errors'

const ALTERNATIVE_COLUMNS = 'id, session_id, code, name, description, position'

function toRow(input) {
  return {
    code: input.code.trim(),
    name: input.name.trim(),
    description: blankToNull(input.description),
  }
}

export async function createAlternative(sessionId, input, position) {
  const { data, error } = await supabase
    .from('alternatives')
    .insert({ ...toRow(input), session_id: sessionId, position })
    .select(ALTERNATIVE_COLUMNS)
    .single()
  throwIfError(error)
  return data
}

export async function updateAlternative(id, input) {
  const { error } = await supabase.from('alternatives').update(toRow(input)).eq('id', id)
  throwIfError(error)
}

export async function deleteAlternative(id) {
  const { error } = await supabase.from('alternatives').delete().eq('id', id)
  throwIfError(error)
}
