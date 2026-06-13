/**
 * Assert a required environment variable is present, throwing a clear error if not.
 *
 * Callers must pass the statically-referenced `process.env.X` value (not a dynamic
 * `process.env[name]` lookup) so Next.js can inline `NEXT_PUBLIC_*` vars at build time.
 */
export function requireEnv(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}
