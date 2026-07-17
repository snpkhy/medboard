'use client';

import { Box, FormHelperText, InputAdornment, TextField, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

export const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    bgcolor: 'background.paper',
    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
    fontSize: '13.5px',
    height: '48px',
    '& fieldset': {
      borderColor: 'divider',
    },
    '&:hover fieldset': {
      borderColor: 'grey.400',
    },
    '&.Mui-focused fieldset': {
      borderColor: 'primary.main',
      borderWidth: '1.5px',
    },
  },
} as const;

export const FieldStack = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    flexDirection: 'column',
    gap: '7px',
  }),
);

export const FieldLabel = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontSize: '12px',
    fontWeight: 700,
    color: 'text.secondary',
  }),
) as typeof Typography;

export const Field = styled(TextField)(({ theme }) => theme.unstable_sx({ ...fieldSx }));

export const StartAdornment = styled(InputAdornment)(({ theme }) =>
  theme.unstable_sx({
    mr: '8px',
    color: 'grey.400',
  }),
);

export const FieldError = styled(FormHelperText)(({ theme }) =>
  theme.unstable_sx({
    ml: '4px',
    mt: '2px',
    fontSize: '11px',
    fontWeight: 500,
  }),
);
