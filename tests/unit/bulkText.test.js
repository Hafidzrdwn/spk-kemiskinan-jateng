import { describe, expect, test } from 'vitest'
import { parseBulkAlternatives, parseBulkCriteria } from '@/lib/bulkText'

const existingAlternatives = [{ code: 'A1', name: 'Kab. Cilacap' }]

describe('parseBulkAlternatives', () => {
  test('nama saja diberi kode otomatis berurutan dan baris kosong dilewati', () => {
    const rows = parseBulkAlternatives('Kab. Banyumas\n\nKab. Purbalingga\n', existingAlternatives)
    expect(rows.map((row) => row.values.code)).toEqual(['A2', 'A3'])
    expect(rows.map((row) => row.line)).toEqual([1, 3])
    expect(rows.every((row) => row.error === null)).toBe(true)
  })

  test('pemisah tab dan titik koma sama-sama dikenali', () => {
    const [tabRow, semicolonRow] = parseBulkAlternatives(
      'X1\tKab. Banyumas\tCatatan\nX2;Kab. Kebumen',
      existingAlternatives,
    )
    expect(tabRow.values).toEqual({ code: 'X1', name: 'Kab. Banyumas', description: 'Catatan' })
    expect(semicolonRow.values).toEqual({ code: 'X2', name: 'Kab. Kebumen', description: '' })
  })

  test('kode kosong di format berkolom diberi kode otomatis', () => {
    const [row] = parseBulkAlternatives(';Kab. Banyumas', existingAlternatives)
    expect(row.values.code).toBe('A2')
    expect(row.error).toBeNull()
  })

  test('kode dan nama ganda, kolom berlebih, dan nama kosong ditandai error', () => {
    const rows = parseBulkAlternatives(
      'A1;Kab. Banyumas\nB1;Kab. Cilacap\nB2;Kab. Kebumen;x;y\nB3;\nB4;Kab. Demak\nB4;Kab. Pati',
      existingAlternatives,
    )
    expect(rows.map((row) => row.error)).toEqual([
      'Kode A1 sudah dipakai.',
      'Nama Kab. Cilacap sudah dipakai.',
      'Kolom terlalu banyak.',
      'Nama wajib diisi.',
      null,
      'Kode B4 sudah dipakai.',
    ])
  })

  test('kode tidak sesuai aturan ditolak', () => {
    const [row] = parseBulkAlternatives('A 9;Kab. Banyumas', [])
    expect(row.error).toMatch(/^Kode hanya boleh/)
  })
})

describe('parseBulkCriteria', () => {
  test('jenis default benefit, tidak peka huruf besar, dan satuan terbaca', () => {
    const [nameOnly, full] = parseBulkCriteria('Jumlah penduduk miskin\nC9;P1;Persen;COST', [])
    expect(nameOnly.values).toEqual({
      code: 'C1',
      name: 'Jumlah penduduk miskin',
      unit: '',
      type: 'benefit',
    })
    expect(full.values).toEqual({ code: 'C9', name: 'P1', unit: 'Persen', type: 'cost' })
  })

  test('jenis selain benefit atau cost ditandai error', () => {
    const [row] = parseBulkCriteria('C1;Pengeluaran;Rupiah;murah', [])
    expect(row.error).toBe('Jenis harus benefit atau cost.')
  })

  test('baris yang membuat kriteria lebih dari 10 ditandai error', () => {
    const existing = Array.from({ length: 9 }, (_, index) => ({
      code: `C${index + 1}`,
      name: `K${index + 1}`,
    }))
    const rows = parseBulkCriteria('Kriteria sepuluh\nKriteria sebelas', existing)
    expect(rows.map((row) => row.values.code)).toEqual(['C10', 'C11'])
    expect(rows.map((row) => row.error)).toEqual([null, 'Melebihi batas 10 kriteria.'])
  })
})
