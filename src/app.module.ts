import { Module } from '@nestjs/common';
import { TaxCalculationController } from './tax-calculation/tax-calculation.controller';
import { TaxCalculationService } from './tax-calculation/tax-calculation.service';
import { TaxEngineService } from './tax-engine/tax-engine.service';
import { TaxRulesService } from './tax-rules/tax-rules.service';

@Module({
  controllers: [TaxCalculationController],
  providers: [TaxCalculationService, TaxEngineService, TaxRulesService],
})
export class AppModule {}
