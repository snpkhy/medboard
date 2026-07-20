'use client';

import { List, ListItem, Stack, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

export const Title = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    mb: 2,
  }),
);

export const InputRow = styled(Stack)(({ theme }) =>
  theme.unstable_sx({
    mb: 2,
  }),
);

export const Items = styled(List)(({ theme }) =>
  theme.unstable_sx({
    mb: 3,
  }),
);

export const Item = styled(ListItem)(({ theme }) =>
  theme.unstable_sx({
    bgcolor: 'background.default',
    borderRadius: 2,
    mb: 1,
  }),
);
