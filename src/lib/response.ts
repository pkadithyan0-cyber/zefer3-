/** Extracts array payloads commonly used by Apps Script JSON responses. */
export function responseRows<T>(payload: unknown, keys: string[]): T[] | null {
  if (Array.isArray(payload)) return payload as T[];
  if (!payload || typeof payload !== 'object') return null;
  const record = payload as Record<string, unknown>;
  for (const key of keys) {
    const value = record[key];
    if (Array.isArray(value)) return value as T[];
    if (value && typeof value === 'object') {
      const nested = responseRows<T>(value, keys);
      if (nested) return nested;
    }
  }
  return null;
}
