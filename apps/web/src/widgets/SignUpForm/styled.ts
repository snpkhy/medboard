'use client';

import BusinessRoundedIcon from '@mui/icons-material/BusinessRounded';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import MedicalServicesOutlinedIcon from '@mui/icons-material/MedicalServicesOutlined';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import { Alert, Box, Checkbox, FormHelperText, Typography } from '@mui/material';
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

export const PersonIcon = styled(PersonOutlineRoundedIcon)(({ theme }) =>
  theme.unstable_sx({ fontSize: '17px' }),
);

export const BusinessIcon = styled(BusinessRoundedIcon)(({ theme }) =>
  theme.unstable_sx({ fontSize: '17px' }),
);

export const MedicalIcon = styled(MedicalServicesOutlinedIcon)(({ theme }) =>
  theme.unstable_sx({ fontSize: '17px' }),
);

export const EmailIcon = styled(EmailOutlinedIcon)(({ theme }) =>
  theme.unstable_sx({ fontSize: '17px' }),
);

export const AgreeLabel = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    cursor: 'pointer',
    userSelect: 'none',
  }),
) as typeof Box;

export const AgreeCheckbox = styled(Checkbox)(({ theme }) =>
  theme.unstable_sx({
    p: '6px',
    color: 'brand.borderStrong',
    '&.Mui-checked': {
      color: 'primary.main',
    },
    borderRadius: '4px',
  }),
);

export const AgreeText = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ fontSize: '13px', fontWeight: 600, color: 'text.secondary' }),
);

export const PolicyLink = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    color: 'primary.dark',
    fontWeight: 700,
    textDecoration: 'none',
    '&:hover': { textDecoration: 'underline' },
  }),
) as typeof Box;

export const AgreeError = styled(FormHelperText)(({ theme }) =>
  theme.unstable_sx({ ml: '4px', mt: '2px', fontSize: '11px', fontWeight: 500 }),
);

export const FootnoteText = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ fontSize: '12.5px', color: 'text.secondary', textAlign: 'center' }),
);
