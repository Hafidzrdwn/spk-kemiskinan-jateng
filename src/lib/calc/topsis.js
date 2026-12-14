import { rankDescending } from '@/lib/calc/ahp'

const sum = (values) => values.reduce((total, value) => total + value, 0)
const column = (matrix, j) => matrix.map((row) => row[j])
const argBy = (values, pick) => values.indexOf(pick(...values))

function idealSolutions(weighted, types) {
  const result = { positive: [], negative: [], positiveIndex: [], negativeIndex: [] }
  types.forEach((type, j) => {
    const values = column(weighted, j)
    const best = type === 'benefit' ? Math.max : Math.min
    const worst = type === 'benefit' ? Math.min : Math.max
    result.positive[j] = best(...values)
    result.negative[j] = worst(...values)
    result.positiveIndex[j] = argBy(values, best)
    result.negativeIndex[j] = argBy(values, worst)
  })
  return result
}

const squaredDiff = (matrix, ideal) =>
  matrix.map((row) => row.map((value, j) => (value - ideal[j]) ** 2))

export function calculateTopsis(x, weights, types) {
  const sumSquares = weights.map((_, j) => sum(column(x, j).map((value) => value ** 2)))
  const divisors = sumSquares.map(Math.sqrt)
  const normalized = x.map((row) =>
    row.map((value, j) => (divisors[j] > 0 ? value / divisors[j] : 0)),
  )
  const weighted = normalized.map((row) => row.map((value, j) => weights[j] * value))
  const ideal = idealSolutions(weighted, types)

  const squaredDiffPlus = squaredDiff(weighted, ideal.positive)
  const squaredDiffMinus = squaredDiff(weighted, ideal.negative)
  const dPlus = squaredDiffPlus.map((row) => Math.sqrt(sum(row)))
  const dMinus = squaredDiffMinus.map((row) => Math.sqrt(sum(row)))
  const distanceSum = dPlus.map((plus, i) => plus + dMinus[i])
  const preference = distanceSum.map((total, i) => (total > 0 ? dMinus[i] / total : 0))
  const ranks = rankDescending(preference)
  const order = preference.map((_, i) => i).sort((a, b) => ranks[a] - ranks[b])

  return {
    sumSquares,
    divisors,
    normalized,
    weighted,
    idealPositive: ideal.positive,
    idealNegative: ideal.negative,
    idealPositiveIndex: ideal.positiveIndex,
    idealNegativeIndex: ideal.negativeIndex,
    dPlus,
    dMinus,
    preference,
    ranks,
    order,
    normalizedSquareSums: weights.map((_, j) =>
      sum(column(normalized, j).map((value) => value ** 2)),
    ),
    distanceSum,
    squaredDiffPlus,
    squaredDiffMinus,
  }
}
