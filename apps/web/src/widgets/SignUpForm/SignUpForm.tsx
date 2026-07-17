"use client";

import { zodResolver } from '@hookform/resolvers/zod';
import { Box } from '@mui/material';
import Link from 'next/link';
import React, { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { useSignUp } from '../../application/auth/useSignUp';
import { signUpCredentialsSchema, type SignUpCredentials } from '../../domain/auth/credentials.schema';
import { AuthPasswordField } from '../../ui-kit/AuthPasswordField';
import { AuthSubmitButton } from '../../ui-kit/AuthSubmitButton';
import { AuthTextField } from '../../ui-kit/AuthTextField';
import CheckEmailNotice from '../CheckEmailNotice';
import { RoleCards } from '../RoleCards';

import {
  AgreeCheckbox,
  AgreeError,
  AgreeLabel,
  AgreeText,
  BusinessIcon,
  EmailIcon,
  FootnoteText,
  FormAlert,
  FormRoot,
  MedicalIcon,
  PersonIcon,
  PolicyLink,
} from './styled';

// Draft of the non-sensitive fields survives navigation/reload (password never stored).
const DRAFT_KEY = 'medboard-signup-draft';

export default function SignUpForm() {
  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<SignUpCredentials>({
    resolver: zodResolver(signUpCredentialsSchema),
    defaultValues: {
      role: 'DOCTOR',
      fullName: '',
      detail: '',
      email: '',
      password: '',
      agree: false,
    },
  });

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw) as Partial<SignUpCredentials>;
      reset({
        role: draft.role === 'EMPLOYER' ? 'EMPLOYER' : 'DOCTOR',
        fullName: draft.fullName ?? '',
        detail: draft.detail ?? '',
        email: draft.email ?? '',
        password: '',
        agree: false,
      });
    } catch {
      // Corrupt draft — start clean.
    }
  }, [reset]);

  useEffect(() => {
    const subscription = watch(({ role, fullName, detail, email }) => {
      try {
        sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ role, fullName, detail, email }));
      } catch {
        // Storage unavailable (private mode quota etc.) — draft just won't persist.
      }
    });
    return () => subscription.unsubscribe();
  }, [watch]);
  const {
    submit,
    isSubmitting,
    errorMessage,
    successMessage,
    pendingEmail,
    resend,
    isResending,
    resendMessage,
    resendError,
  } = useSignUp();

  const role = watch('role');
  const isClinic = role === 'EMPLOYER';

  useEffect(() => {
    if (pendingEmail) {
      try {
        sessionStorage.removeItem(DRAFT_KEY);
      } catch {
        // Nothing to clean if storage is unavailable.
      }
    }
  }, [pendingEmail]);

  if (pendingEmail) {
    return (
      <CheckEmailNotice
        email={pendingEmail}
        onResend={resend}
        isResending={isResending}
        resendMessage={resendMessage}
        resendError={resendError}
      />
    );
  }

  return (
    <FormRoot component="form" onSubmit={handleSubmit(submit)} noValidate>
      {errorMessage && <FormAlert severity="error">{errorMessage}</FormAlert>}

      {successMessage && <FormAlert severity="success">{successMessage}</FormAlert>}

      <Controller
        name="role"
        control={control}
        render={({ field }) => <RoleCards value={field.value} onChange={field.onChange} />}
      />

      <AuthTextField
        control={control}
        name="fullName"
        label={isClinic ? 'Your name' : 'Full name'}
        placeholder={isClinic ? 'Jordan Smith' : 'Dr. Jordan Smith'}
        autoComplete="name"
        icon={<PersonIcon />}
        errorMessage={errors.fullName?.message}
      />

      <AuthTextField
        control={control}
        name="detail"
        label={isClinic ? 'Organization' : 'Primary specialty'}
        placeholder={isClinic ? "Riverside Children's Clinic" : 'e.g. Emergency Medicine'}
        icon={isClinic ? <BusinessIcon /> : <MedicalIcon />}
        errorMessage={errors.detail?.message}
      />

      <AuthTextField
        control={control}
        name="email"
        label="Work email"
        placeholder="you@clinic.com"
        type="email"
        autoComplete="email"
        icon={<EmailIcon />}
        errorMessage={errors.email?.message}
      />

      <AuthPasswordField
        control={control}
        name="password"
        placeholder="At least 6 characters"
        autoComplete="new-password"
        errorMessage={errors.password?.message}
      />

      <Box>
        <Controller
          name="agree"
          control={control}
          render={({ field }) => (
            <AgreeLabel component="label">
              <AgreeCheckbox
                {...field}
                checked={!!field.value}
                onChange={(event) => field.onChange(event.target.checked)}
              />
              <AgreeText>
                I agree to the{' '}
                <PolicyLink
                  component={Link}
                  href="/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e: React.MouseEvent) => e.stopPropagation()}
                >
                  Terms
                </PolicyLink>{' '}
                and{' '}
                <PolicyLink
                  component={Link}
                  href="/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e: React.MouseEvent) => e.stopPropagation()}
                >
                  Privacy Policy
                </PolicyLink>
                .
              </AgreeText>
            </AgreeLabel>
          )}
        />
        {errors.agree && <AgreeError error>{errors.agree.message}</AgreeError>}
      </Box>

      <AuthSubmitButton
        label="Create account"
        busyLabel="Creating account..."
        isSubmitting={isSubmitting}
      />

      <FootnoteText>
        {isClinic
          ? 'Clinic accounts are reviewed within one business day.'
          : "Credential verification happens after sign-up — it's quick."}
      </FootnoteText>
    </FormRoot>
  );
}
