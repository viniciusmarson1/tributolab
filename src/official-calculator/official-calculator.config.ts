import { requireEnvironmentUrl } from '../common/config/environment';

export const OFFICIAL_CALCULATOR_ENVIRONMENT_VARIABLE = 'RFB_CALCULATOR_BASE_URL';

export function getOfficialCalculatorBaseUrl(): string {
  return requireEnvironmentUrl(OFFICIAL_CALCULATOR_ENVIRONMENT_VARIABLE);
}
