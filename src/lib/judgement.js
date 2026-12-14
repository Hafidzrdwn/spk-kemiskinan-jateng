import { inverseLabel, parseSaaty } from '@/lib/calc/ahp'

const PHRASES = {
  1: 'sama penting',
  3: 'sedikit lebih penting',
  5: 'lebih penting',
  7: 'sangat lebih penting',
  9: 'mutlak lebih penting',
}

export function describeJudgement(label, rowText, colText) {
  const rowWins = parseSaaty(label) >= 1
  const strength = Number(rowWins ? label : inverseLabel(label))
  if (strength === 1) return `${rowText} dan ${colText} sama penting`

  const [more, less] = rowWins ? [rowText, colText] : [colText, rowText]
  const phrase =
    strength % 2 === 1
      ? PHRASES[strength]
      : `dinilai di antara ${PHRASES[strength - 1]} dan ${PHRASES[strength + 1]}`
  return `${more} ${phrase} daripada ${less} (nilai ${strength})`
}
