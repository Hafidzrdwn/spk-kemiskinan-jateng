import 'dotenv/config'
import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  testMatch: 'report.spec.js',
  workers: 1,
  retries: 0,
  timeout: 600000,
  use: {
    baseURL: 'https://spk-kemiskinan-jateng.vercel.app',
    headless: true,
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
})
