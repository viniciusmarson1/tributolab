import { expect, type APIResponse } from '@playwright/test';

export async function expectBadRequest(
  response: APIResponse,
  path: string,
): Promise<Record<string, unknown>> {
  expect(response.status()).toBe(400);
  const body = asRecord(await response.json());
  expect(body).toMatchObject({ statusCode: 400, error: 'Bad Request', path });
  expect(body).toHaveProperty('message');
  expect(body).toHaveProperty('timestamp');
  return body;
}

export function asRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new TypeError('Expected a JSON object.');
  }
  return value as Record<string, unknown>;
}
