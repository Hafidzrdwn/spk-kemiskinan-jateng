import { Navigate, Route, Routes } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { AhpPage } from '@/pages/AhpPage'
import { AlternativesPage } from '@/pages/AlternativesPage'
import { AssessmentsPage } from '@/pages/AssessmentsPage'
import { CriteriaPage } from '@/pages/CriteriaPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { GlossaryPage } from '@/pages/GlossaryPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { RankingPage } from '@/pages/RankingPage'
import { SessionsPage } from '@/pages/SessionsPage'
import { TopsisPage } from '@/pages/TopsisPage'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="sessions" element={<SessionsPage />} />
        <Route path="criteria" element={<CriteriaPage />} />
        <Route path="alternatives" element={<AlternativesPage />} />
        <Route path="assessments" element={<AssessmentsPage />} />
        <Route path="ahp" element={<AhpPage />} />
        <Route path="topsis" element={<TopsisPage />} />
        <Route path="ranking" element={<RankingPage />} />
        <Route path="istilah" element={<GlossaryPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
