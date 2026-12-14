import { supabase } from '@/lib/supabase'
import { SAATY_VALUES } from '@/lib/calc/ahp'
import { throwIfError } from '@/api/errors'

const NOT_EMPTY_MESSAGE = 'Preset hanya bisa dimuat ke session yang masih kosong.'
const FAILED_MESSAGE = 'Data preset gagal dimuat. Session dikembalikan kosong, silakan coba lagi.'

function fail(reason) {
  throw new Error(`Dataset preset belum lengkap: ${reason}`)
}

function isValidValue(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

function validateCriteria(criteria) {
  const codes = Array.isArray(criteria) ? criteria.map((criterion) => criterion.code) : []
  if (codes.length < 3 || codes.length > 10) fail('jumlah kriteria harus 3 sampai 10.')
  if (new Set(codes).size !== codes.length) fail('kode kriteria tidak boleh ganda.')
  return codes
}

function validateAlternatives(alternatives, codes) {
  if (!Array.isArray(alternatives)) fail('daftar alternatif tidak ditemukan.')
  for (const alternative of alternatives) {
    const missing = codes.find((code) => !isValidValue(alternative.values?.[code]))
    if (missing) fail(`nilai ${missing} pada ${alternative.code} tidak valid.`)
  }
}

function validatePairwise(pairwise, codes) {
  const expected = (codes.length * (codes.length - 1)) / 2
  if (!Array.isArray(pairwise) || pairwise.length !== expected) {
    fail(`perbandingan AHP harus berisi ${expected} pasangan.`)
  }
  const seen = new Set()
  for (const { row, col, value } of pairwise) {
    const rowIndex = codes.indexOf(row)
    if (rowIndex < 0 || codes.indexOf(col) <= rowIndex)
      fail(`pasangan ${row} dan ${col} tidak valid.`)
    if (seen.has(`${row}:${col}`)) fail(`pasangan ${row} dan ${col} muncul lebih dari sekali.`)
    if (!SAATY_VALUES.includes(value)) fail(`nilai ${row} dan ${col} bukan skala Saaty.`)
    seen.add(`${row}:${col}`)
  }
}

export function validateDataset(dataset) {
  const codes = validateCriteria(dataset?.criteria)
  validateAlternatives(dataset.alternatives, codes)
  validatePairwise(dataset.pairwise, codes)
}

async function hasRows(table, sessionId) {
  const { data, error } = await supabase
    .from(table)
    .select('id')
    .eq('session_id', sessionId)
    .limit(1)
  throwIfError(error)
  return data.length > 0
}

async function ensureSessionEmpty(sessionId) {
  const results = await Promise.all([
    hasRows('criteria', sessionId),
    hasRows('alternatives', sessionId),
  ])
  if (results.some(Boolean)) throw new Error(NOT_EMPTY_MESSAGE)
}

async function insertRows(table, rows) {
  const { error } = await supabase.from(table).insert(rows)
  throwIfError(error)
}

async function insertCodedRows(table, rows) {
  const { data, error } = await supabase.from(table).insert(rows).select('id, code')
  throwIfError(error)
  return Object.fromEntries(data.map(({ id, code }) => [code, id]))
}

async function insertPresetData(sessionId, dataset) {
  const criterionIds = await insertCodedRows(
    'criteria',
    dataset.criteria.map(({ code, name, unit, type, description }, index) => ({
      session_id: sessionId,
      code,
      name,
      unit: unit ?? null,
      type,
      description: description ?? null,
      position: index + 1,
    })),
  )
  const alternativeIds = await insertCodedRows(
    'alternatives',
    dataset.alternatives.map(({ code, name, description }, index) => ({
      session_id: sessionId,
      code,
      name,
      description: description ?? null,
      position: index + 1,
    })),
  )
  await insertRows(
    'assessments',
    dataset.alternatives.flatMap((alternative) =>
      dataset.criteria.map((criterion) => ({
        session_id: sessionId,
        alternative_id: alternativeIds[alternative.code],
        criterion_id: criterionIds[criterion.code],
        value: alternative.values[criterion.code],
      })),
    ),
  )
  await insertRows(
    'ahp_comparisons',
    dataset.pairwise.map(({ row, col, value }) => ({
      session_id: sessionId,
      row_criterion_id: criterionIds[row],
      col_criterion_id: criterionIds[col],
      value,
    })),
  )
}

async function clearSessionData(sessionId) {
  for (const table of ['criteria', 'alternatives']) {
    const { error } = await supabase.from(table).delete().eq('session_id', sessionId)
    throwIfError(error)
  }
}

export async function loadPreset(sessionId, dataset) {
  validateDataset(dataset)
  await ensureSessionEmpty(sessionId)
  try {
    await insertPresetData(sessionId, dataset)
  } catch {
    await clearSessionData(sessionId)
    throw new Error(FAILED_MESSAGE)
  }
}
