import { supabase } from '@/lib/supabase'
import { throwIfError } from '@/api/errors'

const CRITERION_COLUMNS = 'id, session_id, code, name, unit, type, description, position'
const ALTERNATIVE_COLUMNS = 'id, session_id, code, name, description, position'
const ASSESSMENT_COLUMNS = 'id, session_id, alternative_id, criterion_id, value'
const COMPARISON_COLUMNS = 'id, session_id, row_criterion_id, col_criterion_id, value'

// Supabase membatasi satu respons maksimal 1000 baris, sedangkan nilai matriks bisa mencapai 2000.
const PAGE_SIZE = 1000

async function selectOrdered(table, columns, sessionId) {
  const { data, error } = await supabase
    .from(table)
    .select(columns)
    .eq('session_id', sessionId)
    .order('position')
    .order('id')
  throwIfError(error)
  return data
}

async function selectAll(table, columns, sessionId) {
  const rows = []
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from(table)
      .select(columns)
      .eq('session_id', sessionId)
      .order('id')
      .range(from, from + PAGE_SIZE - 1)
    throwIfError(error)
    rows.push(...data)
    if (data.length < PAGE_SIZE) return rows
  }
}

export async function fetchBundle(sessionId) {
  const [criteria, alternatives, assessments, comparisons] = await Promise.all([
    selectOrdered('criteria', CRITERION_COLUMNS, sessionId),
    selectOrdered('alternatives', ALTERNATIVE_COLUMNS, sessionId),
    selectAll('assessments', ASSESSMENT_COLUMNS, sessionId),
    selectAll('ahp_comparisons', COMPARISON_COLUMNS, sessionId),
  ])
  return { criteria, alternatives, assessments, comparisons }
}
