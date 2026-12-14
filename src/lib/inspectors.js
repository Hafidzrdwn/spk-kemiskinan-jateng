import { RANDOM_INDEX } from '@/lib/calc/ahp'
import { fmt, fmtFull, texNum } from '@/lib/format'
import { findTerm } from '@/lib/glossary'

const MAX_TERMS = 6
const TEX_ESCAPES = {
  '\\': '\\textbackslash{}',
  '{': '\\{',
  '}': '\\}',
  _: '\\_',
  '^': '\\textasciicircum{}',
  '#': '\\#',
  '%': '\\%',
  '&': '\\&',
  $: '\\$',
  '~': '\\textasciitilde{}',
}

export function texText(text) {
  return `\\text{${String(text).replace(/[\\{}_^#%&$~]/g, (character) => TEX_ESCAPES[character])}}`
}

export function truncateTerms(terms) {
  if (terms.length <= MAX_TERMS) return terms
  return [...terms.slice(0, 3), '\\cdots', terms.at(-1)]
}

function sub(...indexes) {
  const numbers = indexes.map((index) => index + 1)
  return numbers.some((number) => number > 9) ? numbers.join(',') : numbers.join('')
}

function riTable() {
  const entries = Object.entries(RANDOM_INDEX)
    .filter(([n]) => Number(n) >= 3)
    .map(([n, ri]) => `${n} = ${fmt(ri, 2)}`)
  return `Nilai RI menurut n: ${entries.join(' · ')}.`
}

const AHP_KINDS = {
  'ahp.column_sum': ({ j }, { ahp, criteria }) => ({
    title: `Jumlah kolom ${criteria[j].code}`,
    term: 'Σ kolom',
    general: 's_j=\\sum_{i=1}^{n}a_{ij}',
    steps: [
      `s_{${sub(j)}}=${ahp.matrix.map((row) => texNum(row[j])).join('+')}`,
      `=${texNum(ahp.columnSums[j])}`,
    ],
    value: ahp.columnSums[j],
  }),
  'ahp.normalized': ({ i, j }, { ahp, criteria }) => ({
    title: `Nilai normalisasi ${criteria[i].code} terhadap ${criteria[j].code}`,
    term: 'ā',
    general: '\\bar a_{ij}=\\dfrac{a_{ij}}{s_j}',
    steps: [
      `\\bar a_{${sub(i, j)}}=\\dfrac{a_{${sub(i, j)}}}{s_{${sub(j)}}}=\\dfrac{${texNum(ahp.matrix[i][j])}}{${texNum(ahp.columnSums[j])}}`,
      `=${texNum(ahp.normalized[i][j])}`,
    ],
    value: ahp.normalized[i][j],
  }),
  'ahp.weight': ({ i }, { ahp, criteria }) => ({
    title: `Bobot prioritas ${criteria[i].code}`,
    term: 'w',
    general: 'w_i=\\dfrac{1}{n}\\sum_{j=1}^{n}\\bar a_{ij}',
    steps: [
      `w_{${sub(i)}}=\\dfrac{${ahp.normalized[i].map((value) => texNum(value)).join('+')}}{${ahp.n}}`,
      `=\\dfrac{${texNum(ahp.rowSums[i])}}{${ahp.n}}`,
      `=${texNum(ahp.weights[i])}`,
    ],
    value: ahp.weights[i],
  }),
  'ahp.weighted_sum': ({ i }, { ahp, criteria }) => ({
    title: `Jumlah terbobot ${criteria[i].code}`,
    term: '(A·w)',
    general: '(A\\cdot w)_i=\\sum_{j}a_{ij}\\,w_j',
    steps: [
      `(A\\cdot w)_{${sub(i)}}=${ahp.matrix[i].map((value, j) => `(${texNum(value)})(${texNum(ahp.weights[j])})`).join('+')}`,
      `=${texNum(ahp.weightedSum[i])}`,
    ],
    value: ahp.weightedSum[i],
  }),
  'ahp.ratio': ({ i }, { ahp, criteria }) => ({
    title: `Rasio konsistensi baris ${criteria[i].code}`,
    term: 'λ maks',
    general: '\\dfrac{(A\\cdot w)_i}{w_i}',
    steps: [
      `\\dfrac{(A\\cdot w)_{${sub(i)}}}{w_{${sub(i)}}}=\\dfrac{${texNum(ahp.weightedSum[i])}}{${texNum(ahp.weights[i])}}`,
      `=${texNum(ahp.ratios[i])}`,
    ],
    value: ahp.ratios[i],
  }),
  'ahp.lambda_max': (_, { ahp }) => ({
    title: 'Lambda maksimum',
    term: 'λ maks',
    general: '\\lambda_{\\max}=\\dfrac{1}{n}\\sum_{i}\\dfrac{(A\\cdot w)_i}{w_i}',
    steps: [
      `\\lambda_{\\max}=\\dfrac{${ahp.ratios.map((value) => texNum(value)).join('+')}}{${ahp.n}}`,
      `=${texNum(ahp.lambdaMax)}`,
    ],
    value: ahp.lambdaMax,
  }),
  'ahp.ci': (_, { ahp }) => ({
    title: 'Consistency Index',
    term: 'CI',
    general: 'CI=\\dfrac{\\lambda_{\\max}-n}{n-1}',
    steps: [`CI=\\dfrac{${texNum(ahp.lambdaMax)}-${ahp.n}}{${ahp.n}-1}`, `=${texNum(ahp.ci)}`],
    value: ahp.ci,
  }),
  'ahp.ri': (_, { ahp }) => ({
    title: 'Random Index',
    term: 'RI',
    extra: riTable(),
    general: 'RI=\\text{nilai tabel Saaty untuk } n',
    steps: [`RI_{${ahp.n}}=${texNum(ahp.ri, 2)}`],
    value: ahp.ri,
    digits: 2,
  }),
  'ahp.cr': (_, { ahp }) => ({
    title: 'Consistency Ratio',
    term: 'CR',
    general: 'CR=\\dfrac{CI}{RI}',
    steps: [
      `CR=\\dfrac{${texNum(ahp.ci)}}{${texNum(ahp.ri, 2)}}=${texNum(ahp.cr)}`,
      `${texNum(ahp.cr)}${ahp.consistent ? '\\le' : '>'}0{,}10\\Rightarrow${texText(ahp.consistent ? ' konsisten' : ' tidak konsisten')}`,
    ],
    value: ahp.cr,
  }),
}

export function buildInspection(kind, params, results) {
  const build = AHP_KINDS[kind]
  if (!build) throw new Error(`Jenis rincian rumus tidak dikenal: ${kind}`)
  const { title, term, extra, general, steps, value, digits = 4 } = build(params, results)
  const description = [findTerm(term)?.long, extra].filter(Boolean).join(' ')
  return {
    title,
    description,
    general,
    steps,
    result: { full: fmtFull(value), shown: fmt(value, digits) },
  }
}
