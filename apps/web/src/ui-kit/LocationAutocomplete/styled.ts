'use client';

import { Autocomplete, type AutocompleteProps } from '@mui/material';
import { styled } from '@mui/material/styles';

export const StyledAutocomplete = styled(Autocomplete)(({ theme }) =>
  theme.unstable_sx({
    '& .MuiAutocomplete-inputRoot': {
      // Maintain consistent height with regular TextFields.
      py: 0,
    },
  }),
) as typeof Autocomplete;

/** Re-export the prop type for consumers that need to extend it. */
export type { AutocompleteProps };
