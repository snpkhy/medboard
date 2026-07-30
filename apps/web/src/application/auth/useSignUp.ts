'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { SignUpCredentials } from '../../domain/auth/credentials.schema';
import { useI18n } from '../../i18n/I18nProvider';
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
  pendingEmail: string | null;
}

export function useSignUp({
  authService = authApi,
  redirectTo = '/profile',
  redirectDelayMs = 1000,
}: UseSignUpOptions = {}) {
  const router = useRouter();
  const { t } = useI18n();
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
            errorMessage: t(result.error ?? 'authErrors.signUpFailed'),
            successMessage: null,
            pendingEmail: null,
          });
          return;
        }

        if (result.requiresEmailConfirmation) {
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
          successMessage: t('auth.accountCreatedRedirect'),
          pendingEmail: null,
        });

        redirectTimerRef.current = setTimeout(() => {
          router.push(redirectTo);
          router.refresh();
        }, redirectDelayMs);
      } catch {
        setState({
          isSubmitting: false,
          errorMessage: t('auth.unexpectedError'),
          successMessage: null,
          pendingEmail: null,
        });
      }
    },
    [authService, clearRedirectTimer, redirectDelayMs, redirectTo, router, t],
  );

  const resend = useCallback(async () => {
    if (!state.pendingEmail || isResending) return;

    setIsResending(true);
    setResendMessage(null);
    setResendError(null);

    try {
      const result = await authService.resendConfirmation(state.pendingEmail);

      if (result.success) {
        setResendMessage(t('auth.resendSuccess'));
      } else {
        setResendError(t(result.error ?? 'authErrors.resendFailed'));
      }
    } catch {
      setResendError(t('auth.unexpectedError'));
    } finally {
      setIsResending(false);
    }
  }, [authService, isResending, state.pendingEmail, t]);

  return {
    ...state,
    submit,
    resend,
    isResending,
    resendMessage,
    resendError,
  };
}
