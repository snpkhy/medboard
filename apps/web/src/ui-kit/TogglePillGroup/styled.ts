'use client';

import { Box } from '@mui/material';
import { styled } from '@mui/material/styles';

export const PillRow = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'flex', flexWrap: 'wrap', gap: 0.75 }),
);

/**
 * A real `<button>` rather than a polymorphic Box: it needs no `component` prop
 * and keeps `selected` in the public type without an overridable-component cast.
 * Brand colours are referenced by token path so the pill still renders under
 * MUI's default theme (e.g. in unit tests).
 */
export const Pill = styled('button', {
  shouldForwardProp: (prop) => prop !== 'selected',
})<{ selected?: boolean }>(({ theme, selected }) =>
  theme.unstable_sx({
    appearance: 'none',
    m: 0,
    border: '1px solid',
    borderColor: selected ? 'primary.main' : 'divider',
    bgcolor: selected ? 'primary.main' : 'transparent',
    color: selected ? 'primary.contrastText' : 'text.secondary',
    borderRadius: 999,
    px: 1.75,
    py: 0.85,
    fontSize: '0.875rem',
    fontWeight: selected ? 700 : 550,
    fontFamily: 'inherit',
    lineHeight: 1.3,
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 0.625,
    transition: 'all 0.14s',
    '&:hover': {
      borderColor: selected ? 'primary.main' : 'brand.borderStrong',
      bgcolor: selected ? 'primary.dark' : 'brand.hover',
    },
    '&:focus-visible': {
      outline: `2px solid ${theme.palette.primary.main}`,
      outlineOffset: 2,
    },
    '&:disabled': { opacity: 0.5, cursor: 'default' },
    '& .MuiSvgIcon-root': { fontSize: 16 },
  }),
);
