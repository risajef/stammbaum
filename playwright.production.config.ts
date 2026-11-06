import { defineConfig, devices } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4174/assets/apps/stammbaum/'

export default defineConfig({
  testDir: './e2e-production',
  reporter: 'list',
  use: { baseURL, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium-production', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run build -- --base=./ --outDir=dist-production && npm run preview -- --host 127.0.0.1 --port 4174 --strictPort --outDir dist-production --base=/assets/apps/stammbaum/',
    url: baseURL,
    reuseExistingServer: false,
  },
})
