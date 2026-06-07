"use client";

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import { Alert, Box, Button, CircularProgress, Typography } from '@mui/material';

import { createClient } from '../../lib/supabase/client';

interface CheckEmailNoticeProps {
  email: string;
  onResend: () => void;
  isResending: boolean;
  resendMessage: string | null;
  resendError: string | null;
}

/**
 * Shown after sign-up when Supabase requires email confirmation.
 * The confirmation link signs the user in and lands them on /profile.
 */
export default function CheckEmailNotice({
  email,
  onResend,
  isResending,
  resendMessage,
  resendError,
}: CheckEmailNoticeProps) {
  const router = useRouter();

  // The confirmation link opens in a new tab where /auth/callback creates the
  // session. Cookies are shared across tabs, so this tab watches for the
  // session and follows to the profile automatically — no stale tab left behind.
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

    // Instant signal when supabase-js broadcasts the sign-in across tabs...
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) goToProfile();
    });

    // ...plus a cookie poll as a reliable fallback (the callback route sets
    // cookies server-side, which does not always emit a client auth event).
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
    <Box
      sx={{
        width: '100%',
        mt: '22px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: '16px',
      }}
    >
      <Box
        sx={{
          width: 72,
          height: 72,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: '#EDF2F9',
          color: 'primary.dark',
        }}
      >
        <MarkEmailReadOutlinedIcon sx={{ fontSize: 34 }} />
      </Box>

      <Box>
        <Typography sx={{ fontSize: '18px', fontWeight: 750, color: 'text.primary' }}>
          Check your inbox
        </Typography>
        <Typography sx={{ mt: '6px', fontSize: '13.5px', color: 'text.secondary', lineHeight: 1.6 }}>
          We sent a confirmation link to{' '}
          <Box component="b" sx={{ color: 'text.primary' }}>
            {email}
          </Box>
          .
          <br />
          Click it and you&apos;ll land right in your profile — already signed in.
          This page will follow along automatically.
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'text.secondary' }}>
        <CircularProgress size={13} thickness={5} sx={{ color: 'primary.main' }} />
        <Typography sx={{ fontSize: '12px', fontWeight: 600 }}>
          Waiting for confirmation...
        </Typography>
      </Box>

      {resendMessage && (
        <Alert severity="success" sx={{ borderRadius: 2, width: '100%', textAlign: 'left' }}>
          {resendMessage}
        </Alert>
      )}

      {resendError && (
        <Alert severity="error" sx={{ borderRadius: 2, width: '100%', textAlign: 'left' }}>
          {resendError}
        </Alert>
      )}

      <Button
        onClick={onResend}
        disabled={isResending}
        variant="outlined"
        fullWidth
        sx={{
          borderRadius: '50px',
          height: '48px',
          textTransform: 'none',
          fontSize: '14.5px',
          fontWeight: 700,
          gap: '8px',
        }}
      >
        {isResending ? (
          <>
            <CircularProgress size={18} color="inherit" thickness={5} />
            <span>Sending...</span>
          </>
        ) : (
          'Resend email'
        )}
      </Button>

      <Typography sx={{ fontSize: '12.5px', color: 'text.secondary' }}>
        Didn&apos;t get it? Check your spam folder, or{' '}
        <Box
          component={Link}
          href="/login"
          sx={{ color: 'primary.dark', fontWeight: 700, textDecoration: 'none' }}
        >
          sign in
        </Box>{' '}
        if you&apos;ve already confirmed.
      </Typography>
    </Box>
  );
}
