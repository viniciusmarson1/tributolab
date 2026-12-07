import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

interface ApiTaxCalculationFixtures {
  validRequest: Record<string, unknown>;
  expectedCalculation: Record<string, unknown>;
  invalidRequests: ReadonlyArray<{ name: string; payload: Record<string, unknown> }>;
}

const fixtures = JSON.parse(
  readFileSync(resolve(process.cwd(), 'tests/fixtures/api-tax-calculation-cases.json'), 'utf-8'),
) as ApiTaxCalculationFixtures;

test('POST /api/v1/tax-calculations returns the documented contract', async ({ request }) => {
  const response = await request.post('/api/v1/tax-calculations', { data: fixtures.validRequest });

  expect(response.status()).toBe(201);
  const body: unknown = await response.json();
  expect(body).toEqual(fixtures.expectedCalculation);
});

test.describe('invalid requests', () => {
  for (const { name, payload } of fixtures.invalidRequests) {
    test(`returns 400 for ${name}`, async ({ request }) => {
      const response = await request.post('/api/v1/tax-calculations', { data: payload });
      expect(response.status()).toBe(400);
      const body: unknown = await response.json();
      expect(body).toMatchObject({
        statusCode: 400,
        error: 'Bad Request',
        path: '/api/v1/tax-calculations',
      });
      expect(body).toHaveProperty('message');
      expect(body).toHaveProperty('timestamp');
    });
  }
});
