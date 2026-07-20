'use client';

import { Alert, Box, Container } from '@mui/material';
import { styled } from '@mui/material/styles';

export const LoaderBox = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '60vh',
  }),
);

export const EditContainer = styled(Container)(({ theme }) => theme.unstable_sx({ py: 6 }));

export const ClosedAlert = styled(Alert)(({ theme }) =>
  theme.unstable_sx({ borderRadius: 3, fontWeight: 600 }),
);
