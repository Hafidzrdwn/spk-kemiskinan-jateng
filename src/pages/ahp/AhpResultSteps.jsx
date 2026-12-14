import { CircleAlert } from 'lucide-react'
import { InspectCell } from '@/components/calc/InspectCell'
import { Latex } from '@/components/calc/Latex'
import { TermHeader } from '@/components/calc/TermHeader'
import { SectionCard } from '@/components/common/SectionCard'
import { StatusPill } from '@/components/common/StatusPill'
import { StepHeader } from '@/components/common/StepHeader'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { fmt, fmtPercent, fmtRaw } from '@/lib/format'

const STICKY_CELL = 'sticky left-0 z-10 border-r bg-card'
const NUMBER_CELL = 'num text-right'
const FOOTER_ROW = 'bg-table-head hover:bg-table-head'
const FOOTER_LABEL = `${STICKY_CELL} bg-table-head font-semibold text-ink`
const FOOTER_NUMBER = `${NUMBER_CELL} font-semibold text-ink`

function TableFrame({ children }) {
  return (
    <div className="overflow-hidden rounded-table border">
      <Table>{children}</Table>
    </div>
  )
}

function CriteriaMatrix({ criteria, renderCell, footerLabel, renderFooter }) {
  return (
    <TableFrame>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className={`${STICKY_CELL} bg-table-head`}>Kriteria</TableHead>
          {criteria.map((criterion) => (
            <TableHead key={criterion.id} className="text-right font-semibold text-ink">
              {criterion.code}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {criteria.map((row, i) => (
          <TableRow key={row.id} className="group">
            <TableCell className={`${STICKY_CELL} font-semibold text-ink group-hover:bg-brand-50`}>
              {row.code}
            </TableCell>
            {criteria.map((col, j) => (
              <TableCell key={col.id} className={NUMBER_CELL}>
                {renderCell(i, j)}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow className={FOOTER_ROW}>
          <TableCell className={FOOTER_LABEL}>{footerLabel}</TableCell>
          {criteria.map((criterion, j) => (
            <TableCell key={criterion.id} className={FOOTER_NUMBER}>
              {renderFooter(j)}
            </TableCell>
          ))}
        </TableRow>
      </TableFooter>
    </TableFrame>
  )
}

function ColumnSumStep({ ahp, criteria }) {
  return (
    <SectionCard>
      <StepHeader
        number={2}
        title="Jumlah setiap kolom"
        formula={<Latex latex="s_j=\sum_{i=1}^{n}a_{ij}" />}
        meaning="Setiap kolom dijumlahkan sebagai pembagi normalisasi."
      />
      <CriteriaMatrix
        criteria={criteria}
        renderCell={(i, j) => fmt(ahp.matrix[i][j])}
        footerLabel={<TermHeader term="Σ kolom" />}
        renderFooter={(j) => (
          <InspectCell kind="ahp.column_sum" params={{ j }} label={`Σ kolom ${criteria[j].code}`}>
            {fmt(ahp.columnSums[j])}
          </InspectCell>
        )}
      />
    </SectionCard>
  )
}

function NormalizedStep({ ahp, criteria }) {
  return (
    <SectionCard>
      <StepHeader
        number={3}
        title="Normalisasi matriks"
        formula={<Latex latex="\bar a_{ij}=\frac{a_{ij}}{s_j}" />}
        meaning="Setiap nilai dibagi jumlah kolomnya sehingga tiap kolom berjumlah 1."
      />
      <CriteriaMatrix
        criteria={criteria}
        renderCell={(i, j) => (
          <InspectCell
            kind="ahp.normalized"
            params={{ i, j }}
            label={`ā ${criteria[i].code} ${criteria[j].code}`}
          >
            {fmt(ahp.normalized[i][j])}
          </InspectCell>
        )}
        footerLabel="Jumlah (cek = 1)"
        renderFooter={(j) => fmt(ahp.normalizedColumnSums[j])}
      />
    </SectionCard>
  )
}

function WeightOrder({ ahp, criteria }) {
  const ordered = criteria
    .map((criterion, i) => ({ criterion, weight: ahp.weights[i], rank: ahp.weightRanks[i] }))
    .sort((a, b) => a.rank - b.rank)

  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-3 rounded-table border bg-brand-50/60 px-4 py-3">
      <span className="mr-2 text-small font-medium text-muted-foreground">Urutan bobot</span>
      {ordered.map(({ criterion, weight }, index) => {
        const tied = index > 0 && fmt(weight) === fmt(ordered[index - 1].weight)
        return (
          <span key={criterion.id} className="flex items-center gap-2">
            {index > 0 && (
              <span aria-hidden="true" className="num font-semibold text-subtle">
                {tied ? '=' : '>'}
              </span>
            )}
            <span className="inline-flex items-baseline gap-1.5 rounded-full bg-card px-3 py-1 shadow-xs">
              <span className="font-semibold text-brand-800">{criterion.code}</span>
              <span className="num text-caption text-muted-foreground">{fmtPercent(weight)}</span>
            </span>
          </span>
        )
      })}
    </div>
  )
}

function WeightStep({ ahp, criteria }) {
  return (
    <SectionCard>
      <StepHeader
        number={4}
        title="Bobot prioritas (w)"
        formula={<Latex latex="w_i=\frac{1}{n}\sum_{j}\bar a_{ij}" />}
        meaning="Bobot adalah rata-rata baris matriks normalisasi."
      />
      <TableFrame>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className={`${STICKY_CELL} bg-table-head`}>Kriteria</TableHead>
            <TableHead>Nama</TableHead>
            <TableHead className="text-right">Jumlah baris</TableHead>
            <TableHead className="text-right">
              <TermHeader term="n" />
            </TableHead>
            <TableHead className="text-right">
              <TermHeader term="w">Bobot w</TermHeader>
            </TableHead>
            <TableHead className="text-right">Bobot %</TableHead>
            <TableHead className="text-right">Urutan</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {criteria.map((criterion, i) => (
            <TableRow key={criterion.id} className="group">
              <TableCell
                className={`${STICKY_CELL} font-semibold text-ink group-hover:bg-brand-50`}
              >
                {criterion.code}
              </TableCell>
              <TableCell className="text-body">{criterion.name}</TableCell>
              <TableCell className={NUMBER_CELL}>{fmt(ahp.rowSums[i])}</TableCell>
              <TableCell className={NUMBER_CELL}>{fmtRaw(ahp.n)}</TableCell>
              <TableCell className={`${NUMBER_CELL} font-semibold text-ink`}>
                <InspectCell kind="ahp.weight" params={{ i }} label={`w ${criterion.code}`}>
                  {fmt(ahp.weights[i])}
                </InspectCell>
              </TableCell>
              <TableCell className={NUMBER_CELL}>{fmtPercent(ahp.weights[i])}</TableCell>
              <TableCell className={NUMBER_CELL}>{fmtRaw(ahp.weightRanks[i])}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow className={FOOTER_ROW}>
            <TableCell className={FOOTER_LABEL}>Total</TableCell>
            <TableCell colSpan={3} className="text-caption font-normal text-muted-foreground">
              Jumlah bobot harus 1 (100%)
            </TableCell>
            <TableCell className={FOOTER_NUMBER}>{fmt(ahp.weightSum)}</TableCell>
            <TableCell className={FOOTER_NUMBER}>{fmtPercent(ahp.weightSum)}</TableCell>
            <TableCell />
          </TableRow>
        </TableFooter>
      </TableFrame>
      <WeightOrder ahp={ahp} criteria={criteria} />
    </SectionCard>
  )
}

function ConsistencyTable({ ahp, criteria }) {
  return (
    <TableFrame>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className={`${STICKY_CELL} bg-table-head`}>Kriteria</TableHead>
          <TableHead className="text-right">
            <TermHeader term="(A·w)">(A·w)ᵢ</TermHeader>
          </TableHead>
          <TableHead className="text-right">
            <TermHeader term="w">wᵢ</TermHeader>
          </TableHead>
          <TableHead className="text-right">Rasio (A·w)ᵢ / wᵢ</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {criteria.map((criterion, i) => (
          <TableRow key={criterion.id} className="group">
            <TableCell className={`${STICKY_CELL} font-semibold text-ink group-hover:bg-brand-50`}>
              {criterion.code}
            </TableCell>
            <TableCell className={NUMBER_CELL}>
              <InspectCell kind="ahp.weighted_sum" params={{ i }} label={`(A·w) ${criterion.code}`}>
                {fmt(ahp.weightedSum[i])}
              </InspectCell>
            </TableCell>
            <TableCell className={NUMBER_CELL}>
              <InspectCell kind="ahp.weight" params={{ i }} label={`w ${criterion.code}`}>
                {fmt(ahp.weights[i])}
              </InspectCell>
            </TableCell>
            <TableCell className={NUMBER_CELL}>
              <InspectCell kind="ahp.ratio" params={{ i }} label={`rasio ${criterion.code}`}>
                {fmt(ahp.ratios[i])}
              </InspectCell>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow className={FOOTER_ROW}>
          <TableCell className={FOOTER_LABEL}>Rata-rata rasio</TableCell>
          <TableCell colSpan={2} className="text-caption font-normal text-muted-foreground">
            Rata-rata kolom rasio adalah λ maks
          </TableCell>
          <TableCell className={FOOTER_NUMBER}>
            <InspectCell kind="ahp.lambda_max" label="λ maks">
              {fmt(ahp.lambdaMax)}
            </InspectCell>
          </TableCell>
        </TableRow>
      </TableFooter>
    </TableFrame>
  )
}

function MetricCard({ term, kind, value, testId }) {
  return (
    <div className="rounded-table border bg-card p-4">
      <p className="text-caption font-medium text-muted-foreground">
        <TermHeader term={term} />
      </p>
      <p data-testid={testId} className="mt-1 text-h2 font-semibold text-ink">
        <InspectCell kind={kind} label={term}>
          {value}
        </InspectCell>
      </p>
    </div>
  )
}

function ConsistencyStatus({ consistent }) {
  if (consistent) {
    return (
      <StatusPill status="success" size="lg">
        Konsisten (CR ≤ 0,10)
      </StatusPill>
    )
  }
  return (
    <div className="grid gap-3">
      <StatusPill status="danger" size="lg">
        Tidak konsisten (CR &gt; 0,10). Revisi penilaian di Langkah 1.
      </StatusPill>
      <Alert variant="destructive" className="border-danger-border bg-danger-bg">
        <CircleAlert />
        <AlertDescription className="text-danger-fg">
          Bobot belum layak dipakai karena penilaian belum konsisten. TOPSIS dan Hasil Ranking
          terkunci sampai CR ≤ 0,10.
        </AlertDescription>
      </Alert>
    </div>
  )
}

function ConsistencyStep({ ahp, criteria }) {
  return (
    <SectionCard>
      <StepHeader
        number={5}
        title="Uji konsistensi"
        formula={<Latex latex="CR=\frac{CI}{RI}\le 0{,}10" />}
        meaning="Penilaian layak dipakai jika CR tidak lebih dari 0,10."
      />
      <div className="grid gap-4">
        <ConsistencyTable ahp={ahp} criteria={criteria} />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard term="λ maks" kind="ahp.lambda_max" value={fmt(ahp.lambdaMax)} />
          <MetricCard term="CI" kind="ahp.ci" value={fmt(ahp.ci)} />
          <MetricCard term="RI" kind="ahp.ri" value={fmt(ahp.ri, 2)} />
          <MetricCard term="CR" kind="ahp.cr" value={fmt(ahp.cr)} testId="ahp-cr" />
        </div>
        <ConsistencyStatus consistent={ahp.consistent} />
      </div>
    </SectionCard>
  )
}

export function AhpResultSteps({ ahp, criteria }) {
  return (
    <>
      <ColumnSumStep ahp={ahp} criteria={criteria} />
      <NormalizedStep ahp={ahp} criteria={criteria} />
      <WeightStep ahp={ahp} criteria={criteria} />
      <ConsistencyStep ahp={ahp} criteria={criteria} />
    </>
  )
}
