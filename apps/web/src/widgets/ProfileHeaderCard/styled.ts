'use client';

import { Avatar, Box, Chip, LinearProgress, Paper, Stack, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

export const Root = styled(Paper)(({ theme }) =>
  theme.unstable_sx({ p: { xs: 3, md: 4 }, borderRadius: 4, mb: 3 }),
);

export const IdentityAvatar = styled(Avatar)(({ theme }) =>
  theme.unstable_sx({
    width: 72,
    height: 72,
    bgcolor: 'primary.light',
    color: 'primary.contrastText',
    fontWeight: 800,
    fontSize: '1.5rem',
  }),
);

export const IdentityBody = styled(Box)(({ theme }) =>
  theme.unstable_sx({ flex: 1, minWidth: 0 }),
);

export const FullName = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ letterSpacing: '-0.02em' }),
);

export const RoleChip = styled(Chip)(({ theme }) =>
  theme.unstable_sx({
    borderRadius: 999,
    fontWeight: 700,
    bgcolor: 'brand.tint',
    color: 'primary.dark',
  }),
);

export const Email = styled(Typography)(({ theme }) => theme.unstable_sx({ mt: 0.25 }));

export const MetaRow = styled(Box)(({ theme }) => theme.unstable_sx({ mt: 1 }));

export const MetaIconWrap = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'inline-flex',
    '& svg': { fontSize: 18, color: 'text.secondary' },
  }),
);

export const CompletenessBlock = styled(Box)(({ theme }) =>
  theme.unstable_sx({ mt: 3, pt: 2.5, borderTop: '1px solid', borderColor: 'divider' }),
);

export const CompletenessHeader = styled(Stack)(({ theme }) =>
  theme.unstable_sx({ mb: 1 }),
);

export const CompletenessCaption = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'brand.muted',
    fontWeight: 700,
  }),
);

export const CompletenessBar = styled(LinearProgress)(({ theme }) =>
  theme.unstable_sx({
    height: 8,
    borderRadius: 999,
    bgcolor: 'brand.tint',
    '& .MuiLinearProgress-bar': { borderRadius: 999 },
  }),
);

export const ItemsLeftHint = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ display: 'block', mt: 0.75 }),
) as typeof Typography;
