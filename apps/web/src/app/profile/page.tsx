import { Alert, Box, Container, Typography } from '@mui/material';
import { redirect } from 'next/navigation';

import { AppHeader } from '../../components/layout/AppHeader';
import { CertificatesSection } from '../../components/profile/CertificatesSection';
import { getMe } from '../../lib/api/users';
import { createServerGqlClient } from '../../lib/graphql/server';

import ProfileForm from './ProfileForm';

export default async function ProfilePage() {
  try {
    const user = await getMe(await createServerGqlClient());

    const isProfileEmpty =
      user.role === 'DOCTOR'
        ? !user.doctorProfile?.specialization
        : !user.employerProfile?.companyName;

    return (
      <>
        <AppHeader />
        <Container maxWidth="md" sx={{ py: 5 }}>
          <Box sx={{ mb: 4 }}>
            <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.03em', mb: 1 }}>
              My profile
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {user.role === 'DOCTOR'
                ? 'Keep your professional details up to date — employers see them with your applications.'
                : 'Your company details are shown to candidates on your job postings.'}
            </Typography>
          </Box>

          {isProfileEmpty && (
            <Alert severity="warning" sx={{ mb: 3, borderRadius: 3, fontWeight: 600 }}>
              Please complete your profile to unlock all features.
            </Alert>
          )}

          <ProfileForm user={user} />

          {user.role === 'DOCTOR' && user.doctorProfile && (
            <CertificatesSection certificates={user.doctorProfile.certificates ?? []} />
          )}
        </Container>
      </>
    );
  } catch (error) {
    const isAuthError =
      error instanceof Error &&
      (error.message.includes('401') ||
        error.message.includes('Unauthorized') ||
        error.message.includes('JWT'));
    if (isAuthError) {
      redirect('/login?next=/profile');
    }
    throw error;
  }
}
