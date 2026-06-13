import { Stack } from '@mui/material';
import SearchOffRoundedIcon from '@mui/icons-material/SearchOffRounded';

import { JobSummary } from '@medboard/shared-types';

import { JobCard } from './JobCard';
import { EmptyState } from '../ui/EmptyState';

interface Props {
  jobs: JobSummary[];
}

export function JobList({ jobs }: Props) {
  if (jobs.length === 0) {
    return (
      <EmptyState
        size="compact"
        icon={<SearchOffRoundedIcon />}
        title="No jobs match these filters"
        description="Try removing some filters or broadening your search query."
        actionLabel="Clear all filters"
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
