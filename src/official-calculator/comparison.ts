export interface Difference {
  path: string;
  expected: unknown;
  actual: unknown;
}

/** Compares only the fields deliberately pinned in a regression baseline. */
export function findUnexpectedDifferences(
  expected: Record<string, unknown>,
  actual: Record<string, unknown>,
  path = '$',
): Difference[] {
  const differences: Difference[] = [];
  for (const [key, expectedValue] of Object.entries(expected)) {
    const currentPath = `${path}.${key}`;
    const actualValue = actual[key];
    if (isRecord(expectedValue) && isRecord(actualValue)) {
      differences.push(...findUnexpectedDifferences(expectedValue, actualValue, currentPath));
    } else if (Array.isArray(expectedValue) && Array.isArray(actualValue)) {
      expectedValue.forEach((value, index) => {
        const item = (actualValue as unknown[])[index];
        if (isRecord(value) && isRecord(item)) {
          differences.push(...findUnexpectedDifferences(value, item, `${currentPath}[${index}]`));
        } else if (value !== item) {
          differences.push({ path: `${currentPath}[${index}]`, expected: value, actual: item });
        }
      });
    } else if (expectedValue !== actualValue) {
      differences.push({ path: currentPath, expected: expectedValue, actual: actualValue });
    }
  }
  return differences;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
