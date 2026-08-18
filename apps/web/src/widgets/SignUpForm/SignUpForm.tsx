'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Box } from '@mui/material';
import Link from 'next/link';
import React, { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { useSignUp } from '../../application/auth/useSignUp';
import {
  signUpCredentialsSchema,
  type SignUpCredentials,
} from '../../domain/auth/credentials.schema';
import { useI18n } from '../../i18n/I18nProvider';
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

// Draft survives navigation/reload (password never stored). It holds PII
// (name/email), so it expires after DRAFT_TTL_MS and is cleared on load if stale
// — a later user on a shared tab won't inherit it.
const DRAFT_KEY = 'medboard-signup-draft';
const DRAFT_TTL_MS = 30 * 60 * 1000;

export default function SignUpForm() {
  const { t } = useI18n();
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
      const draft = JSON.parse(raw) as Partial<SignUpCredentials> & { savedAt?: number };
      if (!draft.savedAt || Date.now() - draft.savedAt > DRAFT_TTL_MS) {
        sessionStorage.removeItem(DRAFT_KEY);
        return;
      }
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
        sessionStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({ role, fullName, detail, email, savedAt: Date.now() }),
        );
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
    deviceId,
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
        deviceId={deviceId}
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
        label={isClinic ? t('auth.yourName') : t('auth.fullName')}
        placeholder={isClinic ? t('auth.yourNamePlaceholder') : t('auth.fullNamePlaceholder')}
        autoComplete="name"
        icon={<PersonIcon />}
        errorMessage={errors.fullName?.message}
      />

      <AuthTextField
        control={control}
        name="detail"
        label={isClinic ? t('auth.organization') : t('auth.primarySpecialty')}
        placeholder={isClinic ? t('auth.organizationPlaceholder') : t('auth.specialtyPlaceholder')}
        icon={isClinic ? <BusinessIcon /> : <MedicalIcon />}
        errorMessage={errors.detail?.message}
      />

      <AuthTextField
        control={control}
        name="email"
        label={t('auth.workEmail')}
        placeholder={t('auth.emailPlaceholder')}
        type="email"
        autoComplete="email"
        icon={<EmailIcon />}
        errorMessage={errors.email?.message}
      />

      <AuthPasswordField
        control={control}
        name="password"
        label={t('auth.passwordLabel')}
        placeholder={t('auth.signupPasswordPlaceholder')}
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
                {t('auth.agreeIntro')}{' '}
                <PolicyLink
                  component={Link}
                  href="/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e: React.MouseEvent) => e.stopPropagation()}
                >
                  {t('auth.termsLabel')}
                </PolicyLink>{' '}
                {t('auth.and')}{' '}
                <PolicyLink
                  component={Link}
                  href="/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e: React.MouseEvent) => e.stopPropagation()}
                >
                  {t('auth.privacyLabel')}
                </PolicyLink>
                .
              </AgreeText>
            </AgreeLabel>
          )}
        />
        {errors.agree && <AgreeError error>{errors.agree.message}</AgreeError>}
      </Box>

      <AuthSubmitButton
        label={t('auth.createAccountButton')}
        busyLabel={t('auth.creatingAccount')}
        isSubmitting={isSubmitting}
      />

      <FootnoteText>{isClinic ? t('auth.clinicFootnote') : t('auth.doctorFootnote')}</FootnoteText>
    </FormRoot>
  );
}
