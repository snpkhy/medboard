'use client';

import { Avatar, Box, Card, CardActionArea, Chip, Stack, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

export const CardRoot = styled(Card)(({ theme }) =>
  theme.unstable_sx({
    position: 'relative',
    transition: 'all 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)',
    borderRadius: 4,
    '&:hover': {
      transform: 'translateY(-3px)',
      boxShadow: '0 8px 24px rgba(30,50,80,0.08), 0 2px 8px rgba(30,50,80,0.04)',
      borderColor: 'primary.light',
    },
  }),
);

export const ActionArea = styled(CardActionArea)(({ theme }) =>
  theme.unstable_sx({
    height: '100%',
  }),
) as typeof CardActionArea;

export const CardBody = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    p: { xs: 2.25, sm: 3 },
  }),
);

export const DoctorAvatar = styled(Avatar)(({ theme }) =>
  theme.unstable_sx({
    width: { xs: 52, sm: 60 },
    height: { xs: 52, sm: 60 },
    bgcolor: 'primary.main',
    color: 'primary.contrastText',
    fontWeight: 800,
    fontSize: { xs: '1.125rem', sm: '1.375rem' },
    borderRadius: '50%',
  }),
);

export const ContentColumn = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    flex: 1,
    minWidth: 0,
  }),
);

export const DoctorName = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontWeight: 800,
    lineHeight: 1.25,
    mb: 0.25,
    letterSpacing: '-0.01em',
  }),
);

export const Specialization = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    color: 'primary.main',
    fontWeight: 700,
    fontSize: '0.9375rem',
  }),
);

export const MetaRow = styled(Stack)(({ theme }) =>
  theme.unstable_sx({
    mt: 1.5,
  }),
);

export const MetaChip = styled(Chip)(({ theme }) =>
  theme.unstable_sx({
    bgcolor: 'background.default',
    border: '1px solid',
    borderColor: 'divider',
    fontWeight: 650,
    color: 'text.secondary',
    '& .MuiChip-icon': { fontSize: 16 },
  }),
);

export const RemoteChip = styled(Chip)(({ theme }) =>
  theme.unstable_sx({
    bgcolor: 'brand.tint',
    color: 'primary.dark',
    fontWeight: 750,
    border: 'none',
  }),
);

export const RelocationChip = styled(Chip)(({ theme }) =>
  theme.unstable_sx({
    bgcolor: 'success.light',
    color: 'success.dark',
    fontWeight: 750,
    border: 'none',
    opacity: 0.85,
  }),
);

export const BioPreview = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    mt: 1.5,
    color: 'text.secondary',
    fontSize: '0.875rem',
    lineHeight: 1.6,
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  }),
);
