'use client';

import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { IconButton } from '@mui/material';
import { styled } from '@mui/material/styles';

export const LockIcon = styled(LockOutlinedIcon)(({ theme }) =>
  theme.unstable_sx({
    fontSize: '17px',
  }),
);

export const VisibilityToggle = styled(IconButton)(({ theme }) =>
  theme.unstable_sx({
    color: 'grey.400',
  }),
);
