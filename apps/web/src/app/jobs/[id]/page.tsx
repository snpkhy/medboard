import { notFound } from 'next/navigation';

import { fetchJob } from '../../../lib/api/jobs';
import { AppHeader } from '../../../widgets/AppHeader';

import { JobDetailView } from './JobDetailView';

export default async function JobDetailPage({ params }: { params: { id: string } }) {
  const job = await fetchJob(params.id);
  if (!job) notFound();

  return (
    <>
      <AppHeader />
      <JobDetailView job={job} />
    </>
  );
}
