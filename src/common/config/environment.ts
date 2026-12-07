import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const environmentFile = resolve(process.cwd(), '.env');
if (existsSync(environmentFile)) {
  process.loadEnvFile(environmentFile);
}

const DEFAULT_LOCAL_API_PORT = 3000;
const DEFAULT_TEST_API_PORT = 3101;
const DEFAULT_PLAYWRIGHT_TIMEOUT_MS = 30_000;
const DEFAULT_PLAYWRIGHT_RETRIES = 0;

export function getApplicationPort(): number {
  return readPositiveInteger('PORT', DEFAULT_LOCAL_API_PORT);
}

export function getPlaywrightTimeoutMs(): number {
  return readPositiveInteger('PLAYWRIGHT_TIMEOUT_MS', DEFAULT_PLAYWRIGHT_TIMEOUT_MS);
}

export function getPlaywrightRetries(): number {
  return readNonNegativeInteger('PLAYWRIGHT_RETRIES', DEFAULT_PLAYWRIGHT_RETRIES);
}

export function getTributoLabTestBaseUrl(): string {
  const fallback = `http://127.0.0.1:${readPositiveInteger(
    'TRIBUTOLAB_TEST_PORT',
    DEFAULT_TEST_API_PORT,
  )}`;
  return readUrl('TRIBUTOLAB_API_BASE_URL', fallback);
}

export function requireEnvironmentUrl(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`${name} is required for this command. See .env.example for configuration.`);
  }
  return parseUrl(name, value);
}

function readPositiveInteger(name: string, fallback: number): number {
  const value = process.env[name]?.trim();
  if (!value) {
    return fallback;
  }
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw new Error(`${name} must be a positive integer.`);
  }
  return parsed;
}

function readNonNegativeInteger(name: string, fallback: number): number {
  const value = process.env[name]?.trim();
  if (!value) {
    return fallback;
  }
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 0) {
    throw new Error(`${name} must be a non-negative integer.`);
  }
  return parsed;
}

function readUrl(name: string, fallback: string): string {
  return parseUrl(name, process.env[name]?.trim() || fallback);
}

function parseUrl(name: string, value: string): string {
  if (!URL.canParse(value)) {
    throw new Error(`${name} must be an absolute URL.`);
  }
  return value.replace(/\/$/, '');
}
