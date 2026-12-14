import { describe, expect, test } from 'vitest'
import { buildMatrix, calculateAhp, inverseLabel, parseSaaty } from '@/lib/calc/ahp'
import { bpsAhp, expectNear } from './helpers'

const TOLERANCE = 1e-6

function matrixFromPairs(labels) {
  const ids = [1, 2, 3]
  return buildMatrix(ids, { '1:2': labels[0], '1:3': labels[1], '2:3': labels[2] })
}

describe('label skala Saaty', () => {
  test('parseSaaty membaca bilangan bulat dan pecahan', () => {
    expect(parseSaaty('3')).toBe(3)
    expect(parseSaaty('1/4')).toBe(0.25)
    expect(parseSaaty('1')).toBe(1)
  })

  test('inverseLabel membalik label', () => {
    expect(inverseLabel('1/4')).toBe('4')
    expect(inverseLabel('3')).toBe('1/3')
    expect(inverseLabel('1')).toBe('1')
  })
})

describe('buildMatrix', () => {
  test('mengisi diagonal 1 dan segitiga bawah dengan kebalikan', () => {
    const matrix = matrixFromPairs(['3', '1/5', '2'])
    expect(matrix[0][0]).toBe(1)
    expect(matrix[0][1]).toBe(3)
    expect(matrix[1][0]).toBeCloseTo(1 / 3, 12)
    expect(matrix[2][0]).toBe(5)
  })

  test('mengembalikan null jika ada pasangan hilang', () => {
    expect(buildMatrix([1, 2, 3], { '1:2': '3', '1:3': '5' })).toBeNull()
  })
})

describe('benchmark AHP BPS Jateng 2025', () => {
  const ahp = bpsAhp()

  test('jumlah kolom, normalisasi, dan bobot', () => {
    expectNear(ahp.columnSums, [15, 4.083333, 2.283333, 6.833333, 10.5], TOLERANCE)
    expectNear(
      ahp.normalized,
      [
        [0.066667, 0.061224, 0.087591, 0.04878, 0.047619],
        [0.266667, 0.244898, 0.218978, 0.292683, 0.285714],
        [0.333333, 0.489796, 0.437956, 0.439024, 0.380952],
        [0.2, 0.122449, 0.145985, 0.146341, 0.190476],
        [0.133333, 0.081633, 0.109489, 0.073171, 0.095238],
      ],
      TOLERANCE,
    )
    expectNear(ahp.weights, [0.062376, 0.261788, 0.416212, 0.16105, 0.098573], TOLERANCE)
    expectNear(ahp.weightSum, 1, 1e-12)
    expectNear(
      ahp.weights.reduce((total, weight) => total + weight, 0),
      1,
      1e-12,
    )
  })

  test('uji konsistensi', () => {
    expectNear(ahp.weightedSum, [0.314036, 1.337219, 2.129113, 0.814957, 0.495167], TOLERANCE)
    expectNear(ahp.ratios, [5.034529, 5.108022, 5.115447, 5.060258, 5.02336], TOLERANCE)
    expectNear(ahp.lambdaMax, 5.068323, TOLERANCE)
    expectNear(ahp.ci, 0.017081, TOLERANCE)
    expect(ahp.ri).toBe(1.12)
    expectNear(ahp.cr, 0.015251, TOLERANCE)
    expect(ahp.consistent).toBe(true)
  })

  test('angka turunan untuk tampilan', () => {
    expectNear(ahp.normalizedColumnSums, [1, 1, 1, 1, 1], 1e-9)
    expect(ahp.weightRanks).toEqual([5, 2, 1, 3, 4])
  })
})

describe('kasus AHP tambahan', () => {
  test('matriks identitas n = 3 konsisten sempurna', () => {
    const ahp = calculateAhp(matrixFromPairs(['1', '1', '1']))
    expectNear(ahp.weights, [1 / 3, 1 / 3, 1 / 3], TOLERANCE)
    expectNear(ahp.lambdaMax, 3, TOLERANCE)
    expect(ahp.ci).toBe(0)
    expect(ahp.cr).toBe(0)
    expect(ahp.consistent).toBe(true)
  })

  test('matriks siklik n = 3 tidak konsisten', () => {
    const ahp = calculateAhp(matrixFromPairs(['9', '1/9', '9']))
    expectNear(ahp.weights, [0.333333, 0.333333, 0.333333], TOLERANCE)
    expectNear(ahp.lambdaMax, 10.111111, TOLERANCE)
    expectNear(ahp.ci, 3.555556, TOLERANCE)
    expectNear(ahp.cr, 6.130268, TOLERANCE)
    expect(ahp.consistent).toBe(false)
  })

  test('ukuran di luar 3 sampai 10 ditolak', () => {
    const ones = (n) => Array.from({ length: n }, () => Array(n).fill(1))
    expect(() => calculateAhp(ones(2))).toThrow(RangeError)
    expect(() => calculateAhp(ones(11))).toThrow(RangeError)
  })
})
