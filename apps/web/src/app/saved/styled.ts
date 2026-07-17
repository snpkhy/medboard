'use client';

import { Box, Container, Skeleton, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

export const SavedContainer = styled(Container)(({ theme }) => theme.unstable_sx({ py: 5 }));

export const PageIntro = styled(Box)(({ theme }) => theme.unstable_sx({ mb: 4 }));

export const PageTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ letterSpacing: '-0.03em', mb: 1 }),
);

export const SkeletonGrid = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'grid', gap: 2.5 }),
);

export const CardSkeleton = styled(Skeleton)(({ theme }) => theme.unstable_sx({ borderRadius: 4 }));
