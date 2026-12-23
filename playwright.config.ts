import { defineConfig, devices } from '@playwright/test';

const localCandidateUrl = 'http://127.0.0.1:4173';
const runAgainstCandidate = process.env.C1_BASE_URL === localCandidateUrl;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]],
  outputDir: 'test-results',
  ...(runAgainstCandidate ? {
    webServer: {
      command: 'npm run preview -- --host 127.0.0.1',
      url: localCandidateUrl,
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
  } : {}),
  use: {
    baseURL: process.env.C1_BASE_URL || 'https://c1-mastery.ebram-a.workers.dev',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1000 } } },
    { name: 'mobile-chromium', use: { ...devices['iPhone 13'], browserName: 'chromium' } },
  ],
});
