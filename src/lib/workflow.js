import { fmt, fmtRaw } from '@/lib/format'

const SESSION_BLOCKER = {
  message: 'Pilih atau buat session terlebih dahulu.',
  to: '/sessions',
  label: 'Buka Manajemen Session',
}

const BLOCKER_RULES = [
  {
    stages: ['matrix', 'topsis'],
    isBlocked: (status) => !status.criteriaOk,
    build: (status) => ({
      message: `Kriteria harus 3 sampai 10. Saat ini ada ${status.criteriaCount} kriteria.`,
      to: '/criteria',
      label: 'Kelola kriteria',
    }),
  },
  {
    stages: ['topsis'],
    isBlocked: (status) => status.alternativesCount < 2,
    build: (status) => ({
      message: `Alternatif minimal 2. Saat ini ada ${status.alternativesCount} alternatif.`,
      to: '/alternatives',
      label: 'Kelola alternatif',
    }),
  },
  {
    stages: ['topsis'],
    isBlocked: (status) => !status.matrixComplete,
    build: (status) => ({
      message: `Matriks penilaian belum lengkap (${fmtRaw(status.matrixFilled)} / ${fmtRaw(status.matrixTotal)} sel terisi).`,
      to: '/assessments',
      label: 'Lengkapi matriks',
    }),
  },
  {
    stages: ['topsis'],
    isBlocked: (status) => !status.ahpComplete,
    build: () => ({
      message: 'Perbandingan AHP belum disimpan lengkap.',
      to: '/ahp',
      label: 'Buka Perhitungan AHP',
    }),
  },
  {
    stages: ['topsis'],
    isBlocked: (status) => status.ahpComplete && !status.ahpConsistent,
    build: (status) => ({
      message: `Penilaian AHP belum konsisten (CR = ${fmt(status.ahpCr)}, batasnya 0,10). Revisi perbandingan berpasangan.`,
      to: '/ahp',
      label: 'Revisi AHP',
    }),
  },
]

const STEP_RULES = [
  { key: 'session', label: 'Session', to: '/sessions', isDone: (status) => status !== null },
  { key: 'criteria', label: 'Kriteria', to: '/criteria', isDone: (status) => status.criteriaOk },
  {
    key: 'alternatives',
    label: 'Alternatif',
    to: '/alternatives',
    isDone: (status) => status.alternativesCount >= 2,
  },
  {
    key: 'matrix',
    label: 'Matriks Penilaian',
    to: '/assessments',
    isDone: (status) => status.matrixComplete,
  },
  {
    key: 'ahp',
    label: 'AHP Konsisten',
    to: '/ahp',
    isDone: (status) => status.ahpComplete && status.ahpConsistent,
  },
]

function hasAllPairs(criteria, comparisons) {
  const saved = new Set(
    comparisons.map((pair) => `${pair.row_criterion_id}:${pair.col_criterion_id}`),
  )
  return criteria.every((row, i) =>
    criteria.slice(i + 1).every((col) => saved.has(`${row.id}:${col.id}`)),
  )
}

function countFilledCells({ criteria, alternatives, assessments }) {
  const criterionIds = new Set(criteria.map((criterion) => criterion.id))
  const alternativeIds = new Set(alternatives.map((alternative) => alternative.id))
  return assessments.filter(
    (cell) => criterionIds.has(cell.criterion_id) && alternativeIds.has(cell.alternative_id),
  ).length
}

export function getStatus(bundle, ahp) {
  const criteriaCount = bundle.criteria.length
  const alternativesCount = bundle.alternatives.length
  const criteriaOk = criteriaCount >= 3 && criteriaCount <= 10
  const matrixFilled = countFilledCells(bundle)
  const matrixTotal = criteriaCount * alternativesCount
  return {
    criteriaCount,
    criteriaOk,
    alternativesCount,
    matrixFilled,
    matrixTotal,
    matrixComplete: matrixTotal > 0 && matrixFilled === matrixTotal,
    ahpComplete: criteriaOk && hasAllPairs(bundle.criteria, bundle.comparisons),
    ahpCr: ahp?.cr ?? null,
    ahpConsistent: ahp?.consistent ?? false,
  }
}

export function getBlockers(status, stage) {
  if (!status) return [SESSION_BLOCKER]
  return BLOCKER_RULES.filter((rule) => rule.stages.includes(stage) && rule.isBlocked(status)).map(
    (rule) => rule.build(status),
  )
}

export function getSteps(status) {
  const baseSteps = STEP_RULES.map(({ isDone, ...step }) => ({
    ...step,
    done: status !== null && isDone(status),
  }))
  const steps = [
    ...baseSteps,
    {
      key: 'ranking',
      label: 'TOPSIS dan Ranking',
      to: '/ranking',
      done: baseSteps.every((step) => step.done),
    },
  ]
  const currentIndex = steps.findIndex((step) => !step.done)
  return steps.map((step, index) => ({ ...step, current: index === currentIndex }))
}
