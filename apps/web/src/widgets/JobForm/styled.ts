'use client';

import { Alert, Box, Button, Card, CardContent, Container, Divider, Stack, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

export const FormContainer = styled(Container)(({ theme }) =>
  theme.unstable_sx({ py: 5 }),
);

export const BackButton = styled(Button)(({ theme }) =>
  theme.unstable_sx({ mb: 3, fontWeight: 700 }),
);

export const HeaderBox = styled(Box)(({ theme }) => theme.unstable_sx({ mb: 4 }));

export const PageTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ letterSpacing: '-0.03em', mb: 1 }),
);

export const ErrorAlert = styled(Alert)(({ theme }) =>
  theme.unstable_sx({ mb: 3, borderRadius: 3, fontWeight: 600 }),
);

export const FormCard = styled(Card)(({ theme }) =>
  theme.unstable_sx({ borderRadius: 4 }),
);

export const FormCardContent = styled(CardContent)(({ theme }) =>
  theme.unstable_sx({ p: { xs: 3, md: 5 } }),
);

export const SectionTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ mb: 3 }),
);

export const SectionDivider = styled(Divider)(({ theme }) =>
  theme.unstable_sx({ my: 4 }),
);

export const ActionsRow = styled(Stack)(({ theme }) => theme.unstable_sx({ mt: 4 }));

export const ActionButton = styled(Button)(({ theme }) =>
  theme.unstable_sx({ px: 4, py: 1.5 }),
);
