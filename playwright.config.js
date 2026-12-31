
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  timeout: 30000,
  retries: 0,
  reporter: 'html',

  use: {
    baseURL: 'https://d1f7nxky0dzhxs.cloudfront.net',
    launchOptions: {
    slowMo: 1000
  },
    headless: false,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure'
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    }
  ]
});
