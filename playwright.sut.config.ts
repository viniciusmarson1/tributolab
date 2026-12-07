import { defineConfig } from '@playwright/test';
import {
  getPlaywrightRetries,
  getPlaywrightTimeoutMs,
  requireEnvironmentUrl,
} from './src/common/config/environment';

requireEnvironmentUrl('RFB_CALCULATOR_BASE_URL');

/**
 * The Receita Federal SUT owns its lifecycle outside this repository.
 * Do not start the TributoLab API when exercising the external SUT.
 */
export default defineConfig({
  testDir: './tests/sut',
  fullyParallel: false,
  reporter: [['list'], ['html', { open: 'never' }]],
  timeout: getPlaywrightTimeoutMs(),
  retries: getPlaywrightRetries(),
});
