import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: 'http://127.0.0.1:3000' },
  webServer: {
    command: 'npm.cmd run start:dev',
    url: 'http://127.0.0.1:3000/api/docs',
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
