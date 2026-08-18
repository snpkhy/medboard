import type { SignInCredentials, SignUpCredentials } from '../../domain/auth/credentials.schema';

// NOTE: `error` on these responses is an **i18n key** (e.g. `authErrors.invalidCredentials`),
// not a display string. Consumers translate it with `t(error)` so users never see
// raw Supabase/backend text. See `lib/auth-errors.ts`.
export interface SignInResponse {
  success: boolean;
  error?: string;
  user?: {
    email: string;
    name: string;
  };
}

export interface SignUpResponse {
  success: boolean;
  error?: string;
  requiresEmailConfirmation?: boolean;
}

export interface ResendConfirmationResponse {
  success: boolean;
  error?: string;
}

export interface AuthService {
  signIn(credentials: SignInCredentials): Promise<SignInResponse>;
  signUp(credentials: SignUpCredentials, deviceId?: string): Promise<SignUpResponse>;
  resendConfirmation(email: string, deviceId?: string): Promise<ResendConfirmationResponse>;
}
