import { InspectCell } from '@/components/calc/InspectCell'
import { Latex } from '@/components/calc/Latex'
import { TermHeader } from '@/components/calc/TermHeader'
import { SectionCard } from '@/components/common/SectionCard'
import { StepHeader } from '@/components/common/StepHeader'
import { TypeBadge } from '@/components/common/TypeBadge'
import { fmt, fmtRaw } from '@/lib/format'
import { AlternativeList, AlternativeMatrix, CriteriaRows } from '@/pages/topsis/TopsisTables'

function StepCard({ number, title, formula, meaning, children }) {
  return (
    <SectionCard>
      <StepHeader
        number={number}
        title={title}
        formula={<Latex latex={formula} />}
        meaning={meaning}
      />
      {children}
    </SectionCard>
  )
}

function weightRow(ahp) {
  return {
    key: 'weight',
    label: <TermHeader term="w">Bobot w</TermHeader>,
    render: (j) => fmt(ahp.weights[j]),
  }
}

function CriterionWithType({ criterion }) {
  return (
    <div className="flex flex-col items-end gap-1">
      <span>{criterion.code}</span>
      <TypeBadge type={criterion.type} />
    </div>
  )
}

function OwnerName({ alternative }) {
  return (
    <span className="text-body">
      <span className="mr-1.5 font-semibold text-ink">{alternative.code}</span>
      {alternative.name}
    </span>
  )
}

export function DecisionStep({ data }) {
  const { criteria, alternatives, x, ahp } = data
  return (
    <StepCard
      number={1}
      title="Matriks keputusan (X)"
      formula="X=[x_{ij}]_{m\times n}"
      meaning="Nilai asli setiap alternatif pada tiap kriteria beserta bobot AHP."
    >
      <AlternativeMatrix
        criteria={criteria}
        alternatives={alternatives}
        headRows={[
          {
            key: 'type',
            label: 'Jenis',
            render: (j) => <TypeBadge type={criteria[j].type} />,
          },
          weightRow(ahp),
        ]}
        renderCell={(i, j) => fmtRaw(x[i][j])}
      />
    </StepCard>
  )
}

export function DivisorStep({ data }) {
  const { criteria, topsis } = data
  return (
    <StepCard
      number={2}
      title="Pembagi normalisasi"
      formula="d_j=\sqrt{\sum_{i}x_{ij}^{2}}"
      meaning="Akar jumlah kuadrat tiap kriteria dipakai sebagai pembagi."
    >
      <CriteriaRows
        criteria={criteria}
        rows={[
          {
            key: 'sum',
            label: <TermHeader term="Σx²" />,
            className: 'num',
            render: (j) => (
              <InspectCell
                kind="topsis.sum_squares"
                params={{ j }}
                label={`Σx² ${criteria[j].code}`}
              >
                {fmt(topsis.sumSquares[j])}
              </InspectCell>
            ),
          },
          {
            key: 'divisor',
            label: <TermHeader term="√Σx²" />,
            className: 'num',
            render: (j) => (
              <InspectCell kind="topsis.divisor" params={{ j }} label={`√Σx² ${criteria[j].code}`}>
                {fmt(topsis.divisors[j])}
              </InspectCell>
            ),
          },
        ]}
      />
    </StepCard>
  )
}

export function NormalizedStep({ data }) {
  const { criteria, alternatives, topsis } = data
  return (
    <StepCard
      number={3}
      title="Matriks ternormalisasi (R)"
      formula="r_{ij}=\frac{x_{ij}}{d_j}"
      meaning="Nilai dibagi pembaginya agar semua kriteria sebanding."
    >
      <AlternativeMatrix
        criteria={criteria}
        alternatives={alternatives}
        renderCell={(i, j) => (
          <InspectCell
            kind="topsis.r"
            params={{ i, j }}
            label={`r ${alternatives[i].code} ${criteria[j].code}`}
          >
            {fmt(topsis.normalized[i][j])}
          </InspectCell>
        )}
        footRows={[
          {
            key: 'check',
            label: 'Σr² (cek = 1)',
            render: (j) => fmt(topsis.normalizedSquareSums[j]),
          },
        ]}
      />
    </StepCard>
  )
}

export function WeightedStep({ data }) {
  const { criteria, alternatives, topsis, ahp } = data
  return (
    <StepCard
      number={4}
      title="Matriks ternormalisasi terbobot (Y)"
      formula="y_{ij}=w_j\,r_{ij}"
      meaning="Nilai ternormalisasi dikalikan bobot kriteria."
    >
      <AlternativeMatrix
        criteria={criteria}
        alternatives={alternatives}
        renderHeader={(criterion) => <CriterionWithType criterion={criterion} />}
        headRows={[weightRow(ahp)]}
        renderCell={(i, j) => (
          <InspectCell
            kind="topsis.y"
            params={{ i, j }}
            label={`y ${alternatives[i].code} ${criteria[j].code}`}
          >
            {fmt(topsis.weighted[i][j])}
          </InspectCell>
        )}
      />
    </StepCard>
  )
}

function idealRow(term, kind, values, criteria) {
  return {
    key: kind,
    label: <TermHeader term={term} />,
    className: 'num',
    render: (j) => (
      <InspectCell kind={kind} params={{ j }} label={`${term} ${criteria[j].code}`}>
        {fmt(values[j])}
      </InspectCell>
    ),
  }
}

export function IdealStep({ data }) {
  const { criteria, alternatives, topsis } = data
  return (
    <StepCard
      number={5}
      title="Solusi ideal A+ dan A−"
      formula="A_j^{+}=\max_i y_{ij},\ A_j^{-}=\min_i y_{ij}\ \text{(benefit, cost sebaliknya)}"
      meaning="Nilai terbaik dan terburuk tiap kriteria sesuai jenisnya."
    >
      <CriteriaRows
        criteria={criteria}
        rows={[
          { key: 'type', label: 'Jenis', render: (j) => <TypeBadge type={criteria[j].type} /> },
          idealRow('A+', 'topsis.a_plus', topsis.idealPositive, criteria),
          idealRow('A−', 'topsis.a_minus', topsis.idealNegative, criteria),
          {
            key: 'owner-plus',
            label: 'Pemilik nilai A+',
            className: 'whitespace-normal',
            render: (j) => <OwnerName alternative={alternatives[topsis.idealPositiveIndex[j]]} />,
          },
          {
            key: 'owner-minus',
            label: 'Pemilik nilai A−',
            className: 'whitespace-normal',
            render: (j) => <OwnerName alternative={alternatives[topsis.idealNegativeIndex[j]]} />,
          },
        ]}
      />
    </StepCard>
  )
}

function distanceColumns(alternatives, topsis) {
  return [
    {
      key: 'd-plus',
      label: <TermHeader term="D+" />,
      render: (i) => (
        <InspectCell kind="topsis.d_plus" params={{ i }} label={`D+ ${alternatives[i].name}`}>
          {fmt(topsis.dPlus[i])}
        </InspectCell>
      ),
    },
    {
      key: 'd-minus',
      label: <TermHeader term="D−" />,
      render: (i) => (
        <InspectCell kind="topsis.d_minus" params={{ i }} label={`D− ${alternatives[i].name}`}>
          {fmt(topsis.dMinus[i])}
        </InspectCell>
      ),
    },
  ]
}

export function DistanceStep({ data }) {
  const { alternatives, topsis } = data
  return (
    <StepCard
      number={6}
      title="Jarak D+ dan D−"
      formula="D_i^{+}=\sqrt{\sum_{j}(y_{ij}-A_j^{+})^{2}}"
      meaning="Jarak setiap alternatif ke solusi ideal positif dan negatif."
    >
      <AlternativeList
        alternatives={alternatives}
        columns={distanceColumns(alternatives, topsis)}
      />
    </StepCard>
  )
}

export function PreferenceStep({ data }) {
  const { alternatives, topsis } = data
  return (
    <StepCard
      number={7}
      title="Nilai preferensi V dan peringkat"
      formula="V_i=\frac{D_i^{-}}{D_i^{+}+D_i^{-}}"
      meaning="Makin besar V, makin tinggi prioritas alternatif."
    >
      <AlternativeList
        alternatives={alternatives}
        columns={[
          ...distanceColumns(alternatives, topsis),
          { key: 'sum', label: 'D+ + D−', render: (i) => fmt(topsis.distanceSum[i]) },
          {
            key: 'v',
            label: <TermHeader term="V" />,
            className: 'font-semibold text-ink',
            render: (i) => (
              <InspectCell kind="topsis.v" params={{ i }} label={`V ${alternatives[i].name}`}>
                {fmt(topsis.preference[i])}
              </InspectCell>
            ),
          },
          {
            key: 'rank',
            label: <TermHeader term="Peringkat" />,
            render: (i) => fmtRaw(topsis.ranks[i]),
          },
        ]}
      />
    </StepCard>
  )
}
