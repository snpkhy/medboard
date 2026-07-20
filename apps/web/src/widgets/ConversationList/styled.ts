'use client';

import { Alert, Avatar, Box, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

export const ErrorAlert = styled(Alert)(({ theme }) =>
  theme.unstable_sx({ m: 3, borderRadius: 3 }),
);

export const SkeletonRow = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    alignItems: 'center',
    gap: 1.75,
    px: 2.5,
    py: 1.75,
  }),
);

export const SkeletonBody = styled(Box)(({ theme }) => theme.unstable_sx({ flex: 1 }));

export const EmptyRoot = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    textAlign: 'center',
    py: 10,
    color: 'text.secondary',
    '& > svg': { fontSize: 44, mb: 1, opacity: 0.4 },
  }),
);

export const EmptyTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ fontWeight: 600 }),
);

export const EmptyHint = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ fontSize: '0.875rem' }),
);

export const ListRoot = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'flex', flexDirection: 'column' }),
);

export const Row = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    alignItems: 'center',
    gap: 1.75,
    px: 2.5,
    py: 1.75,
    textDecoration: 'none',
    color: 'inherit',
    borderBottom: '1px solid',
    borderColor: 'divider',
    transition: 'background 0.14s',
    '&:hover': { bgcolor: 'brand.hover' },
  }),
) as typeof Box;

export const CounterpartAvatar = styled(Avatar)(({ theme }) =>
  theme.unstable_sx({
    width: 44,
    height: 44,
    bgcolor: 'brand.tint',
    color: 'brand.tintText',
    fontWeight: 700,
    fontSize: 15,
  }),
);

export const RowBody = styled(Box)(({ theme }) =>
  theme.unstable_sx({ flex: 1, minWidth: 0 }),
);

export const RowHeader = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'flex', justifyContent: 'space-between', gap: 1 }),
);

export const CounterpartName = styled(Typography, {
  shouldForwardProp: (prop) => prop !== 'unread',
})<{ unread?: boolean }>(({ theme, unread }) =>
  theme.unstable_sx({ fontWeight: unread ? 700 : 600, fontSize: '0.9375rem' }),
);

export const LastActivity = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ fontSize: '0.75rem', color: 'text.secondary', flexShrink: 0 }),
);

export const JobTitleText = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ fontSize: '0.8125rem', color: 'primary.dark' }),
);

export const LastMessageText = styled(Typography, {
  shouldForwardProp: (prop) => prop !== 'unread',
})<{ unread?: boolean }>(({ theme, unread }) =>
  theme.unstable_sx({
    fontSize: '0.8438rem',
    color: unread ? 'text.primary' : 'text.secondary',
    fontWeight: unread ? 600 : 400,
  }),
);
