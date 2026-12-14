import 'dotenv/config'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'
import { expect, test } from '@playwright/test'

const SESSION_NAME = 'simulasi_uas'
const LOAD_TIMEOUT = 30000
const HIDE_TOASTS = '[data-sonner-toaster] { display: none !important; }'
const AHP_VALUES = [
  ['C1 dibanding C2', '1/4'],
  ['C1 dibanding C3', '1/5'],
  ['C1 dibanding C4', '1/3'],
  ['C1 dibanding C5', '1/2'],
  ['C2 dibanding C3', '1/2'],
  ['C2 dibanding C4', '2'],
  ['C2 dibanding C5', '3'],
  ['C3 dibanding C4', '3'],
  ['C3 dibanding C5', '4'],
  ['C4 dibanding C5', '2'],
]

let counter = 0

const fromRepo = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url))

async function shot(page, label, target = page) {
  counter += 1
  const path = fromRepo(`e2e/screenshots/report/${String(counter).padStart(2, '0')}-${label}.png`)
  const style = await page.addStyleTag({ content: HIDE_TOASTS })
  await page.waitForTimeout(600)
  await target.screenshot({ path, animations: 'disabled' })
  await style.evaluate((element) => element.remove())
}

const section = (page, title) =>
  page.locator('section').filter({ has: page.getByText(title, { exact: true }) })

async function removeOldSession() {
  const db = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY)
  const { error } = await db.from('spk_sessions').delete().eq('name', SESSION_NAME)
  if (error) throw new Error(error.message)
}

async function importCsv(page, file) {
  await page.getByRole('button', { name: 'Impor CSV' }).click({ timeout: LOAD_TIMEOUT })
  await page.getByLabel('File CSV').setInputFiles(fromRepo(`berkas/data/${file}`))
  await page.getByRole('button', { name: 'Lanjutkan' }).click()
  await expect(page.getByRole('button', { name: 'Terapkan' })).toBeEnabled()
}

async function applyImport(page) {
  await page.getByRole('button', { name: 'Terapkan' }).click()
  await expect(page.getByText(/^Impor selesai\./)).toBeVisible({ timeout: LOAD_TIMEOUT })
}

async function setComparisons(page, pairs) {
  for (const [pair, value] of pairs) {
    await page.getByRole('combobox', { name: pair, exact: true }).click({ timeout: LOAD_TIMEOUT })
    await page.getByRole('option', { name: value, exact: true }).click()
  }
  await page.getByRole('button', { name: 'Hitung dan simpan' }).click()
}

test.beforeAll(removeOldSession)

test('screenshot laporan dengan session simulasi_uas', async ({ page }) => {
  const main = page.getByRole('main')

  await test.step('Buat session simulasi_uas', async () => {
    await page.goto('/sessions')
    await page
      .getByRole('button', { name: 'Buat session' })
      .first()
      .click({ timeout: LOAD_TIMEOUT })
    await page.getByLabel('Nama session').fill(SESSION_NAME)
    await page
      .getByLabel('Deskripsi (opsional)')
      .fill('Prioritas penanganan kemiskinan 35 kabupaten/kota Jawa Tengah, data BPS 2025.')
    await page.getByRole('dialog').getByRole('button', { name: 'Simpan' }).click()
    await expect(page.getByText('Session dibuat dan langsung aktif.')).toBeVisible()
    await expect(main.getByRole('row', { name: new RegExp(SESSION_NAME) })).toContainText('Aktif')
    await shot(page, 'session')
  })

  await test.step('Impor kriteria', async () => {
    await page.goto('/criteria')
    await importCsv(page, '01_kriteria.csv')
    await applyImport(page)
    await expect(page.getByRole('combobox', { name: 'Jenis C5' })).toContainText('Cost')
    await shot(page, 'kriteria')
  })

  await test.step('Impor alternatif dan cari', async () => {
    await page.goto('/alternatives')
    await importCsv(page, '02_alternatif.csv')
    await applyImport(page)
    await expect(page.getByText('Menampilkan 1 sampai 10 dari 35')).toBeVisible()
    await shot(page, 'alternatif')
    await page.getByRole('searchbox', { name: 'Cari kode atau nama' }).fill('Pekalongan')
    await expect(page.getByRole('checkbox', { name: /^Pilih A\d+$/ })).toHaveCount(2)
    await shot(page, 'alternatif-cari')
  })

  await test.step('Impor matriks penilaian', async () => {
    await page.goto('/assessments')
    await importCsv(page, '03_matriks_penilaian.csv')
    await shot(page, 'impor-pratinjau')
    await applyImport(page)
    await expect(page.getByTestId('matrix-progress')).toContainText('175 / 175 sel terisi')
    await shot(page, 'matriks')
  })

  await test.step('Isi perbandingan AHP', async () => {
    await page.goto('/ahp')
    await setComparisons(page, AHP_VALUES)
    await expect(page.getByTestId('ahp-cr')).toHaveText('0,0153', { timeout: LOAD_TIMEOUT })
    await main.evaluate((element) => element.querySelector('.overflow-y-auto')?.scrollTo(0, 0))
    await shot(page, 'ahp')
    await shot(page, 'ahp-langkah-4', section(page, 'Bobot prioritas (w)'))
    await shot(page, 'ahp-langkah-5', section(page, 'Uji konsistensi'))
    await page.getByRole('button', { name: 'Detail rumus w C3', exact: true }).first().click()
    await expect(page.getByRole('dialog')).toContainText('0,4162')
    await shot(page, 'ahp-modal-bobot-c3')
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()
  })

  await test.step('AHP tidak konsisten mengunci TOPSIS, lalu dikembalikan', async () => {
    await setComparisons(page, [['C1 dibanding C2', '9']])
    await expect(
      page.getByText('Tidak konsisten (CR > 0,10). Revisi penilaian di Langkah 1.'),
    ).toBeVisible({ timeout: LOAD_TIMEOUT })
    await shot(page, 'ahp-tidak-konsisten', section(page, 'Uji konsistensi'))
    await page.goto('/topsis')
    await expect(page.getByText(/Penilaian AHP belum konsisten \(CR = /)).toBeVisible({
      timeout: LOAD_TIMEOUT,
    })
    await shot(page, 'topsis-terkunci')
    await page.goto('/ahp')
    await setComparisons(page, [['C1 dibanding C2', '1/4']])
    await expect(page.getByTestId('ahp-cr')).toHaveText('0,0153', { timeout: LOAD_TIMEOUT })
  })

  await test.step('Langkah TOPSIS', async () => {
    await page.goto('/topsis')
    await page.getByRole('tab', { name: /Langkah 1 ·/ }).click({ timeout: LOAD_TIMEOUT })
    await shot(page, 'topsis')
    await page.getByRole('tab', { name: /Langkah 5 ·/ }).click()
    await shot(page, 'topsis-langkah-5', section(page, 'Solusi ideal A+ dan A−'))
    await page.getByRole('tab', { name: /Langkah 6 ·/ }).click()
    await shot(page, 'topsis-langkah-6', section(page, 'Jarak D+ dan D−'))
    await page.getByRole('tab', { name: /Langkah 7 ·/ }).click()
    const value = page.getByRole('button', { name: 'Detail rumus V Kab. Brebes', exact: true })
    await expect(value).toHaveText('0,9787')
    await value.hover()
    await expect(page.getByRole('tooltip')).toContainText('Klik untuk melihat substitusi angka')
    await shot(page, 'topsis-tooltip-v')
    await value.click()
    await expect(page.getByRole('dialog')).toContainText('Nilai preferensi Kab. Brebes')
    await shot(page, 'topsis-modal-v')
    await page.keyboard.press('Escape')
  })

  await test.step('Hasil Ranking, Dashboard, dan Istilah', async () => {
    await page.goto('/ranking')
    await expect(page.getByTestId('rank-row-1')).toContainText('Kab. Brebes', {
      timeout: LOAD_TIMEOUT,
    })
    await expect(page.getByTestId('rank-row-35')).toContainText('Kota Salatiga')
    await shot(page, 'ranking')
    await page.goto('/dashboard')
    await expect(main.getByText('V = 0,9787')).toBeVisible({ timeout: LOAD_TIMEOUT })
    await shot(page, 'dashboard')
    await page.goto('/istilah')
    await expect(main.getByRole('heading', { level: 1 })).toBeVisible({ timeout: LOAD_TIMEOUT })
    await shot(page, 'istilah')
  })
})
