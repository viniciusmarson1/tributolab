import { expect, test } from '@playwright/test';
import { findUnexpectedDifferences } from '../../src/official-calculator/comparison';
import { OfficialCalculatorAdapter } from '../../src/official-calculator/official-calculator.adapter';

test('official-calculator adapter uses the documented observability endpoint', async () => {
  let requestUrl = '';
  const adapter = new OfficialCalculatorAdapter({
    baseUrl: 'http://localhost:8080/api/calculadora/',
    fetchImplementation: (input) => {
      requestUrl =
        input instanceof URL ? input.href : typeof input === 'string' ? input : input.url;
      return Promise.resolve(new Response('{}', { status: 200 }));
    },
  });

  await adapter.calculateWithObservability({ itens: [] });
  expect(requestUrl).toBe('http://localhost:8080/api/calculadora/observabilidade/regime-geral');
});

test('reports only differences from the selected regression baseline fields', () => {
  expect(
    findUnexpectedDifferences({ total: { value: '10.00' } }, { total: { value: '11.00' } }),
  ).toEqual([{ path: '$.total.value', expected: '10.00', actual: '11.00' }]);
});
