'use client';

import { Box, Button, Container, Typography } from '@mui/material';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Container maxWidth="sm" sx={{ py: { xs: 8, md: 14 }, textAlign: 'center' }}>
      <ErrorOutlineRoundedIcon sx={{ fontSize: 56, color: 'error.main', mb: 2 }} />
      <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.02em', mb: 1.5 }}>
        Something went wrong
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        An unexpected error occurred while loading this page. It&apos;s not you — please try
        again, and if the problem persists, come back a bit later.
      </Typography>
      <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'center' }}>
        <Button onClick={reset} variant="contained" sx={{ px: 4 }}>
          Try again
        </Button>
        <Button href="/" variant="outlined" sx={{ px: 4 }}>
          Go home
        </Button>
      </Box>
    </Container>
  );
}
