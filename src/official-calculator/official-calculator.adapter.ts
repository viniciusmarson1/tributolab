/**
 * HTTP boundary for the Receita Federal Regular Regime Calculator.
 * Contract source: https://github.com/ReceitaFederal/calculadora-rtc-regime-regular
 */
export interface OfficialCalculatorAdapterOptions {
  baseUrl: string;
  fetchImplementation?: typeof fetch;
}

export class OfficialCalculatorAdapter {
  private readonly fetchImplementation: typeof fetch;

  constructor(private readonly options: OfficialCalculatorAdapterOptions) {
    this.fetchImplementation = options.fetchImplementation ?? fetch;
  }

  /** Calls the documented POST /api/calculadora/regime-geral endpoint. */
  async calculateRegularRegime(operation: unknown): Promise<Response> {
    return this.post('/regime-geral', operation);
  }

  /** Calls the documented POST /api/calculadora/observabilidade/regime-geral endpoint. */
  async calculateWithObservability(operation: unknown): Promise<Response> {
    return this.post('/observabilidade/regime-geral', operation);
  }

  private async post(path: string, body: unknown): Promise<Response> {
    return this.fetchImplementation(`${this.options.baseUrl.replace(/\/$/, '')}${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
  }
}
