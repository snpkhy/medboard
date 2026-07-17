'use client';

import { Alert, Avatar, Box, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

export const LoadingRoot = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'flex', justifyContent: 'center', py: 10 }),
);

export const ErrorAlert = styled(Alert)(({ theme }) => theme.unstable_sx({ m: 3 }));

export const Root = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    flexDirection: 'column',
    height: 'calc(100vh - 70px)',
    maxWidth: 860,
    mx: 'auto',
    bgcolor: 'background.paper',
    borderLeft: '1px solid',
    borderRight: '1px solid',
    borderColor: 'divider',
  }),
);

export const Header = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    alignItems: 'center',
    gap: 1.5,
    px: 2.5,
    py: 1.75,
    borderBottom: '1px solid',
    borderColor: 'divider',
  }),
);

export const BackLink = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    color: 'text.secondary',
    '& svg': { fontSize: 22 },
  }),
) as typeof Box;

export const CounterpartAvatar = styled(Avatar)(({ theme }) =>
  theme.unstable_sx({
    width: 38,
    height: 38,
    bgcolor: 'brand.tint',
    color: 'brand.tintText',
    fontWeight: 700,
    fontSize: 14,
  }),
);

export const HeaderBody = styled(Box)(({ theme }) => theme.unstable_sx({ minWidth: 0 }));

export const CounterpartName = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ fontWeight: 650, fontSize: '0.9375rem' }),
);

export const JobLink = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontSize: '0.8125rem',
    color: 'text.secondary',
    textDecoration: 'none',
    '&:hover': { color: 'primary.main' },
  }),
) as typeof Typography;
