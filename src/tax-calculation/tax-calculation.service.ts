import { Injectable } from '@nestjs/common';
import { TaxEngineService } from '../tax-engine/tax-engine.service';
import { TaxRulesService } from '../tax-rules/tax-rules.service';
import { CreateTaxCalculationDto } from './dto/create-tax-calculation.dto';
import { TaxCalculationResponseDto } from './dto/tax-calculation-response.dto';

@Injectable()
export class TaxCalculationService {
  constructor(
    private readonly engine: TaxEngineService,
    private readonly rules: TaxRulesService,
  ) {}

  calculate(input: CreateTaxCalculationDto): TaxCalculationResponseDto {
    return TaxCalculationResponseDto.from(this.engine.calculate(input), this.rules.getActiveRule());
  }
}
