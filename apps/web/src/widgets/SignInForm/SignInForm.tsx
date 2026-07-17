"use client";

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { useSignIn } from '../../application/auth/useSignIn';
import { signInCredentialsSchema, type SignInCredentials } from '../../domain/auth/credentials.schema';
import { AuthPasswordField } from '../../ui-kit/AuthPasswordField';
import { AuthSubmitButton } from '../../ui-kit/AuthSubmitButton';
import { AuthTextField } from '../../ui-kit/AuthTextField';

import {
  EmailIcon,
  ForgotLink,
  FormAlert,
  FormRoot,
  OptionsRow,
  RememberCheckbox,
  RememberLabel,
  RememberText,
} from './styled';

export default function SignInForm() {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInCredentials>({
    resolver: zodResolver(signInCredentialsSchema),
    defaultValues: {
      email: '',
      password: '',
      remember: true,
    },
  });
  const { submit, isSubmitting, errorMessage, successMessage } = useSignIn();
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  useEffect(() => {
    const notice = new URLSearchParams(window.location.search).get('notice');
    if (notice === 'confirm-signin') {
      setInfoMessage('Your email is confirmed — sign in to continue.');
    } else if (notice === 'password-updated') {
      setInfoMessage('Your password has been updated — sign in with your new password.');
    }
  }, []);

  return (
    <FormRoot component="form" onSubmit={handleSubmit(submit)} noValidate>
      {infoMessage && !errorMessage && !successMessage && (
        <FormAlert severity="info">{infoMessage}</FormAlert>
      )}

      {errorMessage && <FormAlert severity="error">{errorMessage}</FormAlert>}

      {successMessage && <FormAlert severity="success">{successMessage}</FormAlert>}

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
      <AuthPasswordField
        control={control}
        name="password"
        autoComplete="current-password"
        errorMessage={errors.password?.message}
      />

      <OptionsRow>
        <Controller
          name="remember"
          control={control}
          render={({ field }) => (
            <RememberLabel
              control={
                <RememberCheckbox
                  {...field}
                  checked={!!field.value}
                  onChange={(event) => field.onChange(event.target.checked)}
                />
              }
              label={<RememberText>Remember me</RememberText>}
            />
          )}
        />

        <ForgotLink component={Link} href="/forgot-password">
          Forgot password?
        </ForgotLink>
      </OptionsRow>

      <AuthSubmitButton label="Sign in" busyLabel="Signing in..." isSubmitting={isSubmitting} />
    </FormRoot>
  );
}
