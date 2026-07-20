'use client';

import { Container, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';
import Link from 'next/link';

export const LegalContainer = styled(Container)(({ theme }) =>
  theme.unstable_sx({ py: { xs: 5, md: 7 } }),
);

export const PageTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ letterSpacing: '-0.03em' }),
) as typeof Typography;

export const UpdatedAt = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ color: 'text.secondary', fontSize: 14, mt: 1 }),
);

export const SectionTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontWeight: 750,
    fontSize: 19,
    letterSpacing: '-0.01em',
    mt: 4.5,
    mb: 1.25,
    scrollMarginTop: 90,
  }),
) as typeof Typography;

export const BodyText = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    color: 'text.secondary',
    fontSize: 15,
    lineHeight: 1.7,
    mb: 1.5,
  }),
);

export const IntroText = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    color: 'text.secondary',
    fontSize: 15,
    lineHeight: 1.7,
    mb: 1.5,
    mt: 3.5,
  }),
);

export const CrossLink = styled(Link)(({ theme }) =>
  theme.unstable_sx({
    color: 'primary.dark',
    fontWeight: 600,
    textDecoration: 'none',
    '&:hover': { textDecoration: 'underline' },
  }),
);
