import type { APIRequestContext, APIResponse } from '@playwright/test';

/**
 * Playwright client for documented endpoints of the Receita Federal calculator.
 * It intentionally exposes only operations exercised by the QA scenarios.
 */
export class ReceitaFederalCalculatorClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly baseUrl: string,
  ) {}

  calculateRegularRegime(operation: Record<string, unknown>): Promise<APIResponse> {
    return this.post('/regime-geral', operation);
  }

  calculateWithObservability(operation: Record<string, unknown>): Promise<APIResponse> {
    return this.post('/observabilidade/regime-geral', operation);
  }

  getError(code: string): Promise<APIResponse> {
    return this.get(`/observabilidade/erros?codigo=${encodeURIComponent(code)}`);
  }

  getCbsIbsClassifications(date?: string): Promise<APIResponse> {
    const query = date ? `?data=${encodeURIComponent(date)}` : '';
    return this.get(`/dados-abertos/classificacoes-tributarias/cbs-ibs${query}`);
  }

  getNcm(ncm: string, date: string): Promise<APIResponse> {
    return this.get(
      `/dados-abertos/ncm?ncm=${encodeURIComponent(ncm)}&data=${encodeURIComponent(date)}`,
    );
  }

  calculateUnifiedBase(operation: Record<string, unknown>): Promise<APIResponse> {
    return this.post('/base-calculo/base-calculo-unificada', operation);
  }

  private get(path: string): Promise<APIResponse> {
    return this.request.get(this.url(path));
  }

  private post(path: string, data: Record<string, unknown>): Promise<APIResponse> {
    return this.request.post(this.url(path), { data });
  }

  private url(path: string): string {
    return `${this.baseUrl.replace(/\/$/, '')}${path}`;
  }
}
