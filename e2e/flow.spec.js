import { expect, test } from '@playwright/test'
import { cleanupE2eSessions, createSession, e2eName, snap } from './helpers.js'

const LOAD_TIMEOUT = 30000

test.beforeAll(cleanupE2eSessions)
test.afterAll(cleanupE2eSessions)

test('alur demo data BPS Jateng 2025', async ({ page }) => {
  const shot = (label) => snap(page, 'flow', label)
  const main = page.getByRole('main')

  await test.step('Dashboard tanpa session aktif', async () => {
    await page.goto('/dashboard')
    await page.evaluate(() => localStorage.removeItem('timbang.activeSessionId'))
    await page.reload()
    await expect(main.getByText('Belum ada session aktif', { exact: true })).toBeVisible()
    await expect(main.getByRole('link', { name: 'Buka Manajemen Session' })).toBeVisible()
    await shot('dashboard-kosong')
  })

  await test.step('Buat session dengan preset', async () => {
    await createSession(page, e2eName('Demo'), { preset: true })
    await expect(page.getByText('Data BPS Jateng 2025 berhasil dimuat.')).toBeVisible({
      timeout: LOAD_TIMEOUT,
    })
    await shot('session-preset')
  })

  await test.step('Dashboard menampilkan Peringkat 1', async () => {
    await page.getByRole('link', { name: 'Dashboard', exact: true }).first().click()
    await expect(main.getByText('V = 0,9787')).toBeVisible({ timeout: LOAD_TIMEOUT })
    await expect(main.getByText('Kab. Brebes').first()).toBeVisible()
    await shot('dashboard')
  })

  await test.step('Kriteria berisi 5 baris dan C5 cost', async () => {
    await page.goto('/criteria')
    await expect(page.getByRole('checkbox', { name: /^Pilih C\d+$/ })).toHaveCount(5, {
      timeout: LOAD_TIMEOUT,
    })
    await expect(page.getByRole('combobox', { name: 'Jenis C5' })).toContainText('Cost')
    await shot('kriteria')
  })

  await test.step('Alternatif 35 baris dengan pagination dan bisa dicari', async () => {
    await page.goto('/alternatives')
    const rows = page.getByRole('checkbox', { name: /^Pilih A\d+$/ })
    await expect(page.getByText('Menampilkan 1 sampai 10 dari 35')).toBeVisible({
      timeout: LOAD_TIMEOUT,
    })
    await expect(rows).toHaveCount(10)
    await page.getByRole('searchbox', { name: 'Cari kode atau nama' }).fill('Pekalongan')
    await expect(rows).toHaveCount(2)
    await shot('alternatif-cari')
  })

  await test.step('Matriks penilaian lengkap', async () => {
    await page.goto('/assessments')
    await expect(page.getByTestId('matrix-progress')).toContainText('175 / 175 sel terisi', {
      timeout: LOAD_TIMEOUT,
    })
    await shot('matriks')
  })

  await test.step('AHP konsisten dan bobot C3', async () => {
    await page.goto('/ahp')
    await expect(page.getByTestId('ahp-cr')).toHaveText('0,0153', { timeout: LOAD_TIMEOUT })
    await expect(page.getByText('Konsisten (CR ≤ 0,10)', { exact: true })).toBeVisible()
    await shot('ahp')
    await page.getByRole('button', { name: 'Detail rumus w C3', exact: true }).first().click()
    await expect(page.getByRole('dialog')).toContainText('0,4162')
    await shot('ahp-modal-bobot-c3')
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()
  })

  await test.step('TOPSIS Langkah 7 nilai V Brebes', async () => {
    await page.goto('/topsis')
    await page.getByRole('tab', { name: /Langkah 7 ·/ }).click({ timeout: LOAD_TIMEOUT })
    const value = page.getByRole('button', { name: 'Detail rumus V Kab. Brebes', exact: true })
    await expect(value).toHaveText('0,9787')
    await value.hover()
    await expect(page.getByRole('tooltip')).toContainText('Klik untuk melihat substitusi angka')
    await shot('topsis-tooltip-v')
    await value.click()
    await expect(page.getByRole('dialog')).toContainText('Nilai preferensi Kab. Brebes')
    await shot('topsis-modal-v')
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()
  })

  await test.step('Hasil Ranking', async () => {
    await page.goto('/ranking')
    await expect(page.getByTestId('rank-row-1')).toContainText('Kab. Brebes', {
      timeout: LOAD_TIMEOUT,
    })
    await expect(page.getByTestId('rank-row-1')).toContainText('0,9787')
    await expect(page.getByTestId('rank-row-35')).toContainText('Kota Salatiga')
    await expect(page.getByTestId('rank-row-35')).toContainText('0,0743')
    await shot('ranking')
  })
})
