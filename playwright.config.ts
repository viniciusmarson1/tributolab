import { defineConfig } from '@playwright/test';
import {
  getPlaywrightRetries,
  getPlaywrightTimeoutMs,
  getTributoLabTestBaseUrl,
} from './src/common/config/environment';

const baseURL = getTributoLabTestBaseUrl();

export default defineConfig({
  testDir: './tests',
  testIgnore: '**/sut/**',
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never' }]],
  timeout: getPlaywrightTimeoutMs(),
  retries: getPlaywrightRetries(),
  use: { baseURL },
  webServer: {
    // The launcher invokes `npm run start:dev` on Windows and Linux with a dedicated test port.
    command: 'node scripts/start-test-server.cjs',
    url: `${baseURL}/api/docs`,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
