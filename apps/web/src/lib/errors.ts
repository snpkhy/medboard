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

export function getErrorMessage(
  err: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  const gqlMessage = (err as { response?: { errors?: { message?: string }[] } })?.response
    ?.errors?.[0]?.message;
  if (gqlMessage && !TECHNICAL_MESSAGE.test(gqlMessage)) return gqlMessage;

  if (err instanceof Error && err.message && !TECHNICAL_MESSAGE.test(err.message)) {
    return err.message;
  }

  return fallback;
}
