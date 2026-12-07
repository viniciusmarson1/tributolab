import {
  BASIS_POINTS_PER_HUNDRED_PERCENT,
  MAX_OPERATION_VALUE_CENTS,
  MAX_RATE_BASIS_POINTS,
  type TaxCalculationResult,
  type TaxOperation,
} from './tax-engine.types';

/**
 * Educational direct-rate calculator. It is not an official fiscal assessment.
 * Monetary amounts are integer cents; intermediate arithmetic uses bigint.
 */
export class TaxEngineService {
  calculate(operation: TaxOperation): TaxCalculationResult {
    this.assertValidOperation(operation);

    const base = BigInt(operation.operationValueInCents);
    const ibs = this.calculateRate(base, operation.ibsRateBasisPoints);
    const cbs = this.calculateRate(base, operation.cbsRateBasisPoints);
    const totalTaxes = ibs + cbs;

    return {
      calculationBaseInCents: operation.operationValueInCents,
      ibsAmountInCents: this.toSafeNumber(ibs),
      cbsAmountInCents: this.toSafeNumber(cbs),
      totalTaxesInCents: this.toSafeNumber(totalTaxes),
      totalOperationAmountInCents: this.toSafeNumber(base + totalTaxes),
    };
  }

  private calculateRate(baseInCents: bigint, rateBasisPoints: number): bigint {
    const numerator = baseInCents * BigInt(rateBasisPoints);
    // Positive values use half-up rounding: e.g. 0.5 cent becomes 1 cent.
    return (
      (numerator + BigInt(BASIS_POINTS_PER_HUNDRED_PERCENT / 2)) /
      BigInt(BASIS_POINTS_PER_HUNDRED_PERCENT)
    );
  }

  private assertValidOperation(operation: TaxOperation): void {
    if (!isValidIsoDate(operation.operationDate)) {
      throw new RangeError('operationDate must be a valid ISO date in YYYY-MM-DD format.');
    }
    if (
      !Number.isSafeInteger(operation.operationValueInCents) ||
      operation.operationValueInCents < 0
    ) {
      throw new RangeError('operationValueInCents must be a non-negative safe integer.');
    }
    if (operation.operationValueInCents > MAX_OPERATION_VALUE_CENTS) {
      throw new RangeError('operationValueInCents exceeds the supported calculation limit.');
    }
    for (const rate of [operation.ibsRateBasisPoints, operation.cbsRateBasisPoints]) {
      if (!Number.isSafeInteger(rate) || rate < 0 || rate > MAX_RATE_BASIS_POINTS) {
        throw new RangeError(
          `Rate must be an integer from 0 to ${MAX_RATE_BASIS_POINTS} basis points.`,
        );
      }
    }
  }

  private toSafeNumber(value: bigint): number {
    if (value > BigInt(Number.MAX_SAFE_INTEGER)) {
      throw new RangeError('Calculated monetary amount exceeds the supported limit.');
    }
    return Number(value);
  }
}

function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}
