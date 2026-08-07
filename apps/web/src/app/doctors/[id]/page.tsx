import { notFound, redirect } from 'next/navigation';

import { fetchDoctorPublicProfile } from '../../../lib/api/users';
import { createServerGqlClient } from '../../../lib/graphql/server';
import { AppHeader } from '../../../widgets/AppHeader';

import { DoctorProfileView } from './DoctorProfileView';

export const dynamic = 'force-dynamic';

export default async function DoctorPublicProfilePage({ params }: { params: { id: string } }) {
  let doctor;
  try {
    doctor = await fetchDoctorPublicProfile(params.id, await createServerGqlClient());
  } catch (error) {
    const message = error instanceof Error ? error.message : '';
    if (message.includes('401') || message.includes('Unauthorized') || message.includes('JWT')) {
      redirect(`/login?next=/doctors/${params.id}`);
    }
    // Only a genuine "not found" becomes a 404. Network/GraphQL failures rethrow
    // to the error boundary instead of masquerading as a missing doctor.
    if (message.includes('not found') || message.includes('404') || message.includes('NOT_FOUND')) {
      notFound();
    }
    throw error;
  }

  return (
    <>
      <AppHeader />
      <DoctorProfileView doctor={doctor} />
    </>
  );
}
