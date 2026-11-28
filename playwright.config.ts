import { defineConfig } from '@playwright/test';

const isProd = process.env.E2E_PROD === '1';
const port = isProd ? 4173 : 5173;
const baseURL = `http://localhost:${String(port)}`;

export default defineConfig({
  testDir: './tests/e2e',
  ...(isProd ? {} : { testIgnore: /production\.spec\.ts/ }),
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 30_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  use: {
    baseURL,
    launchOptions: {
      executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: isProd ? 'npm run preview -- --port 4173' : 'npm run dev -- --port 5173',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
