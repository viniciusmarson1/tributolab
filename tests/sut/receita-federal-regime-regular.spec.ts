import { expect, test } from '@playwright/test';
import { findUnexpectedDifferences } from '../../src/official-calculator/comparison';
import { getOfficialCalculatorBaseUrl } from '../../src/official-calculator/official-calculator.config';
import { ReceitaFederalCalculatorClient } from '../support/api-clients/receita-federal-calculator.client';
import { readJsonFixture } from '../support/fixtures/json.fixture';

const baseUrl = getOfficialCalculatorBaseUrl();
const operation = readJsonFixture<Record<string, unknown>>('rfb-observability-operation.json');
const baseline = readJsonFixture<Record<string, unknown>>('rfb-observability-baseline.json');

test.describe('Receita Federal Regular Regime Calculator (SUT)', () => {
  test('RFB-REG-001 keeps the documented observability contract and regression baseline', async ({
    request,
  }) => {
    const client = new ReceitaFederalCalculatorClient(request, baseUrl);
    const response = await client.calculateWithObservability(operation);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');

    const actual: unknown = await response.json();
    expect(typeof actual).toBe('object');
    expect(actual).not.toBeNull();
    const differences = findUnexpectedDifferences(baseline, actual as Record<string, unknown>);
    expect(differences, JSON.stringify(differences, null, 2)).toEqual([]);
  });
});
