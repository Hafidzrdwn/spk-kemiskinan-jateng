import { nextCode } from '@/lib/utils'
import { MAX_CRITERIA, fieldErrors } from '@/lib/validation'

const CRITERION_FORMAT = {
  prefix: 'C',
  fields: ['code', 'name', 'unit', 'type'],
  blank: { unit: '', type: 'benefit' },
  limit: MAX_CRITERIA,
  checkName: false,
}

const ALTERNATIVE_FORMAT = {
  prefix: 'A',
  fields: ['code', 'name', 'description'],
  blank: { description: '' },
  limit: Infinity,
  checkName: true,
}

const TYPES = ['benefit', 'cost']

function nonEmptyLines(text) {
  return text
    .split(/\r?\n/)
    .map((raw, index) => ({ line: index + 1, raw }))
    .filter(({ raw }) => raw.trim() !== '')
}

function splitColumns(raw) {
  const separator = raw.includes('\t') ? '\t' : ';'
  return raw.split(separator).map((column) => column.trim())
}

function toValues(columns, format, autoCode) {
  if (columns.length === 1) return { ...format.blank, code: autoCode(), name: columns[0] }
  const values = { ...format.blank }
  format.fields.forEach((field, index) => {
    if (columns[index]) values[field] = columns[index]
  })
  values.code = values.code ?? autoCode()
  values.name = values.name ?? ''
  if (values.type) values.type = values.type.toLowerCase()
  return values
}

function rowError(columns, values, format, seen, rowNumber) {
  if (columns.length > format.fields.length) return 'Kolom terlalu banyak.'
  const firstFieldError = Object.values(fieldErrors(values)).find(Boolean)
  if (firstFieldError) return firstFieldError
  if (values.type && !TYPES.includes(values.type)) return 'Jenis harus benefit atau cost.'
  if (seen.codes.has(values.code)) return `Kode ${values.code} sudah dipakai.`
  if (format.checkName && seen.names.has(values.name)) return `Nama ${values.name} sudah dipakai.`
  if (rowNumber > format.limit) return `Melebihi batas ${format.limit} kriteria.`
  return null
}

function parseBulk(text, existing, format) {
  const usedCodes = existing.map((item) => item.code)
  const seen = {
    codes: new Set(usedCodes),
    names: new Set(existing.map((item) => item.name)),
  }

  return nonEmptyLines(text).map(({ line, raw }, index) => {
    const columns = splitColumns(raw)
    const values = toValues(columns, format, () => nextCode(format.prefix, usedCodes))
    const error = rowError(columns, values, format, seen, existing.length + index + 1)
    usedCodes.push(values.code)
    seen.codes.add(values.code)
    seen.names.add(values.name)
    return { line, values, error }
  })
}

export function parseBulkCriteria(text, existing) {
  return parseBulk(text, existing, CRITERION_FORMAT)
}

export function parseBulkAlternatives(text, existing) {
  return parseBulk(text, existing, ALTERNATIVE_FORMAT)
}
