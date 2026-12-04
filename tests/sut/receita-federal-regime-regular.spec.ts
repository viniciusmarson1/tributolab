import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';
import { findUnexpectedDifferences } from '../../src/official-calculator/comparison';
import { getOfficialCalculatorBaseUrl } from '../../src/official-calculator/official-calculator.config';

const baseUrl = getOfficialCalculatorBaseUrl();
const operation = JSON.parse(
  readFileSync(resolve(process.cwd(), 'tests/fixtures/rfb-observability-operation.json'), 'utf-8'),
) as Record<string, unknown>;
const baseline = JSON.parse(
  readFileSync(resolve(process.cwd(), 'tests/fixtures/rfb-observability-baseline.json'), 'utf-8'),
) as Record<string, unknown>;

test.describe('Receita Federal Regular Regime Calculator (SUT)', () => {
  test.skip(!baseUrl, 'Set RFB_CALCULATOR_BASE_URL after starting the official calculator.');

  test('keeps the documented observability contract and regression baseline', async ({
    request,
  }) => {
    const response = await request.post(`${baseUrl}/observabilidade/regime-geral`, {
      data: operation,
    });
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');

    const actual: unknown = await response.json();
    expect(typeof actual).toBe('object');
    expect(actual).not.toBeNull();
    const differences = findUnexpectedDifferences(baseline, actual as Record<string, unknown>);
    expect(differences, JSON.stringify(differences, null, 2)).toEqual([]);
  });
});
