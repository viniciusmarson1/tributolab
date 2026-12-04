export interface TaxRuleVersion {
  version: string;
  validFrom: string;
  validTo: string | null;
  calculationMethod: 'direct-rate-educational';
  disclaimer: string;
}

const DIRECT_RATE_EDUCATIONAL_RULE: TaxRuleVersion = {
  version: 'direct-rate-educational-v1',
  validFrom: '2026-01-01',
  validTo: null,
  calculationMethod: 'direct-rate-educational',
  disclaimer: 'Educational simulation only; not an official fiscal assessment.',
};

export class TaxRulesService {
  getActiveRule(): TaxRuleVersion {
    return DIRECT_RATE_EDUCATIONAL_RULE;
  }
}
