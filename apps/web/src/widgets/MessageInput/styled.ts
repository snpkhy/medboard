'use client';

import { Box, IconButton, TextField } from '@mui/material';
import { styled } from '@mui/material/styles';

export const Root = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    gap: 1,
    alignItems: 'flex-end',
    px: 2.5,
    py: 1.75,
    borderTop: '1px solid',
    borderColor: 'divider',
  }),
);

export const Input = styled(TextField)(({ theme }) =>
  theme.unstable_sx({
    '& .MuiOutlinedInput-root': { borderRadius: 3, bgcolor: 'brand.hover' },
  }),
);

export const SendButton = styled(IconButton)(({ theme }) =>
  theme.unstable_sx({
    width: 42,
    height: 42,
    '& svg': { fontSize: 20 },
  }),
);
