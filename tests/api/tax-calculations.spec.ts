import { expect, test } from '@playwright/test';
import { expectBadRequest } from '../support/assertions/http-contract.assertions';
import { TributoLabApiClient } from '../support/api-clients/tributolab-api.client';
import { TaxCalculationRequestBuilder } from '../support/builders/tax-calculation-request.builder';
import { readJsonFixture } from '../support/fixtures/json.fixture';

interface ApiTaxCalculationFixtures {
  validRequest: { id: string; input: Record<string, unknown> };
  expectedCalculation: { scenarioId: string; expected: Record<string, unknown> };
  invalidRequests: ReadonlyArray<{
    id: string;
    name: string;
    changes?: Record<string, unknown>;
    payload?: Record<string, unknown>;
  }>;
}

const fixtures = readJsonFixture<ApiTaxCalculationFixtures>('api-tax-calculation-cases.json');
if (fixtures.expectedCalculation.scenarioId !== fixtures.validRequest.id) {
  throw new Error('The API expected result is not linked to its request scenario.');
}

test(`${fixtures.validRequest.id} POST /api/v1/tax-calculations returns the documented contract`, async ({
  request,
}) => {
  const client = new TributoLabApiClient(request);
  const response = await client.createTaxCalculation(fixtures.validRequest.input);

  expect(response.status()).toBe(201);
  const body: unknown = await response.json();
  expect(body).toEqual(fixtures.expectedCalculation.expected);
});

test.describe('invalid requests', () => {
  for (const scenario of fixtures.invalidRequests) {
    test(`${scenario.id} returns 400 for ${scenario.name}`, async ({ request }) => {
      const client = new TributoLabApiClient(request);
      const payload = scenario.payload
        ? scenario.payload
        : TaxCalculationRequestBuilder.from(fixtures.validRequest.input)
            .with(scenario.changes ?? {})
            .build();
      const response = await client.createTaxCalculation(payload);
      await expectBadRequest(response, '/api/v1/tax-calculations');
    });
  }
});
