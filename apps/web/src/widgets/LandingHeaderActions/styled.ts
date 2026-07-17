'use client';

import { Avatar, Box, Button } from '@mui/material';
import { styled } from '@mui/material/styles';

/** Reserve width while auth resolves so the header doesn't jump. */
export const LoadingPlaceholder = styled(Box)(({ theme }) =>
  theme.unstable_sx({ width: 168, height: 36 }),
);

export const Root = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'flex', alignItems: 'center', gap: 1.25 }),
);

export const GoToAppButton = styled(Button)(({ theme }) =>
  theme.unstable_sx({
    display: { xs: 'none', sm: 'inline-flex' },
    whiteSpace: 'nowrap',
  }),
) as typeof Button;

export const ProfileLink = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'flex', textDecoration: 'none' }),
) as typeof Box;

export const ProfileAvatar = styled(Avatar)(({ theme }) =>
  theme.unstable_sx({
    width: 36,
    height: 36,
    bgcolor: 'primary.light',
    color: 'primary.contrastText',
    fontWeight: 750,
    fontSize: 13,
    border: `2px solid ${theme.palette.background.paper}`,
    boxShadow: `0 0 0 1.5px ${theme.palette.divider}`,
  }),
);

export const SignInButton = styled(Button)(({ theme }) =>
  theme.unstable_sx({
    borderColor: 'divider',
    color: 'text.primary',
    whiteSpace: 'nowrap',
    '&:hover': { borderColor: 'brand.borderStrong', bgcolor: 'brand.canvas' },
  }),
) as typeof Button;

export const GetStartedButton = styled(Button)(({ theme }) =>
  theme.unstable_sx({ display: { xs: 'none', sm: 'inline-flex' } }),
) as typeof Button;
