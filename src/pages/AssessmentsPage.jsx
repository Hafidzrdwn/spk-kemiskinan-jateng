import { PageHeader } from '@/components/common/PageHeader'
import { StageGate } from '@/components/gate/StageGate'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useWorkflow } from '@/hooks/useWorkflow'
import { AssessmentMatrix } from '@/pages/assessments/AssessmentMatrix'
import { MatrixCsvActions } from '@/pages/assessments/MatrixCsvActions'

export function AssessmentsPage() {
  useDocumentTitle('Matriks Penilaian')
  const { bundle, session, blockers } = useWorkflow()
  const canUseCsv = bundle && blockers.matrix.length === 0

  return (
    <>
      <PageHeader
        title="Matriks Penilaian"
        description="Isi nilai setiap alternatif pada tiap kriteria."
        actions={canUseCsv && <MatrixCsvActions session={session} bundle={bundle} />}
      />
      <StageGate stage="matrix">
        <AssessmentMatrix />
      </StageGate>
    </>
  )
}
