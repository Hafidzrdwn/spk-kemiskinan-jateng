import { Layers, Scale } from 'lucide-react'
import { Link } from 'react-router'
import { HalfGauge } from '@/components/charts/HalfGauge'
import { PillBarChart } from '@/components/charts/PillBarChart'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { SectionCard } from '@/components/common/SectionCard'
import { StatCard } from '@/components/common/StatCard'
import { StatusPill } from '@/components/common/StatusPill'
import { StageGate } from '@/components/gate/StageGate'
import { Button } from '@/components/ui/button'
import { useActiveSession } from '@/hooks/useActiveSession'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useWorkflow } from '@/hooks/useWorkflow'
import { fmt } from '@/lib/format'
import { RankList } from '@/pages/dashboard/RankList'
import { StepList } from '@/pages/dashboard/StepList'

const TOP_COUNT = 5
const BOTTOM_COUNT = 3

function NextStepNote({ step }) {
  return (
    <p className="text-sm text-muted-foreground">
      Langkah berikutnya:{' '}
      <Link to={step.to} className="font-semibold text-brand-700 hover:underline">
        {step.label}
      </Link>
      .
    </p>
  )
}

function ConsistencyPill({ ahp }) {
  if (!ahp) return <StatusPill>Belum dihitung</StatusPill>
  if (ahp.consistent) return <StatusPill status="success">Konsisten (CR ≤ 0,10)</StatusPill>
  return <StatusPill status="danger">Tidak konsisten (CR &gt; 0,10)</StatusPill>
}

function rankItems(topsis, alternatives, indices) {
  return indices.map((index) => ({
    rank: topsis.ranks[index],
    code: alternatives[index].code,
    name: alternatives[index].name,
    value: topsis.preference[index],
  }))
}

function weightData(ahp, criteria) {
  return criteria.map((criterion, index) => ({
    code: criterion.code,
    weight: ahp.weights[index],
    rank: ahp.weightRanks[index],
  }))
}

function StatCards({ status, ahp, topsis, alternatives }) {
  const winner = topsis && alternatives[topsis.order[0]]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-12">
      <div className="xl:col-span-3" data-testid="dashboard-winner">
        <StatCard
          variant="hero"
          title="Peringkat 1"
          value={<span className="text-h1">{winner ? winner.name : 'Belum ada hasil'}</span>}
          caption={winner && `V = ${fmt(topsis.preference[topsis.order[0]])}`}
          to="/ranking"
        />
      </div>
      <div className="xl:col-span-3">
        <StatCard
          title="Kriteria"
          value={status.criteriaCount}
          caption="Minimal 3, maksimal 10"
          to="/criteria"
        />
      </div>
      <div className="xl:col-span-3">
        <StatCard
          title="Alternatif"
          value={status.alternativesCount}
          caption="Minimal 2"
          to="/alternatives"
        />
      </div>
      <div className="xl:col-span-3" data-testid="dashboard-cr">
        <StatCard
          title="Konsistensi AHP"
          value={ahp ? fmt(ahp.cr) : '-'}
          caption={<ConsistencyPill ahp={ahp} />}
          to="/ahp"
        />
      </div>
    </div>
  )
}

function WeightCard({ ahp, criteria }) {
  const action = ahp && !ahp.consistent && <StatusPill status="danger">Tidak konsisten</StatusPill>

  return (
    <SectionCard title="Bobot kriteria (AHP)" action={action} className="xl:col-span-5">
      {ahp ? (
        <PillBarChart data={weightData(ahp, criteria)} />
      ) : (
        <EmptyState
          icon={Scale}
          title="Belum dihitung"
          action={
            <Button asChild variant="outline" size="sm">
              <Link to="/ahp">Buka Perhitungan AHP</Link>
            </Button>
          }
        />
      )}
    </SectionCard>
  )
}

function DashboardContent() {
  const { bundle, status, ahp, topsis, steps } = useWorkflow()
  const { criteria, alternatives } = bundle
  const nextStep = steps.find((step) => step.current)
  const fallback = nextStep && <NextStepNote step={nextStep} />

  return (
    <div className="flex flex-col gap-4">
      <StatCards status={status} ahp={ahp} topsis={topsis} alternatives={alternatives} />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <SectionCard title="Progres alur" className="xl:col-span-7">
          <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <HalfGauge steps={steps} />
            <StepList steps={steps} />
          </div>
        </SectionCard>
        <WeightCard ahp={ahp} criteria={criteria} />
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <RankList
          title="5 teratas"
          tone="top"
          items={topsis && rankItems(topsis, alternatives, topsis.order.slice(0, TOP_COUNT))}
          fallback={fallback}
        />
        <RankList
          title="3 terbawah"
          tone="bottom"
          items={topsis && rankItems(topsis, alternatives, topsis.order.slice(-BOTTOM_COUNT))}
          fallback={fallback}
        />
      </div>
    </div>
  )
}

function NoSession() {
  return (
    <SectionCard>
      <EmptyState
        icon={Layers}
        title="Belum ada session aktif"
        description="Pilih atau buat session untuk mulai menghitung."
        action={
          <Button asChild>
            <Link to="/sessions">Buka Manajemen Session</Link>
          </Button>
        }
      />
    </SectionCard>
  )
}

export function DashboardPage() {
  useDocumentTitle('Dashboard')
  const { activeSessionId } = useActiveSession()

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Ringkasan alur perhitungan dan hasil pada session aktif."
      />
      {activeSessionId ? (
        <StageGate stage="session">
          <DashboardContent />
        </StageGate>
      ) : (
        <NoSession />
      )}
    </>
  )
}
