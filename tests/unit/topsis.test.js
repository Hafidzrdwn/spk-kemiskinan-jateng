import { describe, expect, test } from 'vitest'
import dataset from '@/data/bps_jateng_2025.json'
import { calculateTopsis } from '@/lib/calc/topsis'
import { bpsAhp, bpsDecisionMatrix, expectNear } from './helpers'

const TOLERANCE = 1e-6

describe('referensi kecil TOPSIS', () => {
  const x = [
    [250, 16, 12],
    [200, 16, 8],
    [300, 32, 16],
    [275, 32, 8],
  ]
  const result = calculateTopsis(x, [0.5, 0.3, 0.2], ['benefit', 'benefit', 'cost'])

  test('normalisasi dan pembobotan', () => {
    expectNear(result.sumSquares, [268125, 2560, 528], TOLERANCE)
    expectNear(result.divisors, [517.807879, 50.596443, 22.978251], TOLERANCE)
    expectNear(
      result.normalized,
      [
        [0.482805, 0.316228, 0.522233],
        [0.386244, 0.316228, 0.348155],
        [0.579365, 0.632456, 0.696311],
        [0.531085, 0.632456, 0.348155],
      ],
      TOLERANCE,
    )
    expectNear(
      result.weighted,
      [
        [0.241402, 0.094868, 0.104447],
        [0.193122, 0.094868, 0.069631],
        [0.289683, 0.189737, 0.139262],
        [0.265543, 0.189737, 0.069631],
      ],
      TOLERANCE,
    )
  })

  test('solusi ideal, jarak, preferensi, dan peringkat', () => {
    expectNear(result.idealPositive, [0.289683, 0.189737, 0.069631], TOLERANCE)
    expectNear(result.idealNegative, [0.193122, 0.094868, 0.139262], TOLERANCE)
    expectNear(result.dPlus, [0.111996, 0.135366, 0.069631, 0.02414], TOLERANCE)
    expectNear(result.dMinus, [0.059524, 0.069631, 0.135366, 0.138178], TOLERANCE)
    expectNear(result.preference, [0.347039, 0.339668, 0.660332, 0.851279], TOLERANCE)
    expect(result.ranks).toEqual([3, 4, 2, 1])
    expect(result.order).toEqual([3, 2, 0, 1])
  })

  test('angka turunan untuk tampilan', () => {
    expectNear(result.normalizedSquareSums, [1, 1, 1], 1e-9)
    expectNear(
      result.distanceSum,
      result.dPlus.map((plus, i) => plus + result.dMinus[i]),
      1e-12,
    )
    result.squaredDiffPlus.forEach((row, i) =>
      expectNear(Math.sqrt(row.reduce((total, value) => total + value, 0)), result.dPlus[i], 1e-12),
    )
  })
})

describe('benchmark TOPSIS BPS Jateng 2025', () => {
  const types = dataset.criteria.map((criterion) => criterion.type)
  const result = calculateTopsis(bpsDecisionMatrix(), bpsAhp().weights, types)
  const indexOf = (code) =>
    dataset.alternatives.findIndex((alternative) => alternative.code === code)

  test.each([
    [1, 'A29', 0.978657],
    [2, 'A27', 0.738157],
    [3, 'A2', 0.731528],
    [4, 'A5', 0.693394],
    [5, 'A1', 0.613162],
    [33, 'A34', 0.175057],
    [34, 'A30', 0.137663],
    [35, 'A32', 0.074303],
  ])('peringkat %i adalah %s dengan V %f', (rank, code, value) => {
    const index = indexOf(code)
    expect(result.ranks[index]).toBe(rank)
    expectNear(result.preference[index], value, 5e-5)
  })

  test('jarak Kab. Brebes', () => {
    const brebes = indexOf('A29')
    expectNear(result.dPlus[brebes], 0.002857, 5e-5)
    expectNear(result.dMinus[brebes], 0.131025, 5e-5)
  })

  test('35 peringkat unik dan V di rentang 0 sampai 1', () => {
    expect([...result.ranks].sort((a, b) => a - b)).toEqual(
      Array.from({ length: 35 }, (_, i) => i + 1),
    )
    result.preference.forEach((value) => {
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThanOrEqual(1)
    })
  })
})

test('nilai V seri dipecah oleh indeks lebih kecil', () => {
  const x = [
    [5, 3],
    [2, 4],
    [5, 3],
  ]
  const result = calculateTopsis(x, [0.5, 0.5], ['benefit', 'cost'])
  expect(result.preference[0]).toBe(result.preference[2])
  expect(result.ranks[0]).toBeLessThan(result.ranks[2])
})
