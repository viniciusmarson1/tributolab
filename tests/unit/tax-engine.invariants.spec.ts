import { expect, test } from '@playwright/test';
import { TaxEngineService } from '../../src/tax-engine/tax-engine.service';
import {
  MAX_OPERATION_VALUE_CENTS,
  type TaxOperation,
} from '../../src/tax-engine/tax-engine.types';

const engine = new TaxEngineService();

const invariantOperations: readonly TaxOperation[] = [
  {
    operationDate: '2026-01-15',
    operationValueInCents: 0,
    ibsRateBasisPoints: 0,
    cbsRateBasisPoints: 0,
  },
  {
    operationDate: '2026-01-15',
    operationValueInCents: 1,
    ibsRateBasisPoints: 1,
    cbsRateBasisPoints: 1,
  },
  {
    operationDate: '2026-01-15',
    operationValueInCents: 999_999,
    ibsRateBasisPoints: 10,
    cbsRateBasisPoints: 90,
  },
  {
    operationDate: '2026-01-15',
    operationValueInCents: MAX_OPERATION_VALUE_CENTS,
    ibsRateBasisPoints: 100_000,
    cbsRateBasisPoints: 100_000,
  },
];

for (const operation of invariantOperations) {
  test(`preserves financial invariants for ${operation.operationValueInCents} cents`, () => {
    const originalOperation = { ...operation };
    const result = engine.calculate(operation);

    expect(result.calculationBaseInCents).toBe(operation.operationValueInCents);
    expect(result.totalTaxesInCents).toBe(result.ibsAmountInCents + result.cbsAmountInCents);
    expect(result.totalOperationAmountInCents).toBe(
      result.calculationBaseInCents + result.totalTaxesInCents,
    );
    expect(result.ibsAmountInCents).toBeGreaterThanOrEqual(0);
    expect(result.cbsAmountInCents).toBeGreaterThanOrEqual(0);
    expect(operation).toEqual(originalOperation);
    expect(engine.calculate(operation)).toEqual(result);
  });
}

test('rejects an operation value above the supported upper boundary', () => {
  expect(() =>
    engine.calculate({
      operationDate: '2026-01-15',
      operationValueInCents: MAX_OPERATION_VALUE_CENTS + 1,
      ibsRateBasisPoints: 0,
      cbsRateBasisPoints: 0,
    }),
  ).toThrow('operationValueInCents exceeds the supported calculation limit.');
});
