import { RANDOM_INDEX } from '@/lib/calc/ahp'
import { fmt, fmtFull, texNum, texRaw, texSci } from '@/lib/format'
import { findTerm } from '@/lib/glossary'

const MAX_TERMS = 6
const SQUARED_NOTE = 'Selisih kuadrat ditulis dalam notasi ilmiah karena nilainya sangat kecil.'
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

function squareTerms(x, j) {
  return truncateTerms(x.map((row) => `{${texRaw(row[j])}}^{2}`)).join('+')
}

function valueList(values) {
  return truncateTerms(values.map((value) => texNum(value))).join(',\\,')
}

function idealCases(sign) {
  const [benefit, cost] = sign === '+' ? ['\\max', '\\min'] : ['\\min', '\\max']
  return `A_j^{${sign}}=\\begin{cases}${benefit}_i\\,y_{ij}&\\text{benefit}\\\\${cost}_i\\,y_{ij}&\\text{cost}\\end{cases}`
}

function idealInspection(sign, { j }, { topsis, criteria, alternatives }) {
  const positive = sign === '+'
  const values = positive ? topsis.idealPositive : topsis.idealNegative
  const ownerIndex = (positive ? topsis.idealPositiveIndex : topsis.idealNegativeIndex)[j]
  const owner = `${alternatives[ownerIndex].code} ${alternatives[ownerIndex].name}`
  const useMax = (criteria[j].type === 'benefit') === positive
  return {
    title: `Solusi ideal ${positive ? 'positif' : 'negatif'} ${criteria[j].code}`,
    term: positive ? 'A+' : 'A−',
    extra: `Pemilik nilai: ${owner}.`,
    general: idealCases(sign),
    steps: [
      `A_{${sub(j)}}^{${sign}}=${useMax ? '\\max' : '\\min'}\\{${valueList(topsis.weighted.map((row) => row[j]))}\\}`,
      `=${texNum(values[j])}`,
      `${texText('pemilik nilai: ')}${texText(owner)}`,
    ],
    value: values[j],
  }
}

function distanceInspection(sign, { i }, { topsis, alternatives }) {
  const positive = sign === '+'
  const ideal = positive ? topsis.idealPositive : topsis.idealNegative
  const squared = (positive ? topsis.squaredDiffPlus : topsis.squaredDiffMinus)[i]
  const value = (positive ? topsis.dPlus : topsis.dMinus)[i]
  const differences = topsis.weighted[i].map((y, j) => `(${texNum(y)}-${texNum(ideal[j])})^{2}`)
  return {
    title: `Jarak ke solusi ideal ${positive ? 'positif' : 'negatif'} ${alternatives[i].name}`,
    term: positive ? 'D+' : 'D−',
    extra: SQUARED_NOTE,
    general: `D_i^{${sign}}=\\sqrt{\\sum_{j}(y_{ij}-A_j^{${sign}})^{2}}`,
    steps: [
      `D_{${sub(i)}}^{${sign}}=\\sqrt{${differences.join('+')}}`,
      `=\\sqrt{${squared.map((term) => texSci(term)).join('+')}}`,
      `=${texNum(value)}`,
    ],
    value,
  }
}

const TOPSIS_KINDS = {
  'topsis.sum_squares': ({ j }, { topsis, criteria, x }) => ({
    title: `Jumlah kuadrat ${criteria[j].code}`,
    term: 'Σx²',
    general: '\\sum_{i=1}^{m}x_{ij}^{2}',
    steps: [`\\sum_{i}x_{i${sub(j)}}^{2}=${squareTerms(x, j)}`, `=${texNum(topsis.sumSquares[j])}`],
    value: topsis.sumSquares[j],
  }),
  'topsis.divisor': ({ j }, { topsis, criteria, x }) => ({
    title: `Pembagi normalisasi ${criteria[j].code}`,
    term: '√Σx²',
    general: 'd_j=\\sqrt{\\sum_{i}x_{ij}^{2}}',
    steps: [
      `d_{${sub(j)}}=\\sqrt{${squareTerms(x, j)}}`,
      `=\\sqrt{${texNum(topsis.sumSquares[j])}}`,
      `=${texNum(topsis.divisors[j])}`,
    ],
    value: topsis.divisors[j],
  }),
  'topsis.r': ({ i, j }, { topsis, criteria, alternatives, x }) => ({
    title: `Nilai ternormalisasi ${alternatives[i].name} pada ${criteria[j].code}`,
    term: 'R',
    general: 'r_{ij}=\\dfrac{x_{ij}}{d_j}',
    steps: [
      `r_{${sub(i, j)}}=\\dfrac{x_{${sub(i, j)}}}{d_{${sub(j)}}}=\\dfrac{${texRaw(x[i][j])}}{${texNum(topsis.divisors[j])}}`,
      `=${texNum(topsis.normalized[i][j])}`,
    ],
    value: topsis.normalized[i][j],
  }),
  'topsis.y': ({ i, j }, { ahp, topsis, criteria, alternatives }) => ({
    title: `Nilai terbobot ${alternatives[i].name} pada ${criteria[j].code}`,
    term: 'Y',
    general: 'y_{ij}=w_j\\cdot r_{ij}',
    steps: [
      `y_{${sub(i, j)}}=w_{${sub(j)}}\\times r_{${sub(i, j)}}=${texNum(ahp.weights[j])}\\times${texNum(topsis.normalized[i][j])}`,
      `=${texNum(topsis.weighted[i][j])}`,
    ],
    value: topsis.weighted[i][j],
  }),
  'topsis.a_plus': (params, results) => idealInspection('+', params, results),
  'topsis.a_minus': (params, results) => idealInspection('-', params, results),
  'topsis.d_plus': (params, results) => distanceInspection('+', params, results),
  'topsis.d_minus': (params, results) => distanceInspection('-', params, results),
  'topsis.v': ({ i }, { topsis, alternatives }) => ({
    title: `Nilai preferensi ${alternatives[i].name}`,
    term: 'V',
    extra: `Peringkat ${topsis.ranks[i]}.`,
    general: 'V_i=\\dfrac{D_i^{-}}{D_i^{+}+D_i^{-}}',
    steps: [
      `V_{${sub(i)}}=\\dfrac{D_{${sub(i)}}^{-}}{D_{${sub(i)}}^{+}+D_{${sub(i)}}^{-}}=\\dfrac{${texNum(topsis.dMinus[i])}}{${texNum(topsis.dPlus[i])}+${texNum(topsis.dMinus[i])}}`,
      `=\\dfrac{${texNum(topsis.dMinus[i])}}{${texNum(topsis.distanceSum[i])}}`,
      `=${texNum(topsis.preference[i])}`,
    ],
    value: topsis.preference[i],
  }),
}

const KINDS = { ...AHP_KINDS, ...TOPSIS_KINDS }

export function buildInspection(kind, params, results) {
  const build = KINDS[kind]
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
