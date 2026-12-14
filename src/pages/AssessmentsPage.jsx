import { PageHeader } from '@/components/common/PageHeader'
import { StageGate } from '@/components/gate/StageGate'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { AssessmentMatrix } from '@/pages/assessments/AssessmentMatrix'

export function AssessmentsPage() {
  useDocumentTitle('Matriks Penilaian')

  return (
    <>
      <PageHeader
        title="Matriks Penilaian"
        description="Isi nilai setiap alternatif pada tiap kriteria."
      />
      <StageGate stage="matrix">
        <AssessmentMatrix />
      </StageGate>
    </>
  )
}
