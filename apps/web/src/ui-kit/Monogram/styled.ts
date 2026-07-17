'use client';

import { Box } from '@mui/material';
import { styled } from '@mui/material/styles';

export const Root = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'size' && prop !== 'radius',
})<{ size: number; radius?: number }>(({ theme, size, radius }) =>
  theme.unstable_sx({
    width: size,
    height: size,
    borderRadius: radius ? `${radius}px` : `${size * 0.26}px`,
    background: '#EDF2F9',
    color: '#1D3461',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 800,
    fontSize: size * 0.36,
    flexShrink: 0,
    letterSpacing: '-0.01em',
  }),
);
