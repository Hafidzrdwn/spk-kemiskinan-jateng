import { supabase } from '@/lib/supabase'
import { blankToNull } from '@/lib/utils'
import { throwIfError } from '@/api/errors'

const SESSION_COLUMNS = 'id, name, description, created_at'

function toRow(input) {
  return { name: input.name.trim(), description: blankToNull(input.description) }
}

function toSession({ criteria, alternatives, ...session }) {
  return {
    ...session,
    criteriaCount: criteria[0]?.count ?? 0,
    alternativesCount: alternatives[0]?.count ?? 0,
  }
}

export async function listSessions() {
  const { data, error } = await supabase
    .from('spk_sessions')
    .select(`${SESSION_COLUMNS}, criteria(count), alternatives(count)`)
    .order('created_at', { ascending: false })
  throwIfError(error)
  return data.map(toSession)
}

export async function createSession(input) {
  const { data, error } = await supabase
    .from('spk_sessions')
    .insert(toRow(input))
    .select(SESSION_COLUMNS)
    .single()
  throwIfError(error)
  return data
}

export async function updateSession(id, input) {
  const { error } = await supabase.from('spk_sessions').update(toRow(input)).eq('id', id)
  throwIfError(error)
}

export async function deleteSession(id) {
  const { error } = await supabase.from('spk_sessions').delete().eq('id', id)
  throwIfError(error)
}
