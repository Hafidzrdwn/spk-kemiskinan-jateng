import 'dotenv/config'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'

const E2E_PREFIX = 'E2E '
// Jeda setelah tiap langkah agar hasilnya sempat terlihat di browser sebelum lanjut.
const STEP_PAUSE = 2000
const counters = new Map()

export async function snap(page, testName, label) {
  const number = (counters.get(testName) ?? 0) + 1
  counters.set(testName, number)
  const file = `./screenshots/${testName}/${String(number).padStart(2, '0')}-${label}.png`
  await page.screenshot({
    path: fileURLToPath(new URL(file, import.meta.url)),
    fullPage: true,
    animations: 'disabled',
  })
  await page.waitForTimeout(STEP_PAUSE)
}

export async function cleanupE2eSessions() {
  const db = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY)
  const { error } = await db.from('spk_sessions').delete().like('name', `${E2E_PREFIX}%`)
  if (error) throw new Error(error.message)
}

export function e2eName(label) {
  return `${E2E_PREFIX}${label} ${Date.now()}`
}

export async function createSession(page, name, { preset = false } = {}) {
  await page.goto('/sessions')
  await page.getByRole('button', { name: 'Buat session' }).first().click()
  await page.getByLabel('Nama session').fill(name)
  if (preset) await page.getByLabel('Langsung isi dengan data BPS Jateng 2025').check()
  await page.getByRole('dialog').getByRole('button', { name: 'Simpan' }).click()
}
