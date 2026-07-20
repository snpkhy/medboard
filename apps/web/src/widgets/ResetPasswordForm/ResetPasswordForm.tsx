"use client";

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';

import {
  resetPasswordSchema,
  type ResetPasswordValues,
} from '../../domain/auth/credentials.schema';
import { useI18n } from '../../i18n/I18nProvider';
import { authErrorKey } from '../../lib/auth-errors';
import { createClient } from '../../lib/supabase/client';
import { AuthPasswordField } from '../../ui-kit/AuthPasswordField';
import { AuthSubmitButton } from '../../ui-kit/AuthSubmitButton';

import {
  CheckingRoot,
  CheckingSpinner,
  CheckingText,
  FormAlert,
  FormRoot,
  MissingRoot,
  MissingText,
  RequestLink,
} from './styled';

type SessionState = 'checking' | 'ready' | 'missing';

// How long to keep waiting for the recovery session before declaring the
// link invalid, when the URL still carries an auth code being exchanged.
const SESSION_WAIT_MS = 5000;

export default function ResetPasswordForm() {
  const { t } = useI18n();
  const router = useRouter();
  const [sessionState, setSessionState] = useState<SessionState>('checking');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    let timer: ReturnType<typeof setTimeout> | null = null;

    // If the user landed here with the code still in the URL (instead of via
    // /auth/callback), the browser client exchanges it asynchronously — give
    // it a moment before showing the "invalid link" error.
    const hasPendingCode = new URLSearchParams(window.location.search).has('code');

    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!active) return;
      if (session) {
        setSessionState('ready');
      } else if (hasPendingCode) {
        timer = setTimeout(() => {
          if (active) setSessionState((state) => (state === 'checking' ? 'missing' : state));
        }, SESSION_WAIT_MS);
      } else {
        setSessionState('missing');
      }
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active && session) setSessionState('ready');
    });

    void checkSession();

    return () => {
      active = false;
      subscription.unsubscribe();
      if (timer) clearTimeout(timer);
    };
  }, []);

  const submit = async ({ password }: ResetPasswordValues) => {
    setErrorMessage(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setErrorMessage(t(authErrorKey(error)));
        return;
      }
      // Drop the recovery session and let the user sign in with the new password.
      await supabase.auth.signOut();
      router.push('/login?notice=password-updated');
    } catch {
      setErrorMessage(t('auth.unexpectedError'));
    }
  };

  if (sessionState === 'checking') {
    return (
      <CheckingRoot>
        <CheckingSpinner size={16} thickness={5} />
        <CheckingText>{t('auth.verifyingLink')}</CheckingText>
      </CheckingRoot>
    );
  }

  if (sessionState === 'missing') {
    return (
      <MissingRoot>
        <FormAlert severity="error">
          {t('auth.linkInvalid')}
        </FormAlert>
        <MissingText>
          {t('auth.linkInvalidHint')}{' '}
          <RequestLink component={Link} href="/forgot-password">
            {t('auth.requestNewLink')}
          </RequestLink>
          .
        </MissingText>
      </MissingRoot>
    );
  }

  return (
    <FormRoot component="form" onSubmit={handleSubmit(submit)} noValidate>
      {errorMessage && <FormAlert severity="error">{errorMessage}</FormAlert>}

      <AuthPasswordField
        control={control}
        name="password"
        label={t('auth.newPassword')}
        placeholder={t('auth.newPasswordPlaceholder')}
        autoComplete="new-password"
        errorMessage={errors.password?.message}
      />

      <AuthPasswordField
        control={control}
        name="confirmPassword"
        label={t('auth.confirmNewPassword')}
        placeholder={t('auth.confirmPasswordPlaceholder')}
        autoComplete="new-password"
        errorMessage={errors.confirmPassword?.message}
      />

      <AuthSubmitButton
        label={t('auth.updatePassword')}
        busyLabel={t('auth.updating')}
        isSubmitting={isSubmitting}
      />
    </FormRoot>
  );
}
