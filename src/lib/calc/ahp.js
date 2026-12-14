export const SAATY_VALUES = [
  '1/9',
  '1/8',
  '1/7',
  '1/6',
  '1/5',
  '1/4',
  '1/3',
  '1/2',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
]
export const RANDOM_INDEX = {
  1: 0,
  2: 0,
  3: 0.58,
  4: 0.9,
  5: 1.12,
  6: 1.24,
  7: 1.32,
  8: 1.41,
  9: 1.45,
  10: 1.49,
}
export const CR_THRESHOLD = 0.1

const sum = (values) => values.reduce((total, value) => total + value, 0)
const columnSums = (matrix) => matrix[0].map((_, j) => sum(matrix.map((row) => row[j])))

export function parseSaaty(label) {
  const [numerator, denominator] = label.split('/')
  return denominator ? Number(numerator) / Number(denominator) : Number(numerator)
}

export function inverseLabel(label) {
  if (label === '1') return '1'
  return label.startsWith('1/') ? label.slice(2) : `1/${label}`
}

export function buildMatrix(criterionIds, pairs) {
  const n = criterionIds.length
  const matrix = Array.from({ length: n }, () => Array(n).fill(1))
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const label = pairs[`${criterionIds[i]}:${criterionIds[j]}`]
      if (!label) return null
      matrix[i][j] = parseSaaty(label)
      matrix[j][i] = 1 / matrix[i][j]
    }
  }
  return matrix
}

export function rankDescending(values) {
  const order = values.map((_, i) => i).sort((a, b) => values[b] - values[a] || a - b)
  const ranks = []
  order.forEach((index, position) => (ranks[index] = position + 1))
  return ranks
}

export function calculateAhp(matrix) {
  const n = matrix.length
  if (n < 3 || n > 10) throw new RangeError('Jumlah kriteria harus 3 sampai 10.')
  const sums = columnSums(matrix)
  const normalized = matrix.map((row) => row.map((value, j) => value / sums[j]))
  const rowSums = normalized.map(sum)
  const weights = rowSums.map((rowSum) => rowSum / n)
  const weightedSum = matrix.map((row) => sum(row.map((value, j) => value * weights[j])))
  const ratios = weightedSum.map((value, i) => value / weights[i])
  const lambdaMax = sum(ratios) / n
  const ci = Math.max(0, (lambdaMax - n) / (n - 1))
  const ri = RANDOM_INDEX[n]
  const cr = ci / ri
  return {
    n,
    matrix,
    columnSums: sums,
    normalized,
    rowSums,
    weights,
    weightSum: sum(weights),
    weightedSum,
    ratios,
    lambdaMax,
    ci,
    ri,
    cr,
    consistent: cr <= CR_THRESHOLD,
    normalizedColumnSums: columnSums(normalized),
    weightRanks: rankDescending(weights),
  }
}
