'use client';

import { Alert } from '@mui/material';
import { styled } from '@mui/material/styles';

export const ToastAlert = styled(Alert)(({ theme }) =>
  theme.unstable_sx({
    borderRadius: 3,
    fontWeight: 600,
    boxShadow: 3,
  }),
);
