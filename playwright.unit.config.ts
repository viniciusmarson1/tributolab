import { defineConfig } from '@playwright/test';
import { getPlaywrightRetries, getPlaywrightTimeoutMs } from './src/common/config/environment';

export default defineConfig({
  testDir: './tests/unit',
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never' }]],
  timeout: getPlaywrightTimeoutMs(),
  retries: getPlaywrightRetries(),
});
