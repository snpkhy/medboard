"use client";

import { Box, CircularProgress } from '@mui/material';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useEffect } from 'react';

import { createClient } from '../../lib/supabase/client';

import {
  EmailHighlight,
  FooterText,
  IconCircle,
  MailIcon,
  NoticeBody,
  NoticeTitle,
  ResendAlert,
  ResendButton,
  Root,
  SignInLink,
  WaitingRow,
  WaitingSpinner,
  WaitingText,
} from './styled';

interface CheckEmailNoticeProps {
  email: string;
  onResend: () => void;
  isResending: boolean;
  resendMessage: string | null;
  resendError: string | null;
}

export default function CheckEmailNotice({
  email,
  onResend,
  isResending,
  resendMessage,
  resendError,
}: CheckEmailNoticeProps) {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    let active = true;

    const goToProfile = () => {
      if (!active) return;
      active = false;
      router.push('/profile');
      router.refresh();
    };

    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) goToProfile();
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) goToProfile();
    });

    const interval = setInterval(checkSession, 2500);
    const onFocus = () => void checkSession();
    window.addEventListener('focus', onFocus);
    void checkSession();

    return () => {
      active = false;
      subscription.unsubscribe();
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, [router]);

  return (
    <Root>
      <IconCircle>
        <MailIcon />
      </IconCircle>

      <Box>
        <NoticeTitle>Check your inbox</NoticeTitle>
        <NoticeBody>
          We sent a confirmation link to{' '}
          <EmailHighlight component="b">{email}</EmailHighlight>
          .
          <br />
          Click it and you&apos;ll land right in your profile — already signed in.
          This page will follow along automatically.
        </NoticeBody>
      </Box>

      <WaitingRow>
        <WaitingSpinner size={13} thickness={5} />
        <WaitingText>Waiting for confirmation...</WaitingText>
      </WaitingRow>

      {resendMessage && <ResendAlert severity="success">{resendMessage}</ResendAlert>}

      {resendError && <ResendAlert severity="error">{resendError}</ResendAlert>}

      <ResendButton onClick={onResend} disabled={isResending} variant="outlined" fullWidth>
        {isResending ? (
          <>
            <CircularProgress size={18} color="inherit" thickness={5} />
            <span>Sending...</span>
          </>
        ) : (
          'Resend email'
        )}
      </ResendButton>

      <FooterText>
        Didn&apos;t get it? Check your spam folder, or{' '}
        <SignInLink component={Link} href="/login">
          sign in
        </SignInLink>{' '}
        if you&apos;ve already confirmed.
      </FooterText>
    </Root>
  );
}
