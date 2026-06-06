import { getMe } from '../../lib/api/users';
import { redirect } from 'next/navigation';
import ProfileForm from './ProfileForm';

export default async function ProfilePage() {
  const user = await getMe();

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
          Будь ласка, заповніть свій профіль, щоб отримати доступ до всіх функцій.
        </div>
      )}
      <ProfileForm user={user} />
    </div>
  );
}
