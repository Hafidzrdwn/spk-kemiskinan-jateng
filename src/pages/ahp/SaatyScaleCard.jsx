import { SectionCard } from '@/components/common/SectionCard'

const SCALE = [
  { value: '1', meaning: 'Sama penting' },
  { value: '3', meaning: 'Sedikit lebih penting' },
  { value: '5', meaning: 'Lebih penting' },
  { value: '7', meaning: 'Sangat lebih penting' },
  { value: '9', meaning: 'Mutlak lebih penting' },
  { value: '2, 4, 6, 8', meaning: 'Nilai tengah di antara dua tingkat di sekitarnya' },
  { value: '1/x', meaning: 'Kebalikan, kriteria kolom yang lebih penting' },
]

export function SaatyScaleCard() {
  return (
    <SectionCard title="Skala Saaty">
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {SCALE.map((item) => (
          <li key={item.value} className="rounded-table bg-panel px-3 py-2.5">
            <p className="num text-title font-semibold text-brand-800">{item.value}</p>
            <p className="text-caption text-muted-foreground">{item.meaning}</p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-muted-foreground">
        Baca setiap sel sebagai kriteria baris dibanding kriteria kolom. Nilai 5 berarti kriteria
        baris lebih penting, sedangkan 1/5 berarti kriteria kolom yang lebih penting.
      </p>
    </SectionCard>
  )
}
