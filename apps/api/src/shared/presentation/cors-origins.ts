/**
 * Parses the `WEB_ORIGIN` allow-list.
 *
 * Comma-separated so one deployment can serve several front ends. Trailing
 * slashes are stripped because a browser's `Origin` header never carries one —
 * pasting `https://app.example.com/` into a hosting dashboard would otherwise
 * match nothing, with no error to explain why.
 */
export function parseAllowedOrigins(value: string): string[] {
  return value
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}
