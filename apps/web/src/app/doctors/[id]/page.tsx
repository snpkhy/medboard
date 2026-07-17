import { notFound, redirect } from 'next/navigation';

import { fetchDoctorPublicProfile } from '../../../lib/api/users';
import { createServerGqlClient } from '../../../lib/graphql/server';
import { AppHeader } from '../../../widgets/AppHeader';

import { DoctorProfileView } from './DoctorProfileView';

export default async function DoctorPublicProfilePage({ params }: { params: { id: string } }) {
  let doctor;
  try {
    doctor = await fetchDoctorPublicProfile(params.id, await createServerGqlClient());
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    if (message.includes('401') || message.includes('Unauthorized') || message.includes('JWT')) {
      redirect(`/login?next=/doctors/${params.id}`);
    }
    notFound();
  }

  return (
    <>
      <AppHeader />
      <DoctorProfileView doctor={doctor} />
    </>
  );
}
