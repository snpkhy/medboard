import type {
  AuthService,
  ResendConfirmationResponse,
  SignInResponse,
  SignUpResponse,
} from '../../application/auth/auth.service';
import type { SignInCredentials, SignUpCredentials } from '../../domain/auth/credentials.schema';
import { authErrorKey } from '../auth-errors';
import { createClient } from '../supabase/client';

function splitFullName(fullName: string): { firstName: string; lastName: string } {
  const [firstName, ...rest] = fullName.trim().split(/\s+/);
  return { firstName: firstName ?? '', lastName: rest.join(' ') };
}

function emailRedirectTo(deviceId?: string): string {
  const url = new URL('/auth/callback', window.location.origin);
  url.searchParams.set('next', '/profile');
  if (deviceId) {
    url.searchParams.set('device_id', deviceId);
  }
  return url.toString();
}

async function signIn({ email, password }: SignInCredentials): Promise<SignInResponse> {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    // Return a stable i18n key; the hook translates it for display.
    return { success: false, error: authErrorKey(error) };
  }

  return {
    success: true,
    user: {
      email: data.user.email ?? email,
      name: data.user.user_metadata?.firstName ?? '',
    },
  };
}

async function signUp(credentials: SignUpCredentials, deviceId?: string): Promise<SignUpResponse> {
  const supabase = createClient();
  const { firstName, lastName } = splitFullName(credentials.fullName);

  const { data, error } = await supabase.auth.signUp({
    email: credentials.email,
    password: credentials.password,
    options: {
      emailRedirectTo: emailRedirectTo(deviceId),
      data: {
        role: credentials.role,
        firstName,
        lastName,
        ...(credentials.detail
          ? credentials.role === 'DOCTOR'
            ? { specialization: credentials.detail }
            : { organization: credentials.detail }
          : {}),
      },
    },
  });

  if (error) {
    return { success: false, error: authErrorKey(error) };
  }

  if (data.user && data.user.identities?.length === 0) {
    return { success: false, error: 'authErrors.emailExists' };
  }

  return { success: true, requiresEmailConfirmation: !data.session };
}

async function resendConfirmation(
  email: string,
  deviceId?: string,
): Promise<ResendConfirmationResponse> {
  const supabase = createClient();
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email,
    options: { emailRedirectTo: emailRedirectTo(deviceId) },
  });

  if (error) {
    return { success: false, error: authErrorKey(error) };
  }

  return { success: true };
}

export const authApi: AuthService = {
  signIn,
  signUp,
  resendConfirmation,
};
