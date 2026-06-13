import Link from 'next/link';
import { Box, Button, Container, Typography } from '@mui/material';

import { AppHeader } from '../components/layout/AppHeader';

export default function NotFound() {
  return (
    <>
      <AppHeader />
      <Container maxWidth="sm" sx={{ py: { xs: 8, md: 14 }, textAlign: 'center' }}>
        <Typography
          sx={{
            fontWeight: 800,
            fontSize: { xs: 72, md: 96 },
            letterSpacing: '-0.04em',
            lineHeight: 1,
            color: 'primary.main',
            opacity: 0.25,
          }}
        >
          404
        </Typography>
        <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.02em', mt: 1, mb: 1.5 }}>
          Page not found
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          The page you are looking for doesn&apos;t exist or may have been removed —
          for example, a job posting that is no longer available.
        </Typography>
        <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Button component={Link} href="/jobs" variant="contained" sx={{ px: 4 }}>
            Browse jobs
          </Button>
          <Button component={Link} href="/" variant="outlined" sx={{ px: 4 }}>
            Go home
          </Button>
        </Box>
      </Container>
    </>
  );
}
