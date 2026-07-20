'use client';

import { Box, Typography } from '@mui/material';
import type { TypographyTypeMap } from '@mui/material';
import type { OverridableComponent } from '@mui/material/OverridableComponent';
import { styled } from '@mui/material/styles';

export const Root = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '9px',
    textDecoration: 'none',
  }),
) as typeof Box;

export const Mark = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'size' && prop !== 'light',
})<{ size: number; light: boolean }>(({ theme, size, light }) =>
  theme.unstable_sx({
    width: size,
    height: size,
    borderRadius: `${size * 0.3}px`,
    background: light ? 'rgba(255,255,255,0.16)' : '#2B4C7E',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    boxShadow: light
      ? 'none'
      : '0 1px 2px rgba(30,50,80,0.06), 0 1px 3px rgba(30,50,80,0.05)',
  }),
);

export const Wordmark = styled(Typography, {
  shouldForwardProp: (prop) => prop !== 'size' && prop !== 'ink',
})<{ size: number; ink: string }>(({ theme, size, ink }) =>
  theme.unstable_sx({
    fontWeight: 800,
    fontSize: size * 0.7,
    letterSpacing: '-0.03em',
    color: ink,
    lineHeight: 1,
  }),
) as OverridableComponent<TypographyTypeMap<{ size: number; ink: string }>>;
