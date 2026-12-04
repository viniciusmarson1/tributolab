export const OFFICIAL_CALCULATOR_ENVIRONMENT_VARIABLE = 'RFB_CALCULATOR_BASE_URL';
export const OFFICIAL_CALCULATOR_DEFAULT_BASE_URL = 'http://localhost:8080/api/calculadora';

export function getOfficialCalculatorBaseUrl(): string | undefined {
  const value = process.env[OFFICIAL_CALCULATOR_ENVIRONMENT_VARIABLE]?.trim();
  return value && URL.canParse(value) ? value.replace(/\/$/, '') : undefined;
}
