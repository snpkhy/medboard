import { Container, Skeleton } from '@mui/material';

import { AppHeader } from '../../components/layout/AppHeader';

import { PROFILE_FORM_MIN_HEIGHT } from './profile-form.constants';

export default function ProfileLoading() {
  return (
    <>
      <AppHeader />
      <Container maxWidth="md" sx={{ py: 5 }}>
        <Skeleton variant="text" width={220} height={48} sx={{ mb: 1 }} />
        <Skeleton variant="text" width="60%" height={26} sx={{ mb: 4 }} />
        <Skeleton variant="rounded" height={PROFILE_FORM_MIN_HEIGHT} sx={{ borderRadius: 4 }} />
      </Container>
    </>
  );
}
