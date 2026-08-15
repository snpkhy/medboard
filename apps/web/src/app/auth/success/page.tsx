'use client';

import { Box, Button, Container, Typography } from '@mui/material';
import Link from 'next/link';
import { useEffect } from 'react';

import { useI18n } from '../../../i18n/I18nProvider';
import { IconCircle, MailIcon } from '../../../widgets/CheckEmailNotice/styled';

export default function AuthSuccessPage() {
  const { t } = useI18n();

  // Attempt to close the window automatically after a short delay
  // if this is a newly opened tab that wasn't previously navigating anywhere.
  useEffect(() => {
    const timer = setTimeout(() => {
      // In many modern browsers, window.close() only works for tabs opened by scripts.
      // But we can try it.
      try {
        if (window.history.length <= 2) {
          window.close();
        }
      } catch (e) {
        // Ignore
      }
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          textAlign: 'center',
          gap: 3,
          py: 4,
        }}
      >
        <IconCircle>
          <MailIcon />
        </IconCircle>

        <Box>
          <Typography variant="h4" component="h1" gutterBottom fontWeight={600}>
            {t('auth.confirmedTitle')}
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 400, mx: 'auto' }}>
            {t('auth.confirmedBody')}
          </Typography>
        </Box>

        <Button
          component={Link}
          href="/"
          variant="outlined"
          size="large"
          sx={{ mt: 2 }}
        >
          {t('auth.backToHome')}
        </Button>
      </Box>
    </Container>
  );
}
