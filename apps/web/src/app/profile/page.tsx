import { redirect } from 'next/navigation';

import { ProfileDraftProvider } from '../../application/profile/ProfileDraftProvider';
import { getMe } from '../../lib/api/users';
import { createServerGqlClient } from '../../lib/graphql/server';
import { AppHeader } from '../../widgets/AppHeader';
import { CertificatesSection } from '../../widgets/CertificatesSection';
import { DeleteAccountSection } from '../../widgets/DeleteAccountSection';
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

          {/* Wraps both the header card and the form so the completeness meter can
              follow unsaved edits instead of only saved data. */}
          <ProfileDraftProvider>
            <ProfileHeaderCard user={user} />

            {isProfileEmpty && <IncompleteProfileNotice />}

            <ProfileForm user={user} />
          </ProfileDraftProvider>

          {user.role === 'DOCTOR' && user.doctorProfile && (
            <CertificatesSection certificates={user.doctorProfile.certificates ?? []} />
          )}

          <DeleteAccountSection />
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
