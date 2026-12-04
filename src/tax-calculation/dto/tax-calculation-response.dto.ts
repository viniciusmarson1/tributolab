import { ApiProperty } from '@nestjs/swagger';
import type { TaxRuleVersion } from '../../tax-rules/tax-rules.service';
import type { TaxCalculationResult } from '../../tax-engine/tax-engine.types';

export class TaxCalculationResponseDto implements TaxCalculationResult {
  @ApiProperty({ example: 100000 }) calculationBaseInCents!: number;
  @ApiProperty({ example: 100 }) ibsAmountInCents!: number;
  @ApiProperty({ example: 900 }) cbsAmountInCents!: number;
  @ApiProperty({ example: 1000 }) totalTaxesInCents!: number;
  @ApiProperty({ example: 101000 }) totalOperationAmountInCents!: number;
  @ApiProperty({ example: 'direct-rate-educational-v1' }) ruleVersion!: string;
  @ApiProperty({ example: 'Educational simulation only; not an official fiscal assessment.' })
  disclaimer!: string;

  static from(result: TaxCalculationResult, rule: TaxRuleVersion): TaxCalculationResponseDto {
    return { ...result, ruleVersion: rule.version, disclaimer: rule.disclaimer };
  }
}
