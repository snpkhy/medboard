'use client';

import { Alert, Box, Button, Paper, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

import { PROFILE_FORM_MIN_HEIGHT } from './profile-form.constants';

export const FormCard = styled(Paper)(({ theme }) =>
  theme.unstable_sx({
    p: { xs: 3, md: 4 },
    borderRadius: 4,
    minHeight: PROFILE_FORM_MIN_HEIGHT,
  }),
);

export const SectionLabel = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'brand.muted',
    fontWeight: 700,
    mb: 1.5,
  }),
);

export const FormAlert = styled(Alert)(({ theme }) => theme.unstable_sx({ mb: 2 }));

export const FormRoot = styled(Box)(({ theme }) => theme.unstable_sx({ mt: 2 })) as typeof Box;

export const SubmitRow = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'flex', justifyContent: 'flex-end', mt: 4 }),
);

export const SubmitButton = styled(Button)(({ theme }) =>
  theme.unstable_sx({ px: 4, width: { xs: '100%', sm: 'auto' } }),
);
