'use client';

import { styled } from '@mui/material/styles';

import { DebouncedTextField } from '../../ui-kit/DebouncedTextField';

// Brand tokens are referenced by path (not `theme.palette.brand.*`) so the
// component still renders under MUI's default theme, e.g. in unit tests.
export const SearchField = styled(DebouncedTextField)(({ theme }) =>
  theme.unstable_sx({
    '& .MuiInputBase-root': {
      borderRadius: 999,
      bgcolor: 'background.paper',
      // A fully rounded field needs its content inset further than a rectangular
      // one, otherwise the icon collides with the curve.
      pl: 2.25,
      pr: 1,
      fontSize: '0.9375rem',
      fontWeight: 500,
      boxShadow: theme.shadows[1],
      transition: 'box-shadow 0.18s, border-color 0.18s',
    },
    '& .MuiInputBase-input': { py: 1.5, pl: 0 },
    '& .MuiInputAdornment-positionStart': {
      mr: 1.25,
      '& .MuiSvgIcon-root': { fontSize: 21, color: 'text.secondary' },
    },
    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'divider' },
    '& .MuiInputBase-root:hover .MuiOutlinedInput-notchedOutline': {
      borderColor: 'brand.borderStrong',
    },
    '& .MuiInputBase-root.Mui-focused': { boxShadow: theme.shadows[3] },
  }),
) as typeof DebouncedTextField;
