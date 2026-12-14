import Papa from 'papaparse'
import { nextCode, nextPosition } from '@/lib/utils'
import { MAX_CRITERIA, codeError, fieldError, nameError } from '@/lib/validation'

const BOM = String.fromCharCode(0xfeff)
const MAX_ROWS = 1000
const TOO_MANY_ROWS = 'File berisi lebih dari 1000 baris data.'
const SEMICOLON_NUMBER = /^\d+(,\d+)?$|^\d{1,3}(\.\d{3})+(,\d+)?$/
const COMMA_NUMBER = /^\d+(\.\d+)?$/
const TYPES = ['benefit', 'cost']

const CRITERIA_FORMAT = {
  prefix: 'C',
  columns: { kode: 'code', nama: 'name', satuan: 'unit', jenis: 'type', deskripsi: 'description' },
  blank: { unit: '', type: 'benefit', description: '' },
  limit: MAX_CRITERIA,
  checkName: false,
}

const ALTERNATIVES_FORMAT = {
  prefix: 'A',
  columns: { kode: 'code', nama: 'name', deskripsi: 'description' },
  blank: { description: '' },
  limit: Infinity,
  checkName: true,
}

export function detectDelimiter(headerLine) {
  const count = (character) => headerLine.split(character).length - 1
  return count(';') > count(',') ? ';' : ','
}

export function parseCsvNumber(text, delimiter) {
  const value = text.trim()
  if (value === '') return null
  if (delimiter === ';') {
    if (!SEMICOLON_NUMBER.test(value)) return NaN
    return Number(value.replaceAll('.', '').replace(',', '.'))
  }
  return COMMA_NUMBER.test(value) ? Number(value) : NaN
}

export function slugify(name) {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug || 'session'
}

function formatCsvNumber(value) {
  return value === undefined || value === null ? '' : String(value).replace('.', ',')
}

function toCsv(fields, data) {
  return BOM + Papa.unparse({ fields, data }, { delimiter: ';', newline: '\r\n' })
}

function readTable(text) {
  const clean = text.startsWith(BOM) ? text.slice(1) : text
  const delimiter = detectDelimiter(clean.split(/\r?\n/, 1)[0] ?? '')
  const { data } = Papa.parse(clean, { delimiter })
  const [header = [], ...body] = data
  const rows = body
    .map((cells, index) => ({ line: index + 2, cells: cells.map((cell) => cell.trim()) }))
    .filter((row) => row.cells.some((cell) => cell !== ''))
  const labels = header.map((name) => name.trim())
  return { delimiter, labels, header: labels.map((name) => name.toLowerCase()), rows }
}

function headerErrors({ header, labels }, required, known) {
  if (header.every((name) => name === '')) return ['File CSV kosong.']
  const missing = required.filter(({ name }) => !header.includes(name)).map(({ error }) => error)
  const unknown = labels
    .filter((label, index) => label !== '' && !known.includes(header[index]))
    .map((label) => `Kolom ${label} tidak dikenal.`)
  return [...missing, ...unknown]
}

// Kode yang tertulis di file dicadangkan dulu agar kode otomatis tidak bentrok dengan baris setelahnya.
function reservedCodes(existing, table, column) {
  const index = table.header.indexOf(column)
  const fileCodes = table.rows.map(({ cells }) => cells[index] ?? '').filter(Boolean)
  return [...existing.map((item) => item.code), ...fileCodes]
}

function failedResult(errors) {
  return { rows: [], errors, summary: { total: 0, newCount: 0, updateCount: 0, cellCount: 0 } }
}

function countStatus(rows, status) {
  return rows.filter((row) => row.status === status).length
}

function matrixHeaderErrors(table, criteria) {
  const codes = criteria.map((criterion) => criterion.code.toLowerCase())
  const required = [
    { name: 'kode_alternatif', error: 'Kolom kode_alternatif tidak ditemukan.' },
    { name: 'nama_alternatif', error: 'Kolom nama_alternatif tidak ditemukan.' },
    ...criteria.map((criterion) => ({
      name: criterion.code.toLowerCase(),
      error: `Kolom kriteria ${criterion.code} tidak ada di file.`,
    })),
  ]
  return headerErrors(table, required, ['kode_alternatif', 'nama_alternatif', ...codes])
}

function readMatrixValues(cells, line, table, criteria, errors) {
  const values = {}
  for (const criterion of criteria) {
    const cell = cells[table.header.indexOf(criterion.code.toLowerCase())] ?? ''
    const value = parseCsvNumber(cell, table.delimiter)
    if (Number.isNaN(value)) {
      errors.push(`Baris ${line}, kolom ${criterion.code}: "${cell}" bukan angka yang valid`)
    } else if (value !== null) {
      values[criterion.id] = value
    }
  }
  return values
}

function newAlternativeError(line, code, name, byName) {
  if (name === '') return `Baris ${line}: nama alternatif wajib diisi untuk alternatif baru.`
  const invalidName = nameError(name)
  if (invalidName) return `Baris ${line}: ${invalidName}`
  if (code && codeError(code)) return `Baris ${line}: kode "${code}" tidak valid.`
  if (byName.has(name.toLowerCase()))
    return `Baris ${line}: nama "${name}" sudah dipakai alternatif lain.`
  return null
}

export function parseCsv(text, { criteria, alternatives, mode }) {
  const table = readTable(text)
  const invalidHeader = matrixHeaderErrors(table, criteria)
  if (invalidHeader.length > 0) return failedResult(invalidHeader)
  if (table.rows.length > MAX_ROWS) return failedResult([TOO_MANY_ROWS])

  const codeIndex = table.header.indexOf('kode_alternatif')
  const nameIndex = table.header.indexOf('nama_alternatif')
  const byCode = new Map(alternatives.map((alternative) => [alternative.code, alternative]))
  const byName = new Map(
    alternatives.map((alternative) => [alternative.name.toLowerCase(), alternative]),
  )
  const usedCodes = reservedCodes(alternatives, table, 'kode_alternatif')
  const seen = new Set()
  const errors = []
  const rows = []

  for (const { line, cells } of table.rows) {
    const code = cells[codeIndex] ?? ''
    const name = cells[nameIndex] ?? ''
    const label = code || name
    const target = code ? byCode.get(code) : byName.get(name.toLowerCase())
    const keys = target ? [`id:${target.id}`] : [`code:${code}`, `name:${name.toLowerCase()}`]
    const errorCount = errors.length
    const values = readMatrixValues(cells, line, table, criteria, errors)

    if (keys.some((key) => key !== 'code:' && seen.has(key))) {
      errors.push(`Baris ${line}: alternatif ${label} muncul lebih dari sekali.`)
    } else if (!target && mode === 'update_only') {
      errors.push(`Baris ${line}: alternatif ${label} tidak ditemukan di session ini.`)
    } else if (!target) {
      const error = newAlternativeError(line, code, name, byName)
      if (error) errors.push(error)
    }
    keys.forEach((key) => seen.add(key))
    if (errors.length > errorCount) continue

    const finalCode = target?.code ?? (code || nextCode('A', usedCodes))
    usedCodes.push(finalCode)
    rows.push({
      line,
      status: target ? 'update' : 'new',
      alternativeId: target?.id ?? null,
      code: finalCode,
      name: target?.name ?? name,
      values,
    })
  }

  const summary = {
    total: table.rows.length,
    newCount: countStatus(rows, 'new'),
    updateCount: countStatus(rows, 'update'),
    cellCount: rows.reduce((sum, row) => sum + Object.keys(row.values).length, 0),
  }
  return { rows, errors, summary }
}

export function buildCsv(rows, criteria, { withValues }) {
  const fields = [
    'kode_alternatif',
    'nama_alternatif',
    ...criteria.map((criterion) => criterion.code),
  ]
  const data = rows.map((row) => [
    row.code,
    row.name,
    ...criteria.map((criterion) => (withValues ? formatCsvNumber(row.values[criterion.id]) : '')),
  ])
  return toCsv(fields, data)
}

function readItemValues(cells, table, format) {
  const values = {}
  for (const [column, field] of Object.entries(format.columns)) {
    const index = table.header.indexOf(column)
    const cell = index === -1 ? '' : (cells[index] ?? '')
    if (cell !== '') values[field] = field === 'type' ? cell.toLowerCase() : cell
  }
  return values
}

function itemRowError(line, values, target, format, owners) {
  const fields = target
    ? Object.keys(values).filter((field) => field !== 'code')
    : ['code', 'name', 'unit', 'description']
  for (const field of fields) {
    if (!target && field === 'code' && values.code === undefined) continue
    const error = fieldError(field, values[field] ?? '')
    if (error) return `Baris ${line}: ${error}`
  }
  if (values.type && !TYPES.includes(values.type))
    return `Baris ${line}: jenis harus benefit atau cost.`
  const owner = values.name && owners.get(values.name.toLowerCase())
  if (format.checkName && owner !== undefined && owner !== target?.id) {
    return `Baris ${line}: nama "${values.name}" sudah dipakai alternatif lain.`
  }
  return null
}

function parseItems(text, existing, format) {
  const table = readTable(text)
  const columns = Object.keys(format.columns)
  const invalidHeader = headerErrors(
    table,
    [
      { name: 'kode', error: 'Kolom kode tidak ditemukan.' },
      { name: 'nama', error: 'Kolom nama tidak ditemukan.' },
    ],
    columns,
  )
  if (invalidHeader.length > 0) return failedResult(invalidHeader)
  if (table.rows.length > MAX_ROWS) return failedResult([TOO_MANY_ROWS])

  const byCode = new Map(existing.map((item) => [item.code, item]))
  const byName = new Map(existing.map((item) => [item.name.toLowerCase(), item]))
  const owners = new Map(existing.map((item) => [item.name.toLowerCase(), item.id]))
  const usedCodes = reservedCodes(existing, table, 'kode')
  const seen = new Set()
  let position = nextPosition(existing)
  const errors = []
  const rows = []

  for (const { line, cells } of table.rows) {
    const values = readItemValues(cells, table, format)
    const target = values.code
      ? byCode.get(values.code)
      : byName.get((values.name ?? '').toLowerCase())
    const key = target
      ? `id:${target.id}`
      : `new:${(values.code ?? values.name ?? '').toLowerCase()}`
    const label = values.code ?? values.name ?? ''

    const error = seen.has(key)
      ? `Baris ${line}: ${label} muncul lebih dari sekali.`
      : itemRowError(line, values, target, format, owners)
    seen.add(key)
    if (error) {
      errors.push(error)
      continue
    }

    const code = target?.code ?? values.code ?? nextCode(format.prefix, usedCodes)
    usedCodes.push(code)
    if (values.name) owners.set(values.name.toLowerCase(), target?.id ?? key)
    const base = target
      ? pickFields(target, format)
      : { ...format.blank, code, position: position++ }
    rows.push({
      line,
      status: target ? 'update' : 'new',
      id: target?.id ?? null,
      code,
      values,
      record: { ...base, ...values, code },
    })
  }

  const newCount = countStatus(rows, 'new')
  const total = existing.length + newCount
  if (total > format.limit) {
    errors.push(`Jumlah kriteria setelah impor menjadi ${total}, maksimal ${format.limit}.`)
  }
  return {
    rows,
    errors,
    summary: { total: table.rows.length, newCount, updateCount: countStatus(rows, 'update') },
  }
}

function pickFields(item, format) {
  const fields = [...Object.values(format.columns), 'position']
  return Object.fromEntries(fields.map((field) => [field, item[field] ?? '']))
}

export function parseCriteriaCsv(text, criteria) {
  return parseItems(text, criteria, CRITERIA_FORMAT)
}

export function parseAlternativesCsv(text, alternatives) {
  return parseItems(text, alternatives, ALTERNATIVES_FORMAT)
}

function buildItemsCsv(items, format) {
  const entries = Object.entries(format.columns)
  const data = items.map((item) => entries.map(([, field]) => item[field] ?? ''))
  return toCsv(
    entries.map(([column]) => column),
    data,
  )
}

export function buildCriteriaCsv(criteria) {
  return buildItemsCsv(criteria, CRITERIA_FORMAT)
}

export function buildAlternativesCsv(alternatives) {
  return buildItemsCsv(alternatives, ALTERNATIVES_FORMAT)
}
