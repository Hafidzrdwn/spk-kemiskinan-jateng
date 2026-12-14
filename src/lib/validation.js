export const CODE_PATTERN = /^[A-Za-z0-9_-]{1,10}$/
export const NAME_MAX = 150
export const DESCRIPTION_MAX = 1000

export function codeError(code) {
  const text = code.trim()
  if (text === '') return 'Kode wajib diisi.'
  if (!CODE_PATTERN.test(text)) {
    return 'Kode hanya boleh berisi huruf, angka, garis bawah, atau tanda hubung, maksimal 10 karakter.'
  }
  return null
}

export function nameError(name) {
  const text = name.trim()
  if (text === '') return 'Nama wajib diisi.'
  if (text.length > NAME_MAX) return 'Nama maksimal 150 karakter.'
  return null
}

export function maxLengthError(value, max, message) {
  return value.trim().length > max ? message : null
}

export function hasErrors(errors) {
  return Object.values(errors).some(Boolean)
}

export const UNIT_MAX = 50
export const MAX_CRITERIA = 10

export function unitError(unit) {
  return maxLengthError(unit, UNIT_MAX, 'Satuan maksimal 50 karakter.')
}

export function descriptionError(description) {
  return maxLengthError(description, DESCRIPTION_MAX, 'Deskripsi maksimal 1000 karakter.')
}

const FIELD_RULES = {
  code: codeError,
  name: nameError,
  unit: unitError,
  description: descriptionError,
}

export function fieldError(field, value) {
  return FIELD_RULES[field]?.(value) ?? null
}

export function fieldErrors(values) {
  return Object.fromEntries(
    Object.entries(values).map(([field, value]) => [field, fieldError(field, value)]),
  )
}

export function draftErrors(drafts, existing, { checkName = false } = {}) {
  const codes = new Set(existing.map((item) => item.code))
  const names = new Set(existing.map((item) => item.name))

  return drafts.map((values) => {
    const errors = fieldErrors(values)
    const code = values.code.trim()
    const name = values.name.trim()
    if (!errors.code && codes.has(code)) errors.code = `Kode ${code} sudah dipakai.`
    if (checkName && !errors.name && names.has(name)) errors.name = `Nama ${name} sudah dipakai.`
    codes.add(code)
    names.add(name)
    return errors
  })
}
