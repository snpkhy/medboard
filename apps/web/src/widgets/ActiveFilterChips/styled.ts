'use client';

import { Chip, Stack, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

export const ChipsRow = styled(Stack)(({ theme }) =>
  theme.unstable_sx({ mb: 2.5, rowGap: 1 }),
);

export const RowLabel = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontSize: 12.5,
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    fontWeight: 700,
    color: 'text.secondary',
    mr: 0.25,
    display: { xs: 'none', sm: 'inline' },
  }),
) as typeof Typography;

export const FilterChip = styled(Chip)(({ theme }) =>
  theme.unstable_sx({
    bgcolor: 'brand.tint',
    color: 'brand.tintText',
    fontWeight: 650,
    border: 'none',
    maxWidth: 260,
    '& .MuiChip-deleteIcon': {
      color: 'brand.tintText',
      opacity: 0.55,
      fontSize: 17,
      '&:hover': { opacity: 1, color: theme.palette.primary.main },
    },
    '&:hover': { bgcolor: 'brand.tint', filter: 'brightness(0.96)' },
  }),
);

export const ClearAllChip = styled(Chip)(({ theme }) =>
  theme.unstable_sx({
    borderColor: 'divider',
    color: 'text.secondary',
    fontWeight: 650,
    '&:hover': { bgcolor: 'brand.hover', color: 'text.primary' },
  }),
);
