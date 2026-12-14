const LOCALE = 'id-ID'
const FORMAT_ERROR = 'Gunakan koma untuk desimal dan tanpa pemisah ribuan.'
const NEGATIVE_ERROR = 'Nilai tidak boleh negatif.'
const INPUT_PATTERN = /^\d+(,\d+)?$/

const fixedFormatters = new Map()

function fixedFormatter(decimals) {
  if (!fixedFormatters.has(decimals)) {
    fixedFormatters.set(
      decimals,
      new Intl.NumberFormat(LOCALE, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
        signDisplay: 'negative',
      }),
    )
  }
  return fixedFormatters.get(decimals)
}

const rawFormatter = new Intl.NumberFormat(LOCALE, {
  maximumFractionDigits: 6,
  signDisplay: 'negative',
})

export function fmt(x, d = 4) {
  return fixedFormatter(d).format(x)
}

export function fmtRaw(x) {
  return rawFormatter.format(x)
}

export function fmtPercent(x, d = 2) {
  return `${fmt(x * 100, d)}%`
}

export function fmtFull(x) {
  return String(x).replace('.', ',')
}

export function texNum(x, d = 4) {
  const text = fmt(x, d).replaceAll(',', '{,}')
  return text.startsWith('-') ? `(${text})` : text
}

export function texRaw(x) {
  return fmtRaw(x).replaceAll(',', '{,}')
}

export function texSci(x, digits = 4) {
  if (x === 0) return '0'
  const [mantissa, exponent] = x.toExponential(digits - 1).split('e')
  return `${texNum(Number(mantissa), digits - 1)}\\times10^{${Number(exponent)}}`
}

export function parseInputNumber(text) {
  const trimmed = (text ?? '').trim()
  if (trimmed === '') return { value: null }
  if (trimmed.startsWith('-')) return { error: NEGATIVE_ERROR }
  if (!INPUT_PATTERN.test(trimmed)) return { error: FORMAT_ERROR }
  return { value: Number(trimmed.replace(',', '.')) }
}

const dateFormatter = new Intl.DateTimeFormat(LOCALE, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

export function fmtDate(iso) {
  return dateFormatter.format(new Date(iso))
}
