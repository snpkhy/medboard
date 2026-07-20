'use client';

import { IconButton } from '@mui/material';
import { styled } from '@mui/material/styles';

export const SaveIconButton = styled(IconButton, {
  shouldForwardProp: (prop) => prop !== 'saved',
})<{ saved?: boolean }>(({ theme, saved }) =>
  theme.unstable_sx({
    bgcolor: 'background.paper',
    border: '1px solid',
    borderColor: saved ? 'primary.light' : 'divider',
    color: saved ? 'primary.main' : 'text.secondary',
    '&:hover': { bgcolor: 'brand.canvas', color: 'primary.main' },
  }),
);
