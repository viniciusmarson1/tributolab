import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { TaxEngineService } from '../../src/tax-engine/tax-engine.service';
import type { TaxCalculationResult, TaxOperation } from '../../src/tax-engine/tax-engine.types';

const engine = new TaxEngineService();
interface TaxFixture {
  name: string;
  input: TaxOperation;
  expected: TaxCalculationResult;
}
const cases = JSON.parse(
  readFileSync(resolve(process.cwd(), 'tests/fixtures/tax-calculation-cases.json'), 'utf-8'),
) as TaxFixture[];

for (const scenario of cases) {
  test(`calculates ${scenario.name}`, () => {
    expect(engine.calculate(scenario.input)).toEqual(scenario.expected);
  });
}

test('rounds values below half a cent down', () => {
  expect(
    engine.calculate({
      operationDate: '2026-01-15',
      operationValueInCents: 4,
      ibsRateBasisPoints: 1000,
      cbsRateBasisPoints: 0,
    }).ibsAmountInCents,
  ).toBe(0);
});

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
