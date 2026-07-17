'use client';

import { Button } from '@mui/material';
import { styled } from '@mui/material/styles';

export const SubmitButton = styled(Button)(({ theme }) =>
  theme.unstable_sx({
    borderRadius: '50px',
    height: '48px',
    bgcolor: 'primary.main',
    color: 'primary.contrastText',
    textTransform: 'none',
    fontSize: '14.5px',
    fontWeight: 700,
    boxShadow: 'none',
    gap: '8px',
    mt: '4px',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    '&:hover': {
      bgcolor: 'primary.dark',
      boxShadow: '0px 8px 18px rgba(74, 127, 212, 0.22)',
    },
    '&.Mui-disabled': {
      bgcolor: 'rgba(74, 127, 212, 0.34)',
      color: 'rgba(255, 255, 255, 0.86)',
    },
  }),
);
