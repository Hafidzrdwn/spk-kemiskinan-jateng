import 'dotenv/config'
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  workers: 1,
  fullyParallel: false,
  retries: 0,
  timeout: 120000,
  use: {
    baseURL: 'http://localhost:5173',
    headless: false,
    launchOptions: { slowMo: 400 },
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      // viewport ditaruh setelah devices agar tidak tertimpa 1280x720 bawaan Desktop Chrome
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
  },
})
