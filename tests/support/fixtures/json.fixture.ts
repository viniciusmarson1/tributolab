import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export function readJsonFixture<T>(fileName: string): T {
  return JSON.parse(readFileSync(resolve(process.cwd(), 'tests/fixtures', fileName), 'utf-8')) as T;
}
