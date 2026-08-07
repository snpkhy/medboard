'use client';

import { Box, Container, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

export const Root = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    mt: 8,
    py: 4,
    borderTop: '1px solid',
    borderColor: 'divider',
  }),
) as typeof Box;

export const Inner = styled(Container)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    flexWrap: 'wrap',
    gap: 2.25,
    justifyContent: 'space-between',
    alignItems: 'center',
    px: { xs: 2.25, md: 3.5 },
  }),
);

export const BrandBlock = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    alignItems: 'center',
    gap: 1.75,
    flexWrap: 'wrap',
  }),
);

export const Copyright = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ color: 'brand.muted', fontSize: 13 }),
);

export const AuthorBadge = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    color: 'brand.muted',
    fontSize: 13,
    display: 'inline-flex',
    alignItems: 'center',
    gap: 0.5,
  }),
) as typeof Typography;

export const AuthorName = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    color: 'text.primary',
    fontWeight: 650,
    fontSize: 'inherit',
  }),
) as typeof Typography;

export const LinkRow = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    gap: 2,
    color: 'brand.muted',
    fontSize: 13,
    fontWeight: 600,
  }),
);

export const FooterLink = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontSize: 'inherit',
    fontWeight: 'inherit',
    color: 'inherit',
    textDecoration: 'none',
    '&:hover': { color: 'text.primary' },
  }),
) as typeof Typography;
