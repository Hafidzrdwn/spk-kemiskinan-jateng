import { expect } from 'vitest'
import dataset from '@/data/bps_jateng_2025.json'
import { buildMatrix, calculateAhp } from '@/lib/calc/ahp'

export function expectNear(actual, expected, tolerance) {
  if (Array.isArray(expected)) {
    expect(actual).toHaveLength(expected.length)
    expected.forEach((value, i) => expectNear(actual[i], value, tolerance))
    return
  }
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(tolerance)
}

export function bpsAhp() {
  const codes = dataset.criteria.map((criterion) => criterion.code)
  const pairs = Object.fromEntries(
    dataset.pairwise.map(({ row, col, value }) => [`${row}:${col}`, value]),
  )
  return calculateAhp(buildMatrix(codes, pairs))
}

export function bpsDecisionMatrix() {
  const codes = dataset.criteria.map((criterion) => criterion.code)
  return dataset.alternatives.map((alternative) => codes.map((code) => alternative.values[code]))
}
