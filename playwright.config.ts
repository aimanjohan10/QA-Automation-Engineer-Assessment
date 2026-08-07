import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  timeout: 90_000,
  expect: { timeout: 15_000 },

  reporter: [
    ['list'],
    ['html', { open: 'never' }],
  ],

  use: {
    baseURL: 'https://www.gsc.com.my',
    trace: 'retain-on-failure',
    // Retain interview evidence for successful runs as well as diagnostics for failures.
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 20_000,
    navigationTimeout: 45_000,
  },

  projects: [
    {
      name: 'desktop-chromium',
      use: {
        browserName: 'chromium',
        // Local execution is visibly headed; CI remains compatible with headless agents.
        headless: Boolean(process.env.CI),
      },
    },
    {
      name: 'desktop-firefox',
      use: {
        browserName: 'firefox',
        headless: Boolean(process.env.CI),
      },
    },
    {
      name: 'desktop-webkit',
      use: {
        browserName: 'webkit',
        headless: Boolean(process.env.CI),
      },
    },
  ],
});
