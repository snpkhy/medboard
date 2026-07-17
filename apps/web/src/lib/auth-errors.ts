// Supabase Auth surfaces low-level, developer-facing strings ("Invalid login
// credentials", "AuthApiError: ...", raw rate-limit text). Showing those to a
// clinician trying to sign in is confusing. This module maps a Supabase auth
// error onto a stable i18n key under `authErrors.*`, so the UI can render a
// clear, localized, actionable message instead.
//
// Matching prefers the machine-readable `error.code` (stable across Supabase
// releases); it falls back to case-insensitive message matching for older
// SDKs or errors that arrive without a code.

/** Minimal shape we read from a Supabase AuthError (or any thrown value). */
interface AuthErrorLike {
  code?: string;
  status?: number;
  message?: string;
  name?: string;
}

export type AuthErrorKey =
  | 'authErrors.invalidCredentials'
  | 'authErrors.emailNotConfirmed'
  | 'authErrors.emailExists'
  | 'authErrors.weakPassword'
  | 'authErrors.invalidEmail'
  | 'authErrors.rateLimited'
  | 'authErrors.emailSendRateLimited'
  | 'authErrors.samePassword'
  | 'authErrors.expiredLink'
  | 'authErrors.sessionMissing'
  | 'authErrors.network'
  | 'authErrors.generic';

// Supabase GoTrue error codes → i18n key. This is the primary, most reliable map.
const CODE_MAP: Record<string, AuthErrorKey> = {
  invalid_credentials: 'authErrors.invalidCredentials',
  email_not_confirmed: 'authErrors.emailNotConfirmed',
  user_already_exists: 'authErrors.emailExists',
  email_exists: 'authErrors.emailExists',
  user_already_registered: 'authErrors.emailExists',
  weak_password: 'authErrors.weakPassword',
  email_address_invalid: 'authErrors.invalidEmail',
  validation_failed: 'authErrors.invalidEmail',
  over_request_rate_limit: 'authErrors.rateLimited',
  over_email_send_rate_limit: 'authErrors.emailSendRateLimited',
  same_password: 'authErrors.samePassword',
  otp_expired: 'authErrors.expiredLink',
  flow_state_expired: 'authErrors.expiredLink',
  session_not_found: 'authErrors.sessionMissing',
  session_expired: 'authErrors.sessionMissing',
};

// Ordered substring rules for errors that arrive without a usable `code`.
// First match wins, so put the most specific patterns first.
const MESSAGE_RULES: ReadonlyArray<readonly [RegExp, AuthErrorKey]> = [
  [/invalid login credentials/i, 'authErrors.invalidCredentials'],
  [/email not confirmed/i, 'authErrors.emailNotConfirmed'],
  [/already registered|already been registered|already exists/i, 'authErrors.emailExists'],
  [/password should be|weak password|password is too/i, 'authErrors.weakPassword'],
  [/new password should be different|different from the old/i, 'authErrors.samePassword'],
  [/unable to validate email|invalid format|invalid email/i, 'authErrors.invalidEmail'],
  [/email rate limit|only request this|too many requests/i, 'authErrors.emailSendRateLimited'],
  [/rate limit|request this after/i, 'authErrors.rateLimited'],
  [/expired|is invalid or has expired|otp_expired/i, 'authErrors.expiredLink'],
  [/session|not authenticated|jwt/i, 'authErrors.sessionMissing'],
  [/fetch|network|failed to fetch|load failed|econn|timeout/i, 'authErrors.network'],
];

/**
 * Map any Supabase auth error (or thrown value) to a stable i18n key.
 * Always returns a key — unknown errors resolve to `authErrors.generic`.
 */
export function authErrorKey(error: unknown): AuthErrorKey {
  if (!error) return 'authErrors.generic';

  const err = error as AuthErrorLike;

  // A 429 is a rate limit even when the code/message is uninformative.
  if (err.status === 429) return 'authErrors.rateLimited';

  if (err.code && CODE_MAP[err.code]) return CODE_MAP[err.code];

  const message = typeof err.message === 'string' ? err.message : '';
  for (const [pattern, key] of MESSAGE_RULES) {
    if (pattern.test(message)) return key;
  }

  return 'authErrors.generic';
}
