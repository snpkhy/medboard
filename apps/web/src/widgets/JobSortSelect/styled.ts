'use client';

import { FormControl, Select } from '@mui/material';
import { styled } from '@mui/material/styles';

export const SortFormControl = styled(FormControl)(({ theme }) =>
  theme.unstable_sx({ minWidth: 200 }),
);

export const SortSelect = styled(Select)(({ theme }) =>
  theme.unstable_sx({ borderRadius: '12px', bgcolor: 'background.paper', fontWeight: 600 }),
) as unknown as typeof Select;
