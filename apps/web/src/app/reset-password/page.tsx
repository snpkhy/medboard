import type { Metadata } from 'next';
import React from 'react';

import { AuthFormContainer, AuthLayout } from '../../widgets/AuthLayout';
import ResetPasswordForm from '../../widgets/ResetPasswordForm';

export const metadata: Metadata = {
  title: 'Set a new password - Medboard',
  description: 'Choose a new password for your Medboard account.',
};

export default function ResetPasswordPage() {
  return (
    <AuthLayout mode="login">
      <AuthFormContainer
        titleKey="auth.resetTitle"
        subtitleKey="auth.resetSubtitle"
        switchPromptKey="auth.rememberedIt"
        switchLabelKey="auth.backToSignIn"
        switchHref="/login"
      >
        <ResetPasswordForm />
      </AuthFormContainer>
    </AuthLayout>
  );
}
