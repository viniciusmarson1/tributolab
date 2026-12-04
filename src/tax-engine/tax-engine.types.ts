export const BASIS_POINTS_PER_HUNDRED_PERCENT = 10_000;
export const MAX_RATE_BASIS_POINTS = 100_000;
export const MAX_OPERATION_VALUE_CENTS = Math.floor(Number.MAX_SAFE_INTEGER / 21);

export interface TaxOperation {
  operationDate: string;
  operationValueInCents: number;
  ibsRateBasisPoints: number;
  cbsRateBasisPoints: number;
}

export interface TaxCalculationResult {
  calculationBaseInCents: number;
  ibsAmountInCents: number;
  cbsAmountInCents: number;
  totalTaxesInCents: number;
  totalOperationAmountInCents: number;
}
