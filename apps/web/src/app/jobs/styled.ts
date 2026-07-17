'use client';

import { Alert, Box, Container, Skeleton, Stack, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

export const PageContainer = styled(Container)(({ theme }) => theme.unstable_sx({ py: 6 }));

export const PageTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ letterSpacing: '-0.03em' }),
) as typeof Typography;

export const ResultsColumn = styled(Box)(({ theme }) =>
  theme.unstable_sx({ flex: 1, width: '100%' }),
);

export const RoundedAlert = styled(Alert)(({ theme }) => theme.unstable_sx({ borderRadius: 3 }));

export const ResultsHeader = styled(Stack)(({ theme }) => theme.unstable_sx({ mb: 2 }));

export const TitleSkeleton = styled(Skeleton)(({ theme }) => theme.unstable_sx({ mb: 2 }));

export const FiltersSkeleton = styled(Skeleton)(({ theme }) =>
  theme.unstable_sx({
    width: 276,
    height: 520,
    borderRadius: '18px',
    display: { xs: 'none', md: 'block' },
    flexShrink: 0,
  }),
);

export const CardSkeleton = styled(Skeleton)(({ theme }) => theme.unstable_sx({ borderRadius: 4 }));
