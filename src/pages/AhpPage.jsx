import { useMutation } from '@tanstack/react-query'
import { Calculator } from 'lucide-react'
import { useMemo } from 'react'
import { toast } from 'sonner'
import { saveComparisons } from '@/api/comparisons'
import { InspectProvider } from '@/components/calc/InspectProvider'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { SectionCard } from '@/components/common/SectionCard'
import { StageGate } from '@/components/gate/StageGate'
import { useActiveSession } from '@/hooks/useActiveSession'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useRefreshSession } from '@/hooks/useRefreshSession'
import { useWorkflow } from '@/hooks/useWorkflow'
import { AhpResultSteps } from '@/pages/ahp/AhpResultSteps'
import { PairwiseForm } from '@/pages/ahp/PairwiseForm'
import { SaatyScaleCard } from '@/pages/ahp/SaatyScaleCard'

function toStoredPairs(comparisons) {
  return Object.fromEntries(
    comparisons.map((pair) => [`${pair.row_criterion_id}:${pair.col_criterion_id}`, pair.value]),
  )
}

function AhpContent() {
  const { activeSessionId } = useActiveSession()
  const refresh = useRefreshSession()
  const { bundle, ahp } = useWorkflow()
  const { criteria, alternatives, comparisons } = bundle
  const storedPairs = useMemo(() => toStoredPairs(comparisons), [comparisons])
  const results = useMemo(
    () => ({ ahp, topsis: null, criteria, alternatives }),
    [ahp, criteria, alternatives],
  )
  const save = useMutation({
    mutationFn: (items) => saveComparisons(activeSessionId, items),
    onSuccess: () => refresh(),
    onError: (error) => toast.error(error.message),
  })

  function handleSave(items, onSaved) {
    save.mutate(items, {
      onSuccess: () => {
        onSaved()
        toast.success('Perbandingan AHP tersimpan.')
      },
    })
  }

  return (
    <InspectProvider results={results}>
      <div className="grid gap-5">
        <SaatyScaleCard />
        <PairwiseForm
          key={criteria.map((criterion) => criterion.id).join(':')}
          criteria={criteria}
          storedPairs={storedPairs}
          saving={save.isPending}
          onSave={handleSave}
        />
        {ahp ? (
          <AhpResultSteps ahp={ahp} criteria={criteria} />
        ) : (
          <SectionCard>
            <EmptyState
              icon={Calculator}
              title="Hasil belum tersedia"
              description="Simpan perbandingan di Langkah 1 untuk melihat Langkah 2 sampai 5."
            />
          </SectionCard>
        )}
      </div>
    </InspectProvider>
  )
}

export function AhpPage() {
  useDocumentTitle('Perhitungan AHP')

  return (
    <>
      <PageHeader
        title="Perhitungan AHP"
        description="Bandingkan kriteria secara berpasangan untuk mendapatkan bobot dan menguji konsistensinya."
      />
      <StageGate stage="matrix">
        <AhpContent />
      </StageGate>
    </>
  )
}
