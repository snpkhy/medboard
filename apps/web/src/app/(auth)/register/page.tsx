import type { Metadata } from 'next';
import React from 'react';

import { AuthFormContainer, AuthLayout } from '../../../widgets/AuthLayout';
import SignUpForm from '../../../widgets/SignUpForm';

export const metadata: Metadata = {
  title: 'Create your account - Medboard',
  description:
    'Join Medboard as a healthcare professional or a hiring clinic. Start in under two minutes.',
};

export default function RegisterPage() {
  return (
    <AuthLayout mode="register">
      <AuthFormContainer
        titleKey="auth.signUpTitle"
        subtitleKey="auth.signUpSubtitle"
        switchPromptKey="auth.haveAccount"
        switchLabelKey="common.signIn"
        switchHref="/login"
      >
        <SignUpForm />
      </AuthFormContainer>
    </AuthLayout>
  );
}
