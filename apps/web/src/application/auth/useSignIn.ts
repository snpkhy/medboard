'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { SignInCredentials } from '../../domain/auth/credentials.schema';
import { useI18n } from '../../i18n/I18nProvider';
import { authApi } from '../../lib/api/auth';

import type { AuthService } from './auth.service';

interface UseSignInOptions {
  authService?: AuthService;
  redirectTo?: string;
  redirectDelayMs?: number;
}

interface SignInState {
  isSubmitting: boolean;
  errorMessage: string | null;
  successMessage: string | null;
}

export function useSignIn({
  authService = authApi,
  redirectTo = '/profile',
  redirectDelayMs = 1000,
}: UseSignInOptions = {}) {
  const router = useRouter();
  const { t } = useI18n();
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [state, setState] = useState<SignInState>({
    isSubmitting: false,
    errorMessage: null,
    successMessage: null,
  });

  const clearRedirectTimer = useCallback(() => {
    if (redirectTimerRef.current) {
      clearTimeout(redirectTimerRef.current);
      redirectTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearRedirectTimer, [clearRedirectTimer]);

  const submit = useCallback(
    async (credentials: SignInCredentials) => {
      clearRedirectTimer();
      setState({ isSubmitting: true, errorMessage: null, successMessage: null });

      try {
        const result = await authService.signIn(credentials);

        if (!result.success) {
          setState({
            isSubmitting: false,
            errorMessage: t(result.error ?? 'authErrors.signInFailed'),
            successMessage: null,
          });
          return;
        }

        setState({
          isSubmitting: true,
          errorMessage: null,
          successMessage: t('auth.signedInRedirect'),
        });

        redirectTimerRef.current = setTimeout(() => {
          const next = new URLSearchParams(window.location.search).get('next');
          router.push(next && next.startsWith('/') && !next.startsWith('//') ? next : redirectTo);
          router.refresh();
        }, redirectDelayMs);
      } catch {
        setState({
          isSubmitting: false,
          errorMessage: t('auth.unexpectedError'),
          successMessage: null,
        });
      }
    },
    [authService, clearRedirectTimer, redirectDelayMs, redirectTo, router, t],
  );

  return {
    ...state,
    submit,
  };
}
