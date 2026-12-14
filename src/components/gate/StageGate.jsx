import { SectionCard } from '@/components/common/SectionCard'
import { LockedPanel } from '@/components/gate/LockedPanel'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useWorkflow } from '@/hooks/useWorkflow'

function LoadingCard({ lines }) {
  return (
    <div className="flex flex-col gap-3 rounded-card border bg-card p-5">
      <Skeleton className="h-5 w-48" />
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton key={index} className="h-10 w-full" />
      ))}
    </div>
  )
}

function LoadingCards() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Memuat data session">
      <LoadingCard lines={1} />
      <LoadingCard lines={4} />
    </div>
  )
}

function ErrorPanel({ error, onRetry }) {
  return (
    <SectionCard title="Data session gagal dimuat" className="max-w-[640px]">
      <p className="text-sm text-muted-foreground">{error?.message}</p>
      <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
        Coba lagi
      </Button>
    </SectionCard>
  )
}

export function StageGate({ stage, children }) {
  const { isLoading, isError, error, refetch, blockers } = useWorkflow()

  if (isLoading) return <LoadingCards />
  if (isError) return <ErrorPanel error={error} onRetry={refetch} />
  if (blockers[stage].length > 0) return <LockedPanel blockers={blockers[stage]} />
  return children
}
