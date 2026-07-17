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
        title="Forgot password?"
        subtitle="Enter your email and we'll send you a link to reset it."
        switchPrompt="Remembered it?"
        switchLabel="Back to sign in"
        switchHref="/login"
      >
        <ForgotPasswordForm />
      </AuthFormContainer>
    </AuthLayout>
  );
}
