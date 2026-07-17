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
        setErrorMessage(error.message);
        return;
      }
      // Drop the recovery session and let the user sign in with the new password.
      await supabase.auth.signOut();
      router.push('/login?notice=password-updated');
    } catch {
      setErrorMessage('An unexpected error occurred. Please try again.');
    }
  };

  if (sessionState === 'checking') {
    return (
      <CheckingRoot>
        <CheckingSpinner size={16} thickness={5} />
        <CheckingText>Verifying your reset link...</CheckingText>
      </CheckingRoot>
    );
  }

  if (sessionState === 'missing') {
    return (
      <MissingRoot>
        <FormAlert severity="error">
          This password reset link is invalid or has expired.
        </FormAlert>
        <MissingText>
          Reset links only work once and expire after a while.{' '}
          <RequestLink component={Link} href="/forgot-password">
            Request a new link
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
        label="New password"
        placeholder="At least 8 characters"
        autoComplete="new-password"
        errorMessage={errors.password?.message}
      />

      <AuthPasswordField
        control={control}
        name="confirmPassword"
        label="Confirm new password"
        placeholder="Repeat your new password"
        autoComplete="new-password"
        errorMessage={errors.confirmPassword?.message}
      />

      <AuthSubmitButton
        label="Update password"
        busyLabel="Updating..."
        isSubmitting={isSubmitting}
      />
    </FormRoot>
  );
}
