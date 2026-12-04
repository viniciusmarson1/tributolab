import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: 'http://127.0.0.1:3101' },
  webServer: {
    // The launcher invokes `npm run start:dev` on Windows and Linux with a dedicated test port.
    command: 'node scripts/start-test-server.cjs',
    url: 'http://127.0.0.1:3101/api/docs',
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
