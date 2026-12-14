import { describe, expect, test } from 'vitest'
import {
  buildAlternativesCsv,
  buildCsv,
  detectDelimiter,
  parseAlternativesCsv,
  parseCriteriaCsv,
  parseCsv,
  parseCsvNumber,
  slugify,
} from '@/lib/csv'

const BOM = String.fromCharCode(0xfeff)

const criteria = [
  {
    id: 1,
    code: 'C1',
    name: 'Garis Kemiskinan',
    unit: 'Rp',
    type: 'benefit',
    description: null,
    position: 1,
  },
  { id: 2, code: 'C2', name: 'IPM', unit: null, type: 'cost', description: null, position: 2 },
]
const alternatives = [
  { id: 10, code: 'A1', name: 'Kab. Cilacap', description: null, position: 1 },
  { id: 11, code: 'A2', name: 'Kab. Banyumas', description: 'Selatan', position: 2 },
]

describe('detectDelimiter dan parseCsvNumber', () => {
  test('delimiter dideteksi dari baris header', () => {
    expect(detectDelimiter('a;b;c')).toBe(';')
    expect(detectDelimiter('a,b,c')).toBe(',')
  })

  test('angka format Indonesia dan format titik', () => {
    expect(parseCsvNumber('709.785', ';')).toBe(709785)
    expect(parseCsvNumber('6,93', ';')).toBe(6.93)
    expect(parseCsvNumber('1.234,5', ';')).toBe(1234.5)
    expect(parseCsvNumber(' ', ';')).toBeNull()
    expect(parseCsvNumber('abc', ';')).toBeNaN()
    expect(parseCsvNumber('-1', ';')).toBeNaN()
    expect(parseCsvNumber('6.93', ',')).toBe(6.93)
    expect(parseCsvNumber('6,93', ',')).toBeNaN()
  })

  test('slugify', () => {
    expect(slugify('Demo Final 2025!')).toBe('demo-final-2025')
    expect(slugify('***')).toBe('session')
  })
})

describe('CSV matriks', () => {
  const context = { criteria, alternatives, mode: 'upsert' }

  test('buildCsv memakai BOM, titik koma, dan koma desimal', () => {
    const csv = buildCsv([{ code: 'A1', name: 'Kab. Cilacap', values: { 1: 6.93 } }], criteria, {
      withValues: true,
    })
    expect(csv.startsWith(BOM)).toBe(true)
    expect(csv).toBe(`${BOM}kode_alternatif;nama_alternatif;C1;C2\r\nA1;Kab. Cilacap;6,93;`)
  })

  test('error header', () => {
    expect(parseCsv('nama_alternatif;C1;C2', context).errors).toEqual([
      'Kolom kode_alternatif tidak ditemukan.',
    ])
    expect(parseCsv('kode_alternatif;nama_alternatif;C1', context).errors).toEqual([
      'Kolom kriteria C2 tidak ada di file.',
    ])
    expect(parseCsv('kode_alternatif;nama_alternatif;C1;C2;C9', context).errors).toEqual([
      'Kolom C9 tidak dikenal.',
    ])
  })

  test('hasil ekspor terbaca ulang sebagai pembaruan tanpa error', () => {
    const rows = alternatives.map((alternative) => ({
      ...alternative,
      values: { 1: 709785, 2: 6.93 },
    }))
    const result = parseCsv(buildCsv(rows, criteria, { withValues: true }), context)
    expect(result.errors).toEqual([])
    expect(result.summary).toEqual({ total: 2, newCount: 0, updateCount: 2, cellCount: 4 })
    expect(result.rows[0].values).toEqual({ 1: 709785, 2: 6.93 })
  })

  test('alternatif baru diberi kode otomatis dan sel kosong tidak diubah', () => {
    const result = parseCsv(
      'kode_alternatif;nama_alternatif;C1;C2\n;Kab. Kebumen;5;\n;kab. cilacap;;7',
      context,
    )
    expect(result.errors).toEqual([])
    expect(result.rows.map((row) => [row.status, row.code])).toEqual([
      ['new', 'A3'],
      ['update', 'A1'],
    ])
    expect(result.rows[0].values).toEqual({ 1: 5 })
  })

  test('mode update_only, nilai tidak valid, dan baris ganda', () => {
    const result = parseCsv(
      'kode_alternatif;nama_alternatif;C1;C2\nA9;Kab. Baru;1;2\nA1;;abc;1\nA2;;1;1\nA2;;1;1',
      { ...context, mode: 'update_only' },
    )
    expect(result.errors).toEqual([
      'Baris 2: alternatif A9 tidak ditemukan di session ini.',
      'Baris 3, kolom C1: "abc" bukan angka yang valid',
      'Baris 5: alternatif A2 muncul lebih dari sekali.',
    ])
  })
})

describe('CSV kriteria dan alternatif', () => {
  test('kode ada diperbarui, kode kosong dicocokkan nama atau dibuat baru', () => {
    const result = parseCriteriaCsv(
      'kode;nama;satuan;jenis;deskripsi\nC1;Garis Kemiskinan Baru;;;\n;ipm;;BENEFIT;\n;Pengangguran;%;cost;',
      criteria,
    )
    expect(result.errors).toEqual([])
    expect(result.summary).toEqual({ total: 3, newCount: 1, updateCount: 2 })
    expect(result.rows[0].record).toMatchObject({
      code: 'C1',
      name: 'Garis Kemiskinan Baru',
      unit: 'Rp',
    })
    expect(result.rows[1].record).toMatchObject({ code: 'C2', type: 'benefit', position: 2 })
    expect(result.rows[2].record).toMatchObject({
      code: 'C3',
      unit: '%',
      type: 'cost',
      position: 3,
    })
  })

  test('kode otomatis tidak bentrok dengan kode yang tertulis di file', () => {
    const result = parseCriteriaCsv('kode;nama\n;Baru satu\nC3;Baru dua', criteria)
    expect(result.rows.map((row) => row.code)).toEqual(['C4', 'C3'])
  })

  test('jenis tidak dikenal dan batas 10 kriteria', () => {
    const invalidType = parseCriteriaCsv('kode;nama;jenis\nC5;Baru;murah', criteria)
    expect(invalidType.errors).toEqual(['Baris 2: jenis harus benefit atau cost.'])

    const many = ['kode;nama', ...Array.from({ length: 9 }, (_, index) => `;Kriteria ${index}`)]
    expect(parseCriteriaCsv(many.join('\n'), criteria).errors).toEqual([
      'Jumlah kriteria setelah impor menjadi 11, maksimal 10.',
    ])
  })

  test('nama alternatif ganda, baris ganda, dan kolom wajib', () => {
    const result = parseAlternativesCsv(
      'kode;nama\nA9;Kab. Cilacap\nA1;Kab. Cilacap\nA1;Kab. Cilacap\n;',
      alternatives,
    )
    expect(result.errors).toEqual([
      'Baris 2: nama "Kab. Cilacap" sudah dipakai alternatif lain.',
      'Baris 4: A1 muncul lebih dari sekali.',
    ])
    expect(parseAlternativesCsv('nama;deskripsi', alternatives).errors).toEqual([
      'Kolom kode tidak ditemukan.',
    ])
  })

  test('template alternatif terbaca ulang tanpa perubahan', () => {
    const csv = buildAlternativesCsv(alternatives)
    expect(csv).toBe(`${BOM}kode;nama;deskripsi\r\nA1;Kab. Cilacap;\r\nA2;Kab. Banyumas;Selatan`)
    const result = parseAlternativesCsv(csv, alternatives)
    expect(result.errors).toEqual([])
    expect(result.summary).toEqual({ total: 2, newCount: 0, updateCount: 2 })
    expect(result.rows[1].record).toEqual({
      code: 'A2',
      name: 'Kab. Banyumas',
      description: 'Selatan',
      position: 2,
    })
  })
})
