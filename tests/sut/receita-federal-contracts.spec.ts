import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';
import { getOfficialCalculatorBaseUrl } from '../../src/official-calculator/official-calculator.config';

const baseUrl = getOfficialCalculatorBaseUrl();
const observabilityOperation = readFixture('rfb-observability-operation.json');
const unifiedBase2027 = readFixture('rfb-unified-base-2027.json');

test.describe('Receita Federal API contracts and documented scenarios (SUT)', () => {
  test.skip(!baseUrl, 'Set RFB_CALCULATOR_BASE_URL after starting the official calculator.');

  test('rejects the entire regular-regime operation when one item is inconsistent', async ({
    request,
  }) => {
    const response = await request.post(`${baseUrl}/regime-geral`, {
      data: observabilityOperation,
    });

    expect(response.status()).toBe(422);
    const body: unknown = await response.json();
    expect(body).toMatchObject({
      status: 422,
      instance: '/api/calculadora/regime-geral',
    });
  });

  test('returns the documented description for observability error REG-011', async ({
    request,
  }) => {
    const response = await request.get(`${baseUrl}/observabilidade/erros?codigo=REG-011`);

    expect(response.status()).toBe(200);
    const body = asRecord(await response.json());
    expect(body.codigo).toBe('REG-011');
    expect(typeof body.titulo).toBe('string');
    expect(typeof body.descricao).toBe('string');
  });

  test('returns CBS/IBS classifications with the documented date parameter', async ({
    request,
  }) => {
    const response = await request.get(
      `${baseUrl}/dados-abertos/classificacoes-tributarias/cbs-ibs?data=2026-01-01`,
    );

    expect(response.status()).toBe(200);
    const classifications: unknown = await response.json();
    expect(Array.isArray(classifications)).toBe(true);
    const basicBasket = (classifications as unknown[])
      .map(asRecord)
      .find((classification) => classification.codigo === '200003');
    expect(basicBasket).toMatchObject({
      codigo: '200003',
      percentualReducaoCbs: 100,
      percentualReducaoIbsUf: 100,
      percentualReducaoIbsMun: 100,
    });
  });

  test('rejects an open-data classification request without its required date', async ({
    request,
  }) => {
    const response = await request.get(
      `${baseUrl}/dados-abertos/classificacoes-tributarias/cbs-ibs`,
    );

    expect(response.status()).toBe(400);
    const body: unknown = await response.json();
    expect(body).toMatchObject({ status: 400, title: 'Bad Request' });
  });

  test('returns documented selective-tax metadata for NCM 22030000', async ({ request }) => {
    const response = await request.get(`${baseUrl}/dados-abertos/ncm?ncm=22030000&data=2027-01-01`);

    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({
      tributadoPeloImpostoSeletivo: true,
      temAliquotaAdValorem: true,
      temAliquotaAdRem: false,
    });
  });

  test('calculates the documented 2027 unified base scenario', async ({ request }) => {
    const response = await request.post(`${baseUrl}/base-calculo/base-calculo-unificada`, {
      data: unifiedBase2027,
    });

    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({
      baseRG: 870,
      baseIS: 840,
      baseSN: 1060,
    });
  });
});

function readFixture(fileName: string): Record<string, unknown> {
  return asRecord(
    JSON.parse(readFileSync(resolve(process.cwd(), 'tests/fixtures', fileName), 'utf-8')),
  );
}

function asRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new TypeError('Expected a JSON object.');
  }
  return value as Record<string, unknown>;
}
