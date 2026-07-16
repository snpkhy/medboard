"use client";

import { zodResolver } from '@hookform/resolvers/zod';
import BusinessRoundedIcon from '@mui/icons-material/BusinessRounded';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import MedicalServicesOutlinedIcon from '@mui/icons-material/MedicalServicesOutlined';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import { Alert, Box, Checkbox, FormHelperText, Typography } from '@mui/material';
import Link from 'next/link';
import React, { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { useSignUp } from '../../application/auth/useSignUp';
import { signUpCredentialsSchema, type SignUpCredentials } from '../../domain/auth/credentials.schema';

import CheckEmailNotice from './CheckEmailNotice';
import { AuthPasswordField, AuthSubmitButton, AuthTextField } from './fields';
import { RoleCards } from './RoleCards';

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

      {successMessage && (
        <Alert severity="success" sx={{ borderRadius: 2 }}>
          {successMessage}
        </Alert>
      )}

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
        icon={<PersonOutlineRoundedIcon sx={{ fontSize: '17px' }} />}
        errorMessage={errors.fullName?.message}
      />

      <AuthTextField
        control={control}
        name="detail"
        label={isClinic ? 'Organization' : 'Primary specialty'}
        placeholder={isClinic ? "Riverside Children's Clinic" : 'e.g. Emergency Medicine'}
        icon={
          isClinic ? (
            <BusinessRoundedIcon sx={{ fontSize: '17px' }} />
          ) : (
            <MedicalServicesOutlinedIcon sx={{ fontSize: '17px' }} />
          )
        }
        errorMessage={errors.detail?.message}
      />

      <AuthTextField
        control={control}
        name="email"
        label="Work email"
        placeholder="you@clinic.com"
        type="email"
        autoComplete="email"
        icon={<EmailOutlinedIcon sx={{ fontSize: '17px' }} />}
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
            <Box
              component="label"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                cursor: 'pointer',
                userSelect: 'none',
              }}
            >
              <Checkbox
                {...field}
                checked={!!field.value}
                onChange={(event) => field.onChange(event.target.checked)}
                sx={{
                  p: '6px',
                  color: '#D1D5DB',
                  '&.Mui-checked': {
                    color: 'primary.main',
                  },
                  borderRadius: '4px',
                }}
              />
              <Typography sx={{ fontSize: '13px', fontWeight: 600, color: 'text.secondary' }}>
                I agree to the{' '}
                <Box
                  component={Link}
                  href="/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e: React.MouseEvent) => e.stopPropagation()}
                  sx={{
                    color: 'primary.dark',
                    fontWeight: 700,
                    textDecoration: 'none',
                    '&:hover': { textDecoration: 'underline' },
                  }}
                >
                  Terms
                </Box>{' '}
                and{' '}
                <Box
                  component={Link}
                  href="/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e: React.MouseEvent) => e.stopPropagation()}
                  sx={{
                    color: 'primary.dark',
                    fontWeight: 700,
                    textDecoration: 'none',
                    '&:hover': { textDecoration: 'underline' },
                  }}
                >
                  Privacy Policy
                </Box>
                .
              </Typography>
            </Box>
          )}
        />
        {errors.agree && (
          <FormHelperText error sx={{ ml: '4px', mt: '2px', fontSize: '11px', fontWeight: 500 }}>
            {errors.agree.message}
          </FormHelperText>
        )}
      </Box>

      <AuthSubmitButton
        label="Create account"
        busyLabel="Creating account..."
        isSubmitting={isSubmitting}
      />

      <Typography sx={{ fontSize: '12.5px', color: 'text.secondary', textAlign: 'center' }}>
        {isClinic
          ? 'Clinic accounts are reviewed within one business day.'
          : "Credential verification happens after sign-up — it's quick."}
      </Typography>
    </Box>
  );
}
