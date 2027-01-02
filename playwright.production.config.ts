import { defineConfig } from '@playwright/test'

// Exercise only public app URLs; development HTML fixtures are absent from dist.
export default defineConfig({
  testDir: './tests',
  testMatch: ['**/production/*.spec.ts', '**/browser/destinations.spec.ts'],
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:4173', browserName: 'chromium', channel: 'chrome', headless: true, viewport: { width: 1440, height: 900 } },
  webServer: { command: 'npm run preview -- --port 4173 --strictPort', url: 'http://127.0.0.1:4173', reuseExistingServer: false },
})
