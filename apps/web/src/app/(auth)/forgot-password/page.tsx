import type { Metadata } from 'next';
import React from 'react';

import { AuthFormContainer, AuthLayout } from '../../../widgets/AuthLayout';
import ForgotPasswordForm from '../../../widgets/ForgotPasswordForm';

export const metadata: Metadata = {
  title: 'Forgot password - Medboard',
  description: 'Request a password reset link for your Medboard account.',
};

export default function ForgotPasswordPage() {
  return (
    <AuthLayout mode="login">
      <AuthFormContainer
        titleKey="auth.forgotTitle"
        subtitleKey="auth.forgotSubtitle"
        switchPromptKey="auth.rememberedIt"
        switchLabelKey="auth.backToSignIn"
        switchHref="/login"
      >
        <ForgotPasswordForm />
      </AuthFormContainer>
    </AuthLayout>
  );
}
