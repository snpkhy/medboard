'use client';

import { Typography } from '@mui/material';
import { useEffect, useState } from 'react';

import { type JobSummary } from '@medboard/shared-types';

import { invalidateSavedJobs } from '../../application/jobs/useSavedJobs';
import { fetchSavedJobs } from '../../lib/api/jobs';
import { EmptyState } from '../../ui-kit';
import { AppHeader } from '../../widgets/AppHeader';
import { JobList } from '../../widgets/JobList';
import { RoleGuard } from '../../widgets/RoleGuard';

import { CardSkeleton, PageIntro, PageTitle, SavedContainer, SkeletonGrid } from './styled';

function SavedJobsContent() {
  const [jobs, setJobs] = useState<JobSummary[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    // Refetch ids next time a bookmark mounts, so this page always shows fresh state.
    invalidateSavedJobs();
    fetchSavedJobs()
      .then(setJobs)
      .catch(() => setError(true));
  }, []);

  return (
    <>
      <AppHeader />
      <SavedContainer maxWidth="md">
        <PageIntro>
          <PageTitle variant="h4" fontWeight={800}>
            Saved jobs
          </PageTitle>
          <Typography variant="body1" color="text.secondary">
            Roles you bookmarked while browsing. Un-save a job by tapping its bookmark.
          </Typography>
        </PageIntro>

        {error ? (
          <EmptyState
            title="Couldn't load saved jobs"
            description="Something went wrong. Please refresh the page to try again."
          />
        ) : jobs === null ? (
          <SkeletonGrid>
            {[0, 1, 2].map((i) => (
              <CardSkeleton key={i} variant="rounded" height={180} />
            ))}
          </SkeletonGrid>
        ) : jobs.length === 0 ? (
          <EmptyState
            title="No saved jobs yet"
            description="Browse the board and tap the bookmark icon on any job to keep it here."
            actionLabel="Browse jobs"
            actionHref="/jobs"
          />
        ) : (
          <JobList jobs={jobs} />
        )}
      </SavedContainer>
    </>
  );
}

export default function SavedJobsPage() {
  return (
    <RoleGuard allowedRole="DOCTOR">
      <SavedJobsContent />
    </RoleGuard>
  );
}
