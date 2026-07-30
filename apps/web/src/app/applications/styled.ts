'use client';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  DialogActions,
  DialogTitle,
  Divider,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import { styled } from '@mui/material/styles';

export const PageContainer = styled(Container)(({ theme }) => theme.unstable_sx({ py: 5 }));

export const PageIntro = styled(Box)(({ theme }) => theme.unstable_sx({ mb: 4 }));

export const PageTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ letterSpacing: '-0.03em', mb: 1 }),
);

export const CardSkeleton = styled(Skeleton)(({ theme }) =>
  theme.unstable_sx({ borderRadius: 3.5 }),
);

export const ErrorAlert = styled(Alert)(({ theme }) => theme.unstable_sx({ borderRadius: 3 }));

export const ApplicationCard = styled(Card)(({ theme }) =>
  theme.unstable_sx({ borderRadius: 3.5 }),
);

export const ApplicationCardContent = styled(CardContent)(({ theme }) =>
  theme.unstable_sx({ p: { xs: 2.5, sm: 3.5 } }),
);

export const CardHeaderRow = styled(Stack)(({ theme }) => theme.unstable_sx({ mb: 2 }));

export const TitleBlock = styled(Box)(({ theme }) => theme.unstable_sx({ minWidth: 0, flex: 1 }));

export const JobTitleLink = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    display: 'inline-flex',
    alignItems: 'center',
    gap: 1,
    textDecoration: 'none',
    lineHeight: 1.2,
    mb: 0.5,
    '&:hover': { color: 'primary.main', textDecoration: 'underline' },
    '& svg': { fontSize: 16 },
  }),
) as typeof Typography;

export const StatusChip = styled(Chip)(({ theme }) => theme.unstable_sx({ fontWeight: 750 }));

export const MetaChipRow = styled(Stack)(({ theme }) => theme.unstable_sx({ mb: 2.5 }));

export const MetaChip = styled(Chip)(({ theme }) =>
  theme.unstable_sx({
    fontWeight: 650,
    color: 'text.secondary',
    '& .MuiChip-icon': { fontSize: 16 },
  }),
);

export const CardDivider = styled(Divider)(({ theme }) => theme.unstable_sx({ my: 2 }));

export const PillButton = styled(Button)(({ theme }) => theme.unstable_sx({ borderRadius: 999 }));

export const WithdrawDialogTitle = styled(DialogTitle)(({ theme }) =>
  theme.unstable_sx({ fontWeight: 800 }),
);

export const WithdrawDialogActions = styled(DialogActions)(({ theme }) =>
  theme.unstable_sx({ px: 3, pb: 2.5, gap: 1 }),
);
