'use client';

import { Alert, Box, CircularProgress, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

export const CheckingRoot = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    width: '100%',
    mt: '22px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    color: 'text.secondary',
    py: '24px',
  }),
);

export const CheckingSpinner = styled(CircularProgress)(({ theme }) =>
  theme.unstable_sx({ color: 'primary.main' }),
);

export const CheckingText = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ fontSize: '13px', fontWeight: 600 }),
);

export const MissingRoot = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    width: '100%',
    mt: '22px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  }),
);

export const FormAlert = styled(Alert)(({ theme }) => theme.unstable_sx({ borderRadius: 2 }));

export const MissingText = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ fontSize: '13px', color: 'text.secondary' }),
);

export const RequestLink = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    color: 'primary.dark',
    fontWeight: 700,
    textDecoration: 'none',
    '&:hover': { textDecoration: 'underline' },
  }),
) as typeof Box;

export const FormRoot = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    width: '100%',
    mt: '22px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  }),
) as typeof Box;
