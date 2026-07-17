'use client';

import { Alert, Box, Container, Skeleton, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

export const ProfileContainer = styled(Container)(({ theme }) => theme.unstable_sx({ py: 5 }));

export const ProfileIntro = styled(Box)(({ theme }) => theme.unstable_sx({ mb: 4 }));

export const ProfileTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ letterSpacing: '-0.03em', mb: 1 }),
);

export const IncompleteProfileAlert = styled(Alert)(({ theme }) =>
  theme.unstable_sx({ mb: 3, borderRadius: 3, fontWeight: 600 }),
);

/* loading.tsx skeletons */

export const TitleSkeleton = styled(Skeleton)(({ theme }) => theme.unstable_sx({ mb: 1 }));

export const SubtitleSkeleton = styled(Skeleton)(({ theme }) => theme.unstable_sx({ mb: 4 }));

export const HeaderCardSkeleton = styled(Skeleton)(({ theme }) =>
  theme.unstable_sx({ borderRadius: 4, mb: 3 }),
);

export const FormCardSkeleton = styled(Skeleton)(({ theme }) =>
  theme.unstable_sx({ borderRadius: 4 }),
);
