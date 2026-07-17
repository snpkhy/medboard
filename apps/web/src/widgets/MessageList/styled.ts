'use client';

import { Box, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

export const ScrollArea = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    flex: 1,
    overflowY: 'auto',
    px: 2.5,
    py: 2,
    display: 'flex',
    flexDirection: 'column',
    gap: 1,
  }),
);

export const OlderSpinnerRow = styled(Box)(({ theme }) =>
  theme.unstable_sx({
    display: 'flex',
    justifyContent: 'center',
    py: 1,
  }),
);

export const MessageRow = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'mine',
})<{ mine?: boolean }>(({ theme, mine }) =>
  theme.unstable_sx({
    display: 'flex',
    justifyContent: mine ? 'flex-end' : 'flex-start',
  }),
);

export const Bubble = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'mine' && prop !== 'pending',
})<{ mine?: boolean; pending?: boolean }>(({ theme, mine, pending }) =>
  theme.unstable_sx({
    maxWidth: '70%',
    px: 1.75,
    py: 1.1,
    borderRadius: 3,
    borderBottomRightRadius: mine ? 6 : 24,
    borderBottomLeftRadius: mine ? 24 : 6,
    bgcolor: mine ? 'primary.main' : 'brand.tint',
    color: mine ? '#fff' : 'text.primary',
    opacity: pending ? 0.6 : 1,
    transition: 'opacity 0.15s ease-in-out',
  }),
);

export const BodyText = styled(Typography)(({ theme }) =>
  theme.unstable_sx({
    fontSize: '0.9375rem',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
  }),
);

export const TimeStamp = styled(Typography, {
  shouldForwardProp: (prop) => prop !== 'mine',
})<{ mine?: boolean }>(({ theme, mine }) =>
  theme.unstable_sx({
    fontSize: '0.6875rem',
    mt: 0.25,
    textAlign: 'right',
    color: mine ? 'rgba(255,255,255,0.7)' : 'text.secondary',
  }),
);
