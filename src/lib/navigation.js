import {
  BookOpen,
  Building2,
  Calculator,
  Layers,
  LayoutDashboard,
  ListChecks,
  Scale,
  Table2,
  Trophy,
} from 'lucide-react'

export const NAV_GROUPS = [
  {
    label: 'Menu',
    items: [
      { title: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { title: 'Manajemen Session', path: '/sessions', icon: Layers },
      { title: 'Kriteria', path: '/criteria', icon: ListChecks, stage: 'session' },
      { title: 'Alternatif', path: '/alternatives', icon: Building2, stage: 'session' },
      { title: 'Matriks Penilaian', path: '/assessments', icon: Table2, stage: 'matrix' },
    ],
  },
  {
    label: 'Perhitungan',
    items: [
      { title: 'Perhitungan AHP', path: '/ahp', icon: Scale, stage: 'matrix' },
      { title: 'Perhitungan TOPSIS', path: '/topsis', icon: Calculator, stage: 'topsis' },
      { title: 'Hasil Ranking', path: '/ranking', icon: Trophy, stage: 'topsis' },
    ],
  },
  {
    label: 'Lainnya',
    items: [{ title: 'Istilah', path: '/istilah', icon: BookOpen }],
  },
]

export function findNavItem(pathname) {
  for (const group of NAV_GROUPS) {
    const item = group.items.find((entry) => entry.path === pathname)
    if (item) return { ...item, group: group.label }
  }
  return null
}
