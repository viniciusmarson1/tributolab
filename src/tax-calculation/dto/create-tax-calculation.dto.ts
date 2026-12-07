import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDateString, IsInt, Matches, Max, Min } from 'class-validator';
import {
  MAX_OPERATION_VALUE_CENTS,
  MAX_RATE_BASIS_POINTS,
} from '../../tax-engine/tax-engine.types';

export class CreateTaxCalculationDto {
  @ApiProperty({ example: '2026-01-15', format: 'date' })
  @IsDateString({}, { message: 'operationDate must be a valid ISO 8601 date.' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'operationDate must use YYYY-MM-DD format.' })
  operationDate!: string;

  @ApiProperty({ example: 100000, description: 'Operation value in integer cents.' })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(MAX_OPERATION_VALUE_CENTS)
  operationValueInCents!: number;

  @ApiProperty({ example: 10, description: 'IBS rate in basis points (10 = 0.1%).' })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(MAX_RATE_BASIS_POINTS)
  ibsRateBasisPoints!: number;

  @ApiProperty({ example: 90, description: 'CBS rate in basis points (90 = 0.9%).' })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(MAX_RATE_BASIS_POINTS)
  cbsRateBasisPoints!: number;
}
