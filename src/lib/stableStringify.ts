/**
 * Deterministic JSON: object keys are sorted recursively, so two payloads with the same content
 * always produce the same string. Used to compare idempotent request payloads (R-API-06).
 */
export function stableStringify(value: unknown): string {
  return JSON.stringify(normalise(value));
}

function normalise(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(normalise);
  if (value !== null && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, item]) => item !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([key, item]) => [key, normalise(item)] as const);
    return Object.fromEntries(entries);
  }
  return value;
}
