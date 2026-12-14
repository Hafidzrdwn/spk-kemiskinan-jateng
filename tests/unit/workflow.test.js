import { describe, expect, test } from 'vitest'
import { buildMatrix, calculateAhp } from '@/lib/calc/ahp'
import { getBlockers, getStatus, getSteps } from '@/lib/workflow'

const criteria = [1, 2, 3].map((id) => ({ id }))
const alternatives = [10, 11].map((id) => ({ id }))

function comparisons(labels) {
  return [
    { row_criterion_id: 1, col_criterion_id: 2, value: labels[0] },
    { row_criterion_id: 1, col_criterion_id: 3, value: labels[1] },
    { row_criterion_id: 2, col_criterion_id: 3, value: labels[2] },
  ]
}

function cells(count) {
  const all = alternatives.flatMap((alternative) =>
    criteria.map((criterion) => ({ alternative_id: alternative.id, criterion_id: criterion.id })),
  )
  return all.slice(0, count)
}

function statusOf(bundle) {
  const pairs = Object.fromEntries(
    bundle.comparisons.map((pair) => [
      `${pair.row_criterion_id}:${pair.col_criterion_id}`,
      pair.value,
    ]),
  )
  const ids = bundle.criteria.map((criterion) => criterion.id)
  const matrix = ids.length >= 3 && ids.length <= 10 ? buildMatrix(ids, pairs) : null
  return getStatus(bundle, matrix ? calculateAhp(matrix) : null)
}

const readyBundle = {
  criteria,
  alternatives,
  assessments: cells(6),
  comparisons: comparisons(['1', '1', '1']),
}
const messages = (blockers) => blockers.map((blocker) => blocker.message)

describe('getBlockers', () => {
  test('tanpa session semua stage terkunci', () => {
    for (const stage of ['session', 'matrix', 'topsis']) {
      expect(getBlockers(null, stage)).toEqual([
        {
          message: 'Pilih atau buat session terlebih dahulu.',
          to: '/sessions',
          label: 'Buka Manajemen Session',
        },
      ])
    }
  })

  test('kriteria kurang dari 3 mengunci matriks', () => {
    const status = statusOf({ ...readyBundle, criteria: criteria.slice(0, 2), comparisons: [] })
    expect(getBlockers(status, 'session')).toEqual([])
    expect(messages(getBlockers(status, 'matrix'))).toEqual([
      'Kriteria harus 3 sampai 10. Saat ini ada 2 kriteria.',
    ])
  })

  test('matriks belum penuh mengunci TOPSIS', () => {
    const status = statusOf({ ...readyBundle, assessments: cells(4) })
    expect(messages(getBlockers(status, 'topsis'))).toEqual([
      'Matriks penilaian belum lengkap (4 / 6 sel terisi).',
    ])
  })

  test('CR di atas 0,10 mengunci TOPSIS', () => {
    const status = statusOf({ ...readyBundle, comparisons: comparisons(['9', '1/9', '9']) })
    expect(getBlockers(status, 'matrix')).toEqual([])
    expect(getBlockers(status, 'topsis')).toEqual([
      {
        message:
          'Penilaian AHP belum konsisten (CR = 6,1303, batasnya 0,10). Revisi perbandingan berpasangan.',
        to: '/ahp',
        label: 'Revisi AHP',
      },
    ])
  })

  test('semua syarat terpenuhi membuka TOPSIS', () => {
    expect(getBlockers(statusOf(readyBundle), 'topsis')).toEqual([])
  })
})

describe('getSteps', () => {
  const currentKeys = (steps) => steps.filter((step) => step.current).map((step) => step.key)

  test('tanpa session langkah pertama yang aktif', () => {
    const steps = getSteps(null)
    expect(steps).toHaveLength(6)
    expect(currentKeys(steps)).toEqual(['session'])
  })

  test('tepat satu langkah aktif saat alur belum selesai', () => {
    const steps = getSteps(statusOf({ ...readyBundle, comparisons: [] }))
    expect(currentKeys(steps)).toEqual(['ahp'])
    expect(steps.filter((step) => step.done)).toHaveLength(4)
  })

  test('semua selesai tanpa langkah aktif', () => {
    const steps = getSteps(statusOf(readyBundle))
    expect(steps.every((step) => step.done)).toBe(true)
    expect(currentKeys(steps)).toEqual([])
    expect(steps.at(-1)).toMatchObject({ key: 'ranking', to: '/ranking' })
  })
})
