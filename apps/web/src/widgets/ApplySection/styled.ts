'use client';

import {
  Box,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from '@mui/material';
import { styled } from '@mui/material/styles';

export const LoadingBox = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'flex', justifyContent: 'center', py: 2 }),
);

export const AppliedButton = styled(Button)(({ theme }) =>
  theme.unstable_sx({
    bgcolor: 'success.light',
    color: 'success.main',
    borderRadius: 8,
    py: 1.75,
    fontWeight: 700,
    '&.Mui-disabled': {
      bgcolor: 'success.light',
      color: 'success.main',
    },
  }),
);

export const ApplyButton = styled(Button)(({ theme }) =>
  theme.unstable_sx({
    borderRadius: 8,
    py: 1.75,
    fontWeight: 700,
    boxShadow: '0 4px 12px rgba(43, 76, 126, 0.2)',
    transition: 'all 0.2s ease-in-out',
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 6px 16px rgba(43, 76, 126, 0.3)',
    },
  }),
);

export const CoverLetterDialogTitle = styled(DialogTitle)(({ theme }) =>
  theme.unstable_sx({ fontWeight: 800, fontSize: '1.25rem', pb: 1 }),
);

export const CoverLetterDialogContent = styled(DialogContent)(({ theme }) =>
  theme.unstable_sx({ pt: 1 }),
);

export const DialogHint = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ mb: 2.5 }),
);

export const CoverLetterField = styled(TextField)(({ theme }) =>
  theme.unstable_sx({
    '& .MuiOutlinedInput-root': {
      borderRadius: 3,
    },
  }),
);

export const CoverLetterDialogActions = styled(DialogActions)(({ theme }) =>
  theme.unstable_sx({ px: 3, pb: 3, pt: 1, gap: 1.5 }),
);

export const CancelButton = styled(Button)(({ theme }) =>
  theme.unstable_sx({ px: 3 }),
);

export const SubmitButton = styled(Button)(({ theme }) =>
  theme.unstable_sx({ px: 4 }),
);
