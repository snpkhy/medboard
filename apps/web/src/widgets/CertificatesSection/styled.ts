'use client';

import {
  Alert,
  Box,
  Button,
  Chip,
  DialogActions,
  DialogTitle,
  ListItem,
  ListItemIcon,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { styled } from '@mui/material/styles';

export const SectionPaper = styled(Paper)(({ theme }) =>
  theme.unstable_sx({ p: { xs: 3, md: 4 }, borderRadius: 4, mt: 3 }),
);

export const HeaderRow = styled(Stack)(({ theme }) => theme.unstable_sx({ mb: 1 }));

export const SectionHint = styled(Typography)(({ theme }) => theme.unstable_sx({ mb: 2 }));

export const EmptyBox = styled(Box)(({ theme }) =>
  theme.unstable_sx({ py: 3, textAlign: 'center' }),
);

export const CertListItem = styled(ListItem)(({ theme }) =>
  // pl:0 keeps the row flush-left; pr reserves room for the absolute delete
  // button so long titles never run under it.
  theme.unstable_sx({
    pl: 0,
    pr: 6,
    py: 1.25,
    borderBottom: '1px solid',
    borderColor: 'divider',
    '&:last-child': { borderBottom: 'none' },
  }),
);

export const CertListItemIcon = styled(ListItemIcon)(({ theme }) =>
  theme.unstable_sx({ minWidth: 40 }),
);

export const VerifiedChip = styled(Chip)(({ theme }) => theme.unstable_sx({ fontWeight: 700 }));

export const AddDialogTitle = styled(DialogTitle)(({ theme }) =>
  theme.unstable_sx({ fontWeight: 800 }),
);

export const ErrorAlert = styled(Alert)(({ theme }) => theme.unstable_sx({ mb: 2 }));

export const FormStack = styled(Stack)(({ theme }) => theme.unstable_sx({ mt: 1 }));

export const UploadButton = styled(Button)(({ theme }) =>
  theme.unstable_sx({ justifyContent: 'flex-start', py: 1.5 }),
) as typeof Button;

export const AddDialogActions = styled(DialogActions)(({ theme }) =>
  theme.unstable_sx({ px: 3, pb: 2.5 }),
);
