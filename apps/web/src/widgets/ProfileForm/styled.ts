'use client';

import { Alert, Box, Button, Paper, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

import { PROFILE_FORM_MIN_HEIGHT } from './profile-form.constants';

export const FormCard = styled(Paper)(({ theme }) =>
  theme.unstable_sx({
    p: { xs: 3, md: 4 },
    borderRadius: 4,
    minHeight: PROFILE_FORM_MIN_HEIGHT,
  }),
);

export const SectionLabel = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'brand.muted',
    fontWeight: 700,
    mb: 1.5,
  }),
);

export const FormAlert = styled(Alert)(({ theme }) => theme.unstable_sx({ mb: 2 }));

export const FormRoot = styled(Box)(({ theme }) => theme.unstable_sx({ mt: 2 })) as typeof Box;

export const SubmitRow = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'flex', justifyContent: 'flex-end', mt: 4 }),
);

export const SubmitButton = styled(Button)(({ theme }) =>
  theme.unstable_sx({ px: 4, width: { xs: '100%', sm: 'auto' } }),
);

/* Sectioned layout — one form, several cards, so a long profile stops reading
   as one dense wall of inputs. */

export const SectionStack = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'flex', flexDirection: 'column', gap: { xs: 2, md: 2.5 } }),
);

export const SectionCard = styled(Paper)(({ theme }) =>
  theme.unstable_sx({ p: { xs: 2.5, md: 3.5 }, borderRadius: 4 }),
);

export const SectionHeader = styled(Box)(({ theme }) => theme.unstable_sx({ mb: 2.5 }));

export const SectionHeading = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontWeight: 750,
    fontSize: '1.0625rem',
    letterSpacing: '-0.01em',
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    '& .MuiSvgIcon-root': { fontSize: 20, color: 'primary.main' },
  }),
) as typeof Typography;

export const SectionHint = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ color: 'text.secondary', fontSize: '0.875rem', mt: 0.5 }),
);

export const FieldLabel = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontSize: '0.875rem',
    fontWeight: 650,
    color: 'text.primary',
    mb: 1,
  }),
) as typeof Typography;

export const FieldGroup = styled(Box)(({ theme }) => theme.unstable_sx({ mb: 3 }));

export const PillsAndHint = styled(Box)(({ theme }) =>
  theme.unstable_sx({ display: 'flex', flexDirection: 'column', gap: 1 }),
);

export const InlineHint = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ color: 'text.secondary', fontSize: '0.8125rem' }),
);

/**
 * Save bar pinned to the bottom of the viewport while the form is dirty. With
 * five sections the submit button would otherwise sit far below the field the
 * user just edited.
 */
export const StickySaveBar = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    position: 'sticky',
    bottom: 0,
    zIndex: 2,
    mt: 2.5,
    mx: { xs: -0.5, md: 0 },
    p: { xs: 1.75, md: 2 },
    pb: { xs: 'calc(14px + env(safe-area-inset-bottom))', md: 2 },
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 1.5,
    flexWrap: 'wrap',
    borderRadius: 3,
    border: '1px solid',
    borderColor: 'divider',
    bgcolor: 'background.paper',
    boxShadow: theme.shadows[3],
  }),
);

export const SaveBarText = styled(Typography)(({ theme }) =>
  theme.unstable_sx({ fontWeight: 650, fontSize: '0.9375rem', color: 'text.secondary' }),
);

export const SaveBarActions = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    gap: 1,
    ml: 'auto',
    width: { xs: '100%', sm: 'auto' },
    '& > *': { flex: { xs: 1, sm: '0 0 auto' } },
  }),
);
