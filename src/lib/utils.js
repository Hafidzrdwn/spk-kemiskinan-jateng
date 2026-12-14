import { clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// Ukuran teks kustom dari @theme (--text-*) harus didaftarkan, kalau tidak twMerge mengira
// text-caption dan sejenisnya adalah warna lalu membuangnya saat digabung dengan text-ink.
const twMerge = extendTailwindMerge({
  extend: { theme: { text: ['display', 'h1', 'h2', 'title', 'small', 'caption', 'label'] } },
})

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function blankToNull(value) {
  const text = value?.trim() ?? ''
  return text === '' ? null : text
}

export function nextCode(prefix, codes) {
  const pattern = new RegExp(`^${prefix}(\\d+)$`, 'i')
  const numbers = codes
    .map((code) => pattern.exec(code)?.[1])
    .filter(Boolean)
    .map(Number)
  return `${prefix}${numbers.length > 0 ? Math.max(...numbers) + 1 : 1}`
}

export function fieldProps(id, error) {
  return {
    id,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? `${id}-error` : undefined,
  }
}

export function nextPosition(items) {
  return items.reduce((max, item) => Math.max(max, item.position), 0) + 1
}

const TRIMMED_FIELDS = ['code', 'name', 'type']

export function cleanRow(input) {
  return Object.fromEntries(
    Object.entries(input).map(([field, value]) => [
      field,
      TRIMMED_FIELDS.includes(field) ? value.trim() : blankToNull(value),
    ]),
  )
}
