'use client';

import {
  Avatar,
  Box,
  Button,
  Chip,
  Container,
  Link as MuiLink,
  ListItem,
  ListItemIcon,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { styled } from '@mui/material/styles';

export const PageContainer = styled(Container)(({ theme }) => theme.unstable_sx({ py: 5 }));

export const BackButton = styled(Button)(({ theme }) =>
  theme.unstable_sx({ mb: 3, fontWeight: 700, color: 'text.secondary' }),
) as typeof Button;

export const IdentityCard = styled(Paper)(({ theme }) =>
  theme.unstable_sx({ p: { xs: 3, md: 4 }, borderRadius: 4, mb: 3 }),
);

export const DoctorAvatar = styled(Avatar)(({ theme }) =>
  theme.unstable_sx({
    width: 72,
    height: 72,
    bgcolor: 'primary.light',
    color: 'primary.contrastText',
    fontWeight: 800,
    fontSize: '1.5rem',
  }),
);

export const IdentityBody = styled(Box)(({ theme }) => theme.unstable_sx({ flex: 1 }));

export const DoctorName = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ letterSpacing: '-0.02em' }),
);

export const MetaRow = styled(Stack)(({ theme }) => theme.unstable_sx({ mt: 1 }));

export const MetaIconWrap = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'inline-flex',
    '& svg': { fontSize: 18, color: 'text.secondary' },
  }),
);

export const BioText = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ mt: 3, lineHeight: 1.6, whiteSpace: 'pre-line' }),
);

export const SectionCard = styled(Paper)(({ theme }) =>
  theme.unstable_sx({ p: { xs: 3, md: 4 }, borderRadius: 4 }),
);

export const SectionTitle = styled(Typography)(({ theme }) => theme.unstable_sx({ mb: 2 }));

export const CertificateItem = styled(ListItem)(({ theme }) =>
  theme.unstable_sx({
    px: 0,
    py: 1.25,
    borderBottom: '1px solid',
    borderColor: 'divider',
    '&:last-child': { borderBottom: 'none' },
  }),
);

export const CertificateIcon = styled(ListItemIcon)(({ theme }) =>
  theme.unstable_sx({ minWidth: 40 }),
);

export const CertificateLink = styled(MuiLink)(({ theme }) =>
  theme.unstable_sx({ fontWeight: 700, color: 'text.primary' }),
);

export const VerifiedChip = styled(Chip)(({ theme }) => theme.unstable_sx({ fontWeight: 700 }));
