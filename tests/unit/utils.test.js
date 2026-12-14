import { describe, expect, test } from 'vitest'
import { nextCode, nextPosition } from '@/lib/utils'
import { codeError, nameError } from '@/lib/validation'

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
