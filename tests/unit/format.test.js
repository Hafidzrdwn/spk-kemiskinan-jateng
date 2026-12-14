import { describe, expect, test } from 'vitest'
import {
  fmt,
  fmtDate,
  fmtFull,
  fmtPercent,
  fmtRaw,
  parseInputNumber,
  texNum,
  texRaw,
  texSci,
} from '@/lib/format'

describe('format tampilan', () => {
  test('fmt membulatkan ke maksimal 4 desimal dengan koma', () => {
    expect(fmt(0.978657)).toBe('0,9787')
    expect(fmt(0.015251)).toBe('0,0153')
    expect(fmt(15.05784)).toBe('15,0578')
    expect(fmt(2.567, 2)).toBe('2,57')
  })

  test('fmt membuang nol di belakang koma', () => {
    expect(fmt(15)).toBe('15')
    expect(fmt(15.05)).toBe('15,05')
    expect(fmt(0.131)).toBe('0,131')
    expect(fmt(15.00004)).toBe('15')
    expect(fmt(2.5, 2)).toBe('2,5')
  })

  test('fmt tidak menampilkan minus pada nol hasil pembulatan', () => {
    expect(fmt(-0.00001)).toBe('0')
    expect(fmt(-0)).toBe('0')
  })

  test('fmtRaw memakai pemisah ribuan titik', () => {
    expect(fmtRaw(709785)).toBe('709.785')
    expect(fmtRaw(6.93)).toBe('6,93')
  })

  test('fmtPercent, fmtFull, dan format LaTeX', () => {
    expect(fmtPercent(0.416212)).toBe('41,62%')
    expect(fmtFull(0.9786572)).toBe('0,9786572')
    expect(texNum(0.978657)).toBe('0{,}9787')
    expect(texNum(-0.5)).toBe('(-0{,}5)')
    expect(fmtPercent(0.161)).toBe('16,1%')
    expect(texRaw(709785.5)).toBe('709.785{,}5')
    expect(texSci(0.000008164)).toBe('8{,}164\\times10^{-6}')
    expect(texSci(0)).toBe('0')
  })
})

describe('parseInputNumber', () => {
  test('menerima koma desimal', () => {
    expect(parseInputNumber('6,93')).toEqual({ value: 6.93 })
    expect(parseInputNumber(' 709785 ')).toEqual({ value: 709785 })
  })

  test('kosong berarti hapus nilai', () => {
    expect(parseInputNumber('  ')).toEqual({ value: null })
  })

  test('menolak titik, negatif, dan teks', () => {
    const formatError = { error: 'Gunakan koma untuk desimal dan tanpa pemisah ribuan.' }
    expect(parseInputNumber('709.785')).toEqual(formatError)
    expect(parseInputNumber('6.93')).toEqual(formatError)
    expect(parseInputNumber('abc')).toEqual(formatError)
    expect(parseInputNumber('5,')).toEqual(formatError)
    expect(parseInputNumber('-5')).toEqual({ error: 'Nilai tidak boleh negatif.' })
  })
})

describe('fmtDate', () => {
  test('tanggal pendek berbahasa Indonesia', () => {
    expect(fmtDate('2026-12-14T05:00:00Z')).toBe('14 Des 2026')
  })
})
