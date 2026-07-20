'use client';

import { Box } from '@mui/material';
import { styled } from '@mui/material/styles';

export const LoadingRoot = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '80vh',
  }),
);
