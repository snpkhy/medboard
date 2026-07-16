'use client';

import { Box, Container, Skeleton, Typography } from '@mui/material';
import { useEffect, useState } from 'react';

import { type JobSummary } from '@medboard/shared-types';

import { invalidateSavedJobs } from '../../application/jobs/useSavedJobs';
import { RoleGuard } from '../../components/auth/RoleGuard';
import { JobList } from '../../components/jobs/JobList';
import { AppHeader } from '../../components/layout/AppHeader';
import { EmptyState } from '../../components/ui/EmptyState';
import { fetchSavedJobs } from '../../lib/api/jobs';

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
      <Container maxWidth="md" sx={{ py: 5 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.03em', mb: 1 }}>
            Saved jobs
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Roles you bookmarked while browsing. Un-save a job by tapping its bookmark.
          </Typography>
        </Box>

        {error ? (
          <EmptyState
            title="Couldn't load saved jobs"
            description="Something went wrong. Please refresh the page to try again."
          />
        ) : jobs === null ? (
          <Box sx={{ display: 'grid', gap: 2.5 }}>
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} variant="rounded" height={180} sx={{ borderRadius: 4 }} />
            ))}
          </Box>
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
      </Container>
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
