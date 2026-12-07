import type { APIRequestContext, APIResponse } from '@playwright/test';

/** Playwright client for the TributoLab educational API contract. */
export class TributoLabApiClient {
  constructor(private readonly request: APIRequestContext) {}

  createTaxCalculation(payload: Record<string, unknown>): Promise<APIResponse> {
    return this.request.post('/api/v1/tax-calculations', { data: payload });
  }
}
