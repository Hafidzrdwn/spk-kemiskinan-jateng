import { useMemo } from 'react'
import { InspectProvider } from '@/components/calc/InspectProvider'
import { PageHeader } from '@/components/common/PageHeader'
import { StageGate } from '@/components/gate/StageGate'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useWorkflow } from '@/hooks/useWorkflow'
import {
  DecisionStep,
  DistanceStep,
  DivisorStep,
  IdealStep,
  NormalizedStep,
  PreferenceStep,
  WeightedStep,
} from '@/pages/topsis/TopsisSteps'

const STEPS = [
  { number: 1, label: 'X', Step: DecisionStep },
  { number: 2, label: 'Pembagi', Step: DivisorStep },
  { number: 3, label: 'R', Step: NormalizedStep },
  { number: 4, label: 'Y', Step: WeightedStep },
  { number: 5, label: 'A+ A−', Step: IdealStep },
  { number: 6, label: 'D+ D−', Step: DistanceStep },
  { number: 7, label: 'V', Step: PreferenceStep },
]

function StepTrigger({ number, label }) {
  return (
    <TabsTrigger value={String(number)} className="group h-8 flex-none">
      <span className="flex size-[18px] items-center justify-center rounded-full bg-border text-[11px] font-semibold text-body group-data-[state=active]:bg-brand-800 group-data-[state=active]:text-white">
        {number}
      </span>
      Langkah {number} · {label}
    </TabsTrigger>
  )
}

function TopsisContent() {
  const { bundle, ahp, topsis, decisionMatrix } = useWorkflow()
  const results = useMemo(
    () => ({
      ahp,
      topsis,
      criteria: bundle.criteria,
      alternatives: bundle.alternatives,
      x: decisionMatrix,
    }),
    [ahp, topsis, bundle, decisionMatrix],
  )

  return (
    <InspectProvider results={results}>
      <Tabs defaultValue="1" className="gap-4">
        <TabsList className="h-auto max-w-full justify-start overflow-x-auto bg-panel">
          {STEPS.map(({ number, label }) => (
            <StepTrigger key={number} number={number} label={label} />
          ))}
        </TabsList>
        {STEPS.map(({ number, Step }) => (
          <TabsContent key={number} value={String(number)}>
            <Step data={results} />
          </TabsContent>
        ))}
      </Tabs>
    </InspectProvider>
  )
}

export function TopsisPage() {
  useDocumentTitle('Perhitungan TOPSIS')

  return (
    <>
      <PageHeader
        title="Perhitungan TOPSIS"
        description="Langkah TOPSIS dari matriks keputusan sampai nilai preferensi."
      />
      <StageGate stage="topsis">
        <TopsisContent />
      </StageGate>
    </>
  )
}
