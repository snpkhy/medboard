'use client';

import { Box } from '@mui/material';
import { styled } from '@mui/material/styles';

export const PaginationRow = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'flex', justifyContent: 'center', mt: 4 }),
);
