'use client';

import { TextField } from '@mui/material';
import { styled } from '@mui/material/styles';

export const RoundedTextField = styled(TextField)(({ theme }) =>
  theme.unstable_sx({
    '& .MuiInputBase-root': { borderRadius: '12px' },
  }),
);
