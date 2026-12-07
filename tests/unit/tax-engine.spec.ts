import { expect, test } from '@playwright/test';
import { TaxEngineService } from '../../src/tax-engine/tax-engine.service';
import type { TaxCalculationResult, TaxOperation } from '../../src/tax-engine/tax-engine.types';
import { readJsonFixture } from '../support/fixtures/json.fixture';

const engine = new TaxEngineService();
interface TaxFixture {
  id: string;
  name: string;
  input: TaxOperation;
}
interface ExpectedResult {
  scenarioId: string;
  expected: TaxCalculationResult;
}
const fixture = readJsonFixture<{ inputs: TaxFixture[]; expectedResults: ExpectedResult[] }>(
  'tax-calculation-cases.json',
);
const expectedById = new Map(
  fixture.expectedResults.map((result) => [result.scenarioId, result.expected]),
);

for (const scenario of fixture.inputs) {
  test(`${scenario.id} calculates ${scenario.name}`, () => {
    const expected = expectedById.get(scenario.id);
    if (!expected) throw new Error(`Missing expected result for ${scenario.id}.`);
    expect(engine.calculate(scenario.input)).toEqual(expected);
  });
}

test('rejects negative and invalid rates', () => {
  expect(() =>
    engine.calculate({
      operationDate: '2026-01-15',
      operationValueInCents: -1,
      ibsRateBasisPoints: 0,
      cbsRateBasisPoints: 0,
    }),
  ).toThrow(RangeError);
  expect(() =>
    engine.calculate({
      operationDate: '2026-01-15',
      operationValueInCents: 1,
      ibsRateBasisPoints: 100_001,
      cbsRateBasisPoints: 0,
    }),
  ).toThrow(RangeError);
  expect(() =>
    engine.calculate({
      operationDate: 'not-a-date',
      operationValueInCents: 1,
      ibsRateBasisPoints: 0,
      cbsRateBasisPoints: 0,
    }),
  ).toThrow('operationDate must be a valid ISO date in YYYY-MM-DD format.');
});
