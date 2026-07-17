'use client';

import { Button, Paper, Typography, type TypographyTypeMap } from '@mui/material';
import { type OverridableComponent } from '@mui/material/OverridableComponent';
import { styled } from '@mui/material/styles';

export const Root = styled(Paper, {
  shouldForwardProp: (prop) => prop !== 'compact',
})<{ compact?: boolean }>(({ theme, compact }) =>
  theme.unstable_sx({
    p: compact ? 5 : 8,
    textAlign: 'center',
    borderRadius: 4,
    bgcolor: 'background.paper',
  }),
);

export const IconSlot = styled(Typography, {
  shouldForwardProp: (prop) => prop !== 'compact',
})<{ compact?: boolean }>(({ theme, compact }) =>
  theme.unstable_sx({
    color: 'text.disabled',
    mb: 1.5,
    '& svg': { fontSize: compact ? 44 : 52 },
  }),
) as OverridableComponent<TypographyTypeMap<{ compact?: boolean }>>;

export const Description = styled(Typography, {
  shouldForwardProp: (prop) => prop !== 'hasAction',
})<{ hasAction?: boolean }>(({ theme, hasAction }) =>
  theme.unstable_sx({
    mb: hasAction ? 3 : 0,
    maxWidth: 420,
    mx: 'auto',
  }),
);

export const ActionButton = styled(Button)(({ theme }) =>
  theme.unstable_sx({
    borderRadius: 999,
    px: 3.5,
    fontWeight: 700,
  }),
) as typeof Button;
