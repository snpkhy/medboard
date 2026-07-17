'use client';

import BusinessRoundedIcon from '@mui/icons-material/BusinessRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import MedicalServicesOutlinedIcon from '@mui/icons-material/MedicalServicesOutlined';
import { Box, ButtonBase, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

export const Root = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }),
);

export const DoctorIcon = styled(MedicalServicesOutlinedIcon)(({ theme }) =>
  theme.unstable_sx({ fontSize: 20 }),
);

export const EmployerIcon = styled(BusinessRoundedIcon)(({ theme }) =>
  theme.unstable_sx({ fontSize: 20 }),
);

export const RoleCardButton = styled(ButtonBase, {
  shouldForwardProp: (prop) => prop !== 'selected',
})<{ selected?: boolean }>(({ theme, selected }) =>
  theme.unstable_sx({
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    textAlign: 'left',
    gap: '3px',
    p: '16px',
    borderRadius: '12px',
    border: '1.6px solid',
    borderColor: selected ? 'primary.main' : 'divider',
    bgcolor: selected ? 'brand.tint' : 'background.paper',
    transition: 'all 0.14s ease',
    '&:hover': {
      borderColor: selected ? 'primary.main' : 'primary.light',
    },
  }),
);

export const RoleIconBox = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'selected',
})<{ selected?: boolean }>(({ theme, selected }) =>
  theme.unstable_sx({
    width: 38,
    height: 38,
    borderRadius: '11px',
    bgcolor: selected ? 'primary.main' : 'brand.canvas',
    color: selected ? '#fff' : 'primary.dark',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    mb: '8px',
    transition: 'all 0.14s ease',
  }),
);

export const RoleTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ fontWeight: 700, fontSize: '15px', letterSpacing: '-0.01em' }),
);

export const RoleDescription = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ fontSize: '12.5px', color: 'text.secondary' }),
);

export const SelectedCheckIcon = styled(CheckCircleRoundedIcon, {
  shouldForwardProp: (prop) => prop !== 'selected',
})<{ selected?: boolean }>(({ theme, selected }) =>
  theme.unstable_sx({
    position: 'absolute',
    top: 12,
    right: 12,
    fontSize: 18,
    color: 'primary.main',
    opacity: selected ? 1 : 0,
    transition: 'opacity 0.14s ease',
  }),
);
