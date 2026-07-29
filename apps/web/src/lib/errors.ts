// Low-level / infrastructure error text ("fetch failed", "ECONNREFUSED",
// "Received status code 500", Prisma errors, stack traces) is meaningless to an
// end user and can leak internals. When a message looks technical we drop it and
// show the caller's friendly, localized fallback instead. GraphQL business
// errors (e.g. "Email already in use") are still surfaced as-is.
// Authorization failures are included deliberately: Nest emits bare English
// strings like "Forbidden resource" / "Unauthorized", which are neither
// localized nor meaningful to a user, so they must not be surfaced verbatim.
const TECHNICAL_MESSAGE =
  /(fetch|network|econn|socket hang|timed? ?out|prisma|internal server error|status code [45]\d\d|\b[45]\d\d\b|cors|json|graphql-request|<html|cannot read prop|undefined is not|is not a function|forbidden|unauthori[sz]ed|access denied|not authori[sz]ed)/i;

/**
 * Matching on message text alone is whack-a-mole: the guard's real reply is
 * "No sb-access-token cookie found", which reads as plain English and slipped
 * straight through to the UI. The GraphQL error code is the reliable signal, so
 * these classes always fall back regardless of wording.
 */
const OPAQUE_CODES = new Set(['UNAUTHENTICATED', 'FORBIDDEN', 'INTERNAL_SERVER_ERROR']);

interface GraphQLErrorShape {
  message?: string;
  extensions?: { code?: unknown };
}

export function getErrorMessage(
  err: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  const gqlError = (err as { response?: { errors?: GraphQLErrorShape[] } })?.response?.errors?.[0];

  const code = gqlError?.extensions?.code;
  if (typeof code === 'string' && OPAQUE_CODES.has(code.toUpperCase())) return fallback;

  const gqlMessage = gqlError?.message;
  if (gqlMessage && !TECHNICAL_MESSAGE.test(gqlMessage)) return gqlMessage;

  if (err instanceof Error && err.message && !TECHNICAL_MESSAGE.test(err.message)) {
    return err.message;
  }

  return fallback;
}
