'use client';

import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';
import React from 'react';

import { AuthProvider } from '../application/auth/AuthProvider';
import { I18nProvider } from '../i18n/I18nProvider';
import { ColorModeProvider } from '../theme/ColorModeProvider';
import { SnackbarProvider } from '../ui-kit/SnackbarProvider';

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AppRouterCacheProvider>
      <ColorModeProvider>
        <I18nProvider>
          <SnackbarProvider>
            <AuthProvider>{children}</AuthProvider>
          </SnackbarProvider>
        </I18nProvider>
      </ColorModeProvider>
    </AppRouterCacheProvider>
  );
}
