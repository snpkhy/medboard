"use client";

import { zodResolver } from '@hookform/resolvers/zod';
import { Box } from '@mui/material';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';

import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from '../../domain/auth/credentials.schema';
import { createClient } from '../../lib/supabase/client';
import { AuthSubmitButton } from '../../ui-kit/AuthSubmitButton';
import { AuthTextField } from '../../ui-kit/AuthTextField';

import {
  EmailHighlight,
  EmailIcon,
  FormAlert,
  FormRoot,
  IconCircle,
  MailIcon,
  SentBody,
  SentRoot,
  SentTitle,
} from './styled';

export default function ForgotPasswordForm() {
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const submit = async ({ email }: ForgotPasswordValues) => {
    setErrorMessage(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        // The callback route exchanges the recovery code for a session,
        // then forwards the user to /reset-password.
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      });
      if (error) {
        setErrorMessage(error.message);
        return;
      }
      setSentTo(email);
    } catch {
      setErrorMessage('An unexpected error occurred. Please try again.');
    }
  };

  if (sentTo) {
    return (
      <SentRoot>
        <IconCircle>
          <MailIcon />
        </IconCircle>
        <Box>
          <SentTitle>Check your email</SentTitle>
          <SentBody>
            If an account exists for{' '}
            <EmailHighlight component="b">{sentTo}</EmailHighlight>
            , we sent a link to reset your password. It may take a minute to arrive —
            check your spam folder too.
          </SentBody>
        </Box>
      </SentRoot>
    );
  }

  return (
    <FormRoot component="form" onSubmit={handleSubmit(submit)} noValidate>
      {errorMessage && <FormAlert severity="error">{errorMessage}</FormAlert>}

      <AuthTextField
        control={control}
        name="email"
        label="Email address"
        placeholder="you@clinic.com"
        type="email"
        autoComplete="email"
        icon={<EmailIcon />}
        errorMessage={errors.email?.message}
      />

      <AuthSubmitButton
        label="Send reset link"
        busyLabel="Sending..."
        isSubmitting={isSubmitting}
      />
    </FormRoot>
  );
}
