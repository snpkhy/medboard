'use client';

import { Container, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

export const MessagesContainer = styled(Container)(({ theme }) => theme.unstable_sx({ py: 5 }));

export const MessagesTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ letterSpacing: '-0.03em' }),
) as typeof Typography;
