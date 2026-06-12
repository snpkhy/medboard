/** Extract a user-presentable message from a graphql-request / generic error. */
export function getErrorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  const gqlMessage = (err as { response?: { errors?: { message?: string }[] } })?.response
    ?.errors?.[0]?.message;
  if (gqlMessage) return gqlMessage;
  if (err instanceof Error && err.message && !err.message.includes('fetch')) return err.message;
  return fallback;
}
