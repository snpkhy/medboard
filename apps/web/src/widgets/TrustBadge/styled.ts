'use client';

import { Box, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

export const Root = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: 'rgba(255, 255, 255, 0.6)',
    mt: 'auto',
  }),
);

export const BadgeText = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontSize: '12px',
    fontWeight: 400,
    letterSpacing: '0.02em',
  }),
);
