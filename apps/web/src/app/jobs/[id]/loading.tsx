import { Box, Container, Grid, Skeleton, Stack } from '@mui/material';

import { AppHeader } from '../../../components/layout/AppHeader';

export default function JobDetailLoading() {
  return (
    <>
      <AppHeader />
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        <Skeleton variant="text" width={140} height={36} sx={{ mb: 4 }} />
        <Grid container spacing={5}>
          <Grid item xs={12} md={8}>
            <Stack direction="row" spacing={3} alignItems="center" sx={{ mb: 5 }}>
              <Skeleton variant="rounded" width={84} height={84} sx={{ borderRadius: 4 }} />
              <Box sx={{ flex: 1 }}>
                <Skeleton variant="text" width="60%" height={48} />
                <Skeleton variant="text" width="40%" height={28} />
              </Box>
            </Stack>
            <Skeleton variant="rounded" height={140} sx={{ borderRadius: 3, mb: 4 }} />
            <Skeleton variant="rounded" height={280} sx={{ borderRadius: 3 }} />
          </Grid>
          <Grid item xs={12} md={4}>
            <Skeleton variant="rounded" height={280} sx={{ borderRadius: 5 }} />
          </Grid>
        </Grid>
      </Container>
    </>
  );
}
