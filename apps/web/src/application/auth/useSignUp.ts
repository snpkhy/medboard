"use client";

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

import type { SignUpCredentials } from '../../domain/auth/credentials.schema';
import { authApi } from '../../lib/api/auth';
import type { AuthService } from './auth.service';

interface UseSignUpOptions {
  authService?: AuthService;
  redirectTo?: string;
  redirectDelayMs?: number;
}

interface SignUpState {
  isSubmitting: boolean;
  errorMessage: string | null;
  successMessage: string | null;
  /** Set when Supabase sent a confirmation link — drives the "check your inbox" screen. */
  pendingEmail: string | null;
}

export function useSignUp({
  authService = authApi,
  redirectTo = '/profile',
  redirectDelayMs = 1000,
}: UseSignUpOptions = {}) {
  const router = useRouter();
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [state, setState] = useState<SignUpState>({
    isSubmitting: false,
    errorMessage: null,
    successMessage: null,
    pendingEmail: null,
  });
  const [isResending, setIsResending] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [resendError, setResendError] = useState<string | null>(null);

  const clearRedirectTimer = useCallback(() => {
    if (redirectTimerRef.current) {
      clearTimeout(redirectTimerRef.current);
      redirectTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearRedirectTimer, [clearRedirectTimer]);

  const submit = useCallback(
    async (credentials: SignUpCredentials) => {
      clearRedirectTimer();
      setState({
        isSubmitting: true,
        errorMessage: null,
        successMessage: null,
        pendingEmail: null,
      });

      try {
        const result = await authService.signUp(credentials);

        if (!result.success) {
          setState({
            isSubmitting: false,
            errorMessage: result.error ?? 'Could not create the account. Please try again.',
            successMessage: null,
            pendingEmail: null,
          });
          return;
        }

        if (result.requiresEmailConfirmation) {
          // No session yet — Supabase sent a confirmation link.
          setState({
            isSubmitting: false,
            errorMessage: null,
            successMessage: null,
            pendingEmail: credentials.email,
          });
          return;
        }

        setState({
          isSubmitting: true,
          errorMessage: null,
          successMessage: 'Account created! Taking you to your profile...',
          pendingEmail: null,
        });

        redirectTimerRef.current = setTimeout(() => {
          router.push(redirectTo);
          router.refresh();
        }, redirectDelayMs);
      } catch {
        setState({
          isSubmitting: false,
          errorMessage: 'An unexpected error occurred. Please try again.',
          successMessage: null,
          pendingEmail: null,
        });
      }
    },
    [authService, clearRedirectTimer, redirectDelayMs, redirectTo, router]
  );

  const resend = useCallback(async () => {
    if (!state.pendingEmail || isResending) return;

    setIsResending(true);
    setResendMessage(null);
    setResendError(null);

    try {
      const result = await authService.resendConfirmation(state.pendingEmail);

      if (result.success) {
        setResendMessage('Confirmation email sent again — give it a minute and check spam too.');
      } else {
        setResendError(result.error ?? 'Could not resend the email. Please try again.');
      }
    } catch {
      setResendError('An unexpected error occurred. Please try again.');
    } finally {
      setIsResending(false);
    }
  }, [authService, isResending, state.pendingEmail]);

  return {
    ...state,
    submit,
    resend,
    isResending,
    resendMessage,
    resendError,
  };
}
