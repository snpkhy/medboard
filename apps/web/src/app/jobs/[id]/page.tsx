import { notFound } from 'next/navigation';

import { fetchJob } from '../../../lib/api/jobs';
import { createServerGqlClient } from '../../../lib/graphql/server';
import { AppHeader } from '../../../widgets/AppHeader';

import { JobDetailView } from './JobDetailView';

export const dynamic = 'force-dynamic';

export default async function JobDetailPage({ params }: { params: { id: string } }) {
  const client = await createServerGqlClient();
  const job = await fetchJob(params.id, client);
  if (!job) notFound();

  return (
    <>
      <AppHeader />
      <JobDetailView job={job} />
    </>
  );
}
