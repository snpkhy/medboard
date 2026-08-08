import { Box, styled } from '@mui/material';

export const SelectorContainer = styled(Box)(() => ({
  width: '100%',
}));

export const FieldsWrapper = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: '1fr',
  gap: theme.spacing(2),
  [theme.breakpoints.up('sm')]: {
    gridTemplateColumns: '1fr 1fr',
  },
}));
