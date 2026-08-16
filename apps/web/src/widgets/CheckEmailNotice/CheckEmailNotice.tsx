'use client';

import { Box, CircularProgress } from '@mui/material';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useEffect } from 'react';

import { useI18n } from '../../i18n/I18nProvider';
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
  deviceId?: string | null;
}

export default function CheckEmailNotice({
  email,
  onResend,
  isResending,
  resendMessage,
  resendError,
  deviceId,
}: CheckEmailNoticeProps) {
  const { t } = useI18n();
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
      if (!active) return;

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session) {
        goToProfile();
        return;
      }

      if (deviceId) {
        try {
          const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
          const res = await fetch(`${apiBase}/auth/session-transfer/${deviceId}`);
          if (res.ok) {
            const result = await res.json();
            if (result.found) {
              if (result.data?.code) {
                // Redirect to the callback route so the server can exchange
                // the PKCE code using the code_verifier cookie from this browser.
                active = false;
                window.location.href = `/auth/callback?code=${encodeURIComponent(result.data.code)}&next=/profile`;
                return;
              } else if (result.data?.refreshToken && result.data?.accessToken) {
                const { error } = await supabase.auth.setSession({
                  access_token: result.data.accessToken,
                  refresh_token: result.data.refreshToken,
                });
                if (!error) goToProfile();
              }
            }
          }
        } catch {
          // Polling fails gracefully
        }
      }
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
  }, [router, deviceId]);

  return (
    <Root>
      <IconCircle>
        <MailIcon />
      </IconCircle>

      <Box>
        <NoticeTitle>{t('auth.checkInbox')}</NoticeTitle>
        <NoticeBody>
          {t('auth.confirmSentPrefix')} <EmailHighlight component="b">{email}</EmailHighlight>
          .
          <br />
          {t('auth.confirmSentBody')}
        </NoticeBody>
      </Box>

      <WaitingRow>
        <WaitingSpinner size={13} thickness={5} />
        <WaitingText>{t('auth.waitingConfirmation')}</WaitingText>
      </WaitingRow>

      {resendMessage && <ResendAlert severity="success">{resendMessage}</ResendAlert>}

      {resendError && <ResendAlert severity="error">{resendError}</ResendAlert>}

      <ResendButton onClick={onResend} disabled={isResending} variant="outlined" fullWidth>
        {isResending ? (
          <>
            <CircularProgress size={18} color="inherit" thickness={5} />
            <span>{t('auth.sending')}</span>
          </>
        ) : (
          t('auth.resendEmail')
        )}
      </ResendButton>

      <FooterText>
        {t('auth.didntGetItPrefix')}{' '}
        <SignInLink component={Link} href="/login">
          {t('auth.signInLower')}
        </SignInLink>{' '}
        {t('auth.didntGetItSuffix')}
      </FooterText>
    </Root>
  );
}
