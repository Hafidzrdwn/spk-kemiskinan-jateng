import { expect, test } from '@playwright/test'
import { cleanupE2eSessions, createSession, e2eName, snap } from './helpers.js'

const LOAD_TIMEOUT = 30000
const LOCKED = 'Menu ini masih terkunci'
const MATRIX = [
  ['A1', 'C1', '10'],
  ['A1', 'C2', '20'],
  ['A1', 'C3', '30'],
  ['A2', 'C1', '20'],
  ['A2', 'C2', '10'],
  ['A2', 'C3', '40'],
]
const ALL_EQUAL = [
  ['C1 dibanding C2', '1'],
  ['C1 dibanding C3', '1'],
  ['C2 dibanding C3', '1'],
]
const CYCLIC = [
  ['C1 dibanding C2', '9'],
  ['C1 dibanding C3', '1/9'],
  ['C2 dibanding C3', '9'],
]

test.beforeAll(cleanupE2eSessions)
test.afterAll(cleanupE2eSessions)

async function addDraftRows(page, { addLabel, saveLabel, names }) {
  await page.getByRole('button', { name: addLabel, exact: true }).click()
  for (let i = 1; i < names.length; i += 1) {
    await page.getByRole('button', { name: 'Tambah baris', exact: true }).last().click()
  }
  for (const [index, name] of names.entries()) {
    await page.getByRole('textbox', { name: `Nama baris ${index + 1}`, exact: true }).fill(name)
  }
  await page.getByRole('button', { name: saveLabel }).click()
}

async function fillCell(page, alternative, criterion, value) {
  const cell = page.getByTestId(`cell-${alternative}-${criterion}`)
  await cell.getByRole('button').click()
  await cell.getByRole('textbox').fill(value)
  await cell.getByRole('textbox').press('Enter')
  await expect(cell.getByRole('button')).toHaveText(value)
}

async function saveComparisons(page, pairs) {
  await page.goto('/ahp')
  for (const [pair, value] of pairs) {
    await page.getByRole('combobox', { name: pair, exact: true }).click({ timeout: LOAD_TIMEOUT })
    await page.getByRole('option', { name: value, exact: true }).click()
  }
  await page.getByRole('button', { name: 'Hitung dan simpan' }).click()
}

async function expectTopsisOpen(page) {
  await page.goto('/topsis')
  await expect(page.getByRole('tab', { name: /Langkah 1 ·/ })).toBeVisible({
    timeout: LOAD_TIMEOUT,
  })
  await expect(page.getByText(LOCKED)).toBeHidden()
}

test('gating mengikuti kelengkapan data dan konsistensi AHP', async ({ page }) => {
  const shot = (label) => snap(page, 'gating', label)

  await test.step('Buat session kosong', async () => {
    await createSession(page, e2eName('Gating'))
    await expect(page.getByText('Session dibuat dan langsung aktif.')).toBeVisible()
    await shot('session-kosong')
  })

  await test.step('Matriks dan TOPSIS terkunci', async () => {
    await page.goto('/assessments')
    await expect(page.getByText(LOCKED)).toBeVisible({ timeout: LOAD_TIMEOUT })
    await shot('matriks-terkunci')
    await page.goto('/topsis')
    await expect(page.getByText(LOCKED)).toBeVisible({ timeout: LOAD_TIMEOUT })
    await shot('topsis-terkunci')
  })

  await test.step('Tambah 3 kriteria dan 2 alternatif', async () => {
    await page.goto('/criteria')
    await addDraftRows(page, {
      addLabel: 'Tambah kriteria',
      saveLabel: 'Simpan 3 kriteria',
      names: ['Kriteria Uji 1', 'Kriteria Uji 2', 'Kriteria Uji 3'],
    })
    await expect(page.getByText('3 kriteria ditambahkan.')).toBeVisible()
    await shot('kriteria')
    await page.goto('/alternatives')
    await addDraftRows(page, {
      addLabel: 'Tambah alternatif',
      saveLabel: 'Simpan 2 alternatif',
      names: ['Alternatif Uji 1', 'Alternatif Uji 2'],
    })
    await expect(page.getByText('2 alternatif ditambahkan.')).toBeVisible()
    await shot('alternatif')
  })

  await test.step('Isi 6 sel matriks', async () => {
    await page.goto('/assessments')
    await expect(page.getByTestId('matrix-progress')).toBeVisible({ timeout: LOAD_TIMEOUT })
    for (const [alternative, criterion, value] of MATRIX) {
      await fillCell(page, alternative, criterion, value)
    }
    await expect(page.getByTestId('matrix-progress')).toContainText('6 / 6 sel terisi')
    await shot('matriks-lengkap')
  })

  await test.step('AHP semua 1 membuka TOPSIS', async () => {
    await saveComparisons(page, ALL_EQUAL)
    await expect(page.getByTestId('ahp-cr')).toHaveText('0,0000')
    await shot('ahp-konsisten')
    await expectTopsisOpen(page)
    await shot('topsis-terbuka')
  })

  await test.step('AHP siklik mengunci TOPSIS', async () => {
    await saveComparisons(page, CYCLIC)
    await expect(
      page.getByText('Tidak konsisten (CR > 0,10). Revisi penilaian di Langkah 1.'),
    ).toBeVisible()
    await shot('ahp-tidak-konsisten')
    await page.goto('/topsis')
    await expect(page.getByText(LOCKED)).toBeVisible({ timeout: LOAD_TIMEOUT })
    await expect(page.getByText(/Penilaian AHP belum konsisten \(CR = /)).toBeVisible()
    await shot('topsis-terkunci-cr')
  })

  await test.step('AHP kembali semua 1 membuka TOPSIS lagi', async () => {
    await saveComparisons(page, ALL_EQUAL)
    await expect(page.getByText('Konsisten (CR ≤ 0,10)', { exact: true })).toBeVisible()
    await shot('ahp-konsisten-lagi')
    await expectTopsisOpen(page)
    await shot('topsis-terbuka-lagi')
  })
})
