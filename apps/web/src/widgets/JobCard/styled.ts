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

/** Sibling of CardActionArea (not a child) — a button nested in the card's <a> would be invalid HTML. */
export const BookmarkSlot = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    position: 'absolute',
    top: 14,
    right: 14,
    zIndex: 1,
  }),
);

export const ActionArea = styled(CardActionArea)(({ theme }) =>
  theme.unstable_sx({
    height: '100%',
  }),
) as typeof CardActionArea;

export const CardBody = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    p: { xs: 2.5, sm: 3 },
  }),
);

export const ContentColumn = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    flex: 1,
    minWidth: 0,
  }),
);

export const ChipRow = styled(Stack)(({ theme }) =>
  theme.unstable_sx({
    mt: 2,
  }),
);

export const EmployerAvatar = styled(Avatar)(({ theme }) =>
  theme.unstable_sx({
    width: 52,
    height: 52,
    bgcolor: 'brand.tint',
    color: 'primary.main',
    fontWeight: 800,
    fontSize: '1.25rem',
    borderRadius: 3,
  }),
);

/** pr reserves room for the absolute bookmark button */
export const TitleBlock = styled(Box)(({ theme }) => theme.unstable_sx({ pr: 4.5 }));

export const JobTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontWeight: 800,
    lineHeight: 1.2,
    mb: 0.5,
    letterSpacing: '-0.01em',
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

export const UrgentChip = styled(Chip)(({ theme }) =>
  theme.unstable_sx({
    bgcolor: 'error.light',
    color: 'error.main',
    fontWeight: 750,
    border: 'none',
    '& .MuiChip-icon': { fontSize: 16, color: 'error.main' },
  }),
);

export const SpecializationChip = styled(Chip)(({ theme }) =>
  theme.unstable_sx({
    bgcolor: 'brand.tint',
    color: 'primary.dark',
    fontWeight: 700,
    border: 'none',
    px: 1,
  }),
);

export const FooterRow = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    mt: 3,
    pt: 2.5,
    borderTop: '1px solid',
    borderColor: 'divider',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 2,
  }),
);

export const SalaryAmount = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontWeight: 800,
    fontSize: '1.125rem',
    color: 'primary.main',
    letterSpacing: '-0.02em',
  }),
) as typeof Typography;

export const SalaryPeriodText = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontSize: '0.875rem',
    color: 'text.secondary',
    fontWeight: 650,
  }),
) as typeof Typography;

export const SalaryNegotiable = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontWeight: 650,
    color: 'text.secondary',
    fontSize: '0.9375rem',
  }),
) as typeof Typography;
