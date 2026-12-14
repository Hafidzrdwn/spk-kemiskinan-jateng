import { useMemo } from 'react'
import { useActiveSession } from '@/hooks/useActiveSession'
import { useSessionBundle } from '@/hooks/useSessionBundle'
import { useSessions } from '@/hooks/useSessions'
import { buildMatrix, calculateAhp } from '@/lib/calc/ahp'
import { calculateTopsis } from '@/lib/calc/topsis'
import { getBlockers, getStatus, getSteps } from '@/lib/workflow'

const STAGES = ['session', 'matrix', 'topsis']

function toPairs(comparisons) {
  return Object.fromEntries(
    comparisons.map((pair) => [`${pair.row_criterion_id}:${pair.col_criterion_id}`, pair.value]),
  )
}

function toDecisionMatrix({ criteria, alternatives, assessments }) {
  const values = new Map(
    assessments.map((cell) => [`${cell.alternative_id}:${cell.criterion_id}`, Number(cell.value)]),
  )
  return alternatives.map((alternative) =>
    criteria.map((criterion) => values.get(`${alternative.id}:${criterion.id}`)),
  )
}

function computeAhp(bundle) {
  const count = bundle.criteria.length
  if (count < 3 || count > 10) return null
  const ids = bundle.criteria.map((criterion) => criterion.id)
  const matrix = buildMatrix(ids, toPairs(bundle.comparisons))
  return matrix ? calculateAhp(matrix) : null
}

function computeTopsis(decisionMatrix, criteria, ahp, status) {
  if (!ahp?.consistent || !status.matrixComplete || status.alternativesCount < 2) return null
  const types = criteria.map((criterion) => criterion.type)
  return calculateTopsis(decisionMatrix, ahp.weights, types)
}

export function useWorkflow() {
  const { activeSessionId } = useActiveSession()
  const sessionsQuery = useSessions()
  const bundleQuery = useSessionBundle(activeSessionId)
  const bundle = activeSessionId ? bundleQuery.data : undefined

  const session = useMemo(
    () => sessionsQuery.data?.find((item) => item.id === activeSessionId) ?? null,
    [sessionsQuery.data, activeSessionId],
  )

  const ahp = useMemo(() => (bundle ? computeAhp(bundle) : null), [bundle])
  const decisionMatrix = useMemo(() => (bundle ? toDecisionMatrix(bundle) : null), [bundle])
  const status = useMemo(() => (bundle ? getStatus(bundle, ahp) : null), [bundle, ahp])
  const topsis = useMemo(
    () => (bundle && status ? computeTopsis(decisionMatrix, bundle.criteria, ahp, status) : null),
    [bundle, decisionMatrix, ahp, status],
  )
  const blockers = useMemo(
    () => Object.fromEntries(STAGES.map((stage) => [stage, getBlockers(status, stage)])),
    [status],
  )
  const steps = useMemo(() => getSteps(status), [status])

  const hasSession = Boolean(activeSessionId)
  const failedQuery = [sessionsQuery, bundleQuery].find((query) => query.isError)

  return {
    isLoading: hasSession && (sessionsQuery.isPending || bundleQuery.isPending),
    isError: hasSession && Boolean(failedQuery),
    error: hasSession ? (failedQuery?.error ?? null) : null,
    refetch: () => Promise.all([sessionsQuery.refetch(), bundleQuery.refetch()]),
    session,
    bundle: bundle ?? null,
    ahp,
    decisionMatrix,
    topsis,
    status,
    blockers,
    steps,
  }
}
