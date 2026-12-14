import { describe, expect, test } from 'vitest'
import { cn, nextCode, nextPosition } from '@/lib/utils'
import { codeError, draftErrors, nameError } from '@/lib/validation'

describe('cn', () => {
  test('ukuran teks kustom tidak hilang saat digabung dengan warna teks', () => {
    expect(cn('text-caption', 'text-ink')).toBe('text-caption text-ink')
    expect(cn('text-display text-white', 'text-h1')).toBe('text-white text-h1')
  })
})

describe('nextCode', () => {
  test('angka terbesar ditambah satu', () => {
    expect(nextCode('C', ['C1', 'C2', 'X9'])).toBe('C3')
    expect(nextCode('A', ['A2', 'a10', 'A3'])).toBe('A11')
  })

  test('mulai dari 1 jika belum ada kode yang cocok', () => {
    expect(nextCode('C', [])).toBe('C1')
    expect(nextCode('A', ['B4', 'A1x'])).toBe('A1')
  })
})

describe('validasi kode dan nama', () => {
  test('kode berspasi atau terlalu panjang ditolak', () => {
    expect(codeError('A 1')).toMatch(/^Kode hanya boleh/)
    expect(codeError('ABCDEFGHIJK')).toMatch(/^Kode hanya boleh/)
    expect(codeError('  ')).toBe('Kode wajib diisi.')
    expect(codeError('C_1-a')).toBeNull()
  })

  test('nama wajib dan maksimal 150 karakter', () => {
    expect(nameError('')).toBe('Nama wajib diisi.')
    expect(nameError('x'.repeat(151))).toBe('Nama maksimal 150 karakter.')
    expect(nameError('Kab. Cilacap')).toBeNull()
  })
})

describe('nextPosition', () => {
  test('posisi terbesar ditambah satu, mulai dari 1', () => {
    expect(nextPosition([])).toBe(1)
    expect(nextPosition([{ position: 2 }, { position: 5 }])).toBe(6)
  })
})

describe('draftErrors', () => {
  const existing = [{ code: 'A1', name: 'Kab. Cilacap' }]

  test('kode sudah dipakai di session atau di baris sebelumnya', () => {
    const errors = draftErrors(
      [
        { code: 'A1', name: 'Kab. Banyumas', description: '' },
        { code: 'A2', name: 'Kab. Kebumen', description: '' },
        { code: 'A2', name: 'Kab. Demak', description: '' },
      ],
      existing,
    )
    expect(errors.map((error) => error.code)).toEqual([
      'Kode A1 sudah dipakai.',
      null,
      'Kode A2 sudah dipakai.',
    ])
  })

  test('nama ganda hanya diperiksa jika diminta', () => {
    const drafts = [{ code: 'A2', name: 'Kab. Cilacap', description: '' }]
    expect(draftErrors(drafts, existing, { checkName: true })[0].name).toBe(
      'Nama Kab. Cilacap sudah dipakai.',
    )
    expect(draftErrors(drafts, existing)[0].name).toBeNull()
  })

  test('aturan isian tetap berlaku', () => {
    const [errors] = draftErrors([{ code: 'A 1', name: ' ', unit: '', description: '' }], [])
    expect(errors.code).toMatch(/^Kode hanya boleh/)
    expect(errors.name).toBe('Nama wajib diisi.')
  })
})
