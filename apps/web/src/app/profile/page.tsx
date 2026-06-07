import { getMe } from '../../lib/api/users';
import { createServerGqlClient } from '../../lib/graphql/server';
import { redirect } from 'next/navigation';
import ProfileForm from './ProfileForm';

export default async function ProfilePage() {
  try {
    const user = await getMe(await createServerGqlClient());

    const isProfileEmpty =
      user.role === 'DOCTOR'
        ? !user.doctorProfile?.specialization
        : !user.employerProfile?.companyName;

    return (
      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '24px' }}>
        {isProfileEmpty && (
          <div
            style={{
              padding: '16px',
              marginBottom: '24px',
              backgroundColor: '#fff3cd',
              border: '1px solid #ffc107',
              borderRadius: '8px',
              color: '#856404',
            }}
          >
            Please complete your profile to unlock all features.
          </div>
        )}
        <ProfileForm user={user} />
      </div>
    );
  } catch (error) {
    // If user is not authenticated or token is invalid, redirect to login
    const isAuthError = error instanceof Error && (
      error.message.includes('401') ||
      error.message.includes('Unauthorized') ||
      error.message.includes('JWT')
    );
    if (isAuthError) {
      redirect('/login?next=/profile');
    }
    throw error;
  }
}
