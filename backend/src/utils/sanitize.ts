/**
 * Sanitizes plain-text user inputs by stripping control characters and trimming whitespace.
 */
export function sanitizeText(value: string): string {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim();
}

export function sanitizeOptionalText(value?: string | null): string | null {
  if (value === undefined || value === null) return null;
  const cleaned = sanitizeText(value);
  return cleaned.length > 0 ? cleaned : null;
}

export function sanitizeStringArray(values: string[]): string[] {
  return Array.from(new Set(values.map(sanitizeText).filter((item) => item.length > 0)));
}
