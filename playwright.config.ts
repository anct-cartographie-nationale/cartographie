import { defineConfig, devices } from '@playwright/test';

const isCI = Boolean(process.env['CI']);

const ECHECS_AVANT_ARRET_EN_CI = 5;

const couvertureV8 = process.env['COUVERTURE_V8'] ?? '';

const avecCouverture = (commande: string) => (couvertureV8 ? `NODE_V8_COVERAGE=${couvertureV8} ${commande}` : commande);

export default defineConfig<{ couvertureV8: string }>({
  testDir: './src',
  testMatch: '**/*.e2e.ts',
  fullyParallel: true,
  forbidOnly: isCI,
  failOnFlakyTests: isCI,
  retries: isCI ? 1 : 0,
  maxFailures: isCI ? ECHECS_AVANT_ARRET_EN_CI : 0,
  ...(isCI ? { workers: 4 } : {}),
  reporter: isCI ? [['github'], ['html'], ['junit', { outputFile: 'junit/e2e.xml' }]] : 'html',
  use: {
    couvertureV8,
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure'
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    }
  ],
  webServer: [
    {
      command: isCI ? `pnpm exec next build && ${avecCouverture('pnpm exec next start')}` : avecCouverture('pnpm dev'),
      url: 'http://localhost:3000/api/stats/total',
      env: { NEXT_PUBLIC_MATOMO_URL: 'https://matomo.test', NEXT_PUBLIC_MATOMO_SITE_ID: '1' },
      timeout: 300_000,
      reuseExistingServer: !isCI,
      gracefulShutdown: { signal: 'SIGTERM', timeout: 10_000 }
    },
    {
      command: 'pnpm exec vite --config vite.config.wc.ts --port 5173 --strictPort',
      url: 'http://localhost:5173/e2e.html',
      timeout: 60_000,
      reuseExistingServer: !isCI
    }
  ]
});
