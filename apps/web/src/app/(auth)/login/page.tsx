import type { Metadata } from 'next';
import React from 'react';

import { AuthFormContainer, AuthLayout } from '../../../widgets/AuthLayout';
import SignInForm from '../../../widgets/SignInForm';

export const metadata: Metadata = {
  title: 'Sign In - Medboard',
  description: 'Sign in to Medboard to manage your medical jobs, applications, and professional profile matches.',
};

export default function LoginPage() {
  return (
    <AuthLayout mode="login">
      <AuthFormContainer
        title="Sign in"
        subtitle="Welcome back. Enter your details to continue."
        switchPrompt="New to Medboard?"
        switchLabel="Create an account"
        switchHref="/register"
      >
        <SignInForm />
      </AuthFormContainer>
    </AuthLayout>
  );
}
