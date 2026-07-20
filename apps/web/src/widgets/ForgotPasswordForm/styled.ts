'use client';

import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import { Alert, Box, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

export const SentRoot = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    width: '100%',
    mt: '22px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    gap: '16px',
  }),
);

export const IconCircle = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    width: 72,
    height: 72,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    bgcolor: 'brand.tint',
    color: 'primary.dark',
  }),
);

export const MailIcon = styled(MarkEmailReadOutlinedIcon)(({ theme }) =>
  theme.unstable_sx({ fontSize: 34 }),
);

export const SentTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ fontSize: '18px', fontWeight: 750, color: 'text.primary' }),
);

export const SentBody = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ mt: '6px', fontSize: '13.5px', color: 'text.secondary', lineHeight: 1.6 }),
);

export const EmailHighlight = styled(Box)(({ theme }) =>
  theme.unstable_sx({ color: 'text.primary' }),
) as typeof Box;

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
