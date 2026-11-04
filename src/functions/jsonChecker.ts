export function safeParseJSON(value: unknown): { isJSON: boolean; parsed?: any; raw: string } {
  if (typeof value !== 'string') {
    return { isJSON: false, raw: String(value) };
  }

  try {
    const parsed = JSON.parse(value);
    return { isJSON: true, parsed, raw: value };
  } catch {
    return { isJSON: false, raw: value };
  }
}