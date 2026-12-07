import { expect, test } from '@playwright/test';
import { getOfficialCalculatorBaseUrl } from '../../src/official-calculator/official-calculator.config';
import { asRecord } from '../support/assertions/http-contract.assertions';
import { ReceitaFederalCalculatorClient } from '../support/api-clients/receita-federal-calculator.client';
import { readJsonFixture } from '../support/fixtures/json.fixture';

const baseUrl = getOfficialCalculatorBaseUrl();
const observabilityOperation = readJsonFixture<Record<string, unknown>>(
  'rfb-observability-operation.json',
);
const unifiedBase2027 = readJsonFixture<Record<string, unknown>>('rfb-unified-base-2027.json');

test.describe('Receita Federal API contracts and documented scenarios (SUT)', () => {
  test('RFB-CON-001 rejects the entire regular-regime operation when one item is inconsistent', async ({
    request,
  }) => {
    const client = new ReceitaFederalCalculatorClient(request, baseUrl);
    const response = await client.calculateRegularRegime(observabilityOperation);

    expect(response.status()).toBe(422);
    const body: unknown = await response.json();
    expect(body).toMatchObject({
      status: 422,
      instance: '/api/calculadora/regime-geral',
    });
  });

  test('RFB-CON-002 returns the documented description for observability error REG-011', async ({
    request,
  }) => {
    const client = new ReceitaFederalCalculatorClient(request, baseUrl);
    const response = await client.getError('REG-011');

    expect(response.status()).toBe(200);
    const body = asRecord(await response.json());
    expect(body.codigo).toBe('REG-011');
    expect(typeof body.titulo).toBe('string');
    expect(typeof body.descricao).toBe('string');
  });

  test('RFB-CON-003 returns CBS/IBS classifications with the documented date parameter', async ({
    request,
  }) => {
    const client = new ReceitaFederalCalculatorClient(request, baseUrl);
    const response = await client.getCbsIbsClassifications('2026-01-01');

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

  test('RFB-CON-004 rejects an open-data classification request without its required date', async ({
    request,
  }) => {
    const client = new ReceitaFederalCalculatorClient(request, baseUrl);
    const response = await client.getCbsIbsClassifications();

    expect(response.status()).toBe(400);
    const body: unknown = await response.json();
    expect(body).toMatchObject({ status: 400, title: 'Bad Request' });
  });

  test('RFB-CON-005 returns documented selective-tax metadata for NCM 22030000', async ({
    request,
  }) => {
    const client = new ReceitaFederalCalculatorClient(request, baseUrl);
    const response = await client.getNcm('22030000', '2027-01-01');

    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({
      tributadoPeloImpostoSeletivo: true,
      temAliquotaAdValorem: true,
      temAliquotaAdRem: false,
    });
  });

  test('RFB-CON-006 calculates the documented 2027 unified base scenario', async ({ request }) => {
    const client = new ReceitaFederalCalculatorClient(request, baseUrl);
    const response = await client.calculateUnifiedBase(unifiedBase2027);

    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({
      baseRG: 870,
      baseIS: 840,
      baseSN: 1060,
    });
  });
});
