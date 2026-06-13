import { Box, Container, Skeleton, Stack } from '@mui/material';

import { AppHeader } from '../../components/layout/AppHeader';

export default function JobsLoading() {
  return (
    <>
      <AppHeader />
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Skeleton variant="text" width={260} height={48} sx={{ mb: 2 }} />
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={4} alignItems="flex-start">
          <Skeleton
            variant="rounded"
            sx={{ width: 276, height: 520, borderRadius: '18px', display: { xs: 'none', md: 'block' }, flexShrink: 0 }}
          />
          <Box sx={{ flex: 1, width: '100%' }}>
            <Stack spacing={2}>
              <Skeleton variant="rounded" height={190} sx={{ borderRadius: 4 }} />
              <Skeleton variant="rounded" height={190} sx={{ borderRadius: 4 }} />
              <Skeleton variant="rounded" height={190} sx={{ borderRadius: 4 }} />
            </Stack>
          </Box>
        </Stack>
      </Container>
    </>
  );
}
