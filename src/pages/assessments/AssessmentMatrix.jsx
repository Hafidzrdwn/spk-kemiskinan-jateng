import { Building2 } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/common/EmptyState'
import { SectionCard } from '@/components/common/SectionCard'
import { TypeBadge } from '@/components/common/TypeBadge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useActiveSession } from '@/hooks/useActiveSession'
import { useWorkflow } from '@/hooks/useWorkflow'
import { fmtRaw } from '@/lib/format'
import { MatrixCell } from '@/pages/assessments/MatrixCell'

const STICKY_CELL = 'sticky left-0 z-10 border-r bg-card'

function toValueMap(assessments) {
  return new Map(
    assessments.map((cell) => [`${cell.alternative_id}:${cell.criterion_id}`, Number(cell.value)]),
  )
}

function MatrixProgress({ filled, total }) {
  return (
    <div className="mb-4 grid max-w-md gap-2">
      <p data-testid="matrix-progress" className="num text-small font-medium text-ink">
        {fmtRaw(filled)} / {fmtRaw(total)} sel terisi
      </p>
      <Progress value={total > 0 ? (filled / total) * 100 : 0} />
    </div>
  )
}

function CriterionHeader({ criterion }) {
  return (
    <TableHead className="h-auto min-w-[150px] py-2.5 align-top whitespace-normal">
      <div className="flex flex-col items-end gap-1 text-right">
        <div className="flex items-center gap-2">
          <TypeBadge type={criterion.type} />
          <span className="font-semibold text-ink">{criterion.code}</span>
        </div>
        <span className="text-body">{criterion.name}</span>
        {criterion.unit && <span className="text-muted-foreground">{criterion.unit}</span>}
      </div>
    </TableHead>
  )
}

export function AssessmentMatrix() {
  const { activeSessionId } = useActiveSession()
  const { bundle, status } = useWorkflow()
  const { criteria, alternatives } = bundle

  if (alternatives.length === 0) {
    return (
      <SectionCard>
        <EmptyState
          icon={Building2}
          title="Belum ada alternatif"
          description="Tambahkan alternatif dulu agar matriks bisa diisi."
          action={
            <Button asChild>
              <Link to="/alternatives">Kelola alternatif</Link>
            </Button>
          }
        />
      </SectionCard>
    )
  }

  const values = toValueMap(bundle.assessments)

  return (
    <SectionCard>
      <MatrixProgress filled={status.matrixFilled} total={status.matrixTotal} />
      <div className="overflow-hidden rounded-table border">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className={`${STICKY_CELL} bg-table-head align-bottom`}>
                Alternatif
              </TableHead>
              {criteria.map((criterion) => (
                <CriterionHeader key={criterion.id} criterion={criterion} />
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {alternatives.map((alternative) => (
              <TableRow key={alternative.id} className="group">
                <TableCell className={`${STICKY_CELL} group-hover:bg-brand-50`}>
                  <span className="mr-2 font-semibold text-ink">{alternative.code}</span>
                  <span className="text-body">{alternative.name}</span>
                </TableCell>
                {criteria.map((criterion) => (
                  <TableCell
                    key={criterion.id}
                    data-testid={`cell-${alternative.code}-${criterion.code}`}
                    className="px-1.5 py-1 align-top"
                  >
                    <MatrixCell
                      sessionId={activeSessionId}
                      alternative={alternative}
                      criterion={criterion}
                      value={values.get(`${alternative.id}:${criterion.id}`) ?? null}
                    />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </SectionCard>
  )
}
