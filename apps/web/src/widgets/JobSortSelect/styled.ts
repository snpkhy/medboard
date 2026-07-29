'use client';

import { Box, FormControl, Select, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

export const SortRow = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    minWidth: 0,
    // Fills its half of the mobile controls row, but must size to content from
    // `sm` up — there it is `flex: 0 0 auto`, so a 100% width would resolve
    // against a content-sized parent and push the page wider than the viewport.
    width: { xs: '100%', sm: 'auto' },
  }),
);

/** Hidden on small screens — the select's own value reads clearly enough there. */
export const SortLabel = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontSize: '0.875rem',
    color: 'text.secondary',
    fontWeight: 600,
    whiteSpace: 'nowrap',
    display: { xs: 'none', sm: 'inline' },
  }),
) as typeof Typography;

export const SortFormControl = styled(FormControl)(({ theme }) =>
  theme.unstable_sx({ flex: { xs: 1, sm: '0 0 auto' }, minWidth: { xs: 0, sm: 196 } }),
);

export const SortSelect = styled(Select)(({ theme }) =>
  theme.unstable_sx({
    borderRadius: '12px',
    bgcolor: 'background.paper',
    fontWeight: 600,
    fontSize: '0.875rem',
    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'divider' },
    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'brand.borderStrong' },
  }),
) as unknown as typeof Select;
