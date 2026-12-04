import { defineConfig } from '@playwright/test';

/**
 * The Receita Federal SUT owns its lifecycle outside this repository.
 * Do not start the TributoLab API when exercising the external SUT.
 */
export default defineConfig({
  testDir: './tests/sut',
  fullyParallel: false,
  reporter: [['list'], ['html', { open: 'never' }]],
});
