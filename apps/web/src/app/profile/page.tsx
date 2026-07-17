import { Typography } from '@mui/material';
import { redirect } from 'next/navigation';

import { getMe } from '../../lib/api/users';
import { createServerGqlClient } from '../../lib/graphql/server';
import { AppHeader } from '../../widgets/AppHeader';
import { CertificatesSection } from '../../widgets/CertificatesSection';
import ProfileForm from '../../widgets/ProfileForm';
import { ProfileHeaderCard } from '../../widgets/ProfileHeaderCard';

import { IncompleteProfileAlert, ProfileContainer, ProfileIntro, ProfileTitle } from './styled';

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
        <ProfileContainer maxWidth="md">
          <ProfileIntro>
            <ProfileTitle variant="h4" fontWeight={800}>
              My profile
            </ProfileTitle>
            <Typography variant="body1" color="text.secondary">
              {user.role === 'DOCTOR'
                ? 'Keep your professional details up to date — employers see them with your applications.'
                : 'Your company details are shown to candidates on your job postings.'}
            </Typography>
          </ProfileIntro>

          <ProfileHeaderCard user={user} />

          {isProfileEmpty && (
            <IncompleteProfileAlert severity="warning">
              Please complete your profile to unlock all features.
            </IncompleteProfileAlert>
          )}

          <ProfileForm user={user} />

          {user.role === 'DOCTOR' && user.doctorProfile && (
            <CertificatesSection certificates={user.doctorProfile.certificates ?? []} />
          )}
        </ProfileContainer>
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
