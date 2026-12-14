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
