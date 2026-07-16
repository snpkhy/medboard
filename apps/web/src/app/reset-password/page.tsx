import type { Metadata } from 'next';
import React from 'react';

import AuthFormContainer from '../../components/auth/AuthFormContainer';
import AuthLayout from '../../components/auth/AuthLayout';
import ResetPasswordForm from '../../components/auth/ResetPasswordForm';

export const metadata: Metadata = {
  title: 'Set a new password - Medboard',
  description: 'Choose a new password for your Medboard account.',
};

export default function ResetPasswordPage() {
  return (
    <AuthLayout mode="login">
      <AuthFormContainer
        title="Set a new password"
        subtitle="Choose a new password for your account."
        switchPrompt="Remembered it?"
        switchLabel="Back to sign in"
        switchHref="/login"
      >
        <ResetPasswordForm />
      </AuthFormContainer>
    </AuthLayout>
  );
}
