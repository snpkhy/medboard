import { authErrorKey } from './auth-errors';

describe('authErrorKey', () => {
  it('maps known Supabase error codes to friendly keys', () => {
    expect(authErrorKey({ code: 'invalid_credentials' })).toBe('authErrors.invalidCredentials');
    expect(authErrorKey({ code: 'email_not_confirmed' })).toBe('authErrors.emailNotConfirmed');
    expect(authErrorKey({ code: 'user_already_exists' })).toBe('authErrors.emailExists');
    expect(authErrorKey({ code: 'weak_password' })).toBe('authErrors.weakPassword');
    expect(authErrorKey({ code: 'over_email_send_rate_limit' })).toBe(
      'authErrors.emailSendRateLimited',
    );
    expect(authErrorKey({ code: 'same_password' })).toBe('authErrors.samePassword');
    expect(authErrorKey({ code: 'otp_expired' })).toBe('authErrors.expiredLink');
  });

  it('treats HTTP 429 as a rate limit regardless of code/message', () => {
    expect(authErrorKey({ status: 429, message: 'anything' })).toBe('authErrors.rateLimited');
  });

  it('falls back to message matching when no code is present', () => {
    expect(authErrorKey({ message: 'Invalid login credentials' })).toBe(
      'authErrors.invalidCredentials',
    );
    expect(authErrorKey({ message: 'Email not confirmed' })).toBe('authErrors.emailNotConfirmed');
    expect(authErrorKey({ message: 'User already registered' })).toBe('authErrors.emailExists');
    expect(authErrorKey({ message: 'Password should be at least 6 characters' })).toBe(
      'authErrors.weakPassword',
    );
    expect(authErrorKey({ message: 'Unable to validate email address: invalid format' })).toBe(
      'authErrors.invalidEmail',
    );
    expect(authErrorKey({ message: 'Failed to fetch' })).toBe('authErrors.network');
  });

  it('prefers the code map over message matching', () => {
    expect(authErrorKey({ code: 'weak_password', message: 'Invalid login credentials' })).toBe(
      'authErrors.weakPassword',
    );
  });

  it('returns the generic key for unknown or empty errors', () => {
    expect(authErrorKey(undefined)).toBe('authErrors.generic');
    expect(authErrorKey(null)).toBe('authErrors.generic');
    expect(authErrorKey({})).toBe('authErrors.generic');
    expect(authErrorKey({ code: 'something_unexpected', message: 'weird internal thing' })).toBe(
      'authErrors.generic',
    );
  });
});
