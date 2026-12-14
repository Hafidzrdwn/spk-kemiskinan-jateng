import 'dotenv/config'
import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  testIgnore: 'report.spec.js',
  workers: 1,
  fullyParallel: false,
  retries: 0,
  timeout: 300000,
  use: {
    baseURL: 'http://localhost:5173',
    headless: false,
    // Jendela dibuka maksimal dan halaman mengikuti ukurannya agar tidak terpotong di layar kecil.
    viewport: null,
    launchOptions: { slowMo: 1000, args: ['--start-maximized'] },
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
  },
})
