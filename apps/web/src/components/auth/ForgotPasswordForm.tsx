"use client";

import { zodResolver } from '@hookform/resolvers/zod';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import { Alert, Box, Typography } from '@mui/material';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';

import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from '../../domain/auth/credentials.schema';
import { createClient } from '../../lib/supabase/client';

import { AuthSubmitButton, AuthTextField } from './fields';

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
      <Box
        sx={{
          width: '100%',
          mt: '22px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: '16px',
        }}
      >
        <Box
          sx={{
            width: 72,
            height: 72,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: '#EDF2F9',
            color: 'primary.dark',
          }}
        >
          <MarkEmailReadOutlinedIcon sx={{ fontSize: 34 }} />
        </Box>
        <Box>
          <Typography sx={{ fontSize: '18px', fontWeight: 750, color: 'text.primary' }}>
            Check your email
          </Typography>
          <Typography sx={{ mt: '6px', fontSize: '13.5px', color: 'text.secondary', lineHeight: 1.6 }}>
            If an account exists for{' '}
            <Box component="b" sx={{ color: 'text.primary' }}>
              {sentTo}
            </Box>
            , we sent a link to reset your password. It may take a minute to arrive —
            check your spam folder too.
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box
      component="form"
      onSubmit={handleSubmit(submit)}
      noValidate
      sx={{
        width: '100%',
        mt: '22px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
      }}
    >
      {errorMessage && (
        <Alert severity="error" sx={{ borderRadius: 2 }}>
          {errorMessage}
        </Alert>
      )}

      <AuthTextField
        control={control}
        name="email"
        label="Email address"
        placeholder="you@clinic.com"
        type="email"
        autoComplete="email"
        icon={<EmailOutlinedIcon sx={{ fontSize: '17px' }} />}
        errorMessage={errors.email?.message}
      />

      <AuthSubmitButton
        label="Send reset link"
        busyLabel="Sending..."
        isSubmitting={isSubmitting}
      />
    </Box>
  );
}
