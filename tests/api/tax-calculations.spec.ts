import { expect, test } from '@playwright/test';

const validRequest = {
  operationDate: '2026-01-15',
  operationValueInCents: 100000,
  ibsRateBasisPoints: 10,
  cbsRateBasisPoints: 90,
};

test('POST /api/v1/tax-calculations returns the documented contract', async ({ request }) => {
  const response = await request.post('/api/v1/tax-calculations', { data: validRequest });

  expect(response.status()).toBe(201);
  const body: unknown = await response.json();
  expect(body).toEqual({
    calculationBaseInCents: 100000,
    ibsAmountInCents: 100,
    cbsAmountInCents: 900,
    totalTaxesInCents: 1000,
    totalOperationAmountInCents: 101000,
    ruleVersion: 'direct-rate-educational-v1',
    disclaimer: 'Educational simulation only; not an official fiscal assessment.',
  });
});

test.describe('invalid requests', () => {
  const invalidCases: ReadonlyArray<readonly [string, Record<string, unknown>]> = [
    ['negative monetary value', { ...validRequest, operationValueInCents: -1 }],
    ['negative rate', { ...validRequest, ibsRateBasisPoints: -1 }],
    ['rate above configured limit', { ...validRequest, cbsRateBasisPoints: 100001 }],
    ['non-numeric monetary value', { ...validRequest, operationValueInCents: 'abc' }],
    ['invalid date', { ...validRequest, operationDate: 'not-a-date' }],
    ['missing required field', { operationDate: '2026-01-15' }],
    ['unknown field', { ...validRequest, untrusted: true }],
  ];

  for (const [name, payload] of invalidCases) {
    test(`returns 400 for ${name}`, async ({ request }) => {
      const response = await request.post('/api/v1/tax-calculations', { data: payload });
      expect(response.status()).toBe(400);
      const body: unknown = await response.json();
      expect(body).toMatchObject({ statusCode: 400, error: 'Bad Request' });
      expect(body).toHaveProperty('message');
    });
  }
});
