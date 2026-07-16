import type { Metadata } from 'next';
import React from 'react';

import AuthFormContainer from '../../../components/auth/AuthFormContainer';
import AuthLayout from '../../../components/auth/AuthLayout';
import ForgotPasswordForm from '../../../components/auth/ForgotPasswordForm';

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
