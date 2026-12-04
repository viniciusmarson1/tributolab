import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBadRequestResponse, ApiCreatedResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { TaxCalculationService } from './tax-calculation.service';
import { CreateTaxCalculationDto } from './dto/create-tax-calculation.dto';
import { TaxCalculationResponseDto } from './dto/tax-calculation-response.dto';

@ApiTags('Tax calculations')
@Controller('api/v1/tax-calculations')
export class TaxCalculationController {
  constructor(private readonly calculationService: TaxCalculationService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Calculate educational direct IBS and CBS amounts' })
  @ApiCreatedResponse({ type: TaxCalculationResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid calculation request.' })
  calculate(@Body() input: CreateTaxCalculationDto): TaxCalculationResponseDto {
    return this.calculationService.calculate(input);
  }
}
