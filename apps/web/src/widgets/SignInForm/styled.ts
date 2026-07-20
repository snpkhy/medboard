'use client';

import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import { Alert, Box, Checkbox, FormControlLabel, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

export const FormRoot = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    width: '100%',
    mt: '22px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  }),
) as typeof Box;

export const FormAlert = styled(Alert)(({ theme }) => theme.unstable_sx({ borderRadius: 2 }));

export const EmailIcon = styled(EmailOutlinedIcon)(({ theme }) =>
  theme.unstable_sx({ fontSize: '17px' }),
);

export const OptionsRow = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    mt: '-2px',
  }),
);

export const RememberCheckbox = styled(Checkbox)(({ theme }) =>
  theme.unstable_sx({
    p: '6px',
    color: 'brand.borderStrong',
    '&.Mui-checked': {
      color: 'primary.main',
    },
    borderRadius: '4px',
  }),
);

export const RememberLabel = styled(FormControlLabel)(({ theme }) =>
  theme.unstable_sx({ mr: 0 }),
);

export const RememberText = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontSize: '13px',
    fontWeight: 600,
    color: 'text.secondary',
    userSelect: 'none',
  }),
);

export const ForgotLink = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontSize: '13px',
    fontWeight: 700,
    color: 'primary.main',
    textDecoration: 'none',
    '&:hover': {
      textDecoration: 'underline',
    },
  }),
) as typeof Typography;
