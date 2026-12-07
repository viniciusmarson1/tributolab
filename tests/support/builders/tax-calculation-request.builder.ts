/** Builds independent API payloads from the approved educational calculation scenario. */
export class TaxCalculationRequestBuilder {
  private constructor(private readonly payload: Record<string, unknown>) {}

  static from(payload: Record<string, unknown>): TaxCalculationRequestBuilder {
    return new TaxCalculationRequestBuilder({ ...payload });
  }

  with(changes: Record<string, unknown>): TaxCalculationRequestBuilder {
    return new TaxCalculationRequestBuilder({ ...this.payload, ...changes });
  }

  build(): Record<string, unknown> {
    return { ...this.payload };
  }
}
