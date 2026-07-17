'use client';

import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import { Alert, Box, Button, CircularProgress, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

export const Root = styled(Box)(({ theme }) =>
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

export const NoticeTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ fontSize: '18px', fontWeight: 750, color: 'text.primary' }),
);

export const NoticeBody = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ mt: '6px', fontSize: '13.5px', color: 'text.secondary', lineHeight: 1.6 }),
);

export const EmailHighlight = styled(Box)(({ theme }) =>
  theme.unstable_sx({ color: 'text.primary' }),
) as typeof Box;

export const WaitingRow = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'flex', alignItems: 'center', gap: '8px', color: 'text.secondary' }),
);

export const WaitingSpinner = styled(CircularProgress)(({ theme }) =>
  theme.unstable_sx({ color: 'primary.main' }),
);

export const WaitingText = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ fontSize: '12px', fontWeight: 600 }),
);

export const ResendAlert = styled(Alert)(({ theme }) =>
  theme.unstable_sx({ borderRadius: 2, width: '100%', textAlign: 'left' }),
);

export const ResendButton = styled(Button)(({ theme }) =>
  theme.unstable_sx({
    borderRadius: '50px',
    height: '48px',
    textTransform: 'none',
    fontSize: '14.5px',
    fontWeight: 700,
    gap: '8px',
  }),
);

export const FooterText = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ fontSize: '12.5px', color: 'text.secondary' }),
);

export const SignInLink = styled(Box)(({ theme }) =>
  theme.unstable_sx({ color: 'primary.dark', fontWeight: 700, textDecoration: 'none' }),
) as typeof Box;
