import { redirect } from 'next/navigation';

import { getMe } from '../../lib/api/users';
import { createServerGqlClient } from '../../lib/graphql/server';
import { AppHeader } from '../../widgets/AppHeader';
import { CertificatesSection } from '../../widgets/CertificatesSection';
import ProfileForm from '../../widgets/ProfileForm';
import { ProfileHeaderCard } from '../../widgets/ProfileHeaderCard';

import { IncompleteProfileNotice } from './IncompleteProfileNotice';
import { ProfileHeading } from './ProfileHeading';
import { ProfileContainer } from './styled';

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
          <ProfileHeading role={user.role} />

          <ProfileHeaderCard user={user} />

          {isProfileEmpty && <IncompleteProfileNotice />}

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
