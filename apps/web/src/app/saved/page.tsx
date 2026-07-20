'use client';

import { Typography } from '@mui/material';
import { useEffect, useState } from 'react';

import { type JobSummary } from '@medboard/shared-types';

import { invalidateSavedJobs } from '../../application/jobs/useSavedJobs';
import { useI18n } from '../../i18n/I18nProvider';
import { fetchSavedJobs } from '../../lib/api/jobs';
import { EmptyState } from '../../ui-kit';
import { AppHeader } from '../../widgets/AppHeader';
import { JobList } from '../../widgets/JobList';
import { RoleGuard } from '../../widgets/RoleGuard';

import { CardSkeleton, PageIntro, PageTitle, SavedContainer, SkeletonGrid } from './styled';

function SavedJobsContent() {
  const { t } = useI18n();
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
            {t('saved.title')}
          </PageTitle>
          <Typography variant="body1" color="text.secondary">
            {t('saved.intro')}
          </Typography>
        </PageIntro>

        {error ? (
          <EmptyState
            title={t('saved.loadErrorTitle')}
            description={t('saved.loadErrorDesc')}
          />
        ) : jobs === null ? (
          <SkeletonGrid>
            {[0, 1, 2].map((i) => (
              <CardSkeleton key={i} variant="rounded" height={180} />
            ))}
          </SkeletonGrid>
        ) : jobs.length === 0 ? (
          <EmptyState
            title={t('saved.emptyTitle')}
            description={t('saved.emptyDesc')}
            actionLabel={t('applications.browseJobs')}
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
