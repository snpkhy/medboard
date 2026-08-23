'use client';

import { type JobSummary } from '@medboard/shared-types';
import SearchOffRoundedIcon from '@mui/icons-material/SearchOffRounded';
import { Stack } from '@mui/material';


import { useI18n } from '../../i18n/I18nProvider';
import { EmptyState } from '../../ui-kit/EmptyState';
import { JobCard } from '../JobCard';

interface Props {
  jobs: JobSummary[];
}

export function JobList({ jobs }: Props) {
  const { t } = useI18n();

  if (jobs.length === 0) {
    return (
      <EmptyState
        size="compact"
        icon={<SearchOffRoundedIcon />}
        title={t('jobs.emptyTitle')}
        description={t('jobs.emptyDescription')}
        actionLabel={t('jobs.emptyAction')}
        actionHref="/jobs"
      />
    );
  }

  return (
    <Stack spacing={2}>
      {jobs.map((job) => (
        <JobCard key={job.id} job={job} />
      ))}
    </Stack>
  );
}
